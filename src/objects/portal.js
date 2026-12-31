import * as THREE from 'three';

const PORTAL_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT = `
  uniform float uTime;
  uniform float uGlow;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = vUv - 0.5;
    float radius = length(p) * 2.0;
    float angle = atan(p.y, p.x);
    float turbulence = noise(p * 14.0 + vec2(uTime * 0.08, -uTime * 0.05));
    float wave = sin(angle * 8.0 + radius * 17.0 - uTime * 0.8) * 0.5 + 0.5;
    float currents = smoothstep(0.28, 0.9, wave * 0.58 + turbulence * 0.55);
    float edge = smoothstep(0.48, 0.96, radius);
    float inner = 1.0 - smoothstep(0.28, 0.96, radius);

    vec3 abyss = vec3(0.035, 0.025, 0.09);
    vec3 violet = vec3(0.20, 0.095, 0.29);
    vec3 amber = vec3(0.55, 0.27, 0.10);
    vec3 cyan = vec3(0.10, 0.38, 0.48);
    vec3 color = mix(abyss, violet, currents * 0.66);
    color = mix(color, amber, smoothstep(0.36, 0.98, wave + turbulence * 0.42) * 0.32);
    color = mix(color, cyan, smoothstep(-0.2, 0.7, p.x + sin(uTime * 0.2) * 0.14) * currents * 0.14);
    color += vec3(0.42, 0.23, 0.10) * edge * (0.3 + turbulence * 0.3);
    color *= inner;

    float alpha = (0.45 + currents * 0.25 + edge * 0.2) * uGlow;
    gl_FragColor = vec4(color, alpha);
  }
`;

export class GoldenEnergyPortal {
  constructor(profile) {
    this.group = new THREE.Group();
    this.rings = [];
    this.orbitingDetails = [];
    this.energy = 0.1;
    this.elapsed = 0;
    this.profile = profile;

    this.coreMaterial = new THREE.ShaderMaterial({
      vertexShader: PORTAL_VERTEX,
      fragmentShader: PORTAL_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uGlow: { value: 0.1 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const core = new THREE.Mesh(new THREE.CircleGeometry(2.38, 128), this.coreMaterial);
    core.position.z = -0.12;
    this.group.add(core);

    this.#buildPortalRings(profile.ringSegments);
    this.#buildOrbitingDetails();

    const innerLight = new THREE.PointLight(0xffb85e, 4.6, 10, 1.8);
    innerLight.position.set(0.25, 0.05, 0.55);
    this.group.add(innerLight);
    this.innerLight = innerLight;

    const cyanLight = new THREE.PointLight(0x42c3ed, 2.4, 8, 2);
    cyanLight.position.set(-2.4, 0.9, -0.1);
    this.group.add(cyanLight);
    this.cyanLight = cyanLight;
  }

  #buildPortalRings(segments) {
    const goldMetal = new THREE.MeshStandardMaterial({
      color: 0x9f7134,
      metalness: 0.92,
      roughness: 0.24,
      emissive: 0x4c2608,
      emissiveIntensity: 0.55,
    });
    const brightGold = new THREE.MeshStandardMaterial({
      color: 0xf1cd8d,
      metalness: 0.88,
      roughness: 0.19,
      emissive: 0xb9772c,
      emissiveIntensity: 1.25,
    });
    const paleGold = new THREE.MeshBasicMaterial({
      color: 0xffe7b9,
      transparent: true,
      opacity: 0.66,
    });
    const cyan = new THREE.MeshBasicMaterial({
      color: 0x68c9e8,
      transparent: true,
      opacity: 0.55,
    });

    const ringConfigs = [
      { radius: 3.18, tube: 0.048, material: goldMetal, speed: 0.035, tilt: 0.02 },
      { radius: 2.92, tube: 0.102, material: brightGold, speed: -0.075, tilt: -0.035 },
      { radius: 2.68, tube: 0.024, material: paleGold, speed: 0.12, tilt: 0.055 },
      { radius: 2.48, tube: 0.014, material: cyan, speed: -0.095, tilt: -0.075 },
    ];

    ringConfigs.forEach((config, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(config.radius, config.tube, 12, segments),
        config.material,
      );
      ring.rotation.x = config.tilt;
      ring.rotation.y = index % 2 === 0 ? 0.025 : -0.035;
      ring.userData.spin = config.speed;
      this.group.add(ring);
      this.rings.push(ring);
    });

    const etched = new THREE.Group();
    const arcMaterial = new THREE.LineBasicMaterial({ color: 0xe9bd75, transparent: true, opacity: 0.46 });
    const fineMaterial = new THREE.LineBasicMaterial({ color: 0x68c9e8, transparent: true, opacity: 0.34 });
    for (let arc = 0; arc < 12; arc += 1) {
      const start = (arc / 12) * Math.PI * 2;
      const end = start + Math.PI * (0.075 + (arc % 3) * 0.018);
      const points = [];
      for (let step = 0; step <= 32; step += 1) {
        const angle = start + ((end - start) * step) / 32;
        const radius = arc % 2 === 0 ? 3.38 : 3.46;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.02));
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      etched.add(new THREE.Line(geometry, arc % 3 === 0 ? fineMaterial : arcMaterial));
    }
    this.group.add(etched);
    this.rings.push(etched);
  }

