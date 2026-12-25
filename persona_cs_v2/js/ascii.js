const GLYPHS = " .:-=+*#%@01/\|<>[]{}~";
export function createAsciiBackground(canvas, enabled = true) {
  const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return { setEnabled() {}, destroy() {} };
  let active = Boolean(enabled) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, tick = 0, width = 0, height = 0, dpr = 1, pointer = {x:.5,y:.5};
  const resize=()=>{dpr=Math.min(devicePixelRatio||1,1.5);width=innerWidth;height=innerHeight;canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  const move=e=>{pointer={x:e.clientX/Math.max(1,width),y:e.clientY/Math.max(1,height)};};
  const frame=()=>{if(!active)return;tick++;ctx.clearRect(0,0,width,height);ctx.font="11px ui-monospace,monospace";ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--muted").trim()||"#aaa";ctx.globalAlpha=.22;
    const cols=Math.ceil(width/13),rows=Math.ceil(height/17);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const dx=x/cols-pointer.x,dy=y/rows-pointer.y;const v=(Math.sin(x*.12+tick*.012)+Math.cos(y*.13-tick*.009)+Math.sin(Math.hypot(dx,dy)*16-tick*.02))/3;const i=Math.max(0,Math.min(GLYPHS.length-1,Math.floor((v+1)/2*GLYPHS.length)));if(GLYPHS[i]!==" ")ctx.fillText(GLYPHS[i],x*13,y*17);}ctx.globalAlpha=1;raf=requestAnimationFrame(frame);};
  const start=()=>{if(active&&!raf)raf=requestAnimationFrame(frame);};const stop=()=>{cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,width,height);};
  resize();window.addEventListener("resize",resize,{passive:true});window.addEventListener("pointermove",move,{passive:true});document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  start();return {setEnabled(value){active=Boolean(value)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;active?start():stop();},destroy(){stop();window.removeEventListener("resize",resize);window.removeEventListener("pointermove",move);}};
}
