import { Application, Filter, Graphics, Sprite, Texture } from "pixi.js";
import { loadSdfRuntime } from "../wasm/sdf-runtime.js";

const fragmentShader = `
precision mediump float;

varying vec2 vTextureCoord;

uniform vec4 inputSize;
uniform float uAspect;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPulse;
uniform float uMix;
uniform float uSoftness;
uniform float uBloom;
uniform float uMode;

float sdCircle(vec2 p, float r) {
  return length(p) - r;
}

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float smoothUnion(float d1, float d2, float k) {
  float h = clamp(0.5 + 0.5 * (d2 - d1) / k, 0.0, 1.0);
  return mix(d2, d1, h) - k * h * (1.0 - h);
}

void main() {
  vec2 uv = vTextureCoord;
  vec2 p = (uv - 0.5) * 2.0;
  p.x *= uAspect;

  vec2 pointer = (uPointer - 0.5) * 2.0;
  pointer.x *= uAspect;

  float orbit = 0.2 + (0.1 * sin(uTime * 0.72));
  vec2 boxOrigin = vec2(cos(uTime * 0.35), sin(uTime * 0.45)) * orbit;
  vec2 waveOrigin = pointer * 0.35;

  float circle = sdCircle(p + vec2(sin(uTime * 0.45) * 0.16, cos(uTime * 0.2) * 0.1), 0.38 + (uPulse * 0.1));
  float box = sdRoundedBox(p - boxOrigin, vec2(0.28 + uMix * 0.12, 0.18 + uSoftness * 0.08), 0.12);
  float wave = abs(sdCircle(p - waveOrigin, 0.3 + sin(uTime * 0.85) * 0.05)) - (0.012 + uBloom * 0.018);
  float field = smoothUnion(circle, box, 0.14 + uSoftness * 0.14);
  field = smoothUnion(field, wave, 0.08 + uMix * 0.1);

  float contour = smoothstep(0.015, 0.0, abs(field));
  float fill = smoothstep(0.005, -0.005, field);

  vec3 bg = vec3(1.0);
  vec3 fg = vec3(0.0);

  vec3 color = mix(bg, fg, fill);

  float grain = fract(sin(dot(uv + uTime * 0.01, vec2(91.17, 17.93))) * 43758.5453);
  color -= vec3(grain * 0.02);

  gl_FragColor = vec4(color, 1.0);
}
`;

const modePhases = {
  pulse: 0.0,
  drift: 1.35,
  orbit: 2.4
};

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export async function createSdfStage(node, options = {}) {
  const app = new Application({
    backgroundAlpha: 0,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    resizeTo: window
  });

  node.replaceChildren(app.view);

  const runtime = await loadSdfRuntime(options.wasmUrl);
  const pointer = { x: 0.5, y: 0.5 };
  let controls = {
    intensity: 0.66,
    softness: 0.42,
    bloom: 0.58,
    mode: "pulse",
    ...options.controls
  };

  const plane = new Sprite(Texture.WHITE);
  app.stage.addChild(plane);

  const uniforms = {
    uAspect: window.innerWidth / Math.max(window.innerHeight, 1),
    uTime: 0,
    uPointer: [pointer.x, pointer.y],
    uPulse: 0.5,
    uMix: controls.intensity,
    uSoftness: controls.softness,
    uBloom: controls.bloom,
    uMode: 0
  };

  const filter = new Filter(undefined, fragmentShader, uniforms);
  plane.filters = [filter];

  const redrawFrame = () => {
    if (Texture.WHITE.width > 0) {
      plane.width = window.innerWidth;
      plane.height = window.innerHeight;
    }
    uniforms.uAspect = window.innerWidth / Math.max(window.innerHeight, 1);
  };

  redrawFrame();
  window.addEventListener("resize", redrawFrame);

  const updatePointer = (event) => {
    pointer.x = clamp01(event.clientX / window.innerWidth);
    pointer.y = clamp01(event.clientY / window.innerHeight);
  };

  window.addEventListener("pointermove", updatePointer);

  app.ticker.add(() => {
    const time = performance.now() / 1000;
    const phase = modePhases[controls.mode] ?? 0;
    const pulse = runtime.normalizedPulse(time, 1.2 + controls.bloom * 1.8, phase);
    
    // Scale up the interaction for full screen
    const circle = runtime.sdCircle(pointer.x - 0.5, pointer.y - 0.5, 0.15 + controls.softness * 0.08);
    const box = runtime.sdRoundedBox(
      pointer.x - 0.5,
      pointer.y - 0.5,
      0.15 + controls.intensity * 0.08,
      0.15 + controls.softness * 0.05,
      0.1
    );
    const blend = runtime.smoothUnion(circle, box, 0.16 + controls.softness * 0.1);
    const energy = runtime.easeOut(runtime.saturate(1 - Math.abs(blend) * 2.1));

    uniforms.uTime = time;
    uniforms.uPointer = [pointer.x, pointer.y];
    uniforms.uPulse = pulse;
    uniforms.uMix = clamp01(controls.intensity * 0.75 + energy * 0.6);
    uniforms.uSoftness = controls.softness;
    uniforms.uBloom = controls.bloom;
    uniforms.uMode = phase;

    redrawFrame();
  });

  return {
    setControls(nextControls) {
      controls = { ...controls, ...nextControls };
    },
    destroy() {
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("resize", redrawFrame);
      app.destroy(true, { children: true, texture: true, baseTexture: true });
    }
  };
}