  #buildOrbitingDetails() {
    const gold = new THREE.MeshStandardMaterial({
      color: 0xe2b66f,
      metalness: 0.84,
      roughness: 0.22,
      emissive: 0x7d4d19,
      emissiveIntensity: 0.7,
    });
    const cyan = new THREE.MeshStandardMaterial({
      color: 0x79d8ed,
      metalness: 0.62,
      roughness: 0.26,
      emissive: 0x17647d,
      emissiveIntensity: 0.8,
    });

    for (let index = 0; index < 10; index += 1) {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(index % 3 === 0 ? 0.095 : 0.06, 0), index % 4 === 0 ? cyan : gold);
      const angle = (index / 10) * Math.PI * 2;
      const radius = 3.02 + (index % 2) * 0.32;
      mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, (index % 3 - 1) * 0.14);
      mesh.rotation.set(index * 0.7, index * 0.38, index * 0.22);
      mesh.userData = { angle, radius, speed: 0.035 + (index % 4) * 0.014, phase: index * 0.65 };
      this.group.add(mesh);
      this.orbitingDetails.push(mesh);
    }

    const axisMaterial = new THREE.MeshBasicMaterial({ color: 0xdab06a, transparent: true, opacity: 0.24 });
    const axis = new THREE.Group();
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.018), axisMaterial);
      tick.position.set(Math.cos(angle) * 3.28, Math.sin(angle) * 3.28, 0.04);
      tick.rotation.z = angle - Math.PI / 2;
      axis.add(tick);
    }
    this.group.add(axis);
    this.rings.push(axis);
  }

  setEnergy(value) {
    this.energy = value;
    this.coreMaterial.uniforms.uGlow.value = Math.max(0.01, value);
    this.innerLight.intensity = 1.4 + value * 4.4;
    this.cyanLight.intensity = 0.65 + value * 1.6;
  }

  setQuality(profile) {
    if (this.profile?.ringSegments !== profile.ringSegments) {
      this.rings.forEach((ring) => {
        if (!ring.isMesh || ring.geometry?.type !== 'TorusGeometry') return;
        const { radius, tube, radialSegments, arc } = ring.geometry.parameters;
        ring.geometry.dispose();
        ring.geometry = new THREE.TorusGeometry(radius, tube, radialSegments, profile.ringSegments, arc);
      });
    }
    this.profile = profile;
  }

  update(time, delta, reducedMotion = false) {
    this.elapsed = time;
    this.coreMaterial.uniforms.uTime.value = reducedMotion ? 0 : time;
    if (reducedMotion) return;

    this.rings.forEach((ring) => {
      if (ring.userData.spin) ring.rotation.z += ring.userData.spin * delta;
    });
    this.orbitingDetails.forEach((detail) => {
      const data = detail.userData;
      const angle = data.angle + time * data.speed;
      detail.position.x = Math.cos(angle) * data.radius;
      detail.position.y = Math.sin(angle) * data.radius;
      detail.rotation.x += delta * 0.28;
      detail.rotation.y += delta * 0.42;
      detail.position.z = Math.sin(time * 0.7 + data.phase) * 0.12;
    });
    this.group.rotation.z = Math.sin(time * 0.08) * 0.025;
  }

  dispose() {
    this.group.traverse((object) => {
      if (!object.isMesh && !object.isLine) return;
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose();
    });
    this.rings.length = 0;
    this.orbitingDetails.length = 0;
  }
}
