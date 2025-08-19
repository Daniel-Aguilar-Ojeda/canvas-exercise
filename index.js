class CanvasUI {
  ctx;
  size = { width: 0, height: 0 };

  constructor(selector) {
    const canvas = document.querySelector(selector);
    this.ctx = canvas.getContext('2d');
    this.size = { width: canvas.width, height: canvas.height };
  }

  get center() {
    return { x: this.size.width / 2, y: this.size.height / 2 };
  }
  resetCanvas(style = 'white') {
    this.ctx.fillStyle = style;
    this.ctx.fillRect(0, 0, this.size.width, this.size.height);
  }
}

class Circle {
  #canvas;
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
    const { centerX, centerY, radius, color } = this.geometry;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  updateCenter(centerX, centerY) {
    this.geometry.centerX = centerX;
    this.geometry.centerY = centerY;

    this.render();
  }
}

class CanvasApp {
  #circles = [];
  #canvas;

  startCanvas() {
    this.#canvas = new CanvasUI('#board');

    const blueCircle = this.#generateCircle(20, 'blue', 0, 100);
    const greenCircle = this.#generateCircle(20, 'green', 125, 50);

    this.#circles = [blueCircle, greenCircle];

    this.#circles.forEach(({ circle }) => circle.render());
  }

  animateCircle() {
    this.#canvas.resetCanvas('rgb(255 255 255 / 0.2)');
    this.#circles.forEach((circle) => {
      const { radialVelocity, lastTime } = this.#getRadialVelocity(
        circle.velocity,
        circle.lastTime
      );
      const angle = circle.orbitAngle + radialVelocity;
      const { centerX, centerY } = this.#getOrbitCenter(
        angle,
        circle.orbitRadius
      );
      circle.circle.updateCenter(centerX, centerY);
      circle.orbitAngle = angle;
      circle.lastTime = lastTime;
    });

    requestAnimationFrame(() => this.animateCircle());
  }

  updateProperty(value, id, property) {
    this.#circles.forEach((circle) => {
      if (circle.id === id) {
        circle[property] = value;
      }
    });
  }

  #getOrbitCenter(angle, orbitRadius) {
    const { x, y } = this.#canvas.center;
    const radians = (angle * Math.PI) / 180;
    const centerX = x + orbitRadius * Math.cos(radians);
    const centerY = y + orbitRadius * Math.sin(radians);

    return { centerX, centerY };
  }

  #getRadialVelocity(velocity, lastTime) {
    const now = performance.now();
    const delta = (now - lastTime) / 1000;
    //el valor de 30 es para que la animación sea más rapida, ya que sin él la animación es muy lenta.
    return { radialVelocity: velocity * delta * 30, lastTime: now };
  }

  #generateCircle(radius, color, orbitAngle, orbitRadius) {
    const { centerX, centerY } = this.#getOrbitCenter(orbitAngle, orbitRadius);
    const circleGeometry = {
      centerX: centerX,
      centerY: centerY,
      radius,
      color
    };
    const circle = new Circle(this.#canvas, circleGeometry);
    const lastTime = performance.now();

    return {
      id: color,
      circle,
      velocity: 1,
      orbitRadius,
      orbitAngle,
      lastTime
    };
  }
}

window.addEventListener('load', () => {
  const controls = [
    { vel: '#blue_vel', val: '#bv_value', orbit: '#blue_orbit', oval: '#bo_value', id: 'blue' },
    { vel: '#green_vel', val: '#gv_value', orbit: '#green_orbit', oval: '#go_value', id: 'green' }
  ];

  const app = new CanvasApp();
  app.startCanvas();
  app.animateCircle();

  controls.forEach(({ vel, val, orbit, oval, id }) => {
    const velRange = document.querySelector(vel);
    const velLabel = document.querySelector(val);
    const orbitRange = document.querySelector(orbit);
    const orbitLabel = document.querySelector(oval);

    velRange.addEventListener('input', (event) => {
      const value = event.target.value;
      velLabel.textContent = `Velocidad: ${value}`;
      app.updateProperty(Number(value), id, 'velocity');
    });

    orbitRange.addEventListener('input', (event) => {
      const value = event.target.value;
      orbitLabel.textContent = `Orbita: ${value}px`;
      app.updateProperty(Number(value), id, 'orbitRadius');
    });
  });
});
