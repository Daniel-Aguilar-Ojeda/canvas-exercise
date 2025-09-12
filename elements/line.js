export class Line {
  /**
   * @type {CanvasUI}
   */
  #canvas;
  geometry = {
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    width: 1,
    color: 'dark'
  };

  constructor(canvas, geometry = this.geometry) {
    this.#canvas = canvas;

    this.geometry = {...this.geometry, ...geometry};
  }

  render() {
    const { ctx } = this.#canvas;
    const { x1, x2, y1, y2, width, color } = this.geometry;
    /**
     * @type {Path2D}
     */
    const line = new Path2D();
    line.moveTo(x1, y1);
    line.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;

    ctx.stroke(line);
  }
}