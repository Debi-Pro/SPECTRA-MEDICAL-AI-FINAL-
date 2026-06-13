"use client";
import React from "react";
import { useState, useEffect, useRef, useCallback } from "react";
import MotionBlock from "@/src/components/MotionBlock";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";

/* ─────────────────────────────────────────────────────────────
   SPECTRA  ·  AI Medical Diagnostics  ·  React + Tailwind
   Design direction: "Obsidian Clinic" — deep blacks, electric
   teal/cyan as the primary accent, crimson for positives,
   cinematic scan-room atmosphere. Ultra-dense data panels
   balanced by sweeping negative space in the hero.
───────────────────────────────────────────────────────────── */

const API_BASE = "https://spectra-backend-cqkn.onrender.com";

/* ── tiny helpers ── */
const cx = (...classes) => classes.filter(Boolean).join(" ");
const fmt = (n) => (typeof n === "number" ? n.toFixed(1) : n);

/* ═══════════════════════  ATOMS  ══════════════════════════ */

function PulseDot({ color = "#0ff0c0", size = 8 }) {
  return (
    <span className="relative inline-flex" style={{ width: size, height: size }}>
      <span className="absolute inset-0 rounded-full opacity-75" style={{ background: color, animation: "pulse-dot 2s ease-in-out infinite" }} />
      <span className="rounded-full" style={{ width: size, height: size, background: color, boxShadow: `0 0 ${size}px ${color}` }} />
    </span>
  );
}

function Badge({ children, glow }) {
  return (
    <div className={cx("inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs tracking-widest uppercase font-medium border mb-8",
      glow ? "glass-bright text-[#0ff0c0]" : "glass text-[#7a9ab5]"
    )}>
      {glow && <PulseDot />}
      {children}
    </div>
  );
}

function Tag({ children, color = "default" }) {
  const styles = {
    default: "bg-white/5 border-white/10 text-[#7a9ab5]",
    cyan: "bg-[#0ff0c0]/10 border-[#0ff0c0]/30 text-[#0ff0c0]",
    pink: "bg-[#ff4d6d]/10 border-[#ff4d6d]/30 text-[#ff4d6d]",
    orange: "bg-[#ff8c42]/10 border-[#ff8c42]/30 text-[#ff8c42]",
    blue: "bg-[#38bdf8]/10 border-[#38bdf8]/30 text-[#38bdf8]",
  };
  return (
    <span className={cx("px-3 py-1 rounded-md border text-xs font-mono", styles[color])}>
      {children}
    </span>
  );
}

function ConfidenceBar({ label, value, color = "#ff4d6d", delay = 0 }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(value), 200 + delay); return () => clearTimeout(t); }, [value, delay]);
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-white/80">{label}</span>
        <span className="font-mono text-sm font-bold" style={{ color }}>{fmt(value)}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${w}%`, background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 8px ${color}60` }} />
      </div>
    </div>
  );
}

/* ── Animated SVG ring ── */
function ConfidenceRing({ value, positive }) {
  const r = 52, circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  const color = positive ? "#ff4d6d" : "#0ff0c0";
  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120" width="144" height="144">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="6" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)", strokeDashoffset: offset, filter: `drop-shadow(0 0 8px ${color})` }} />
      </svg>
      <div className="text-center z-10">
        <div className="font-['Instrument_Serif'] italic text-3xl leading-none" style={{ color }}>{fmt(value)}%</div>
        <div className="font-mono text-[9px] tracking-widest text-white/40 mt-1">CONFIDENCE</div>
      </div>
    </div>
  );
}

/* ── Ticker ── */
function Ticker() {
  const items = ["BONE FRACTURE DETECTION","BRAIN TUMOR ANALYSIS","PNEUMONIA SCREENING","GRAD-CAM HEATMAPS","KERAS GATEKEEPER PIPELINE","CLINICAL-GRADE AI","97.4% ACCURACY","<2s INFERENCE"];
  const str = items.join("  ·  ");
  return (
    <div className="overflow-hidden py-2.5 border-y border-white/5 bg-[#0ff0c0]/[.03]">
      <div className="ticker-inner flex whitespace-nowrap font-mono text-[11px] tracking-widest text-[#0ff0c0]/60">
        {[str, str].map((s, i) => <span key={i} className="mr-12">{s}</span>)}
      </div>
    </div>
  );
}

