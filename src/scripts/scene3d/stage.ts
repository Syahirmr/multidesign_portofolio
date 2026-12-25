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
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const switches=Array.from(document.querySelectorAll<HTMLButtonElement>('.mode-strip button'));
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
  const dialogs=Array.from(document.querySelectorAll('dialog'));
  const events=new AbortController();
  const {signal}=events;
  let ready=false, pendingSize=true;
  let lost=false, active=false, dragging=false;
  let x=0,y=0,tx=0,ty=0, lift=0, hover=0;
  let elapsed=0, scan=0, mode=0, orbit=0, startOrbit=0;
  const easeOpen=gsap.parseEase('power3.out');
  let startX=0,startY=0, moved=false, width=1,height=1;
  const clamp=gsap.utils.clamp(-1,1);
  const paused=()=>lost || reduced.matches || document.hidden || dialogs.some(d=>d.open);
  function stop(){
    gsap.ticker.remove(draw);
    active=false;
  }
  function wake(){
    if (ready && !active && !paused()) {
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
    const {exit,strength,moving}=pose(ms);
    const dt=Math.min(ms,100);
    elapsed=exit>0 ? 1 : Math.min(1,elapsed+dt/1100);
    scan=exit>0 ? 1 : Math.min(1,scan+dt/490);
    const decay=Math.exp(-15*Math.min(ms,50)/1000);
    x=tx+(x-tx)*decay;
    y=ty+(y-ty)*decay;
    lift=hover+(lift-hover)*decay;
    device.rig.visible=exit<1;
    if(exit<1) device.pose(easeOpen(elapsed),Math.min(scan,elapsed*1.45),x,y,lift);
    grid.material.uniforms.strength.value=strength;
    grid.material.uniforms.contact.value=1-exit;
    renderer.render(scene,camera);
    if (slot.disabled) enable(true);
    if (!moving && elapsed===1 && scan===1 && Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(lift-hover)<.001) stop();
  }
  function enable(on:boolean) {
    slot.disabled=!on;
    for(const button of switches) button.disabled=!on;
  }
  function reset(){
    tx=orbit;
    ty=hover=0;
    dragging=false;
    wake();
  }
  function sync() {
    if(paused()) return stop();
    if(pendingSize) return resize();
    wake();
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
  const observer=new MutationObserver(sync);
  dialogs.forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync,{signal});
  window.addEventListener('blur',reset,{signal});
  window.addEventListener('resize',resize,{signal});
  reduced.addEventListener('change',()=>{
    if(reduced.matches) enable(false);
    sync();
  },{signal});
  canvas.addEventListener('webglcontextlost',()=>{lost=true;stop();enable(false);},{signal});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();},{signal});
  slot.addEventListener('pointerdown',e=>{
    startX=e.clientX; startY=e.clientY; moved=false;
    if (reduced.matches) return;
    startOrbit=orbit;
    dragging=true;
    slot.setPointerCapture(e.pointerId);
    hover=1; wake();
  },{signal});
  slot.addEventListener('pointermove',e=>{
    if (reduced.matches || (!dragging && e.pointerType!=='mouse')) return;
    const dx=e.clientX-startX,dy=e.clientY-startY;
    if(dragging && Math.hypot(dx,dy)>6) moved=true;
    if(dragging && moved) orbit=clamp(startOrbit+dx/Math.min(285,width*.46));
    tx=dragging ? orbit : clamp(orbit+clamp((e.clientX/width-(width<900 ? .5 : .72))*4)*.16);
    ty=clamp(dragging ? dy/110 : (e.clientY/height-.5));
    hover=1; wake();
  },{signal});
  for (const type of ['pointerleave','pointerup','pointercancel']) slot.addEventListener(type,reset,{signal});
  function choose(index:number){
    mode=index;
    switches.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===mode)));
    device.select(mode);
    scan=0;
    wake();
  }
  switches.forEach((button,i)=>button.addEventListener('click',()=>choose(i),{signal}));
  slot.addEventListener('click',e=>{
    if(!moved || !e.detail) choose((mode+1)%3);
  },{signal});
  slot.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    e.preventDefault();
    tx=orbit=clamp(orbit+(e.key==='ArrowRight' ? .32 : -.32));
    wake();
  },{signal});
  ready=true;
  resize();
  return ()=>{
    if (!ready) return;
    ready=false;
    events.abort();
    enable(false);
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
