import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PerspectiveCamera } from 'three';
import type { cartridge } from './cartridge';
import { deckGeom } from '../scrollEngine';

const poses = [
  // azimuth, elevation, distance, grid opacity
  [.48,.46,10,.122],
  [1.32,.25,8,.17],
  [1.42,Math.PI/2,10,.035],
  [.49,.35,11,.125],
  [-.25,.145,10,.16],
];

export function cameraWaypoints(camera:PerspectiveCamera, slot:HTMLElement, wake:()=>void, module:ReturnType<typeof cartridge>) {
  const stops = ['projects','credentials','journey','contact'].map(id=>document.getElementById(id)!);
  const consoleBar = document.querySelector<HTMLElement>('.rig-console')!;
  const header = document.querySelector('header')!;
  const clamp = gsap.utils.clamp(0,1);
  const mix = (a:number,b:number,t:number) => a+(b-a)*t;
  const ease = (t:number) => t*t*(3-2*t);
  let width=1, height=1, cx=0, cy=0, travel=1;
  let limits:number[] = [], release=0;
  function measure() {
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    cx = slot.offsetLeft + slot.offsetWidth*.48;
    cy = header.offsetHeight + slot.offsetTop + slot.offsetHeight*.56;
    const scale = Math.min(slot.offsetWidth/7.95, slot.offsetHeight/6.75);
    poses[0][2] = height / (2*Math.tan(camera.fov*Math.PI/360)*Math.max(scale,1));
    travel = height * (width>768 && height>540 ? .87 : .64);
    const y = window.scrollY;
    const max = ScrollTrigger.maxScroll(window);
    limits = [0,...stops.map(el=>Math.min(max,el.getBoundingClientRect().top+y-header.offsetHeight))];
    limits[4] = max;
    release = stops[0].getBoundingClientRect().bottom + y - height;
    module.measure(header.offsetHeight);
  }
  measure();
  // The deck also responds to velocity. Outside it, skip long stationary holds.
  let last = -1;
  function update(self: ScrollTrigger) {
    const y = self.progress * self.end;
    const hold = limits.findIndex((stop, i) =>
      i > 0 && y >= stop && y < limits[i+1] - height*1.25 && (i!==1 || y>release+height));
    const position = hold > 0 ? limits[hold] : y;
    if (last !== position) wake();
    last = position;
  }
  const trigger = ScrollTrigger.create({
    start:0, end:'max', scrub:true, onUpdate:update, onRefresh:()=>{ measure(); wake(); }
  });
  return (ms:number) => {
    const y = trigger.progress * trigger.end;
    let i=0;
    while(i<3 && y>=limits[i+1]) i++;
    // Approach the next chapter on entry, independent of the local cartridge turn.
    const end=limits[i+1], start=i===0 ? 0 : Math.max(limits[i], end-height*1.25);
    const t=ease(clamp((y-start)/Math.max(1,end-start)));
    const param=(k:number)=>mix(poses[i][k],poses[i+1][k],t);
    let project = 0;
    const offset = Math.max(0,limits[1]-y) - Math.max(0,y-release);
    for (let n=1; n<deckGeom.length; n++) {
      const {start,height} = deckGeom[n];
      project += ease(clamp(1 + (y-start)/height));
    }
    const orbit = Math.min(1, project/Math.max(1,deckGeom.length-1)) * (i===1 ? 1-t : 0);
    const az=param(0)+orbit*.75, el=param(1)+orbit*.14;
    const pinned = width>768 && height>540;
    const exit=ease(clamp(pinned ? y/travel : (y-height*.32)/height));
    const opacity=String(pinned ? 1-ease(clamp(y/(travel*.47))) : 1);
    if(consoleBar.style.opacity!==opacity) consoleBar.style.opacity=opacity;
    const distance=param(2)*(1-.1*exit);
    const recenter=pinned ? travel : height*1.32;
    const center=ease(clamp((y-recenter)/Math.max(1,limits[1]-recenter)));
    const x=pinned ? mix(cx,width*1.7,exit) : cx;
    const top=pinned ? cy : cy-Math.min(height,Math.max(0,y-height*.32));
    camera.setViewOffset(width,height,(width/2-x)*(1-center),(height/2-top)*(1-center),width,height);
    camera.position.setFromSphericalCoords(distance,Math.PI/2-el,az);
    // Preserve azimuth at the pole. lookAt loses the heading directly above the table.
    camera.rotation.set(-el, az, 0, 'YXZ');
    const moving = module.update(y, offset, project, width, height, ms);
    return {exit,moving,strength:param(3) * (width<650 ? 1-.45*(1-exit) : 1)};
  };
}
