"use-strict";
import { Circle } from "./body.js";
import { RandomUtilies as RU } from "./random-utilies.js";
import { Movement, Gravity, Geometry } from "./physics.js";
import { Line } from "./line.js";

export class OrbitingCircle {
  /**
   * @type {Circle}
   */
  circle;

  id = "";
  properties = {
    mass: 0,
    static: false,
    velocity: {
      vx: RU.getRandomValue(-0.8, 0.8),
      vy: RU.getRandomValue(-0.8, 0.8),
    },
    acceleration: {
      ax: 1,
      ay: 1,
    },
    forces: [],
  };

  /**
   * @type {CanvasUI}
   */
  #canvas;
  #lastTime = performance.now();
  #massProportion = 1.4;
  /**
   * @type OrbitingCircle[]
   */
  #GRAVITY_CONSTANT = 10;

  #centers = []; //[{venterX,centerY}]

  constructor(
    radius,
    color,
    orbitAngle,
    orbitRadius,
    canvas,
    staticMovment = false
  ) {
    this.#canvas = canvas;
    const orbitRadAngle = (orbitAngle * Math.PI) / 180;
    const { centerX, centerY } = this.#getInitialOrbitCenter(
      orbitRadAngle,
      orbitRadius
    );
    const circleGeometry = {
      centerX,
      centerY,
      radius,
      color,
    };
    this.circle = new Circle(this.#canvas, circleGeometry);
    this.properties.static = staticMovment;
    if (staticMovment) this.#massProportion *= 3;

    this.properties.mass = radius * this.#massProportion;
    this.id = RU.getRandomString(7);
  }

  updatePosition() {
    if (this.properties.static) return;
    const { vx, vy, lastTime } = this.#applyAceleration(this.#lastTime);
    this.properties.velocity = { vx, vy };
    const currentCenter = structuredClone(this.circle.geometry);
    const centerX = currentCenter.centerX + vx;
    const centerY = currentCenter.centerY + vy;
    this.circle.updateCenter(centerX, centerY);

    this.#centers.push(currentCenter);

    this.#drawPath();
    this.#lastTime = lastTime;
  }

  updateColor(color) {
    this.circle.geometry.color = color;
  }

  setGravityConstant(gravity) {
    this.#GRAVITY_CONSTANT = gravity;
  }

  inCollision(/** @type {OrbitingCircle} */ orbitCircle, toleranceRange = 0) {
    const { circle } = orbitCircle;
    const { d } = this.#getDistanceTo(circle);
    const radius =
      this.circle.geometry.radius + circle.geometry.radius + toleranceRange;

    const isCollisionDetected = d < radius;

    return isCollisionDetected;
  }

  addForce(force, direction = 1) {
    const { fx, fy } = force;
    this.properties.forces.push({ fx: direction * fx, fy: direction * fy });
  }

  updateAcceleration() {
    const fx = this.properties.forces
      .map((f) => f.fx)
      .reduce((p, c) => p + c, 0);
    const fy = this.properties.forces
      .map((f) => f.fy)
      .reduce((p, c) => p + c, 0);
    const { mass } = this.properties;
    const ax = fx / mass;
    const ay = fy / mass;

    this.properties.acceleration = { ax, ay };
    this.properties.forces = [];
    this.updatePosition();
  }

  computeGravitationalForce(/** @type {OrbitingCircle} */ body) {
    const body1 = {
      mass: this.properties.mass,
      x: this.circle.geometry.centerX,
      y: this.circle.geometry.centerY,
    };
    const body2 = {
      mass: body.properties.mass,
      x: body.circle.geometry.centerX,
      y: body.circle.geometry.centerY,
    };

    return Gravity.computeGravitationalForce(
      body1,
      body2,
      this.#GRAVITY_CONSTANT
    );
  }

  mergeBodies(/** @type {OrbitingCircle} */ body) {
    if (this.properties.static) return;
    const { circle } = body;
    const newRadius = this.#computeModule(
      circle.geometry.radius,
      this.circle.geometry.radius
    );
    const body1 = {
      mass: this.properties.mass,
      vx: this.properties.velocity.vx,
      vy: this.properties.velocity.vy,
    };

    const body2 = {
      mass: body.properties.mass,
      vx: body.properties.velocity.vx,
      vy: body.properties.velocity.vy,
    };

    const { vx, vy } = Movement.computeTwoBodiesMomentum(body1, body2);

    this.circle.updateRadius(newRadius);
    this.properties.velocity = { vx, vy };
    this.properties.mass = this.#massProportion * newRadius;
  }

  #getDistanceTo(/** @type {Circle} */ circle) {
    const point1 = {
      x: this.circle.geometry.centerX,
      y: this.circle.geometry.centerY,
    };
    const point2 = {
      x: circle.geometry.centerX,
      y: circle.geometry.centerY,
    };
    return Geometry.distanceBetween2Points(point1, point2);
  }

  #getInitialOrbitCenter(angle, orbitRadius) {
    const { x, y } = this.#canvas.center;
    const cartasian = Geometry.polar2Cartasian(angle, orbitRadius);
    const centerX = x + cartasian.x;
    const centerY = y + cartasian.y;

    return { centerX, centerY };
  }

  #applyAceleration(lastTime) {
    const now = performance.now();
    const delta = (now - lastTime) / 1000;
    // const delta = 0.01;
    const { ax, ay } = this.properties.acceleration;
    const { vx, vy } = this.properties.velocity;
    const vdx = vx + ax * delta;
    const vdy = vy + ay * delta;

    return { vx: vdx, vy: vdy, lastTime: now };
  }

  #computeModule(px, py) {
    return Math.sqrt(px * px + py * py);
  }

  #drawPath() {
    if (this.#centers.length <= 2) return;

    for (let ix = 1; ix < this.#centers.length; ix++) {
      const center1 = this.#centers[ix - 1];
      const center2 = this.#centers[ix];
      const line = new Line(this.#canvas, {
        x1: center1.centerX,
        x2: center2.centerX,
        y1: center1.centerY,
        y2: center2.centerY,
        color: `rgb(from ${this.circle.geometry.color} r g b / 0.05)`,
        width: this.circle.geometry.radius * 0.3
      });
      line.render();
    }

    if (this.#centers.length >= 500) {
      this.#centers.shift();
    }
  }
}
