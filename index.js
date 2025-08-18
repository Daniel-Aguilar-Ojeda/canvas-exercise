
class CanvasUI{
  ctx
  size = { width:0, height: 0 };

  constructor(selector){
    const canvas = document.querySelector(selector);
    this.ctx = canvas.getContext("2d");
    this.size = {width: canvas.width, height: canvas.height};
  }

  get center(){
    return { x: this.size.width / 2, y: this.size.height / 2 }
  }
  resetCanvas(style = "white"){
    this.ctx.fillStyle = style;
    this.ctx.fillRect(0, 0, this.size.width, this.size.height);
  }
}

class Circle{
  #canvas
  geometry = {
    centerX: 0,
    centerY: 0,
    radius: 0,
    color: "white"
  }

  constructor(canvas, geometry){
    this.#canvas = canvas;
    this.geometry = geometry;
    
  }

  render(){
    const { ctx } = this.#canvas;
    const { centerX, centerY, radius, color} = this.geometry;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2*Math.PI);
    ctx.fillStyle = color;
    ctx.fill()
  }

  updateCenter(centerX, centerY){
    this.geometry.centerX = centerX;
    this.geometry.centerY = centerY;

    this.render();
  }
}


class CanvasApp{
  #circle
  #canvas
  #orbitRadius = 100;
  #currentAngle = 0;
  #lastTime = performance.now();
  velocity = 1;
  

  startCanvas(){
    this.#canvas = new CanvasUI("#board");
    const {centerX, centerY} = this.#getOrbitCenter(0)

    const circleGeometry = { centerX, centerY, radius: 30, color: "red" };
    this.#circle = new Circle(this.#canvas, circleGeometry);

    this.#circle.render();
  }

  animateCircle(){
    this.#canvas.resetCanvas("rgb(255 255 255 / 0.3)");
    this.#currentAngle += this.#getRadialVelocity();
    console.log(this.#currentAngle)
    if(this.#currentAngle >= 360) this.#currentAngle = 0;
    const {centerX, centerY} = this.#getOrbitCenter(this.#currentAngle);

    this.#circle.updateCenter(centerX, centerY);

    requestAnimationFrame(()=>this.animateCircle());
  }

  #getOrbitCenter(angle, orbitRadius = this.#orbitRadius){
    const { x, y } = this.#canvas.center;
    const radians = (angle * Math.PI)/180;
    const centerX = x + orbitRadius*Math.cos(radians);
    const centerY = y + orbitRadius*Math.sin(radians);

    return {centerX, centerY};
  }

  #getRadialVelocity(){
    const now = performance.now();
    const delta = (now - this.#lastTime) / 1000;
    this.#lastTime = now;
    //el valor de 30 es para que la animación sea más rapida, ya que sin él la animación es myu lenta.
    return this.velocity * delta * 30;
  }
}


window.addEventListener("load", ()=>{
  const range = document.querySelector("#velocity");
  const value = document.querySelector("#v_value");

  const app = new CanvasApp();

  app.startCanvas();

  app.animateCircle();



  range.addEventListener("input",(event)=>{
    const velocity = event.target.value;
    value.textContent = velocity;
    app.velocity = Number(velocity);
  })
})
