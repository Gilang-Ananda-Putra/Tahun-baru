export class LocalClock {
  constructor({ time, date, zone }) {
    this.timeElement = time;
    this.dateElement = date;
    this.zoneElement = zone;
    this.timer = null;
    this.timeFormatter = new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    this.dateFormatter = new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    this.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local device time';
  }

  update() {
    const now = new Date();
    this.timeElement.textContent = this.timeFormatter.format(now);
    this.dateElement.textContent = this.dateFormatter.format(now);
    this.zoneElement.textContent = this.timeZone.toUpperCase();
    this.timeElement.dateTime = now.toISOString();
  }

  start() {
    this.stop();
    this.update();
    this.timer = window.setInterval(() => this.update(), 1000);
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }
}
