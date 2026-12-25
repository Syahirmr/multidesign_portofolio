import {
  BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, Matrix4,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { artwork, display } from './workstationDisplay';

const black=0x0b0e15, dark=0x232732, alloy=0x454a54, steel=0x79818e;
const orange=0xff5500, yellow=0xffd400, blue=0x2055ed;

function assembly(parent: Group) {
  const pieces: BufferGeometry[] = [];
  function box(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,r=0) {
    const part = r ? new RoundedBoxGeometry(w,h,d,1,r) : new BoxGeometry(w,h,d).toNonIndexed();
    const rgb = new Color(tint);
    const colors = new Float32Array(part.getAttribute('position').count*3);
    for(let i=0;i<colors.length;i+=3) rgb.toArray(colors,i);
    part.setAttribute('color',new Float32BufferAttribute(colors,3));
    pieces.push(part.translate(x,y,z));
    return part;
  }
  function finish() {
    const merged = mergeGeometries(pieces);
    pieces.forEach(part=>part.dispose());
    parent.add(new Mesh(merged,new MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.15})));
  }
  return {box,finish};
}

function decal(parent:Group,map:Texture,w:number,h:number,x:number,y:number,z:number,flat=false) {
  const plate=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,alphaTest:.4}));
  plate.position.set(x,y,z);
  if(flat) plate.rotation.x=-Math.PI/2;
  parent.add(plate);
}

function keyboard(base: Group) {
  const rows = [
    'ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 DEL',
    '~ 1 2 3 4 5 6 7 8 9 0 - + RET:1.8',
    'TAB:1.5 Q W E R T Y U I O P [ ] |:1.3',
    'CAPS:1.8 A S D F G H J K L : " ENTER:2',
    'SHIFT:2.2 Z X C V B N M , . / ↑ END:1.6',
    'CTRL:1.4 FN ALT SPACE:6 ALT CTRL:1.4 ← ↓ →',
  ].map(row=>row.split(' '));
  const keys = new InstancedMesh(new RoundedBoxGeometry(.298,.098,.26,1,.034),
    new MeshStandardMaterial({roughness:.6}),rows.flat().length);
  const matrix=new Matrix4();
  let n=0;
  const legends=artwork(1600,600,c=>{
    c.scale(320,320);
    c.textAlign='center';
    c.textBaseline='middle';
    rows.forEach((row,i)=>{
      const weights=row.map(k=>Number(k.split(':')[1]||1));
      const gap=4.98/weights.reduce((a,b)=>a+b,0);
      let left=.01;
      row.forEach((k,j)=>{
        const label=k.split(':')[0], unit=weights[j]*gap;
        const x=left+unit/2,z=.16+i*.31;
        left+=unit;
        const color=['W','A','S','D'].includes(label)?orange:label==='ESC'?yellow:label==='ENTER'?blue:0x303440;
        keys.setMatrixAt(n,matrix.makeScale((unit-.032)/.298,1,i===0 ? .84:1).setPosition(x-2.5,.064,z-1.19));
        keys.setColorAt(n++,new Color(color));
        c.fillStyle=color===yellow||color===orange?'#121212':'#e5e8ee';
        c.font='bold '+(label.length===1 ? .134:.088)+'px monospace';
        if(label==='SPACE') c.fillRect(x-.23,z+.05,.46,.012);
        else c.fillText(label,x,z);
      });
    });
  });
  base.add(keys);
  decal(base,legends,5,1.875,0,.115,-.2525,true);
}

function peripherals(rig:Group) {
  const cube=new Group(), chip=new Group();
  rig.add(cube,chip);
  const block=assembly(cube);
  block.box(0,0,0,.73,.73,.73,orange,.092);
  block.finish();
  decal(cube,artwork(256,256,c=>{
    c.strokeStyle='#161616'; c.lineWidth=16; c.lineJoin='round';
    c.beginPath(); c.moveTo(85,80);c.lineTo(39,128);c.lineTo(85,176);
    c.moveTo(171,80);c.lineTo(217,128);c.lineTo(171,176);
    c.moveTo(150,60);c.lineTo(106,196);c.stroke();
  }),.66,.66,0,0,.367);
  const pcb=assembly(chip);
  pcb.box(0,0,0,.84,.84,.16,blue,.04);
  pcb.box(0,0,.105,.57,.57,.11,black,.04);
  pcb.box(0,0,.165,.43,.43,.018,alloy);
  for(const side of [-1,1]) for(let i=-3;i<=3;i++){
    pcb.box(side*.447,i*.092,0,.17,.044,.072,0xe4b559);
    pcb.box(i*.092,side*.447,0,.044,.17,.072,0xe4b559);
  }
  pcb.finish();
  decal(chip,artwork(240,240,c=>{
    c.fillStyle='#fff';c.font='bold 100px Arial';c.fillText('SR',48,153);
    c.fillStyle='#ffd400';c.fillRect(24,20,22,22);
  }),.43,.43,0,0,.177);
  return {chip,cube};
}

