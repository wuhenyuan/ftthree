/**
 * 有序提取数值
 */
export default class NumberExtractor{
  constructor() {
    this.pool = [0];
  }

  // 提取下一个数值
  extractNext() {
    const number = this.pool.shift();
    if (!this.pool.length) this.pool.push(number + 1);

    return number;
  }

  // 释放
  releaseNumber(number) {
    if (typeof number !== 'number') return;
    if (number > this.pool[this.pool.length - 1] || number < 0) return;
    this.pool.unshift(number);
    this.pool.sort((a, b) => a-b);
  }

  reset() {
    this.pool = [1];
  }
}
