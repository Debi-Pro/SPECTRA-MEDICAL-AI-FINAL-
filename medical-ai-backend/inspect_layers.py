import tensorflow as tf

def find_conv_layers(model, prefix=""):
    for layer in model.layers:
        name = f"{prefix}{layer.name}"
        if isinstance(layer, tf.keras.layers.Conv2D):
            print(name)
        if isinstance(layer, tf.keras.Model):
            find_conv_layers(layer, prefix=name + "/")

models = {
    "gatekeeper_bone": "models/keras_gatekeeper_bone.h5",
    "gatekeeper_brain": "models/keras_gatekeeper_brain.h5",
    "gatekeeper_lungs": "models/keras_gatekeeper_lungs.h5",
    "fracture": "models/keras_model_fracture.h5",
    "pneumonia": "models/keras_model_pneumonia.h5",
    "tumor": "models/keras_model_tumor.h5",
}

for name, path in models.items():
    print(f"\n===== {name.upper()} =====")
    model = tf.keras.models.load_model(path, compile=False)
    find_conv_layers(model)