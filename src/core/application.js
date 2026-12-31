import { getInitialQuality } from '../config/settings.js';
import { SharedRenderer } from './renderer.js';
import { CameraManager } from './camera-manager.js';
import { SceneManager } from './scene-manager.js';
import { TimelineManager } from './timeline-manager.js';
import { AwakeningScene } from '../scenes/awakening.js';
import { LocalClock } from '../systems/local-clock.js';
import { AdaptiveQuality } from '../systems/adaptive-quality.js';
import { InputManager } from '../systems/input-manager.js';

export class Application {
  constructor() {
    this.host = document.querySelector('#scene-root');
    this.clock = new LocalClock({
      time: document.querySelector('#clock-time'),
      date: document.querySelector('#clock-date'),
      zone: document.querySelector('#clock-zone'),
    });
    this.cameraManager = new CameraManager();
    this.sceneManager = new SceneManager();
    this.initialProfile = getInitialQuality();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.renderer = new SharedRenderer(this.host);
    this.awakening = null;
    this.timelineManager = null;
    this.inputManager = null;
    this.adaptiveQuality = null;
    this.elapsed = 0;
    this.lastFrame = 0;
    this.isRunning = false;
    this.onResize = this.#handleResize.bind(this);
    this.onVisibilityChange = this.#handleVisibility.bind(this);
    this.onBegin = this.#handleBegin.bind(this);
    this.beginButton = document.querySelector('#begin-button');
    this.fallback = document.querySelector('#webgl-fallback');
  }

  init() {
    this.clock.start();
    this.beginButton.addEventListener('click', this.onBegin);

    if (!this.renderer.available) {
      this.#showFallback();
      return false;
    }

    this.awakening = new AwakeningScene(this.initialProfile, this.reducedMotion);
    this.sceneManager.add('awakening', this.awakening);
    this.cameraManager.reducedMotion = this.reducedMotion;
    this.cameraManager.setSize(this.host.clientWidth, this.host.clientHeight);
    this.renderer.setQuality(this.initialProfile, this.awakening.scene, this.cameraManager.camera);

    this.timelineManager = new TimelineManager({
      cameraManager: this.cameraManager,
      awakening: this.awakening,
      reducedMotion: this.reducedMotion,
    });
    this.inputManager = new InputManager(this.cameraManager);
    this.adaptiveQuality = new AdaptiveQuality(this.initialProfile, (profile) => {
      this.renderer.setQuality(profile, this.awakening.scene, this.cameraManager.camera);
      this.sceneManager.setQuality(profile);
      document.documentElement.dataset.quality = profile.name.toLowerCase();
    });

    this.timelineManager.playIntro();
    this.#bindLifecycle();
    this.start();
    document.documentElement.dataset.quality = this.initialProfile.name.toLowerCase();
    return true;
  }

  start() {
    if (!this.renderer.available || this.isRunning || document.hidden) return;
    this.isRunning = true;
    this.lastFrame = 0;
    this.renderer.setAnimationLoop(this.onFrame);
  }

  stop() {
    this.isRunning = false;
    this.renderer.setAnimationLoop(null);
  }

  onFrame = (timestamp) => {
    if (!this.isRunning) return;
    const delta = this.lastFrame ? Math.min((timestamp - this.lastFrame) / 1000, 0.05) : 0;
    this.lastFrame = timestamp;
    this.elapsed += delta;

    this.cameraManager.update(delta);
    this.sceneManager.update(this.elapsed, delta);
    this.renderer.render(this.sceneManager.activeScene?.scene, this.cameraManager.camera);
    this.adaptiveQuality.record(delta * 1000, timestamp);
  };

  #bindLifecycle() {
    window.addEventListener('resize', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  #handleResize() {
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    this.cameraManager.setSize(width, height);
    this.renderer.resize(width, height);
  }

  #handleVisibility() {
    if (document.hidden) {
      this.stop();
      this.clock.stop();
      this.timelineManager?.pause();
      return;
    }
    this.clock.start();
    this.timelineManager?.resume();
    this.start();
  }

  #handleBegin() {
    this.timelineManager?.activatePortal();
    this.beginButton.classList.add('is-activated');
    this.beginButton.querySelector('.button-label').textContent = 'JOURNEY INITIATED';
    this.beginButton.setAttribute('aria-label', 'Journey initiated');
  }

  #showFallback() {
    document.documentElement.classList.add('webgl-fallback-mode');
    this.fallback.hidden = false;
    const buttonLabel = this.beginButton.querySelector('.button-label');
    buttonLabel.textContent = 'CONTINUE WITHOUT 3D';
    this.beginButton.addEventListener('click', () => {
      buttonLabel.textContent = 'A NEW CHAPTER AWAITS';
      this.beginButton.classList.add('is-activated');
    }, { once: true });
  }

  dispose() {
    this.stop();
    this.clock.stop();
    this.timelineManager?.dispose();
    this.inputManager?.dispose();
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.beginButton.removeEventListener('click', this.onBegin);
    this.sceneManager.dispose();
    this.renderer.dispose();
  }
}
