import { createSdfStage } from './sdf-bridge';

async function init() {
  const mount = document.getElementById('pixi-mount');
  if (!mount) return;

  // Initialize the stage
  const stage = await createSdfStage(mount, {
    wasmUrl: '/wasm/sdf.wasm'
  });

  // Wire up controls
  const intensityInput = document.getElementById('intensity') as HTMLInputElement;
  const softnessInput = document.getElementById('softness') as HTMLInputElement;

  const updateControls = () => {
    stage.setControls({
      intensity: parseFloat(intensityInput.value),
      softness: parseFloat(softnessInput.value)
    });
  };

  intensityInput?.addEventListener('input', updateControls);
  softnessInput?.addEventListener('input', updateControls);
}

init().catch(console.error);
