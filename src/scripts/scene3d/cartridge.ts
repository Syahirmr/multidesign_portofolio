import {
  CanvasTexture, Group, Mesh, ShaderMaterial, MeshStandardMaterial,
  PlaneGeometry, SRGBColorSpace, type PerspectiveCamera,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Only the printed insert is a texture. Screenshots and controls stay in the DOM.
function insert(mark: string, color: string, light: boolean) {
  const sheet = document.createElement('canvas');
  sheet.width = 512;
  sheet.height = 448;
  const c = sheet.getContext('2d')!;
  c.fillStyle = '#f4f1ea';
  c.fillRect(0, 0, 512, 448);
  c.fillStyle = color;
  c.fillRect(0, 0, 512, 358);
  c.fillStyle = light ? '#fff' : '#121212';
  c.font = 'bold 28px monospace';
  c.fillText('SR.', 26, 48);
  c.fillRect(26, 68, 460, 4);
  c.font = '900 205px Arial';
  c.fillText(mark, 16, 304, 465);
  c.fillStyle = '#121212';
  for (let x = 25; x < 260; x += 11) c.fillRect(x, 380, x % 3 ? 4 : 8, 46);
  c.beginPath();
  c.moveTo(430, 388);
  c.lineTo(484, 388);
  c.lineTo(457, 420);
  c.fill();
  const map = new CanvasTexture(sheet);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function cartridge(camera: PerspectiveCamera, signal: AbortSignal, wake: () => void) {
  const bay = document.querySelector<HTMLElement>('.cartridge-bay')!;
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.project'));
  const tabs = document.querySelectorAll('.stops a');
  const shell = new Group();
  shell.visible = false;
  camera.add(shell);
  const box = (w: number,h: number,d: number,r: number) => new RoundedBoxGeometry(w,h,d,2,r);
  const pieces = [
    box(2,2.25,.39,.09), box(1.78,.28,.31,.035).translate(0,-1.12,0),
    box(1.82,1.53,.065,.032).translate(0,-.22,.2),
  ];
  for (let i=0; i<5; i++) pieces.push(box(1.86,.047,.09,.019).translate(0,.65+i*.09,.2));
  const body = new Mesh(mergeGeometries(pieces), new MeshStandardMaterial({color:0x303036,roughness:.48}));
  pieces.forEach(p=>p.dispose());
  const pins = Array.from({length:16},(_,i)=>box(.067,.155,.04,.01).translate((i-7.5)*.098,-1.18,.15));
  const contacts = new Mesh(mergeGeometries(pins),new MeshStandardMaterial({color:0xe9ad48,metalness:.25}));
  pins.forEach(p=>p.dispose());
  const palette = getComputedStyle(document.documentElement);
  const labels = cards.map(({dataset:d})=>insert(d.mark!,palette.getPropertyValue('--accent-'+d.accent),d.accent==='cobalt'));
  // A moving reflection across the printed label as the cartridge turns.
  const ink = { label: {value: labels[0]}, glint: {value: 0} };
  const sticker = new Mesh(new PlaneGeometry(1.64,1.435),new ShaderMaterial({
    uniforms: ink,
    vertexShader: `varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec2 st;
      uniform sampler2D label;
      uniform float glint;
      void main(){
        float strip=abs(st.x+st.y*.32-glint);
        vec3 printColor=texture2D(label,st).rgb;
        gl_FragColor=vec4(printColor+.14*exp(-strip*strip*52.),1.);
        #include <colorspace_fragment>
      }`
  }));
  sticker.position.set(0,-.22,.236);
  shell.add(body,contacts,sticker);
  bay.classList.add('live');
  let hover = 0, lift = 0, speed = 0, lastY = 0, selected = -1;
  let cx = 0, cy = 0, size = 0;
  for (const target of [bay,...cards]) {
    target.addEventListener('pointerenter', event=>{
      if (event.pointerType === 'mouse' && shell.visible) { hover = 1; wake(); }
    },{signal});
    target.addEventListener('pointerleave', ()=>{
      if (hover) { hover = 0; wake(); }
    },{signal});
  }
  return {
    measure(header: number) {
      const rect = bay.getBoundingClientRect();
      size = rect.width;
      cx = rect.left + size/2;
      cy = header + bay.offsetTop + rect.height/2;
    },
    update(y: number, offset: number, progress: number, width: number, height: number, ms: number) {
      const index = Math.round(progress);
      if (index !== selected) {
        tabs[selected]?.removeAttribute('aria-current');
        tabs[index].setAttribute('aria-current','step');
        ink.label.value = labels[index];
        selected = index;
      }
      const visible = size > 0 && Math.abs(offset) < height/2 + size;
      const dy = shell.visible ? y-lastY : 0;
      lastY = y;
      shell.visible = visible;
      if (!visible) { speed = lift = hover = 0; return false; }
      const dt = Math.max(1,Math.min(50,ms));
      const decay = Math.exp(-.016*dt);
      speed = speed*decay + (1-decay)*Math.max(-1,Math.min(1,dy/dt));
      lift = hover + (lift-hover)*decay;
      // Map the cached CSS bay into camera-local units, including the Hero's off-axis frustum.
      const p = camera.projectionMatrix.elements;
      const depth = 7;
      const units = 2*depth/(height*p[5]);
      shell.position.set((2*cx/width-1+p[8])*depth/p[0],
        (1-2*(cy+offset)/height+p[9])*depth/p[5], -depth);
      shell.scale.setScalar(size*units*(.415+.035*lift-.035*Math.abs(speed)));
      const yaw = Math.atan2(-shell.position.x,depth);
      const turn = progress-index;
      ink.glint.value = -.38+lift*1.39+turn*2.8+speed*.44;
      shell.rotation.set(-.14+.12*speed, yaw-.24+.21*lift+turn*Math.PI, -.10-.10*speed+.08*lift,'YXZ');
      return Math.abs(speed)+Math.abs(hover-lift)>.002;
    },
    dispose() {
      bay.classList.remove('live');
      tabs[selected]?.removeAttribute('aria-current');
      shell.removeFromParent();
      labels.forEach(map=>map.dispose());
      for (const part of [body,contacts,sticker]) {
        part.material.dispose();
        part.geometry.dispose();
      }
    }
  };
}
