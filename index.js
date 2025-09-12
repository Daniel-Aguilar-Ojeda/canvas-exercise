"use strict";
import { CanvasApp } from "./app.js";

function addRangeListener(/** @type {CanvasApp}*/ app) {
  const range = document.querySelector("#gravityRange");
  const rangeLabel = document.querySelector(".gravityLabel");
  range.value = app.GRAVITY;
  rangeLabel.textContent = `Constante Gravitacional: ${app.GRAVITY}`;

  range.addEventListener("input", (event) => {
    const gravityProportion = event.target.value;

    app.updateGravityConstant(gravityProportion);
    rangeLabel.textContent = `Constante Gravitacional: ${app.GRAVITY}`;
  });
}

window.addEventListener("load", () => {
  const counter = document.querySelector(".counter");
  const app = new CanvasApp();

  const updateCounter = () =>
    (counter.textContent = "Círculos: " + app.circlesLenght);

  addRangeListener(app);
  app.startListenClick(updateCounter);

  app.listenDoubleClick((event) => {
    const { offsetX, offsetY } = event;
    app.destroyCircleByPosition(offsetX, offsetY);
    updateCounter();
  });

  app.animateCircle();
});
