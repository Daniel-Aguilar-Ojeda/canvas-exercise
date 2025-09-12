"use-strict";

export class Circle {
  /**
   * @type {CanvasUI}
   */
  #canvas;
  /**
   * @type {Path2D}
   */
  path;
  geometry = {
    centerX: 0,
    centerY: 0,
    radius: 0,
    color: 'white'
  };

  constructor(canvas, geometry) {
    this.#canvas = canvas;
    this.geometry = geometry;
  }

  render() {
    const { ctx } = this.#canvas;
    const { centerX, centerY, radius } = this.geometry;
    const circle = new Path2D();
    circle.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    //Se genera gradiente aquí para ajustar el centro del gradiente respecto al centro del círculo.
    const gradient = this.#generateGradient();
    ctx.fillStyle = gradient;
    ctx.fill(circle);
    this.path = circle;
  }

  updateCenter(centerX, centerY) {
    this.geometry.centerX = centerX;
    this.geometry.centerY = centerY;
    this.render();
  }

  updateRadius(radius) {
    this.geometry.radius = radius;
    this.render()
  }

  #generateGradient() {
    const { ctx } = this.#canvas;
    const { centerX, centerY, radius, color } = this.geometry;
    const radians = (225 * Math.PI) / 180; //angle inner circle
    //position inner circle
    const x = centerX + radius * 0.3 * Math.cos(radians);
    const y = centerY + radius * 0.3 * Math.sin(radians);
    const gradient = ctx.createRadialGradient(
      x,
      y,
      radius * 0.1,
      x,
      y,
      radius * 2
    );

    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.9, color);
    return gradient;
  }
}