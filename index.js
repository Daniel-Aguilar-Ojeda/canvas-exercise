class CanvasUI {
  #canvas;
  #oneclickTimer;
  #TIME_TO_TRIGGER_ONECLICK = 200;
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

class Line {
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

    this.geometry = geometry;
  }

  render() {
    const { ctx } = this.#canvas;
    const { x1, x2, y1, y2, width, color } = this.geometry;

    const line = new Path2D();
    line.moveTo(x1, y1);
    line.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;

    ctx.stroke(line);
  }
}

class Circle {
  #canvas;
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

class OrbitingCircle {
  circle;
  velocity = 1;
  id = '';
  #lines = [];
  #canvas;
  #orbitRadius = 0;
  #orbitAngle = 0;
  #lastTime = performance.now();
  /**
   * @type OrbitingCircle[]
   */
  #circlesOnCollision = [];

  constructor(radius, color, orbitAngle, orbitRadius, velocity, canvas) {
    this.#canvas = canvas;
    const { centerX, centerY } = this.#getOrbitCenter(orbitAngle, orbitRadius);
    const circleGeometry = {
      centerX,
      centerY,
      radius,
      color
    };
    this.velocity = velocity;
    this.circle = new Circle(this.#canvas, circleGeometry);
    this.#orbitRadius = orbitRadius;
    this.#orbitAngle = orbitAngle;
    this.id = this.#getId();
  }

  updatePosition() {
    const { radialVelocity, lastTime } = this.#getRadialVelocity(
      this.velocity,
      this.#lastTime
    );
    const angle = this.#orbitAngle + radialVelocity;
    const { centerX, centerY } = this.#getOrbitCenter(angle, this.#orbitRadius);
    this.circle.updateCenter(centerX, centerY);
    this.#orbitAngle = angle > 360 ? 0 : angle;
    this.#lastTime = lastTime;
  }

  updateColor(color) {
    this.circle.geometry.color = color;
  }

  inCollision(orbitCircle, toleranceRange = 0, save = false) {
    const { circle } = orbitCircle;
    const { d } = this.#getDistanceTo(circle);
    const radius =
      this.circle.geometry.radius + circle.geometry.radius + toleranceRange;

    const isCollisionDetected = d < radius;

    if(save){
      return this.#checkLastCollition(orbitCircle.id, isCollisionDetected);
    }

    return isCollisionDetected
  }

  renderLine(orbitCircle) {
    const { centerX, centerY } = this.circle.geometry;
    const { centerX: x2, centerY: y2 } = orbitCircle.circle.geometry;
    const line = new Line(this.#canvas, {
      x1: centerX,
      y1: centerY,
      x2,
      y2,
      color: '#d9d8d8ff',
      width: 1
    });
    line.render();

    this.#lines.push(line);
  }

  clearLines() {
    this.#lines = [];
  }

  #getDistanceTo(circle) {
    const { centerX: xc, centerY: yc } = circle.geometry;
    const { centerX, centerY } = this.circle.geometry;
    const dx = xc - centerX;
    const dy = yc - centerY;
    const d = Math.sqrt(Math.pow(dx, 2) + Math.pow(dy, 2));
    return { d, dx, dy };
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
    const radialVelocity = velocity * delta * 3;
    return { radialVelocity, lastTime: now };
  }

  #getId() {
    return Math.random().toString(36).substring(2, 7);
  }

  #addCircleInCollision(id) {
    const timestamp = Date.now();
    const circleInCollition = {
      id,
      timestamp
    };
    this.#circlesOnCollision.push(circleInCollition);
  }

  #removeCircleInCollision(id){
    this.#circlesOnCollision = this.#circlesOnCollision.filter(c=>c.id !== id);
  }

  /**
   * 
   * @param {string} id 
   * @param {boolean} inCollition 
   * @returns boolean
   */
  #checkLastCollition(id, inCollition) {
    const circle = this.#circlesOnCollision.find(c => c.id === id);

    if (inCollition) {
      if (!circle) {
        this.#addCircleInCollision(id);
        return true;
      }
      // Omit collision if within 200ms of last collision
      return Date.now() - circle.timestamp >= 200;
    } else {
      if (circle) {
        this.#removeCircleInCollision(id);
      }
      return false;
    }
  }
}

