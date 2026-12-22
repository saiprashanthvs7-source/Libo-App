import { setWasmUrl } from '@lottiefiles/dotlottie-react';

/** Web: load the dotLottie WASM from our own origin (copied by scripts/copy-lottie-wasm.js). */
export function setupLottie() {
  setWasmUrl('/dotlottie-player.wasm');
}
