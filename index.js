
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


window.addEventListener("load", ()=>{
  const range = document.querySelector("#velocity");
  const value = document.querySelector("#v_value");




  range.addEventListener("input",(event)=>{
    const velocity = event.target.value;
    value.textContent = velocity;
  })
})
