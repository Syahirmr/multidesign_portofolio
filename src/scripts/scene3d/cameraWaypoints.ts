import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PerspectiveCamera } from 'three';

const poses = [
  // azimuth, elevation, distance, grid opacity
  [.47,.48,10,.16],
  [1.12,.27,9,.12],
  [1.42,Math.PI/2,10,.035],
  [.62,.18,11,.13],
  [.18,.10,13,.17],
];

export function cameraWaypoints(camera:PerspectiveCamera, slot:HTMLElement, wake:()=>void) {
  const stops = ['projects','credentials','journey','contact'].map(id=>document.getElementById(id)!);
  const header = document.querySelector('header')!;
  const clamp = gsap.utils.clamp(0,1);
  const mix = (a:number,b:number,t:number) => a+(b-a)*t;
  const ease = (t:number) => t*t*(3-2*t);
  let width=1, height=1, cx=0, cy=0, travel=1;
  let limits:number[] = [];
  function measure() {
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    cx = slot.offsetLeft + slot.offsetWidth/2;
    cy = header.offsetHeight + slot.offsetTop + slot.offsetHeight/2;
    const scale = Math.min(slot.offsetWidth/5.95, slot.offsetHeight/4.6);
    poses[0][2] = height / (2*Math.tan(camera.fov*Math.PI/360)*Math.max(scale,1));
    travel = height * (width>768 && height>540 ? .87 : .64);
    const y = window.scrollY;
    const max = ScrollTrigger.maxScroll(window);
    limits = [0,...stops.map(el=>Math.min(max,el.getBoundingClientRect().top+y-header.offsetHeight))];
    limits[4] = max;
  }
  measure();
  // Don't redraw a stationary floor while a long section scrolls over it.
  let last = -1;
  function update(self: ScrollTrigger) {
    const y = self.progress * self.end;
    const hold = limits.findIndex((stop, i) =>
      i > 0 && y >= stop && y < limits[i+1] - height*1.25);
    const position = hold > 0 ? limits[hold] : y;
    if (last !== position) wake();
    last = position;
  }
  const trigger = ScrollTrigger.create({
    start:0, end:'max', scrub:true, onUpdate:update, onRefresh:()=>{ measure(); wake(); }
  });
  return (still:boolean) => {
    const y = still ? 0 : trigger.progress * trigger.end;
    let i=0;
    while(i<3 && y>=limits[i+1]) i++;
    // Hold the project view while reading the deck. Approach the next chapter on entry.
    const end=limits[i+1], start=i===0 ? 0 : Math.max(limits[i], end-height*1.25);
    const t=ease(clamp((y-start)/Math.max(1,end-start)));
    const param=(k:number)=>mix(poses[i][k],poses[i+1][k],t);
    const az=param(0), el=param(1);
    const exit=ease(clamp(y/travel));
    const distance=param(2)*(1-.1*exit);
    const center=ease(clamp((y-travel)/Math.max(1,limits[1]-travel)));
    const x=mix(cx,width*1.7,exit);
    camera.setViewOffset(width,height,(width/2-x)*(1-center),(height/2-cy)*(1-center),width,height);
    camera.position.setFromSphericalCoords(distance,Math.PI/2-el,az);
    // Preserve azimuth at the pole. lookAt loses the heading directly above the table.
    camera.rotation.set(-el, az, 0, 'YXZ');
    return {exit,strength:param(3) * (width<650 ? 1-.45*(1-exit) : 1)};
  };
}
