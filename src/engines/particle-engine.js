import * as THREE from 'three';

export class ParticleEngine {
  constructor(profile) {
    this.group = new THREE.Group();
    this.profile = profile;
    this.points = null;
    this.geometry = null;
    this.material = null;
    this.count = 0;
    this.positions = null;
    this.velocities = null;
    this.phases = null;
    this.orbitFlags = null;
    this.orbitAngles = null;
    this.orbitRadii = null;
    this.orbitSpeeds = null;
    this.setCount(profile.particleCount);
  }

  setCount(count) {
    if (this.points) {
      this.group.remove(this.points);
      this.geometry.dispose();
      this.material.dispose();
    }

    this.count = count;
    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count);
    this.phases = new Float32Array(count);
    this.orbitFlags = new Uint8Array(count);
    this.orbitAngles = new Float32Array(count);
    this.orbitRadii = new Float32Array(count);
    this.orbitSpeeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const colorOptions = [new THREE.Color('#e4c58e'), new THREE.Color('#79cfe7'), new THREE.Color('#f1eee8')];
    const orbitalStart = Math.floor(count * 0.13);

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      const isOrbital = index >= orbitalStart && index % 2 === 0;
      this.orbitFlags[index] = isOrbital ? 1 : 0;
      this.phases[index] = Math.random() * Math.PI * 2;
      if (isOrbital) {
        this.orbitAngles[index] = Math.random() * Math.PI * 2;
        this.orbitRadii[index] = 3.7 + Math.random() * 2.6;
        this.orbitSpeeds[index] = (0.035 + Math.random() * 0.095) * (Math.random() > 0.5 ? 1 : -1);
        this.positions[offset + 2] = -1 + Math.random() * 2.5;
      } else {
        this.positions[offset] = (Math.random() - 0.5) * 25;
        this.positions[offset + 1] = (Math.random() - 0.5) * 16;
        this.positions[offset + 2] = -24 + Math.random() * 30;
        this.velocities[index] = 0.06 + Math.random() * 0.22;
      }
      const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
      colors[offset] = color.r;
      colors[offset + 1] = color.g;
      colors[offset + 2] = color.b;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.material = new THREE.PointsMaterial({
      size: count > 800 ? 0.042 : 0.055,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.group.add(this.points);
  }

  setQuality(profile) {
    if (profile.particleCount === this.count) {
      this.profile = profile;
      return;
    }
    this.profile = profile;
    this.setCount(profile.particleCount);
  }

  update(time, delta, reducedMotion = false) {
    if (reducedMotion) return;
    for (let index = 0; index < this.count; index += 1) {
      const offset = index * 3;
      if (this.orbitFlags[index]) {
        const angle = this.orbitAngles[index] + time * this.orbitSpeeds[index];
        const radius = this.orbitRadii[index];
        this.positions[offset] = Math.cos(angle) * radius;
        this.positions[offset + 1] = Math.sin(angle) * radius * 0.57;
        this.positions[offset + 2] += Math.sin(time * 0.4 + this.phases[index]) * delta * 0.035;
      } else {
        this.positions[offset + 2] += this.velocities[index] * delta;
        this.positions[offset] += Math.sin(time * 0.18 + this.phases[index]) * delta * 0.018;
        if (this.positions[offset + 2] > 7) {
          this.positions[offset] = (Math.random() - 0.5) * 25;
          this.positions[offset + 1] = (Math.random() - 0.5) * 16;
          this.positions[offset + 2] = -24;
        }
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  dispose() {
    this.group.remove(this.points);
    this.geometry?.dispose();
    this.material?.dispose();
    this.points = null;
  }
}
