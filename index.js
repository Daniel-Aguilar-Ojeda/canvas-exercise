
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
  resetCanvas(){
    this.ctx.fillStyle = "white";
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
  velocity = 1;

  startCanvas(){
    this.#canvas = new CanvasUI("#board");
    const circleGeometry = { centerX: this.#canvas.center.x, centerY: this.#canvas.center.y, radius: 50, color: "red" };
    this.#circle = new Circle(this.#canvas, circleGeometry);

    this.#circle.render();
  }

  animateCircle(){
    this.#canvas.resetCanvas();
    let newCenterX = this.#circle.geometry.centerX + this.velocity;
    const newCenterY = this.#circle.geometry.centerY;
    const { radius } = this.#circle.geometry;

    const isVisible = (newCenterX - radius) <= this.#canvas.size.width;

    if(!isVisible){
      newCenterX = -radius;
    }

    this.#circle.updateCenter(newCenterX, newCenterY);



    requestAnimationFrame(()=>this.animateCircle());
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
