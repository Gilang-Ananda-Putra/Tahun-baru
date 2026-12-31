import * as THREE from 'three';
import { PALETTE } from '../config/settings.js';
import { GoldenEnergyPortal } from '../objects/portal.js';
import { ParticleEngine } from '../engines/particle-engine.js';

const NEBULA_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float n = noise(uv * 5.5 + vec2(uTime * 0.004, -uTime * 0.003));
    float cloudA = exp(-distance(uv, vec2(0.26, 0.54)) * 6.5);
    float cloudB = exp(-distance(uv, vec2(0.78, 0.38)) * 5.0);
    float cloudC = exp(-distance(uv, vec2(0.55, 0.92)) * 7.0);
    float veil = smoothstep(0.36, 0.82, n) * 0.42;
    vec3 navy = vec3(0.035, 0.043, 0.10);
    vec3 violet = vec3(0.19, 0.095, 0.31);
    vec3 cyan = vec3(0.055, 0.24, 0.31);
    vec3 amber = vec3(0.28, 0.13, 0.065);
    vec3 color = navy;
    color += violet * (cloudA * 0.7 + cloudC * 0.33 + veil * 0.25);
    color += cyan * cloudB * 0.38;
    color += amber * cloudC * 0.3;
    color += vec3(0.10, 0.08, 0.16) * veil;
    float vignette = 1.0 - smoothstep(0.16, 1.08, distance(uv, vec2(0.5)));
    gl_FragColor = vec4(color * vignette, 1.0);
  }
`;

export class AwakeningScene {
  constructor(profile, reducedMotion = false) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(PALETTE.midnight);
    this.scene.fog = new THREE.FogExp2(PALETTE.midnight, 0.018);
    this.reducedMotion = reducedMotion;
    this.elapsed = 0;

    this.nebulaMaterial = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX,
      fragmentShader: NEBULA_FRAGMENT,
      uniforms: { uTime: { value: 0 } },
      depthWrite: false,
    });
    this.nebula = new THREE.Mesh(new THREE.PlaneGeometry(36, 23), this.nebulaMaterial);
    this.nebula.position.set(0, 0, -19);
    this.scene.add(this.nebula);

    const distantHalo = new THREE.Mesh(
      new THREE.SphereGeometry(7.4, 48, 32),
      new THREE.MeshBasicMaterial({
        color: 0x28183e,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    distantHalo.position.set(0.3, -0.3, -7.6);
    this.scene.add(distantHalo);

    this.portal = new GoldenEnergyPortal(profile);
    this.scene.add(this.portal.group);

    this.particles = new ParticleEngine(profile);
    this.particles.material.opacity = reducedMotion ? 0.76 : 0;
    this.scene.add(this.particles.group);

    this.ambientLight = new THREE.AmbientLight(0x8a8da8, 0.58);
    this.scene.add(this.ambientLight);

    const upperGold = new THREE.DirectionalLight(0xf1d4a5, 1.15);
    upperGold.position.set(4, 6, 8);
    this.scene.add(upperGold);

    const leftCyan = new THREE.PointLight(0x52b7d5, 2.4, 20, 1.8);
    leftCyan.position.set(-7, 1.5, -1.5);
    this.scene.add(leftCyan);

    const farViolet = new THREE.PointLight(0x6847a0, 3.1, 24, 1.5);
    farViolet.position.set(5, -4, -6);
    this.scene.add(farViolet);

    this.setQuality(profile);
  }

  setQuality(profile) {
    this.particles.setQuality(profile);
    this.portal.setQuality(profile);
  }

  update(time, delta) {
    this.elapsed = time;
    if (this.reducedMotion) return;
    this.nebulaMaterial.uniforms.uTime.value = time;
    this.portal.update(time, delta, false);
    this.particles.update(time, delta, false);
  }

  dispose() {
    this.scene.remove(this.portal.group, this.particles.group, this.nebula);
    this.portal.dispose();
    this.particles.dispose();
    this.nebula.geometry.dispose();
    this.nebulaMaterial.dispose();
    this.scene.traverse((object) => {
      if (object.isMesh || object.isLine || object.isPoints) {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      }
    });
  }
}