class CanvasApp {
  colitions = 0;
  #orbitCircles = [];
  #canvas;
  #MIN_ORBIT_RADIUS = 50;
  #MAX_ORBIT_RADIUS = 150;
  #MIN_ORBIT_VELOCITY = 1;
  #MAX_ORBIT_VELOCITY = 15;
  #RADIUS = 8;
  #REPEAL_DELTA = 5;
  #LINE_DISTANCE = this.#REPEAL_DELTA + 20;
  #colitionHandlerListener;

  get circlesLenght() {
    return this.#orbitCircles.length;
  }

  constructor() {
    this.#canvas = new CanvasUI('#board');
  }

  startListenClick(handler) {
    this.#canvas.listenClick(() => {
      this.#generateCircle();
      handler();
    });
  }

  listenDoubleClick(handler) {
    this.#canvas.listenDoubleClick(handler);
  }

  animateCircle() {
    this.#canvas.renderShadow('rgb(255 255 255 / 0.4)');

    this.#handleCollision();

    requestAnimationFrame(() => this.animateCircle());
  }

  destroyCircle(x, y) {
    this.#orbitCircles = this.#orbitCircles.filter(
      ({ circle }) => !this.#canvas.isPointInPath(circle.path, x, y)
    );
  }

  addColisionListener(handler) {
    this.#colitionHandlerListener = handler;
  }

  #generateCircle() {
    const orbitRadius = this.#getRandomValue(
      this.#MIN_ORBIT_RADIUS,
      this.#MAX_ORBIT_RADIUS
    );
    const velocity = this.#getRandomValue(
      this.#MIN_ORBIT_VELOCITY,
      this.#MAX_ORBIT_VELOCITY
    );
    const color = this.#getRandomColorHex();
    const angle = this.#getRandomValue(0, 360);
    const circle = new OrbitingCircle(
      this.#RADIUS,
      color,
      angle,
      orbitRadius,
      velocity,
      this.#canvas
    );

    const inCollision = this.#orbitCircles
      .map((oc) => oc.inCollision(circle, this.#REPEAL_DELTA))
      .includes(true);
    if (inCollision) {
      return this.#generateCircle();
    }
    circle.updatePosition();
    this.#orbitCircles.push(circle);
  }

  #getRandomValue(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  #getRandomColorHex() {
    return (
      '#' +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, '0')
    );
  }

  #handleCollision() {
    const circles = this.#orbitCircles;
    const REPEAL = this.#REPEAL_DELTA;

    for (let i = 0; i < circles.length; i++) {
      const circleA = circles[i];
      circleA.clearLines();

      for (let j = i + 1; j < circles.length; j++) {
        const circleB = circles[j];

        if (circleA.inCollision(circleB, REPEAL, true)) {
          this.#interactOnColision(circleA, circleB);
        } else {
          const closeToColision = circleA.inCollision(
            circleB,
            this.#LINE_DISTANCE
          );
          if (closeToColision) {
            circleA.renderLine(circleB);
          }
        }
      }

      circleA.updatePosition();
    }
  }

  #interactOnColision(circleA, circleB) {
    this.colitions += 1;
    if (this.#colitionHandlerListener) this.#colitionHandlerListener();
    // Change colors on collision
    circleA.updateColor(this.#getRandomColorHex());
    circleB.updateColor(this.#getRandomColorHex());

    const velocityA = circleA.velocity;
    circleA.velocity = circleB.velocity;
    circleB.velocity = velocityA;
    //Busque implementar una correción de distancia, pero no lo logre.
  }
}

window.addEventListener('load', () => {
  const counter = document.querySelector('.counter');
  const counterColision = document.querySelector('span.counter.colision');
  const app = new CanvasApp();

  const handleColition = () =>
    (counterColision.textContent = `Coliciones: ${app.colitions}`);
  const updateCounter = () =>
    (counter.textContent = 'Círculos: ' + app.circlesLenght);

  app.startListenClick(updateCounter);

  app.addColisionListener(handleColition);

  app.listenDoubleClick((event) => {
    const { offsetX, offsetY } = event;
    app.destroyCircle(offsetX, offsetY);
    updateCounter();
  });

  app.animateCircle();
});
