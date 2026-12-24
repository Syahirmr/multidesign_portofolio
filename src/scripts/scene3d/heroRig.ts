import {
  BufferGeometry, CanvasTexture, Color, CylinderGeometry, Float32BufferAttribute,
  Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Printed fascia and LCD are rasterized only at assembly / on a deliberate toggle.
function print(width: number, height: number, paint: (c: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  paint(sheet.getContext('2d')!);
  const map = new CanvasTexture(sheet);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function display(alt: boolean) {
  return print(720, 260, c => {
    c.fillStyle = '#12181a';
    c.fillRect(0, 0, 720, 260);
    c.fillStyle = '#476065';
    for (let i = 18; i < 720; i += 18) {
      for (let j = 56; j < 240; j += 18) c.fillRect(i, j, 3, 3);
    }
    c.fillStyle = '#f4f1ea';
    c.font = 'bold 27px monospace';
    c.fillText(alt ? 'PULSA' : 'SINUS', 22, 36);
    c.fillText('SR   /   BDG', 486, 36);
    c.strokeStyle = alt ? '#ffd400' : '#10B981';
    c.lineWidth = 8;
    c.beginPath();
    for (let i = 0; i <= 680; i++) {
      const y = Math.sin(i * Math.PI / 113.33);
      c.lineTo(i + 20, 148 - 73 * (alt ? Math.sign(y) : y));
    }
    c.stroke();
  });
}

export function heroRig() {
  const rig = new Group();
  const parts: BufferGeometry[] = [];
  const ink = 0x202125, cream = 0xf4f1ea, black = 0x101114;
  const orange = 0xff5500, blue = 0x1d4ed8, yellow = 0xffd400;
  function add(g: BufferGeometry, color: number, x: number, y: number, z: number) {
    const rgb = new Color(color);
    const colors = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    parts.push(g.translate(x,y,z));
    return g;
  }
  function box(x: number,y: number,z: number,w: number,h: number,d: number,r: number,color: number) {
    return add(new RoundedBoxGeometry(w,h,d,2,r), color,x,y,z);
  }
  function dial(x: number,y: number,z: number,r: number,h: number,color: number) {
    const base = new CylinderGeometry(r,r,h,36);
    const g = base.toNonIndexed().rotateX(Math.PI / 2);
    base.dispose();
    return add(g,color,x,y,z);
  }
  // Sandwiched enclosure, seam, inset keyboard well and edge connectors.
  box(0,0,-.29,4.96,3.15,.42,.16,0xbcbab2);
  box(0,0,-.12,4.98,3.17,.14,.068,ink);
  box(0,0,.075,5,3.2,.32,.135,cream);
  box(0,-.92,.235,4.66,1.14,.08,.04,black);
  for (let i=0; i<13; i++) box(2.485,.97-i*.115,-.27,.015,.05,.18,.006,ink);
  box(-1.87,-1.576,-.28,.48,.025,.12,.012,black);
  box(-1.87,-1.592,-.28,.36,.016,.037,.007,0x818187);
  for (let i=0; i<2; i++) {
    const x = 1.62 + i*.36;
    dial(0,0,0,.108,.05,ink).rotateX(Math.PI/2).translate(x,-1.58,-.28);
    dial(0,0,0,.062,.06,black).rotateX(Math.PI/2).translate(x,-1.59,-.28);
  }
  for (let i=0; i<14; i++) {
    const x = -2.106 + i*.324;
    box(x,-.93,.328,.308,1.036,.174,.035,0xfffdf6);
    if (![2,6].includes(i%7)) box(x+.162,-.723,.46,.19,.655,.176,.034,ink);
  }
  // Large encoders with separate collars, caps and index marks.
  const colors = [blue,orange,yellow,ink];
  for (let i=0; i<4; i++) {
    const x = -.35+i*.57;
    dial(x,.834,.26,.256,.061,ink);
    dial(x,.834,.396,.219,.28,colors[i]);
    dial(x,.834,.54,.199,.014,colors[i]);
    box(0,.13,0,.031,.125,.014,.006,i===2?ink:cream)
      .rotateZ([.78,-.6,.19,-1][i]).translate(x,.834,.55);
  }
  box(-1.494,.799,.295,1.69,.75,.153,.07,ink);
  for (let i=0; i<9; i++) {
    const x = -2.13 + i*.443;
    box(x,.05,.25,.411,.393,.05,.022,0x595954);
    box(x,.05,.325,.366,.355,.16,.048,[orange,ink,ink,cream,cream,cream,blue,blue,yellow][i]);
    box(x,.09,.408,.095,.026,.008,.004,[1,2,6,7].includes(i)?cream:ink);
  }
  box(1.855,.05,.32,.827,.373,.175,.05,orange);
  box(1.855,.05,.41,.22,.034,.01,.004,ink);
  const body = mergeGeometries(parts);
  parts.forEach(g=>g.dispose());
  const plastic = new MeshStandardMaterial({ vertexColors:true, roughness:.58 });
  rig.add(new Mesh(body,plastic));

  const label = print(1440,900,c=>{
    c.fillStyle='#252527';
    c.font='bold 58px Arial';
    c.fillText('SR.',30,75);
    c.font='bold 24px monospace';
    c.fillText('SINTESIS  /  BANDUNG',154,71);
    c.fillRect(30,92,455,3);
    for (let i=0; i<4; i++) {
      const x = 615 + i*171;
      c.textAlign='center';
      c.fillText(['NADA','WARNA','TEMPO','LEVEL'][i],x,64);
      for (let a=-2.4; a<=2.41; a+=.24) {
        c.fillRect(x+Math.sin(a)*90,200-Math.cos(a)*90,5,6);
      }
    }
    for (let i=0;i<7;i++) for(let j=0;j<12;j++) {
      c.beginPath();
      c.arc(1232+i*26,42+j*26,8,0,Math.PI*2);
      c.fill();
    }
    c.fillRect(30,336,1380,2);
    c.fillRect(30,522,1380,2);
  });
  const panel = new Mesh(new PlaneGeometry(4.8,3),new MeshBasicMaterial({map:label,alphaTest:.45}));
  panel.position.z=.237;
  const screen = new Mesh(new PlaneGeometry(1.54,.56),new MeshBasicMaterial({map:display(false)}));
  screen.position.set(-1.494,.799,.374);
  rig.add(panel,screen);
  return {
    rig,
    toggle(active:boolean) {
      screen.material.map?.dispose();
      screen.material.map=display(active);
    },
    dispose() {
      for(const mesh of [panel,screen]) {
        mesh.material.map?.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      body.dispose();
      plastic.dispose();
    }
  };
}
