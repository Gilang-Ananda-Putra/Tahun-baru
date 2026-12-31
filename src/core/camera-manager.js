import * as THREE from 'three';

export class CameraManager {
  constructor() {
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
    this.camera.position.set(0, 0.1, 17.5);
    this.camera.lookAt(0, 0, 0);
    this.pointerTarget = new THREE.Vector2(0, 0);
    this.pointerOffset = new THREE.Vector2(0, 0);
    this.reducedMotion = false;
  }

  setSize(width, height) {
    this.camera.aspect = Math.max(1, width) / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  setPointer(x, y) {
    if (this.reducedMotion) return;
    this.pointerTarget.set(x, y);
  }

  update(delta) {
    if (this.reducedMotion) return;
    const smoothing = 1 - Math.exp(-delta * 1.8);
    this.pointerOffset.lerp(this.pointerTarget, smoothing);
    this.camera.position.x = this.pointerOffset.x * 0.24;
    this.camera.position.y = 0.1 + this.pointerOffset.y * 0.15;
    this.camera.lookAt(0, 0, 0);
  }
}
