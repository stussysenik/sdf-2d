import React, { useEffect, useRef, useState } from "react";
import { createSdfStage } from "../pixi/create-sdf-stage.js";

const metricDefaults = [
  { label: "blend radius", value: "0.14", tone: "lime" },
  { label: "pointer lock", value: "46 ms", tone: "ice" },
  { label: "field memory", value: "stateless", tone: "ember" }
];

const modeOptions = [
  { id: "pulse", label: "Pulse" },
  { id: "drift", label: "Drift" },
  { id: "orbit", label: "Orbit" }
];

const h = React.createElement;

function metricNode(metric) {
  return h(
    "div",
    { className: "viewport-metric", key: metric.label },
    h("span", { className: "viewport-metric-label" }, metric.label),
    h(
      "strong",
      {
        className: "viewport-metric-value",
        "data-tone": metric.tone
      },
      metric.value
    )
  );
}

export default function SdfViewport({
  label = "Pixi field",
  caption = "A Zig-backed signed distance field with pointer-reactive contour drift.",
  metrics = metricDefaults,
  wasmUrl = "/wasm/sdf.wasm",
  mode: controlledMode,
  intensity: controlledIntensity,
  softness: controlledSoftness,
  bloom: controlledBloom,
  onModeChange,
  onIntensityChange,
  onSoftnessChange,
  onBloomChange
}) {
  const mountRef = useRef(null);
  const stageRef = useRef(null);

  const [localMode, setLocalMode] = useState("pulse");
  const [localIntensity, setLocalIntensity] = useState(0.66);
  const [localSoftness, setLocalSoftness] = useState(0.42);
  const [localBloom, setLocalBloom] = useState(0.58);

  const mode = controlledMode ?? localMode;
  const intensity = controlledIntensity ?? localIntensity;
  const softness = controlledSoftness ?? localSoftness;
  const bloom = controlledBloom ?? localBloom;

  const handleModeChange = (val) => {
    if (onModeChange) onModeChange(val);
    else setLocalMode(val);
  };

  const handleIntensityChange = (val) => {
    if (onIntensityChange) onIntensityChange(val);
    else setLocalIntensity(val);
  };

  const handleSoftnessChange = (val) => {
    if (onSoftnessChange) onSoftnessChange(val);
    else setLocalSoftness(val);
  };

  const handleBloomChange = (val) => {
    if (onBloomChange) onBloomChange(val);
    else setLocalBloom(val);
  };

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      if (!mountRef.current) {
        return;
      }

      const stage = await createSdfStage(mountRef.current, {
        wasmUrl,
        controls: {
          mode,
          intensity,
          softness,
          bloom
        }
      });

      if (cancelled) {
        stage.destroy();
        return;
      }

      stageRef.current = stage;
    }

    boot();

    return () => {
      cancelled = true;
      if (stageRef.current) {
        stageRef.current.destroy();
        stageRef.current = null;
      }
    };
  }, [wasmUrl]);

  useEffect(() => {
    stageRef.current?.setControls({ mode, intensity, softness, bloom });
  }, [mode, intensity, softness, bloom]);

  return h(
    "section",
    { className: "viewport-panel" },
    h(
      "div",
      { className: "viewport-header" },
      h(
        "div",
        { className: "viewport-copy" },
        h("p", { className: "viewport-label" }, label),
        h("p", { className: "viewport-caption" }, caption)
      ),
      h(
        "div",
        { className: "viewport-metrics" },
        metrics.map(metricNode)
      )
    ),
    h(
      "div",
      { className: "viewport-stage" },
      h("div", { className: "viewport-stage-inner", ref: mountRef }),
      h(
        "div",
        { className: "viewport-hud", "aria-hidden": "true" },
        h("span", { key: "pointer" }, "pointer-reactive"),
        h("span", { key: "zig" }, "zig wasm"),
        h("span", { key: "pixi" }, "pixi fragment field")
      )
    ),
    h(
      "div",
      { className: "viewport-controls" },
      h(
        "div",
        { className: "viewport-mode-row" },
        modeOptions.map((option) =>
          h(
            "button",
            {
              key: option.id,
              type: "button",
              className: "mode-pill",
              "data-active": option.id === mode,
              onClick: () => handleModeChange(option.id)
            },
            option.label
          )
        )
      ),
      h(
        "label",
        { className: "range-row" },
        h("span", null, "blend energy"),
        h("input", {
          type: "range",
          min: "0.25",
          max: "1",
          step: "0.01",
          value: intensity,
          onChange: (event) => handleIntensityChange(Number(event.target.value))
        })
      ),
      h(
        "label",
        { className: "range-row" },
        h("span", null, "edge softness"),
        h("input", {
          type: "range",
          min: "0.1",
          max: "0.95",
          step: "0.01",
          value: softness,
          onChange: (event) => handleSoftnessChange(Number(event.target.value))
        })
      ),
      h(
        "label",
        { className: "range-row" },
        h("span", null, "glow reserve"),
        h("input", {
          type: "range",
          min: "0.1",
          max: "0.95",
          step: "0.01",
          value: bloom,
          onChange: (event) => handleBloomChange(Number(event.target.value))
        })
      )
    )
  );
}
