"use strict";
import { CanvasUI } from "./elements/canvas-ui.js";
import { OrbitingCircle } from "./elements/orbiting.js";
import { RandomUtilies as RU } from "./elements/random-utilies.js";

export class CanvasApp {
  /**
   * @type {OrbitingCircle[]}
   */
  #orbitCircles = [];
  /**
   * @type {CanvasUI}
   */
  #canvas;
  #MIN_ORBIT_RADIUS = 100;
  #MAX_ORBIT_RADIUS = 150;
  #RADIUS = 8;
  #GRAVITY = 5;
  #updateUIHanlder;

  get GRAVITY() {
    return this.#GRAVITY;
  }

  get circlesLenght() {
    return this.#orbitCircles.length;
  }

  constructor() {
    this.#canvas = new CanvasUI("#board");
  }

  startListenClick(handler) {
    this.#updateUIHanlder = handler;
    this.#canvas.listenClick(() => {
      this.#generateCircle();
      handler();
    });
  }

  listenDoubleClick(handler) {
    this.#canvas.listenDoubleClick(handler);
  }

  animateCircle() {
    this.#canvas.renderShadow("rgb(255 255 255 / 0.4)");

    if (this.#orbitCircles.length === 0) this.#addCenter();

    this.#computeGravitationalForce();
    this.#orbitCircles.forEach((c) => c.updateAcceleration());

    requestAnimationFrame(() => this.animateCircle());
  }

  destroyCircleByPosition(x, y) {
    this.#orbitCircles = this.#orbitCircles.filter(
      ({ circle }) => !this.#canvas.isPointInPath(circle.path, x, y)
    );
  }

  destroyCircleById(id) {
    this.#orbitCircles = this.#orbitCircles.filter(
      (orbitCircle) => !(orbitCircle.id === id)
    );
  }

  updateGravityConstant(gravity) {
    this.#GRAVITY = gravity;
  }

  #addCenter() {
    const radius = 15;
    const orbitRadius = 0;
    const color = "#F6C665";
    const angle = 0;

    const sun = new OrbitingCircle(
      radius,
      color,
      angle,
      orbitRadius,
      this.#canvas,
      true
    );

    sun.circle.render();
    this.#orbitCircles.push(sun);
    this.#updateUIHanlder();
  }

  #generateCircle() {
    const orbitRadius = RU.getRandomValue(
      this.#MIN_ORBIT_RADIUS,
      this.#MAX_ORBIT_RADIUS
    );
    const color = RU.getRandomColorHex();
    const angle = RU.getRandomValue(0, 360);

    const circle = new OrbitingCircle(
      this.#RADIUS,
      color,
      angle,
      orbitRadius,
      this.#canvas
    );

    const inCollision = this.#orbitCircles
      .map((oc) => oc.inCollision(circle))
      .includes(true);
    if (inCollision) {
      return this.#generateCircle();
    }

    circle.updatePosition();
    this.#orbitCircles.push(circle);
  }

  #computeGravitationalForce() {
    const circles = this.#orbitCircles;

    for (let i = 0; i < circles.length; i++) {
      const circleA = circles[i];
      if (circleA.properties.static) {
        circleA.circle.render();
      }

      for (let j = i + 1; j < circles.length; j++) {
        const circleB = circles[j];

        if (circleA.inCollision(circleB)) {
          circleA.mergeBodies(circleB);
          this.destroyCircleById(circleB.id);
          this.#updateUIHanlder();
        } else {
          circleA.setGravityConstant(this.GRAVITY);
          circleB.setGravityConstant(this.GRAVITY);
          const force = circleA.computeGravitationalForce(circleB);

          if (!circleA.properties.static) circleA.addForce(force);
          circleB.addForce(force, -1);
        }
      }
    }
  }
}
