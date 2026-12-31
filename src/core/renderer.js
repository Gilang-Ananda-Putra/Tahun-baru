import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export class SharedRenderer {
  constructor(host) {
    this.host = host;
    this.renderer = null;
    this.composer = null;
    this.bloomPass = null;
    this.renderPass = null;
    this.scene = null;
    this.camera = null;
    this.profile = null;
    this.width = Math.max(1, host.clientWidth);
    this.height = Math.max(1, host.clientHeight);

    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', {
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      });
      if (!context) throw new Error('WebGL 2 is unavailable in this browser.');

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      });
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.16;
      this.renderer.setClearColor(0x090b16, 1);
      this.renderer.domElement.className = 'webgl-canvas';
      this.renderer.domElement.setAttribute('aria-hidden', 'true');
      this.host.appendChild(this.renderer.domElement);
    } catch (error) {
      this.error = error;
      this.renderer?.dispose();
      this.renderer = null;
    }
  }

  get available() {
    return Boolean(this.renderer);
  }

  setQuality(profile, scene = this.scene, camera = this.camera) {
    if (!this.renderer) return;
    this.profile = profile;
    this.scene = scene;
    this.camera = camera;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.maxDpr));
    this.renderer.setSize(this.width, this.height, false);
    this.#rebuildPostProcessing();
  }

  #rebuildPostProcessing() {
    this.composer?.dispose();
    this.bloomPass?.dispose?.();
    this.composer = null;
    this.bloomPass = null;
    this.renderPass = null;

    if (!this.profile?.bloom || !this.scene || !this.camera) return;

    const composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    composer.addPass(this.renderPass);
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      this.profile.bloom.strength,
      this.profile.bloom.radius,
      this.profile.bloom.threshold,
    );
    composer.addPass(bloom);
    composer.setSize(this.width, this.height);
    this.composer = composer;
    this.bloomPass = bloom;
  }

  resize(width, height) {
    if (!this.renderer) return;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setSize(this.width, this.height, false);
    this.composer?.setSize(this.width, this.height);
  }

  render(scene = this.scene, camera = this.camera) {
    if (!this.renderer || !scene || !camera) return;
    this.scene = scene;
    this.camera = camera;
    if (this.renderPass) {
      this.renderPass.scene = scene;
      this.renderPass.camera = camera;
    }
    if (this.composer) this.composer.render();
    else this.renderer.render(scene, camera);
  }

  setAnimationLoop(callback) {
    this.renderer?.setAnimationLoop(callback);
  }

  dispose() {
    this.setAnimationLoop(null);
    this.composer?.dispose();
    this.bloomPass?.dispose?.();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.composer = null;
    this.bloomPass = null;
    this.renderPass = null;
    this.renderer = null;
  }
}
