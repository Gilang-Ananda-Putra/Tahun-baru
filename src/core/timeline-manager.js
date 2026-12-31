import { gsap } from 'gsap';

export class TimelineManager {
  constructor({ cameraManager, awakening, reducedMotion }) {
    this.cameraManager = cameraManager;
    this.awakening = awakening;
    this.reducedMotion = reducedMotion;
    this.introTimeline = null;
    this.activationTimeline = null;
  }

  playIntro() {
    this.introTimeline?.kill();
    const revealTargets = '[data-reveal]';

    if (this.reducedMotion) {
      gsap.set(revealTargets, { autoAlpha: 1, y: 0, clearProps: 'transform' });
      this.awakening.portal.setEnergy(1);
      this.awakening.particles.material.opacity = 0.76;
      this.cameraManager.camera.position.z = 11.5;
      return;
    }

    gsap.set(revealTargets, { autoAlpha: 0, y: 18 });
    this.awakening.portal.setEnergy(0.08);
    this.awakening.portal.group.scale.setScalar(0.84);
    this.awakening.particles.material.opacity = 0;
    this.cameraManager.camera.position.z = 17.5;

    const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
    timeline.to(this.awakening.particles.material, {
      opacity: 0.76,
      duration: 2.4,
      ease: 'sine.inOut',
    }, 0.75);
    timeline.to(this.awakening.portal, {
      energy: 1,
      duration: 3.2,
      ease: 'sine.inOut',
      onUpdate: () => this.awakening.portal.setEnergy(this.awakening.portal.energy),
    }, 0.25);
    timeline.to(this.awakening.portal.group.scale, {
      x: 1, y: 1, z: 1, duration: 4.8, ease: 'power3.out',
    }, 0.25);
    timeline.to(this.cameraManager.camera.position, {
      z: 11.4, duration: 7.2, ease: 'power2.inOut',
    }, 0.2);
    timeline.to('[data-reveal="kicker"]', {
      autoAlpha: 1, y: 0, duration: 0.9,
    }, 2.3);
    timeline.to('[data-reveal="title"]', {
      autoAlpha: 1, y: 0, duration: 1.2,
    }, 2.7);
    timeline.to('[data-reveal="tagline"]', {
      autoAlpha: 1, y: 0, duration: 0.9,
    }, 3.55);
    timeline.to('[data-reveal="button"]', {
      autoAlpha: 1, y: 0, duration: 0.8,
    }, 4.15);
    timeline.to('[data-reveal="footnote"]', {
      autoAlpha: 1, y: 0, duration: 0.9,
    }, 4.55);

    this.introTimeline = timeline;
  }

  activatePortal() {
    this.activationTimeline?.kill();
    if (this.reducedMotion) {
      this.awakening.portal.setEnergy(1.28);
      this.cameraManager.camera.position.z = 9.4;
      return;
    }

    this.activationTimeline = gsap.timeline();
    this.activationTimeline.to(this.awakening.portal, {
      energy: 1.3,
      duration: 1.35,
      ease: 'power2.out',
      onUpdate: () => this.awakening.portal.setEnergy(this.awakening.portal.energy),
    }, 0);
    this.activationTimeline.to(this.cameraManager.camera.position, {
      z: 9.4,
      duration: 3.1,
      ease: 'power2.inOut',
    }, 0);
    this.activationTimeline.to(this.awakening.portal.group.rotation, {
      z: this.awakening.portal.group.rotation.z + Math.PI * 0.12,
      duration: 3.1,
      ease: 'power2.inOut',
    }, 0);
  }

  pause() {
    this.introTimeline?.pause();
    this.activationTimeline?.pause();
  }

  resume() {
    this.introTimeline?.resume();
    this.activationTimeline?.resume();
  }

  dispose() {
    this.introTimeline?.kill();
    this.activationTimeline?.kill();
    this.introTimeline = null;
    this.activationTimeline = null;
  }
}
