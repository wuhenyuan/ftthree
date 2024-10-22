export default class ColorInterpolator {
    constructor(start, end, duration) {
      this.start = start;
      this.end = end;
      this.duration = duration;
      this.value = start;
    }
  
    updateValue(time) {
      this.value = this.start + (this.end - this.start) * (time / this.duration);
    }
  }
  