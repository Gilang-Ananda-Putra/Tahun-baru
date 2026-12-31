import { QUALITY_ORDER, QUALITY_PROFILES } from '../config/settings.js';

export class AdaptiveQuality {
  constructor(initialProfile, onChange) {
    this.profile = initialProfile;
    this.onChange = onChange;
    this.samples = [];
    this.lastEvaluation = 0;
    this.lastChange = performance.now();
    this.lastAverage = 0;
  }

  record(frameTimeMs, now = performance.now()) {
    if (!Number.isFinite(frameTimeMs) || frameTimeMs <= 0) return;
    this.samples.push(frameTimeMs);
    if (this.samples.length > 120) this.samples.shift();
    if (this.samples.length < 45 || now - this.lastEvaluation < 2200) return;

    this.lastEvaluation = now;
    const average = this.samples.reduce((sum, value) => sum + value, 0) / this.samples.length;
    this.lastAverage = average;
    this.samples.length = 0;

    if (now - this.lastChange < 10000) return;

    const currentIndex = QUALITY_ORDER.indexOf(this.profile.name);
    let nextIndex = currentIndex;
    if (average > 27 && currentIndex > 0) nextIndex = currentIndex - 1;
    else if (average < 14.2 && currentIndex < QUALITY_ORDER.length - 1) nextIndex = currentIndex + 1;

    if (nextIndex === currentIndex) return;
    this.profile = QUALITY_PROFILES[QUALITY_ORDER[nextIndex]];
    this.lastChange = now;
    this.onChange(this.profile, average);
  }
}
