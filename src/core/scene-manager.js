export class SceneManager {
  constructor() {
    this.scenes = new Map();
    this.activeScene = null;
    this.activeName = null;
  }

  add(name, sceneController) {
    if (this.scenes.has(name)) throw new Error(`Scene "${name}" already exists.`);
    this.scenes.set(name, sceneController);
    if (!this.activeScene) {
      this.activeName = name;
      this.activeScene = sceneController;
    }
  }

  setActive(name) {
    const next = this.scenes.get(name);
    if (!next) throw new Error(`Scene "${name}" has not been registered.`);
    this.activeName = name;
    this.activeScene = next;
    return next;
  }

  update(time, delta) {
    this.activeScene?.update?.(time, delta);
  }

  setQuality(profile) {
    this.activeScene?.setQuality?.(profile);
  }

  dispose() {
    for (const scene of this.scenes.values()) scene.dispose?.();
    this.scenes.clear();
    this.activeScene = null;
    this.activeName = null;
  }
}
