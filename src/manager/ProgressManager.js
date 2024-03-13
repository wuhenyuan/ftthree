/**
 * A progress bar.
 *
 * @type {HTMLElement}
 * @private
 */

let progressBar = null;

/**
 * A progress manager.
 */

export default class ProgressManager {
  /**
   * Initializes the progress manager.
   */

  static initialize() {
    progressBar = document.querySelector('.progress-bar > div');
  }

  /**
   * Sets the loading progress.
   *
   * @param {number} url - The current item's URL.
   * @param {number} loaded - The amount of loaded items.
   * @param {number} total - The amount of total items.
   */

  static updateProgress(url, loaded, total) {
    const progress = (loaded / total) * 100.0;
    progressBar.style.width = `${progress.toFixed(0)}%`;
  }

  /**
   * Resets the loading progress.
   */

  static reset() {
    progressBar.removeAttribute('style');
  }
}
