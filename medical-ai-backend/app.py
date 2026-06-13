from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import base64
import os
import cv2
from utils import preprocess_image, generate_gradcam_heatmap, overlay_heatmap
from werkzeug.exceptions import RequestEntityTooLarge
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    allow_headers=["Content-Type"],
    methods=["POST", "GET", "OPTIONS"]
)

gatekeeper_models = {}
specialist_models = {}

ORGAN_TO_SPECIALIST = {
    "bone": "fracture",
    "brain": "tumor",
    "lung": "pneumonia",
}

print("🔥🔥🔥 APP.PY LOADED — BUILD ID 999 🔥🔥🔥")

def get_last_conv_layer(model):
    """
    Return a Conv layer name usable by model.get_layer()
    """
    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.Model):
            for sublayer in reversed(layer.layers):
                if "block_16_project" in sublayer.name:
                    return sublayer.name

    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.Model):
            for sublayer in reversed(layer.layers):
                if sublayer.name.lower().startswith("conv_1"):
                    return sublayer.name

    raise ValueError("No suitable Grad-CAM layer found")

models_loaded = False

def load_models():
    global models_loaded

    if models_loaded:
        return

    print("Loading models (lazy)...")

    gatekeeper_models['bone'] = tf.keras.models.load_model(
        'models/keras_gatekeeper_bone.h5', compile=False
    )

    gatekeeper_models['brain'] = tf.keras.models.load_model(
        'models/keras_gatekeeper_brain.h5', compile=False
    )

    gatekeeper_models['lung'] = tf.keras.models.load_model(
        'models/keras_gatekeeper_lungs.h5', compile=False
    )

    specialist_models['fracture'] = tf.keras.models.load_model(
        'models/keras_model_fracture.h5', compile=False
    )

    specialist_models['pneumonia'] = tf.keras.models.load_model(
        'models/keras_model_pneumonia.h5', compile=False
    )

    specialist_models['tumor'] = tf.keras.models.load_model(
        'models/keras_model_tumor.h5', compile=False
    )

    models_loaded = True

    print("✓ Models loaded successfully")

def run_gatekeeper(img_array):
    if not gatekeeper_models:
        raise RuntimeError("Gatekeeper models not loaded")
    """Run gatekeeper pipeline to detect organ type"""
    print("Gatekeeper models loaded:", gatekeeper_models.keys())
    predictions = {}
    
    predictions['bone'] = float(gatekeeper_models['bone'].predict(img_array, verbose=0)[0][0])
    predictions['brain'] = float(gatekeeper_models['brain'].predict(img_array, verbose=0)[0][0])
    predictions['lung'] = float(gatekeeper_models['lung'].predict(img_array, verbose=0)[0][0])
    
    organ_type = max(predictions, key=predictions.get)
    confidence = predictions[organ_type]
    
    return organ_type, confidence, predictions

def run_specialist_model(organ_type, img_array, original_image):
    specialist_key = ORGAN_TO_SPECIALIST.get(organ_type)

    if specialist_key is None:
        raise ValueError(f"Unsupported scan_type: {organ_type}")

    model = specialist_models[specialist_key]

    # Raw model output
    prediction = float(model.predict(img_array, verbose=0)[0][0])

    # --------------------------------------------------
    # FRACTURE MODEL
    # Model outputs probability of NORMAL
    # --------------------------------------------------
    if specialist_key == "fracture":

        fracture_prob = 1 - prediction
        normal_prob = prediction

        positive = fracture_prob > 0.5

        condition = "Fracture Detected" if positive else "No Fracture"

        classes = [
            {"label": "Fracture", "confidence": float(round(fracture_prob * 100, 2))},
            {"label": "Normal", "confidence": float(round(normal_prob * 100, 2))}
        ]

        confidence = fracture_prob * 100 if positive else normal_prob * 100


    # --------------------------------------------------
    # PNEUMONIA MODEL
    # Model outputs probability of PNEUMONIA
    # --------------------------------------------------
    elif specialist_key == "pneumonia":

        pneumonia_prob = prediction
        normal_prob = 1 - prediction

        positive = pneumonia_prob > 0.5

        condition = "Pneumonia Detected" if positive else "No Pneumonia"

        classes = [
            {"label": "Pneumonia", "confidence": float(round(pneumonia_prob * 100, 2))},
            {"label": "Normal", "confidence": float(round(normal_prob * 100, 2))}
        ]

        confidence = pneumonia_prob * 100 if positive else normal_prob * 100


    # --------------------------------------------------
    # TUMOR MODEL
    # Model outputs probability of TUMOR
    # --------------------------------------------------
    else:

        tumor_prob = prediction
        no_tumor_prob = 1 - prediction

        positive = tumor_prob > 0.5

        condition = "Tumor Detected" if positive else "No Tumor"

        classes = [
            {"label": "Tumor", "confidence": float(round(tumor_prob * 100, 2))},
            {"label": "No Tumor", "confidence": float(round(no_tumor_prob * 100, 2))}
        ]

        confidence = tumor_prob * 100 if positive else no_tumor_prob * 100


    return {
        "scan_type": organ_type,
        "condition": condition,
        "positive": positive,
        "confidence": round(confidence, 2),
        "classes": classes,
    }

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'SPECTRA API is running'})

@app.errorhandler(RequestEntityTooLarge)
def handle_large_file(e):
    return jsonify({
        "success": False,
        "error": "Uploaded file is too large",
        "max_size_mb": 5
    }), 413

@app.route('/api/diagnose', methods=['POST', 'OPTIONS'])
def diagnose():

    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    load_models()

    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        image_file = request.files['image']
        include_heatmap = request.form.get('heatmap', 'false').lower() == 'true'
        
        image_bytes = image_file.read()
        img_array, original_image = preprocess_image(image_bytes)

        organ_type, organ_confidence, gatekeeper_predictions = run_gatekeeper(img_array)

        diagnosis_result = run_specialist_model(organ_type, img_array, original_image)

        heatmap_base64 = None
        if include_heatmap:
            try:
                specialist_key = ORGAN_TO_SPECIALIST.get(organ_type)
                model = specialist_models[specialist_key]

                last_conv = get_last_conv_layer(model)
                heatmap = generate_gradcam_heatmap(model, img_array, last_conv)
                heatmap_image = overlay_heatmap(original_image, heatmap)

                _, buffer = cv2.imencode(".png", cv2.cvtColor(heatmap_image, cv2.COLOR_RGB2BGR))
                heatmap_base64 = base64.b64encode(buffer).decode("utf-8")

            except Exception as e:
                print(f"Heatmap generation error: {e}")

        response = {
            "scan_type": organ_type,
            "verdict": diagnosis_result["condition"],
            "positive": diagnosis_result["positive"],
            "confidence": diagnosis_result["confidence"],
            "classes": diagnosis_result["classes"],
            "heatmap": heatmap_base64
        }

        return jsonify(response)

    except Exception as e:
        print(f"Error in diagnose endpoint: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)