/* ═══════════════════════  NAV  ══════════════════════════ */
function Nav({ page, setPage }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = [["home","Home"],["diagnostic","Diagnostic Tool"],["results","Results"]];

  return (
    <nav
      className={cx(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[#050b14]/95 backdrop-blur-xl border-b border-white/[.06]"
          : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        <button
          onClick={() => setPage("home")}
          className="flex items-center gap-3 group"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-base relative overflow-hidden glow-pulse"
            style={{ background: "linear-gradient(135deg, #0ff0c0, #0066ff)" }}
          >
            <span className="relative z-10">👁</span>
          </div>

          <span className="font-['DM_Mono'] font-medium text-sm tracking-widest text-white group-hover:text-[#0ff0c0] transition-colors">
            SPECTRA
          </span>
        </button>

        <div className="hidden md:flex items-center gap-1 glass px-1.5 py-1.5 rounded-xl">
          {links.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={cx(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
                page === id
                  ? "bg-white/[.08] text-white shadow-sm"
                  : "text-white/50 hover:text-white/80"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <motion.button
          onClick={() => setPage("diagnostic")}
          whileHover={{ y: -3, scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="px-5 py-2 rounded-full text-sm font-bold text-[#050b14]"
          style={{
            background: "linear-gradient(135deg, #0ff0c0, #38bdf8)",
            boxShadow: "0 0 25px #0ff0c050",
          }}
        >
          Run Diagnosis
        </motion.button>

      </div>
    </nav>
  );
}

/* ═══════════════════════  HOME PAGE  ══════════════════════════ */

function HeroOrb() {

  return (
    <div className="relative w-[420px] h-[420px] flex items-center justify-center">

      {/* Background glow */}
      <div
        className="absolute w-80 h-80 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(ellipse, #0ff0c040 0%, #0066ff20 50%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      {/* Orbit rings */}
      <svg className="absolute spin-slow" width="380" height="380" viewBox="0 0 380 380">
        <circle cx="190" cy="190" r="180" fill="none" stroke="#0ff0c015" strokeWidth="1" strokeDasharray="4 8" />
      </svg>

      <svg className="absolute spin-rev" width="300" height="300" viewBox="0 0 300 300">
        <circle cx="150" cy="150" r="145" fill="none" stroke="#38bdf820" strokeWidth="1" strokeDasharray="2 12" />
      </svg>


      {/* MAIN SCAN FRAME */}
      <div
        className="relative w-64 h-64 rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0a1628, #061020)",
          border: "1px solid #0ff0c025",
          boxShadow: "0 0 60px #0ff0c030, inset 0 0 40px #00000080",
        }}
      >

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(#0ff0c010 1px, transparent 1px), linear-gradient(90deg, #0ff0c010 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Brain */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-8xl"
            style={{
              filter:
                "brightness(.35) sepia(1) hue-rotate(150deg) saturate(3)",
            }}
          >
            🧠
          </span>
        </div>


        {/* Scan glow */}
        <motion.div
          className="absolute left-0 right-0 h-20 pointer-events-none"
          initial={{ y: 0 }}
          animate={{ y: [0, 230, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "linear-gradient(to bottom, rgba(15,240,192,0.25), rgba(15,240,192,0))",
            filter: "blur(8px)",
          }}
        />

        {/* Scan line */}
        <motion.div
          className="absolute left-0 right-0 h-[3px]"
          initial={{ y: 0 }}
          animate={{ y: [0, 230, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "linear-gradient(90deg, transparent, #0ff0c0, transparent)",
            boxShadow: "0 0 12px #0ff0c0",
          }}
        />

        {/* Corner brackets */}
        {[
          ["top-2 left-2", "border-t-2 border-l-2"],
          ["top-2 right-2", "border-t-2 border-r-2"],
          ["bottom-2 left-2", "border-b-2 border-l-2"],
          ["bottom-2 right-2", "border-b-2 border-r-2"],
        ].map(([pos, b], i) => (
          <div
            key={i}
            className={cx("absolute w-5 h-5 border-[#0ff0c0]", pos, b)}
          />
        ))}

        {/* Status */}
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono tracking-wider text-[#0ff0c0]"
          style={{
            background: "rgba(15,240,192,.1)",
            border: "1px solid rgba(15,240,192,.25)",
          }}
        >
          <PulseDot size={6} />
          ANALYZING...
        </div>

      </div>


      {/* FLOATING CARDS */}

      {/* Brain card */}
      <motion.div
        className="absolute glass p-4 rounded-xl border border-[#ff4d6d]/30 w-52"
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{
          x: [0, 20, -10, 15, 0],
          y: [0, -15, 10, -20, 0],
          rotate: [0, 2, -2, 1, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        style={{ top: 20, right: -20 }}
      >
        <div className="text-xs text-white/40 font-mono mb-1">🧠 Brain MRI</div>
        <div className="text-[#ff4d6d] font-bold text-lg">Tumor Detected</div>
        <div className="text-white/40 text-xs mb-2">94.7% confidence</div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-[#ff4d6d]" style={{ width: "94%" }} />
        </div>
      </motion.div>


      {/* Bone card */}
      <motion.div
        className="absolute glass p-4 rounded-xl border border-[#ff8c42]/30 w-52"
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{
          x: [0, -15, 10, -20, 0],
          y: [0, 10, -15, 8, 0],
          rotate: [0, -2, 1, -1, 0]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        style={{ bottom: -10, right: -30 }}
      >
        <div className="text-xs text-white/40 font-mono mb-1">🦴 Bone Scan</div>
        <div className="text-[#ff8c42] font-bold text-lg">Fracture Found</div>
        <div className="text-white/40 text-xs mb-2">91.3% confidence</div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-[#ff8c42]" style={{ width: "91%" }} />
        </div>
      </motion.div>


      {/* Chest card */}
      <motion.div
        className="absolute glass p-4 rounded-xl border border-[#0ff0c0]/30 w-52"
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{
          x: [0, -10, 20, -5, 0],
          y: [0, -20, 10, -15, 0],
          rotate: [0, 1, -1, 2, 0]
        }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        style={{ bottom: -30, left: -30 }}
      >
        <div className="text-xs text-white/40 font-mono mb-1">🫁 Chest X-Ray</div>
        <div className="text-[#0ff0c0] font-bold text-lg">All Clear</div>
        <div className="text-white/40 text-xs mb-2">98.2% confidence</div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-[#0ff0c0]" style={{ width: "98%" }} />
        </div>
      </motion.div>

    </div>
  );
}


/* ── Step card ── */
function StepCard({ num, icon, title, desc, tags, highlight, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      whileHover={{ y: -6, scale: 1.02 }}
      className={cx(
        "relative rounded-2xl p-6 group cursor-default overflow-hidden",
        highlight ? "glass-bright" : "glass hover:border-white/10"
      )}
    >
      {highlight && (
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            background:
              "radial-gradient(ellipse at top right, rgba(15,240,192,.08), transparent 60%)",
          }}
        />
      )}

      <div className="relative z-10">
        <div
          className="font-['Instrument_Serif'] italic text-5xl leading-none mb-4"
          style={{
            color: highlight
              ? "rgba(15,240,192,.15)"
              : "rgba(255,255,255,.05)",
          }}
        >
          {num}
        </div>

        <div className="text-2xl mb-3">{icon}</div>

        <div className="font-bold text-base mb-2">{title}</div>

        <p className="text-sm text-white/50 leading-relaxed mb-4">{desc}</p>

        <div className="flex flex-wrap gap-1.5">
          {tags.map((t, i) => (
            <Tag key={i} color={highlight ? "cyan" : "default"}>
              {t}
            </Tag>
          ))}
        </div>
      </div>

      {highlight && (
        <div className="absolute top-3 right-3">
          <PulseDot />
        </div>
      )}
    </motion.div>
  );
}

/* ── Model panel ── */
const modelData = {
  tumor: {
    label: "BRAIN TUMOR DETECTION", icon: "🧠", file: "keras_model_tumor.h5",
    gatekeeper: "keras_gatekeeper_brain.h5",
    title: "Brain Tumor Detection",
    desc: "Detects tumors in brain MRI scans with sub-millimeter region activation. Trained across glioma, meningioma, and pituitary datasets — validated on 18,400+ annotated scans.",
    tags: ["MRI","Glioma","Meningioma","Pituitary"],
    tagColor: "pink", accentColor: "#ff4d6d",
    accuracy: 96.1, f1: 0.94, scans: "18,400+",
    gradient: "from-[#1a0818] to-[#0a1020]",
    blobColor: "rgba(255,77,109,.35)",
  },
  pneumonia: {
    label: "PNEUMONIA SCREENING", icon: "🫁", file: "keras_model_pneumonia.h5",
    gatekeeper: "keras_gatekeeper_lungs.h5",
    title: "Pneumonia Detection",
    desc: "Analyzes chest X-rays to detect bacterial and viral pneumonia with high sensitivity. Trained on NIH Chest X-Ray14 and Kaggle datasets — 15,000+ clinical scans.",
    tags: ["Chest X-Ray","Bacterial","Viral","NIH Dataset"],
    tagColor: "blue", accentColor: "#38bdf8",
    accuracy: 94.2, f1: 0.96, scans: "15,000+",
    gradient: "from-[#050e20] to-[#030c1a]",
    blobColor: "rgba(56,189,248,.3)",
  },
  fracture: {
    label: "FRACTURE ANALYSIS", icon: "🦴", file: "keras_model_fracture.h5",
    gatekeeper: "keras_gatekeeper_bone.h5",
    title: "Bone Fracture Detection",
    desc: "Detects fractures across diverse orthopedic regions in X-ray imagery. Multi-region coverage for upper and lower limbs — trained on 12,600+ clinical radiographs.",
    tags: ["X-Ray","Orthopedic","Multi-Region","Upper/Lower Limb"],
    tagColor: "orange", accentColor: "#ff8c42",
    accuracy: 95.8, f1: 0.95, scans: "12,600+",
    gradient: "from-[#150d00] to-[#0a0800]",
    blobColor: "rgba(255,140,66,.3)",
  },
};

function ModelPanel({ id }) {
  const m = modelData[id];

  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ scale: 1.01 }}
      className={cx(
        "flex rounded-2xl overflow-hidden border border-white/[.06] bg-gradient-to-br",
        m.gradient
      )}
    >
      {/* Left: visual */}
      <div className="relative flex-none w-64 lg:w-72 flex items-center justify-center p-8 overflow-hidden">

        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 50%, " + m.blobColor + " 0%, transparent 65%)",
          }}
        />

        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="relative w-44 h-44 rounded-2xl glass flex items-center justify-center overflow-hidden"
          style={{ border: `1px solid ${m.accentColor}30` }}
        >
          <span
            className="text-6xl"
            style={{ filter: "brightness(.4) sepia(1) saturate(4)" }}
          >
            {m.icon}
          </span>

          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              background: `radial-gradient(ellipse at 40% 55%, ${m.accentColor}50 0%, transparent 65%)`,
            }}
          />
        </motion.div>

        <div
          className="absolute bottom-4 left-4 right-4 glass rounded-xl p-3"
          style={{ border: `1px solid ${m.accentColor}20` }}
        >
          <div className="font-mono text-[9px] text-white/40 tracking-widest mb-0.5">
            ACTIVE MODEL
          </div>

          <div
            className="font-mono text-xs font-medium"
            style={{ color: m.accentColor }}
          >
            {m.file}
          </div>
        </div>
      </div>

      {/* Right: info */}
      <div className="flex-1 p-8">

        <div className="flex items-center gap-2 mb-3">
          <PulseDot color={m.accentColor} />
          <span className="font-mono text-[10px] tracking-widest text-white/40">
            {m.label}
          </span>
        </div>

        <h3 className="text-2xl font-bold mb-3">{m.title}</h3>

        <p className="text-sm text-white/55 leading-relaxed mb-5">
          {m.desc}
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {m.tags.map((t, i) => (
            <Tag key={i} color={m.tagColor}>{t}</Tag>
          ))}
        </div>

        <div className="flex gap-8 mb-5">
          {[["Accuracy", m.accuracy + "%"], ["F1 Score", m.f1], ["Scans Trained", m.scans]].map(([l, v]) => (
            <div key={l}>
              <div
                className="font-['Instrument_Serif'] italic text-2xl"
                style={{ color: m.accentColor }}
              >
                {v}
              </div>
              <div className="text-xs text-white/40 mt-0.5">{l}</div>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-xs text-white/40 mb-2">
            <span>Model Accuracy</span>
            <span style={{ color: m.accentColor }}>
              {m.accuracy}%
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-white/[.06] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${m.accuracy}%` }}
              transition={{ duration: 1 }}
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${m.accentColor}80, ${m.accentColor})`,
                boxShadow: `0 0 8px ${m.accentColor}60`,
              }}
            />
          </div>
        </div>

        <div className="text-xs text-white/35 font-mono">
          Gatekeeper:{" "}
          <span className="text-white/60">{m.gatekeeper}</span>
        </div>

      </div>
    </motion.div>
  );
}

function HomePage({ setPage }) {
  const [activeModel, setActiveModel] = useState("tumor");
  const modelKeys = ["tumor", "pneumonia", "fracture"];
  const modelLabels = { tumor: "Brain Tumor Detection", pneumonia: "Pneumonia Screening", fracture: "Fracture Analysis" };
  const accentColors = { tumor: "#ff4d6d", pneumonia: "#38bdf8", fracture: "#ff8c42" };

  return (
    <div className="noise relative">
      {/* ── Ambient background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-[.04]" style={{ background: "radial-gradient(#0ff0c0, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full opacity-[.03]" style={{ background: "radial-gradient(#38bdf8, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* ── Hero ── */}
      <MotionBlock>
        <section className="relative py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <Badge glow>AI MEDICAL DIAGNOSTICS · V4.0</Badge>

                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="font-[var(--font-instrument-serif)] text-[72px] xl:text-[84px] leading-[1.05] tracking-tight mb-6 text-[#d9e1ea]"
                >
                  Diagnose with <br/>

                  <em className="hero-gradient italic">
                    Precision.
                  </em>

                  <br/>

                  Act with{" "}
                  <em className="hero-gradient italic">
                    Confidence.
                  </em>

                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="text-[#94a3b8] text-lg leading-relaxed max-w-md mb-8"
                >
                  Upload any medical scan — SPECTRA's multi-model AI pipeline instantly
                  identifies bone fractures, pneumonia, and brain tumors with
                  clinical-grade accuracy.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="flex flex-wrap gap-4"
                >
                  <motion.button
                    onClick={() => setPage("diagnostic")}
                    whileHover={{ y: -4, scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="flex items-center gap-2.5 px-7 py-3.5 rounded-full font-bold text-[#050b14] text-sm"
                    style={{
                      background: "linear-gradient(135deg, #0ff0c0, #38bdf8)",
                      boxShadow: "0 0 30px #0ff0c050",
                    }}
                  >
                    Start Diagnosis <span>→</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      document
                        .getElementById("how-it-works")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="px-7 py-3.5 rounded-full font-medium text-sm text-white/70 glass border border-white/10"
                  >
                    See How It Works
                  </motion.button>
                </motion.div>
              </div>
              <motion.div
                className="flex justify-center"
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.8,
                  delay: 0.35,
                  ease: [0.22, 1, 0.36, 1], // cinematic ease
                }}
              >
                <HeroOrb />
              </motion.div>
            </div>
          </div>
        </section>
      </MotionBlock>

      {/* ── Ticker ── */}
      <Ticker />

      {/* ── Stats ── */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-3 divide-x divide-white/[.05] border border-white/[.05] rounded-2xl overflow-hidden glass">
            {[["97.4%", "Average Model Accuracy"], ["3", "Specialist AI Models"], ["<2s", "Inference Time"]].map(([val, label], i) => (
              
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                whileHover={{ y: -6 }}
                className="py-10 px-12 text-center"
              >

                <div
                  className="font-['Instrument_Serif'] italic text-5xl mb-2"
                  style={{
                    background: "linear-gradient(135deg, #0ff0c0, #38bdf8)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {val}
                </div>

                <div className="text-sm text-white/40">
                  {label}
                </div>

              </motion.div>

            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="font-mono text-[11px] tracking-widest text-[#0ff0c0]/70 mb-4">PIPELINE ARCHITECTURE</div>
          <h2 className="font-['Instrument_Serif'] text-5xl mb-4">How <em className="shimmer-text">SPECTRA</em> Works</h2>
          <p className="text-white/50 max-w-xl mx-auto text-base leading-relaxed">A two-stage AI pipeline — gatekeeper classification followed by specialist inference — ensures every scan reaches the right model.</p>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StepCard num="01" icon="⬆️" title="Upload Your Scan" desc="Drag and drop any X-ray, MRI, or CT scan. SPECTRA accepts JPEG, PNG, WebP up to 5MB." tags={["Secure","Encrypted","HIPAA-aware"]} delay={0.05} />
          <StepCard num="02" icon="🔀" title="Gatekeeper Pipeline" desc="Three parallel Keras models classify your image as bone, lung, or brain — routing to the correct specialist." tags={["bone.h5","brain.h5","lungs.h5"]} delay={0.15} />
          <StepCard num="03" icon="🔬" title="Specialist Diagnosis" desc="The specialist model runs deep inference — detecting fractures, pneumonia, or tumors with per-class scores." tags={["fracture","pneumonia","tumor"]} delay={0.25} />
          <StepCard num="04" icon="📊" title="Heatmap & Report" desc="Interactive Grad-CAM overlays highlight exact regions influencing the diagnosis. Download for clinical review." tags={["Grad-CAM","Shareable"]} highlight delay={0.35} />
        </div>
      </section>

      {/* ── Three Models ── */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
            <div>
              <div className="font-mono text-[11px] tracking-widest text-[#0ff0c0]/70 mb-3">DIAGNOSTIC MODULES</div>
              <h2 className="font-['Instrument_Serif'] text-5xl">Three Specialist <em className="italic" style={{ background: "linear-gradient(135deg, #38bdf8, #0ff0c0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Models</em></h2>
            </div>
            <p className="text-white/45 text-sm max-w-sm leading-relaxed">Each module is independently trained and validated on clinical datasets, then orchestrated by the gatekeeper pipeline.</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {modelKeys.map(k => (
              <motion.button
                key={k}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveModel(k)}
                className="px-5 py-2 rounded-full text-sm font-semibold border"
                style={activeModel === k ? {
                  background: `${accentColors[k]}20`,
                  color: accentColors[k],
                  borderColor: `${accentColors[k]}50`,
                  boxShadow: `0 0 20px ${accentColors[k]}30`
                } : {
                  background: "transparent",
                  color: "rgba(255,255,255,.4)",
                  borderColor: "rgba(255,255,255,.08)"
                }}
              >
                {modelLabels[k]}
              </motion.button>
            ))}
          </div>

          <ModelPanel id={activeModel} />
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[.05] py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base" style={{ background: "linear-gradient(135deg, #0ff0c0, #0066ff)" }}>👁</div>
              <span className="font-['DM_Mono'] font-medium tracking-widest text-sm">SPECTRA</span>
            </div>
            <div className="flex gap-6">
              {["Home","Diagnostic Tool","Results","Privacy","Terms"].map(l => (
                <span key={l} className="text-sm text-white/40 hover:text-white/70 cursor-pointer transition-colors"
                  onClick={() => l === "Home" ? setPage("home") : l === "Diagnostic Tool" ? setPage("diagnostic") : l === "Results" ? setPage("results") : null}>
                  {l}
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              {["T","G","L"].map(s => (
                <div key={s} className="w-9 h-9 rounded-full glass border border-white/10 flex items-center justify-center text-xs font-bold text-white/40 hover:text-white/70 cursor-pointer transition-colors">{s}</div>
              ))}
            </div>
          </div>
          <div className="text-center text-xs text-white/25 leading-relaxed">
            © 2026 SPECTRA Medical AI · SPECTRA is an AI-assisted diagnostic tool for research and screening only. All diagnoses must be confirmed by a licensed medical professional.
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ═══════════════════════  DIAGNOSTIC TOOL  ══════════════════════════ */

function PipelineStep({ icon, label, file, status }) {
  const stMap = {
    standby: {
      badge: "STANDBY",
      cls: "glass border-white/[.06]",
      badgeCls: "bg-white/5 text-white/30 border-white/10"
    },
    active: {
      badge: "ANALYZING",
      cls: "glass-bright border-[#0ff0c0]/20",
      badgeCls: "bg-[#0ff0c0]/10 text-[#0ff0c0] border-[#0ff0c0]/30"
    },
    done: {
      badge: "SELECTED",
      cls: "bg-emerald-500/[.06] border-emerald-400/20",
      badgeCls: "bg-emerald-500/10 text-emerald-400 border-emerald-400/30"
    },
  };

  const s = stMap[status] || stMap.standby;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: status === "active" ? 1.02 : 1
      }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -3 }}
      className={cx(
        "flex items-center gap-3 p-4 rounded-xl border transition-all duration-500",
        s.cls
      )}
    >
      <motion.span
        className="text-xl flex-none"
        animate={
          status === "active"
            ? { scale: [1, 1.15, 1] }
            : { scale: 1 }
        }
        transition={
          status === "active"
            ? { repeat: Infinity, duration: 1.2 }
            : {}
        }
      >
        {icon}
      </motion.span>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate">{label}</div>
        <div className="text-xs font-mono text-white/35 truncate">{file}</div>
      </div>

      <span
        className={cx(
          "flex-none px-2.5 py-1 rounded-md border text-[10px] font-mono tracking-wider",
          s.badgeCls
        )}
      >
        {s.badge}
      </span>
    </motion.div>
  );
}

function DiagnosticPage({ setPage, onResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [heatmap, setHeatmap] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [steps, setSteps] = useState({ bone: "standby", brain: "standby", lung: "standby" });
  const [pipeStatus, setPipeStatus] = useState("READY");
  const [pipeSubtitle, setPipeSubtitle] = useState("Upload a scan to begin the diagnostic pipeline");
  const [classResult, setClassResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const fileRef = useRef();

  const processFile = useCallback((f) => {
    if (!f.type.startsWith("image/")) { setError("Please upload an image file."); return; }
    if (f.size > 5 * 1024 * 1024) { setError("File too large. Max 5MB."); return; }
    setError(""); setFile(f);
    setPreview(URL.createObjectURL(f));
    setSteps({ bone: "standby", brain: "standby", lung: "standby" });
    setPipeStatus("READY"); setPipeSubtitle("Upload a scan to begin the diagnostic pipeline");
    setClassResult(null);
  }, []);

  const animatePipeline = useCallback((organType) => {
    return new Promise(resolve => {
      const keys = ["bone", "brain", "lung"];
      let i = 0;
      setPipeStatus("RUNNING"); setPipeSubtitle("Running gatekeeper classification...");
      const run = () => {
        if (i >= keys.length) { setTimeout(resolve, 300); return; }
        const k = keys[i];
        setSteps(p => ({ ...p, [k]: "active" }));
        setProgress(((i + 1) / 3) * 70);
        setTimeout(() => {
          setSteps(p => ({ ...p, [k]: k === organType ? "done" : "standby" }));
          i++; setTimeout(run, 200);
        }, 700);
      };
      run();
    });
  }, []);

  const run = useCallback(async () => {
    if (!file) return;
    setLoading(true); setError(""); setProgress(5);
    const fd = new FormData();
    fd.append("image", file);
    fd.append("heatmap", heatmap ? "true" : "false");
    try {
      setPipeStatus("RUNNING"); setPipeSubtitle("Connecting to SPECTRA backend...");
      const res = await fetch(`${API_BASE}/api/diagnose`, { method: "POST", body: fd });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || `Server ${res.status}`); }
      const data = await res.json();
      setProgress(40);
      await animatePipeline(data.scan_type);
      setProgress(100);
      setPipeStatus("DONE"); setPipeSubtitle("Analysis complete — review your results");
      setClassResult(data.scan_type.toUpperCase() + " SCAN DETECTED");
      onResult({ ...data, originalImageURL: preview });
    } catch (e) {
      setError(e.message); setPipeStatus("READY"); setPipeSubtitle("Upload a scan to begin the diagnostic pipeline");
      setSteps({ bone: "standby", brain: "standby", lung: "standby" });
    } finally { setLoading(false); }
  }, [file, heatmap, preview, animatePipeline, onResult]);

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0]; if (f) processFile(f);
  }, [processFile]);

  const statusColors = { READY: "text-white/40", RUNNING: "text-[#0ff0c0]", DONE: "text-emerald-400" };

  return (
    <div className="noise relative min-h-screen pt-24">
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="mb-10">
          <Badge glow>DIAGNOSTIC TOOL</Badge>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-['Instrument_Serif'] text-5xl xl:text-6xl mb-3"
          >
            Medical Scan <em className="italic shimmer-text">Analysis</em>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/50"
          >Upload your scan and SPECTRA's gatekeeper pipeline will automatically classify and route it to the correct specialist model.</motion.p>
        </div>

        {/* Model status chips */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            ["Gatekeeper", "#0ff0c0", "Online"],
            ["Bone Model", "#ff8c42", "Ready"],
            ["Brain Model", "#ff4d6d", "Ready"],
            ["Lung Model", "#38bdf8", "Ready"]
          ].map(([l, c, s], i) => (

            <motion.div
              key={l}
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.45 }}
              whileHover={{ y: -4, scale: 1.03 }}
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl glass border border-white/[.06] text-xs"
              style={{ boxShadow: `0 0 0px ${c}` }}
            >
              <PulseDot color={c} size={7} />

              <span className="text-white/50">
                {l}
              </span>

              <span
                className="font-semibold"
                style={{ color: c }}
              >
                {s}
              </span>

            </motion.div>

          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_1.3fr] gap-6">
          {/* Upload zone */}
          <div className="flex flex-col gap-4">
            <div
              className={cx("relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden",
                dragging ? "border-[#0ff0c0] bg-[#0ff0c0]/[.04]" : file ? "border-white/10 bg-white/[.02]" : "border-white/10 hover:border-[#0ff0c0]/40 hover:bg-[#0ff0c0]/[.02]"
              )}
              style={{ minHeight: 360 }}
              onClick={() => !file && fileRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && processFile(e.target.files[0])} />

              {!file ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center" style={{ minHeight: 360 }}>
                  <div className="w-16 h-16 rounded-2xl glass-bright flex items-center justify-center text-2xl mb-5 transition-all duration-300"
                    style={{ border: "1px solid rgba(15,240,192,.2)", boxShadow: dragging ? "0 0 30px #0ff0c040" : "none" }}>
                    ☁️
                  </div>
                  <div className="font-bold text-lg mb-2">Upload Medical Scan</div>
                  <p className="text-sm text-white/45 leading-relaxed max-w-xs">Drag & drop an X-ray, MRI, or CT scan image, or click to browse your files</p>
                  <div className="flex gap-2 mt-5 flex-wrap justify-center">
                    {["JPEG","PNG","WebP","Max 5MB"].map(f => <Tag key={f}>{f}</Tag>)}
                  </div>
                  <div className="flex items-center gap-2 mt-5 text-xs text-white/30">
                    <span>✅</span> Images are processed securely. Nothing is stored permanently.
                  </div>
                </div>
              ) : (
                <div className="p-4">
                  <div className="relative rounded-xl overflow-hidden mb-3" style={{ height: 240 }}>
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(5,11,20,.8), transparent 50%)" }} />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <Tag color="cyan">SCAN LOADED</Tag>
                      <button className="w-7 h-7 rounded-full glass border border-white/20 flex items-center justify-center text-xs text-white/50 hover:text-[#ff4d6d] transition-colors"
                        onClick={e => { e.stopPropagation(); setFile(null); setPreview(null); setSteps({bone:"standby",brain:"standby",lung:"standby"}); setPipeStatus("READY"); setPipeSubtitle("Upload a scan to begin the diagnostic pipeline"); setClassResult(null); }}>
                        ✕
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl glass border-white/[.06]">
                    <div>
                      <div className="text-sm font-medium truncate max-w-[200px]">{file.name}</div>
                      <div className="text-xs text-white/40 font-mono">{(file.size / 1024).toFixed(1)} KB</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: "rgba(15,240,192,.1)" }}>📋</div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3.5 rounded-xl text-sm text-[#ff4d6d]" style={{ background: "rgba(255,77,109,.08)", border: "1px solid rgba(255,77,109,.25)" }}>
                ⚠ {error}
              </div>
            )}

            {/* Sample scans */}
            <div>
              <div className="font-mono text-[10px] tracking-widest text-white/30 mb-3">OR TRY A SAMPLE SCAN</div>
              <div className="flex gap-3">
                {[["brain","🧠","Brain","from-[#1a0818] to-[#0a1020]"],["lung","🫁","Lung","from-[#050e20] to-[#030c1a]"],["bone","🦴","Bone","from-[#150d00] to-[#0a0800]"]].map(([type, icon, label, grad]) => (
                  <motion.button key={type} whileHover={{ y: -4, scale: 1.03 }} whileTap={{ scale: 0.95 }} onClick={() => {
                    const c = document.createElement("canvas"); c.width = c.height = 224;
                    const ctx = c.getContext("2d");
                    const g = ctx.createRadialGradient(112,112,10,112,112,112);
                    const cols = { brain: ["#2a1040","#0a0818"], lung: ["#0a3060","#030c1a"], bone: ["#3a2800","#150d00"] };
                    g.addColorStop(0, cols[type][0]); g.addColorStop(1, cols[type][1]);
                    ctx.fillStyle = g; ctx.fillRect(0,0,224,224);
                    for (let i=0;i<3000;i++) { ctx.fillStyle=`rgba(255,255,255,${Math.random()*.12})`; ctx.fillRect(Math.random()*224,Math.random()*224,Math.random()*2+.5,Math.random()*2+.5); }
                    c.toBlob(blob => processFile(new File([blob], `sample_${type}.png`, { type:"image/png" })));
                  }}
                    className={cx("flex-1 rounded-xl overflow-hidden border border-white/[.06] hover:border-white/20 transition-all duration-200 bg-gradient-to-br", grad)}>
                    <div className="h-16 flex items-center justify-center text-3xl opacity-60">{icon}</div>
                    <div className="py-1.5 text-center font-mono text-[10px] tracking-widest text-white/50">{label}</div>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          {/* Pipeline panel */}
          <div className="glass rounded-2xl p-6 border-white/[.06]">
            <div className="flex items-center justify-between mb-1">
              <div className="font-bold text-lg">Analysis Pipeline</div>
              <div className={cx("font-mono text-xs tracking-wider px-3 py-1.5 rounded-lg border", {
                READY: "text-white/40 bg-white/[.04] border-white/10",
                RUNNING: "text-[#0ff0c0] bg-[#0ff0c0]/10 border-[#0ff0c0]/30",
                DONE: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
              }[pipeStatus])}>
                {pipeStatus}
              </div>
            </div>
            <p className="text-sm text-white/40 mb-6">{pipeSubtitle}</p>

            <div className="flex flex-col gap-2.5 mb-5">
              {[["bone","🦴","Bone Gatekeeper","keras_gatekeeper_bone.h5"],["brain","🧠","Brain Gatekeeper","keras_gatekeeper_brain.h5"],["lung","🫁","Lung Gatekeeper","keras_gatekeeper_lungs.h5"]].map(([k,icon,label,file]) => (
                <PipelineStep key={k} icon={icon} label={label} file={file} status={steps[k]} />
              ))}
            </div>

            {/* Progress bar */}
            {loading && (
              <div className="mb-4 p-3 rounded-xl glass-bright">
                <div className="flex items-center gap-2 mb-2 text-xs text-[#0ff0c0]">
                  <div className="w-3 h-3 rounded-full border-2 border-[#0ff0c0]/30 border-t-[#0ff0c0]" style={{ animation: "spin-slow .6s linear infinite" }} />
                  Running inference...
                </div>
                <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#0ff0c0] to-[#38bdf8]"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                    style={{ width: `${progress}%`, boxShadow: "0 0 8px #0ff0c060" }} />
                </div>
              </div>
            )}

            {/* Classification result */}
            {classResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="mb-5 p-4 rounded-xl flex items-center gap-3"
                style={{ background: "rgba(74,222,128,.07)", border: "1px solid rgba(74,222,128,.25)" }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-none" style={{ background: "rgba(74,222,128,.15)" }}>✓</div>
                <div>
                  <div className="text-xs text-white/40 mb-0.5">Classification Result</div>
                  <div className="font-mono text-sm font-bold text-emerald-400 tracking-wide">{classResult}</div>
                </div>
              </motion.div>
            )}

            {/* Heatmap toggle */}
            <motion.div
              whileHover={{ y: -2 }}
              className="flex items-center gap-3 p-4 rounded-xl glass border border-white/[.06] mb-5"
            >
              <button
                onClick={() => setHeatmap(h => !h)}
                className="relative w-11 h-6 rounded-full flex-none"
                style={{
                  background: heatmap
                    ? "linear-gradient(135deg, #0ff0c0, #38bdf8)"
                    : "rgba(255,255,255,.1)"
                }}
              >
                <motion.div
                  animate={{ left: heatmap ? 22 : 2 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                />
              </button>

              <div className="flex-1">
                <div className="text-sm font-medium">
                  Generate Grad-CAM Heatmap
                </div>

                <div className="text-xs text-white/35 mt-0.5">
                  Visualize regions influencing the diagnosis
                </div>
              </div>
            </motion.div>


            <motion.button
              disabled={!file || loading}
              onClick={classResult ? () => setPage("results") : run}
              whileHover={file && !loading ? { y: -3, scale: 1.02 } : {}}
              whileTap={file && !loading ? { scale: 0.96 } : {}}
              transition={{ type: "spring", stiffness: 260 }}
              className={cx(
                "w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5",
                !file || loading
                  ? "bg-white/[.06] text-white/30 cursor-not-allowed"
                  : "text-[#050b14]"
              )}
              style={
                file && !loading
                  ? {
                      background: "linear-gradient(135deg, #0ff0c0, #38bdf8)",
                      boxShadow: "0 0 30px #0ff0c040"
                    }
                  : {}
              }
            >
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
                    className="w-4 h-4 rounded-full border-2 border-[#050b14]/30 border-t-[#050b14]"
                  />
                  Analyzing...
                </>
              ) : classResult ? (
                "✓ View Results →"
              ) : !file ? (
                "Upload a scan to begin"
              ) : (
                "🔬 Run AI Diagnosis"
              )}
            </motion.button>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 rounded-2xl flex gap-3 items-start" style={{ background: "rgba(255,140,66,.04)", border: "1px solid rgba(255,140,66,.2)" }}>
          <span className="text-xl flex-none">⚠️</span>
          <p className="text-sm text-white/50 leading-relaxed">
            <strong className="text-[#ff8c42]">Clinical Disclaimer:</strong> SPECTRA is an AI-assisted screening tool. Results are probabilistic and intended to support — not replace — clinical evaluation by a licensed radiologist or physician. Always confirm findings with appropriate clinical workup.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════  RESULTS PAGE  ══════════════════════════ */

function ResultsPage({ result, setPage }) {
  const [showHeatmap, setShowHeatmap] = useState(false);

  if (!result) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center gap-6 text-center px-6">

        <motion.div
          initial={{ opacity: 0, scale: .8 }}
          animate={{ opacity: .2, scale: 1 }}
          transition={{ duration: .5 }}
          className="text-6xl"
        >
          🔬
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-['Instrument_Serif'] text-4xl"
        >
          No diagnosis yet
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: .1 }}
          className="text-white/40 max-w-sm"
        >
          Upload and analyze a scan to see results here.
        </motion.p>

        <motion.button
          whileHover={{ y: -3, scale: 1.03 }}
          whileTap={{ scale: .96 }}
          onClick={() => setPage("diagnostic")}
          className="px-7 py-3.5 rounded-full font-bold text-sm text-[#050b14] mt-2"
          style={{
            background: "linear-gradient(135deg, #0ff0c0, #38bdf8)",
            boxShadow: "0 0 25px #0ff0c050"
          }}
        >
          Go to Diagnostic Tool →
        </motion.button>

      </div>
    );
  }

  const { scan_type, verdict, positive, confidence, classes, heatmap, originalImageURL } = result;
  const heatmapURL = heatmap ? `data:image/png;base64,${heatmap}` : null;
  const accentColor = positive ? "#ff4d6d" : "#0ff0c0";
  const scanLabels = { bone: "BONE FRACTURE ANALYSIS", brain: "BRAIN TUMOR ANALYSIS", lung: "PNEUMONIA SCREENING" };
  const gkConf = { bone: 15, brain: 15, lung: 15 };
  if (scan_type) gkConf[scan_type] = 85;

  return (
    <div className="noise relative min-h-screen pt-24">
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-xs text-white/35 mb-8 font-mono"
        >
          {[["home","Home"],["diagnostic","Diagnostic Tool"]].map(([p,l]) => (
            <React.Fragment key={p}>
              <span
                className="hover:text-white/60 cursor-pointer transition-colors"
                onClick={() => setPage(p)}
              >
                {l}
              </span>
              <span className="opacity-40">/</span>
            </React.Fragment>
          ))}
          <span className="text-white/70">Results</span>
        </motion.div>

        <Badge glow>DIAGNOSTIC RESULTS</Badge>

        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .5 }}
          className="font-['Instrument_Serif'] text-5xl xl:text-6xl mb-2"
        >
          Analysis <em className="italic shimmer-text">Complete</em>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: .1 }}
          className="text-white/45 mb-10"
        >
          Review your AI-generated findings, explore the Grad-CAM heatmap, and download a clinical summary report.
        </motion.p>

        {/* Verdict hero card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: .97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: .5 }}
          className="relative rounded-3xl p-8 mb-8 overflow-hidden border"
          style={{
            borderColor: `${accentColor}25`,
            background: `linear-gradient(135deg, ${accentColor}08, rgba(5,11,20,.95))`
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 20% 50%, ${accentColor}10, transparent 60%)`
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-8">

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 mb-4">
                <PulseDot color={accentColor} />
                <span className="font-mono text-[11px] tracking-widest text-white/40">
                  {scanLabels[scan_type] || scan_type?.toUpperCase()}
                </span>
              </div>

              <div
                className="font-['Instrument_Serif'] italic text-5xl xl:text-6xl mb-4"
                style={{ color: accentColor }}
              >
                {verdict}
              </div>

              <p className="text-white/55 text-sm leading-relaxed max-w-lg">
                {positive
                  ? "SPECTRA's specialist model has identified significant imaging features consistent with the indicated pathology. Please consult a licensed radiologist or physician to confirm these findings."
                  : "SPECTRA's specialist model found no significant evidence of pathology in this scan. The image patterns are consistent with normal anatomy. Routine follow-up per clinical protocol is advised."}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: .9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: .2 }}
              className="flex flex-col items-center gap-4"
            >
              <ConfidenceRing value={confidence} positive={positive} />

              <div
                className="px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 border"
                style={
                  positive
                    ? { background: "rgba(255,77,109,.12)", color: "#ff4d6d", borderColor: "rgba(255,77,109,.3)" }
                    : { background: "rgba(15,240,192,.1)", color: "#0ff0c0", borderColor: "rgba(15,240,192,.3)" }
                }
              >
                {positive ? "⚠ POSITIVE" : "✓ NEGATIVE"}
              </div>
            </motion.div>

          </div>
        </motion.div>

{/* Main grid */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
  className="grid lg:grid-cols-[1.2fr_1fr] gap-6 mb-6"
>

  {/* Scan viewer */}
  <div className="glass rounded-2xl border-white/[.06] overflow-hidden">

    <div className="flex items-center justify-between p-5 border-b border-white/[.05]">
      <div className="font-mono text-xs tracking-widest text-white/50">
        SCAN VIEWER
      </div>

      {heatmapURL && (
        <motion.button
          whileHover={{ y: -2, scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowHeatmap(h => !h)}
          className={cx(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border",
            showHeatmap
              ? "text-[#0ff0c0] border-[#0ff0c0]/30 bg-[#0ff0c0]/10"
              : "text-white/50 border-white/10 hover:border-white/20 hover:text-white/70"
          )}
        >
          👁 {showHeatmap ? "Show Original" : "Show Heatmap"}
        </motion.button>
      )}
    </div>

    <div
      className="relative bg-[#030810] flex items-center justify-center"
      style={{ minHeight: 300 }}
    >

      {originalImageURL ? (
        <AnimatePresence mode="wait">
          <motion.img
            key={showHeatmap ? "heatmap" : "original"}
            src={showHeatmap && heatmapURL ? heatmapURL : originalImageURL}
            alt="Scan"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full h-auto max-h-80 object-contain"
          />
        </AnimatePresence>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          className="text-5xl py-16"
        >
          🔬
        </motion.div>
      )}

      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full font-mono text-[10px] tracking-widest text-[#0ff0c0]"
        style={{
          background: "rgba(15,240,192,.1)",
          border: "1px solid rgba(15,240,192,.2)"
        }}
      >
        {scan_type?.toUpperCase()} · AI ANALYZED
      </div>

    </div>
  </div>


  {/* Confidence + gatekeeper */}
  <div className="flex flex-col gap-4">

    <div className="glass rounded-2xl border-white/[.06] p-6">
      <div className="font-mono text-[10px] tracking-widest text-white/35 mb-5">
        CONFIDENCE BREAKDOWN
      </div>

      {classes?.map((cls, i) => (
        <ConfidenceBar
          key={cls.label}
          label={cls.label}
          value={cls.confidence}
          color={
            i === 0
              ? positive
                ? "#ff4d6d"
                : "#0ff0c0"
              : "rgba(255,255,255,.3)"
          }
          delay={i * 200}
        />
      ))}
    </div>


    <div className="glass rounded-2xl border-white/[.06] p-6">
      <div className="font-mono text-[10px] tracking-widest text-white/35 mb-5">
        GATEKEEPER PIPELINE
      </div>

      {[["bone","🦴","Bone Gatekeeper"],["brain","🧠","Brain Gatekeeper"],["lung","🫁","Lung Gatekeeper"]]
      .map(([k, icon, label], i) => {

        const isSelected = k === scan_type;
        const conf = gkConf[k];

        return (
          <motion.div
            key={k}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-3 py-3 border-b border-white/[.04] last:border-0"
          >

            <span className="text-lg">{icon}</span>

            <span
              className={cx(
                "text-sm flex-1",
                isSelected
                  ? "text-[#0ff0c0] font-semibold"
                  : "text-white/50"
              )}
            >
              {label}
            </span>

            <div className="w-24 h-1.5 rounded-full bg-white/[.06] overflow-hidden">

              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${conf}%` }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full"
                style={{
                  background: isSelected
                    ? "linear-gradient(90deg, #0ff0c0, #38bdf8)"
                    : "rgba(255,255,255,.15)",
                  boxShadow: isSelected
                    ? "0 0 6px #0ff0c060"
                    : "none"
                }}
              />

            </div>

            <span
              className={cx(
                "font-mono text-xs min-w-[36px] text-right",
                isSelected
                  ? "text-[#0ff0c0]"
                  : "text-white/30"
              )}
            >
              {conf}%
            </span>

          </motion.div>
        );

      })}
    </div>

  </div>

</motion.div>

<motion.button
  whileHover={{ y: -3, scale: 1.02 }}
  whileTap={{ scale: 0.96 }}
  onClick={() => setPage("diagnostic")}
  className="w-full py-4 rounded-2xl font-bold text-sm text-[#0ff0c0] border border-[#0ff0c0]/20 flex items-center justify-center gap-2"
>
  + Run New Diagnosis
</motion.button>

      </div>
    </div>
  );
}

function AmbientBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">

      {/* Glow blob 1 */}
      <motion.div
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full opacity-20 blur-3xl"
        style={{
          background: "radial-gradient(circle, #0ff0c0 0%, transparent 70%)"
        }}
      />

      {/* Glow blob 2 */}
      <motion.div
        animate={{ x: [0, -50, 20, 0], y: [0, 30, -20, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full opacity-20 blur-3xl"
        style={{
          background: "radial-gradient(circle, #38bdf8 0%, transparent 70%)"
        }}
      />

      {/* subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

    </div>
  );
}



/* ═══════════════════════  APP ROOT  ══════════════════════════ */
export default function App() {
  const [page, setPage] = useState("home");
  const [result, setResult] = useState(null);

  const handleResult = useCallback((data) => {
    setResult(data);
  }, []);

  const handleSetPage = useCallback((p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <>
      <AmbientBackground />

      <Nav page={page} setPage={handleSetPage} />

      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {page === "home" && <HomePage setPage={handleSetPage} />}
          {page === "diagnostic" && (
            <DiagnosticPage
              setPage={handleSetPage}
              onResult={handleResult}
            />
          )}
          {page === "results" && (
            <ResultsPage
              result={result}
              setPage={handleSetPage}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}