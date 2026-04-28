import { Application, Filter, Graphics, Sprite, Texture } from "pixi.js";
import { loadSdfRuntime } from "../main/shared/wasm/sdf-runtime.js";

const fragmentShader = `
precision mediump float;
varying vec2 vTextureCoord;
uniform float uAspect;
uniform float uTime;
uniform float uIntensity;
uniform float uSoftness;

float sdCircle(vec2 p, float r) {
  return length(p) - r;
}

void main() {
  vec2 uv = vTextureCoord;
  vec2 p = (uv - 0.5) * 2.0;
  p.x *= uAspect;

  float d = sdCircle(p, 0.4 + 0.1 * sin(uTime * 2.0));
  
  vec3 bg = vec3(0.05, 0.07, 0.1);
  vec3 accent = vec3(0.74, 0.92, 0.46);
  
  float col = smoothstep(uSoftness, 0.0, d);
  vec3 finalColor = mix(bg, accent, col * uIntensity);
  
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

export async function createSdfStage(node: HTMLElement, options: any) {
  const app = new Application({
    backgroundAlpha: 0,
    antialias: true,
    resizeTo: node,
    resolution: window.devicePixelRatio || 1,
  });

  node.appendChild(app.view as HTMLCanvasElement);

  const runtime = await loadSdfRuntime(options.wasmUrl);
  let controls = { intensity: 0.66, softness: 0.2 };

  const plane = new Sprite(Texture.WHITE);
  plane.width = app.screen.width;
  plane.height = app.screen.height;

  const uniforms = {
    uAspect: app.screen.width / app.screen.height,
    uTime: 0,
    uIntensity: controls.intensity,
    uSoftness: controls.softness
  };

  const filter = new Filter(undefined, fragmentShader, uniforms);
  plane.filters = [filter];
  app.stage.addChild(plane);

  app.ticker.add(() => {
    uniforms.uTime = performance.now() / 1000;
    uniforms.uIntensity = controls.intensity;
    uniforms.uSoftness = controls.softness;
    
    // Use Zig WASM for some logic (just as an example of integration)
    const pulse = runtime.normalizedPulse(uniforms.uTime, 1.0, 0);
    uniforms.uTime += pulse * 0.01; 

    plane.width = app.screen.width;
    plane.height = app.screen.height;
    uniforms.uAspect = app.screen.width / app.screen.height;
  });

  return {
    setControls(c: any) { controls = { ...controls, ...c }; },
    destroy() { app.destroy(true); }
  };
}
