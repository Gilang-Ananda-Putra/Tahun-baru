export class InputManager {
  constructor(cameraManager) {
    this.cameraManager = cameraManager;
    this.onPointerMove = this.#handlePointerMove.bind(this);
    this.onPointerLeave = this.#handlePointerLeave.bind(this);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('blur', this.onPointerLeave, { passive: true });
  }

  #handlePointerMove(event) {
    if (event.pointerType === 'touch') return;
    const x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    this.cameraManager.setPointer(x, -y);
  }

  #handlePointerLeave() {
    this.cameraManager.setPointer(0, 0);
  }

  dispose() {
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('blur', this.onPointerLeave);
  }
}
