import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cameraWaypoints } from './cameraWaypoints';
import { cartridge } from './cartridge';
import { heroRig } from './heroRig';
import { floorGrid } from './retroGridShader';

export function mountStage() {
  const canvas = document.querySelector<HTMLCanvasElement>('#retro-stage');
  const slot = document.querySelector<HTMLButtonElement>('.instrument');
  if (!canvas || !slot) return;
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!gl) return;
  gsap.registerPlugin(ScrollTrigger);
  const renderer = new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene = new Scene();
  const camera = new PerspectiveCamera(32,1,.1,100);
  const key = new DirectionalLight(0xfffaf2,2.15);
  key.position.set(-4,7,5);
  const device = heroRig(), grid = floorGrid();
  scene.add(new HemisphereLight(0xffffff,0xded5ca,1.78),key,device.rig,grid);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dialogs=Array.from(document.querySelectorAll('dialog'));
  const events=new AbortController();
  const {signal}=events;
  let ready=false, pendingSize=true;
  let lost=false, active=false, pressed=false, dragging=false;
  let x=0,y=0,tx=0,ty=0, lift=0, hover=0, pulse=0;
  let startX=0,startY=0, moved=false, width=1,height=1;
  const clamp=gsap.utils.clamp(-1,1);
  const paused=()=>lost || document.hidden || dialogs.some(d=>d.open);
  function stop(){
    gsap.ticker.remove(draw);
    active=false;
  }
  function wake(){
    if (ready && !active && !paused() && !reduced.matches) {
      active=true;
      gsap.ticker.add(draw);
    }
  }
  scene.add(camera);
  const module = cartridge(camera, signal, wake);
  let pose:ReturnType<typeof cameraWaypoints>;
  const context=gsap.context(()=>{ pose=cameraWaypoints(camera,slot,wake,module); });

  function draw(_time:number, ms:number) {
    if (paused()) return stop();
    const still=reduced.matches;
    const {exit,strength,moving}=pose(still,ms);
    const decay=Math.exp(-15*Math.min(ms,50)/1000);
    x=tx+(x-tx)*decay;
    y=ty+(y-ty)*decay;
    lift=hover+(lift-hover)*decay;
    pulse*=decay;
    device.rig.visible=exit<1;
    device.rig.rotation.set(-.43+y*.11,x*.17,-.055+x*.035);
    device.rig.position.y=lift*.075-pulse*.16;
    grid.material.uniforms.strength.value=strength;
    grid.material.uniforms.contact.value=1-exit;
    renderer.render(scene,camera);
    if (slot.disabled) slot.disabled=false;
    if (still || (!moving && Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(lift-hover)+pulse<.001)) stop();
  }
  function reset(){
    tx=ty=hover=0;
    dragging=false;
    wake();
  }
  function sync() {
    if(paused()) return stop();
    if(pendingSize) return resize();
    if(reduced.matches){
      x=y=tx=ty=lift=hover=pulse=0;
      draw(0,0);
    } else wake();
  }
  function resize(){
    pendingSize=true;
    if(paused()) return stop();
    pendingSize=false;
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer.setSize(width,height,false);
    sync();
  }
  const observer=new MutationObserver(()=>{
    if (!reduced.matches || pendingSize || slot.disabled) sync();
  });
  dialogs.forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync,{signal});
  window.addEventListener('blur',reset,{signal});
  window.addEventListener('resize',resize,{signal});
  reduced.addEventListener('change',sync,{signal});
  canvas.addEventListener('webglcontextlost',()=>{lost=true;stop();slot.disabled=true;},{signal});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();},{signal});
  slot.addEventListener('pointerdown',e=>{
    startX=e.clientX; startY=e.clientY; moved=false;
    if (reduced.matches) return;
    dragging=true;
    slot.setPointerCapture(e.pointerId);
    hover=1; wake();
  },{signal});
  slot.addEventListener('pointermove',e=>{
    if (reduced.matches || (!dragging && e.pointerType!=='mouse')) return;
    const dx=e.clientX-startX,dy=e.clientY-startY;
    if(dragging && Math.hypot(dx,dy)>6) moved=true;
    tx=clamp(dragging ? dx/110 : (e.clientX/width-.72)*4);
    ty=clamp(dragging ? dy/110 : (e.clientY/height-.5)*2);
    hover=1; wake();
  },{signal});
  for (const type of ['pointerleave','pointerup','pointercancel']) slot.addEventListener(type,reset,{signal});
  slot.addEventListener('click',e=>{
    if(moved && e.detail) return;
    pressed=!pressed;
    slot.setAttribute('aria-pressed',String(pressed));
    device.toggle(pressed);
    pulse=1;
    sync();
  },{signal});
  ready=true;
  resize();
  return ()=>{
    if (!ready) return;
    ready=false;
    events.abort();
    slot.disabled=true;
    observer.disconnect();
    context.revert();
    stop();
    module.dispose();
    device.dispose();
    grid.material.dispose();
    grid.geometry.dispose();
    renderer.dispose();
  };
}
