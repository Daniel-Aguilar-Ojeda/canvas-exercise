class CanvasUI {
  #canvas;
  #oneclickTimer;
  #TIME_TO_TRIGGER_ONECLICK = 200;
  ctx;
  size = { width: 0, height: 0 };

  constructor(selector) {
    this.canvas = document.querySelector(selector);
    this.ctx = this.canvas.getContext('2d');
    this.size = { width: this.canvas.width, height: this.canvas.height };
  }

  get center() {
    return { x: this.size.width / 2, y: this.size.height / 2 };
  }

  renderShadow(style = 'white') {
    this.ctx.fillStyle = style;
    this.ctx.fillRect(0, 0, this.size.width, this.size.height);
  }

  listenClick(handler) {
    this.canvas.addEventListener('click', () => {
      clearTimeout(this.#oneclickTimer);
      this.#oneclickTimer = setTimeout(() => {
        handler();
      }, this.#TIME_TO_TRIGGER_ONECLICK);
    });
  }

  listenDoubleClick(handler) {
    this.canvas.addEventListener('dblclick', (event) => {
      clearTimeout(this.#oneclickTimer);

      handler(event);
    });
  }

  isPointInPath(path, x, y) {
    return this.ctx.isPointInPath(path, x, y);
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
  orbitRadius = 0;
  circleRadius = 0;
  #canvas;
  #velocity = 1;
  #orbitAngle = 0;
  #lastTime = performance.now();

  constructor(radius, color, orbitAngle, orbitRadius, velocity, canvas) {
    this.#canvas = canvas;
    const { centerX, centerY } = this.#getOrbitCenter(orbitAngle, orbitRadius);
    const circleGeometry = {
      centerX,
      centerY,
      radius,
      color
    };
    this.#velocity = velocity;
    this.circle = new Circle(this.#canvas, circleGeometry);
    this.orbitRadius = orbitRadius;
    this.#orbitAngle = orbitAngle;
    this.circleRadius = radius;
  }

  updatePosition() {
    const { radialVelocity, lastTime } = this.#getRadialVelocity(
      this.#velocity,
      this.#lastTime
    );
    const angle = this.#orbitAngle + radialVelocity;
    const { centerX, centerY } = this.#getOrbitCenter(angle, this.orbitRadius);
    this.circle.updateCenter(centerX, centerY);
    this.#orbitAngle = angle;
    this.#lastTime = lastTime;
  }

  updateColor(color) {
    this.circle.geometry.color = color;
  }

  inColision(orbitCircle, toleranceRange = 0) {
    const { circle } = orbitCircle;
    const distance = this.#getDistanceTo(circle);
    const radius = this.circle.geometry.radius + circle.geometry.radius;

    return distance < radius + toleranceRange;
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

    return { radialVelocity: velocity * delta * 5, lastTime: now };
  }

  #getDistanceTo(circle) {
    const { centerX: xc, centerY: yc } = circle.geometry;
    const { centerX, centerY } = this.circle.geometry;
    const dx = Math.pow(xc - centerX, 2);
    const dy = Math.pow(yc - centerY, 2);
    return Math.sqrt(dx + dy);
  }
}

class CanvasApp {
  colitions = 0;
  #orbitCircles = [];
  #canvas;
  #MIN_ORBIT_RADIUS = 50;
  #MAX_ORBIT_RADIUS = 150;
  #MIN_ORBIT_VELOCITY = 1;
  #MAX_ORBIT_VELOCITY = 8;
  #RADIUS = 7;
  #REPEAL_DELTA = 10;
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
    this.#canvas.renderShadow('rgb(255 255 255 / 0.2)');

    this.#handleColition();

    this.#orbitCircles.forEach((circle) => {
      circle.updatePosition();
    });

    requestAnimationFrame(() => this.animateCircle());
  }

  destroyCircle(x, y) {
    this.#orbitCircles = this.#orbitCircles.filter(
      ({ circle }) => !this.#canvas.isPointInPath(circle.path, x, y)
    );
  }

  addColisionListener(handler){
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

  #handleColition() {
    const circles = this.#orbitCircles;
    const REPEAL = this.#REPEAL_DELTA;
    const MIN_RADIUS = this.#MIN_ORBIT_RADIUS;
    const MAX_RADIUS = this.#MAX_ORBIT_RADIUS;

    for (let i = 0; i < circles.length; i++) {
      const circleA = circles[i];

      for (let j = i + 1; j < circles.length; j++) {
        const circleB = circles[j];

        if (!circleA.inColision(circleB, REPEAL)) continue;
        this.colitions +=1;
        if(this.#colitionHandlerListener) this.#colitionHandlerListener();
        // Change colors on collision
        circleA.updateColor(this.#getRandomColorHex());
        circleB.updateColor(this.#getRandomColorHex());

        // Adjust orbit radii
        const [inner, outer] = this.#sortOrbits(circleA, circleB);
        const innerRepeal = inner.orbitRadius - REPEAL;
        const outerRepeal = outer.orbitRadius + inner.circleRadius + REPEAL;
        inner.orbitRadius = Math.max(innerRepeal, MIN_RADIUS);
        outer.orbitRadius = Math.min(outerRepeal, MAX_RADIUS);

      }
    }
  }

  #sortOrbits(orbit1, orbit2) {
    return [orbit1, orbit2].sort((a, b) => a.orbitRadius - b.orbitRadius);
  }
}

window.addEventListener('load', () => {
  const counter = document.querySelector('.counter');
  const counterColision = document.querySelector('span.counter.colision');
  const app = new CanvasApp();
  
  const handleColition = ()=>counterColision.textContent = `Coliciones: ${app.colitions}`;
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