export function heroRig() {
  const rig=new Group(), base=new Group(), lid=new Group();
  const {chip,cube}=peripherals(rig);
  rig.add(base);
  base.position.y=-1.06;
  base.add(lid);
  lid.position.set(0,.09,-1.53);
  const body=assembly(base);
  const {box}=body;
  // Lower pan, contrasting seam, chamfered deck and keyboard recess.
  box(0,-.221,0,5.54,.22,3.46,black,.09);
  box(0,-.138,0,5.61,.106,3.51,steel,.043);
  box(0,-.088,0,5.64,.167,3.54,alloy,.065);
  box(0,-.004,-.25,5.14,.05,1.94,black,.025);
  box(-.28,.001,1.19,1.88,.026,.85,steel,.013);
  box(-.28,.009,1.19,1.84,.023,.81,0x383e49,.01);
  box(-.28,.021,1.482,1.8,.004,.014,dark);
  box(-.28,.021,1.54,.015,.004,.09,dark);
  for(const side of [-1,1]){
    box(2.04*side,.065,-1.54,.95,.23,.34,black,.06);
    box(2.04*side,.167,-1.54,.83,.04,.24,steel,.02);
    box(2.04*side,.192,-1.54,.47,.018,.055,orange);
    box(side*2.808,-.156,-.946,.046,.174,1.35,black);
    box(side*2.829,-.166,-.946,.016,.094,1.28,orange);
    for(let i=0;i<13;i++) box(0,0,0,.062,.18,.052,dark).rotateX(.36).translate(side*2.84,-.152,-1.555+i*.102);
    for(let i=0;i<2;i++){
      box(side*2.82,-.119,.02+i*.426,.02,.093,.28,black);
      box(side*2.833,-.112,.02+i*.426,.006,.026,.202,blue);
    }
    for(let i=0;i<5;i++) box(0,0,0,.048,.014,.56,side>0&&i===0?orange:dark)
      .rotateY(-.55).translate(side*2.16+i*.098,.001,1.2);
    box(side*1.984,-.124,1.769,1.27,.034,.012,orange);
  }
  for(let i=0;i<26;i++) box((i-12.5)*.105,.004,-1.475,.058,.018,.241,black);
  for(let i=0;i<3;i++) box(.54+i*.15,-.096,1.771,.084,.033,.012,[0x69ffbd,0xffffff,orange][i]);
  box(1.125,.006,1.263,.45,.026,.46,blue,.012);
  decal(base,artwork(240,240,c=>{
    c.fillStyle='#fff'; c.font='bold 104px Arial'; c.fillText('SR.',32,155);
    c.fillStyle='#ffd400';c.fillRect(32,178,172,14);
  }),.44,.44,1.125,.022,1.263,true);
  body.finish();
  keyboard(base);

  const bezel=assembly(lid);
  bezel.box(0,1.756,-.075,5.58,3.52,.161,0x383d49,.077);
  bezel.box(0,1.756,-.003,5.528,3.47,.067,black,.032);
  bezel.box(0,3.478,-.054,.84,.13,.158,dark,.04);
  bezel.box(0,3.467,.034,.06,.048,.026,steel,.012);
  bezel.box(.103,3.466,.034,.026,.026,.018,0x69ffbd);
  bezel.box(0,.14,.038,.43,.035,.014,orange);
  for(const x of [-2.25,2.25]) bezel.box(x,.136,.04,.62,.052,.02,alloy);
  bezel.finish();
  const maps=[0,1,2].map(display);
  const uniforms={page:{value:maps[0]},reveal:{value:1}};
  const screen=new Mesh(new PlaneGeometry(5.288,3.1728),new ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D page;
      uniform float reveal;
      varying vec2 st;
      void main(){
        vec3 color=texture2D(page,st).rgb;
        float edge=st.y+reveal*1.2-1.;
        float glass=.039*pow(st.x*st.y,2.);
        gl_FragColor=vec4(color*(.16+.84*smoothstep(-.1,.14,edge))+glass+.08*exp(-abs(edge)*60.),1.);
        #include <colorspace_fragment>
      }`
  }));
  screen.position.set(0,1.823,.034);
  lid.add(screen);
  return {
    rig,
    select(index:number) { uniforms.page.value=maps[index]; },
    pose(open:number,scan:number,turn:number,tilt:number,hover:number) {
      lid.rotation.x=1.46-1.73*open;
      uniforms.reveal.value=scan;
      base.rotation.set(.09*tilt,.58*turn+.25*(1-open),-.032*turn,'YXZ');
      base.position.y=-1.06+hover*.075-(1-open)*.18;
      cube.position.set(-3.4-.2*turn,1.36+hover*.14+(1-open)*.62,.2);
      cube.rotation.set(-.1,.04+turn*.43,-.24-.2*hover);
      chip.position.set(3.86+turn*.12,-.37-hover*.15-(1-open)*.48,1.44);
      chip.rotation.set(-.12,.94-turn*.46,.28+hover*.15,'YXZ');
    },
    dispose() {
      rig.traverse(mesh=>{
        if(!(mesh instanceof Mesh)) return;
        if(mesh instanceof InstancedMesh) mesh.dispose();
        mesh.geometry.dispose();
        mesh.material.map?.dispose();
        mesh.material.dispose();
      });
      maps.forEach(map=>map.dispose());
    }
  };
}
