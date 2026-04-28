const fallback = {
  sdCircle(px, py, radius) {
    return Math.hypot(px, py) - radius;
  },
  sdRoundedBox(px, py, halfWidth, halfHeight, radius) {
    const qx = Math.abs(px) - halfWidth;
    const qy = Math.abs(py) - halfHeight;
    const outer = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const inner = Math.min(Math.max(qx, qy), 0);
    return outer + inner - radius;
  },
  smoothUnion(d1, d2, k) {
    const blend = Math.min(1, Math.max(0, 0.5 + (0.5 * (d2 - d1)) / k));
    return d2 * (1 - blend) + d1 * blend - k * blend * (1 - blend);
  },
  normalizedPulse(time, speed, phase) {
    return 0.5 + 0.5 * Math.sin(time * speed + phase);
  },
  easeOut(value) {
    const x = Math.min(1, Math.max(0, value));
    return 1 - Math.pow(1 - x, 3);
  },
  saturate(value) {
    return Math.min(1, Math.max(0, value));
  }
};

let cachedRuntime = null;

export async function loadSdfRuntime(wasmUrl = "/wasm/sdf.wasm") {
  if (cachedRuntime) {
    return cachedRuntime;
  }

  try {
    const response = await fetch(wasmUrl);
    if (!response.ok) {
      throw new Error(`Unable to load ${wasmUrl}: ${response.status}`);
    }

    let result;
    if ("instantiateStreaming" in WebAssembly) {
      result = await WebAssembly.instantiateStreaming(response, {});
    } else {
      const bytes = await response.arrayBuffer();
      result = await WebAssembly.instantiate(bytes, {});
    }

    cachedRuntime = {
      ...fallback,
      ...result.instance.exports
    };
  } catch (error) {
    console.warn("Falling back to JS SDF runtime.", error);
    cachedRuntime = fallback;
  }

  return cachedRuntime;
}
