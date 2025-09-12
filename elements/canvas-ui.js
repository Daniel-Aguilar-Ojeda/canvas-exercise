export class CanvasUI {
  /**
   * @type {HTMLCanvasElement}
   */
  #canvas;
  #oneclickTimer;
  #TIME_TO_TRIGGER_ONECLICK = 200;
  /**
   * @type {CanvasRenderingContext2D}
   */
  ctx;
  size = { width: 0, height: 0 };

  constructor(selector) {
    this.#canvas = document.querySelector(selector);
    this.ctx = this.#canvas.getContext('2d');
    this.size = { width: this.#canvas.width, height: this.#canvas.height };
  }

  get center() {
    return { x: this.size.width / 2, y: this.size.height / 2 };
  }

  renderShadow(style = 'white') {
    this.ctx.fillStyle = style;
    this.ctx.fillRect(0, 0, this.size.width, this.size.height);
  }

  listenClick(handler) {
    this.#canvas.addEventListener('click', () => {
      clearTimeout(this.#oneclickTimer);
      this.#oneclickTimer = setTimeout(() => {
        handler();
      }, this.#TIME_TO_TRIGGER_ONECLICK);
    });
  }

  listenDoubleClick(handler) {
    this.#canvas.addEventListener('dblclick', (event) => {
      clearTimeout(this.#oneclickTimer);
      handler(event);
    });
  }

  isPointInPath(path, x, y) {
    return this.ctx.isPointInPath(path, x, y);
  }
}