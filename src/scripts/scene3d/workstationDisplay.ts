import { CanvasTexture, SRGBColorSpace } from 'three';

export function artwork(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const page = document.createElement('canvas');
  page.width = w;
  page.height = h;
  paint(page.getContext('2d')!);
  const texture = new CanvasTexture(page);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// One texture per mode. Animate the reveal in the fragment shader, not by uploading pixels each frame.
export function display(mode: number) {
  return artwork(1280, 768, c => {
    const white = '#edf2fa', mint = '#54e4ad', gold = '#ffd05b', blue = '#71baff';
    const orange = '#ff713b', grey = '#95a3b9';
    function rect(x:number,y:number,w:number,h:number,fill:string) {
      c.fillStyle = fill;
      c.fillRect(x,y,w,h);
    }
    function text(label:string,x:number,y:number,size:number,color=white) {
      c.font = 'bold '+size+'px Consolas, monospace';
      c.fillStyle = color;
      c.fillText(label,x,y);
    }
    rect(0,0,1280,768,'#10151f');
    rect(0,0,1280,76,'#242b37');
    for (let i=0;i<3;i++) {
      c.fillStyle=[orange,gold,mint][i];
      c.beginPath(); c.arc(40+36*i,38,10,0,Math.PI*2); c.fill();
    }
    rect(170,0,390,76,'#151b25');
    rect(170,0,390,6,orange);
    text(['< >  portofolio.ts','◇   arsitektur.svg','>_  terminal'][mode],202,51,34);
    text('syahir / lokal',934,49,30,grey);
    const lines = [
      ['const ','syahir',' = {'],
      ['  nama: ', '"Syahir Ramdhan"', ','],
      ['  kota: ', '"Bandung"', ','],
      ['  bidang: [','"Web", "Mobile", "AI"',']'],
      ['};'],
      [''],
      ['async function ', 'mulai', '() {'],
      ['  return ', 'bangun', '(syahir);'],
      ['}'],
    ];
    if (!mode) {
      rect(0,76,90,626,'#171e29');
      rect(90,520,1190,68,'#202c3e');
      lines.forEach((row,i) => {
        const y=148+i*60;
        text(String(i+1),31,y,31,grey);
        let x=132;
        row.forEach((part,j)=>{
          text(part,x,y,43,j===2 ? white : j===1 ? (i<1 || i>5 ? gold : mint) : (i<1 || i>5 ? '#ff8d65':blue));
          x+=c.measureText(part).width;
        });
        if(i===7) rect(x+6,y-37,6,46,gold);
      });
      for(let i=0;i<36;i++) rect(1145+i%4*8,110+i*8,16+((i*41)%70),5,[mint,blue,grey,orange][i%4]);
    } else if (mode===1) {
      for(let x=16;x<1280;x+=32) for(let y=96;y<700;y+=32) rect(x,y,3,3,'#475163');
      text('Alur permintaan',72,169,52);
      rect(200,385,860,6,grey);
      rect(635,385,6,176,grey);
      ['Aplikasi','API','Data','Antrean'].forEach((s,i)=>{
        const x=[66,472,878,472][i], y=i===3?523:326;
        const ink=[blue,gold,mint,orange][i];
        rect(x,y,336,118,ink); rect(x+5,y+5,326,108,'#151c2b');
        text(s,x+46,y+77,44,ink);
      });
    } else {
      text('$ npm run build',70,187,55,gold);
      ['Siapkan proyek','Kompilasi TypeScript','Susun halaman statis','Periksa tautan'].forEach((s,i)=>{
        text('✓',72,293+i*78,44,mint); text(s,149,293+i*78,44);
      });
      text('Selesai. Siap ditinjau.',72,643,42,mint);
    }
    rect(0,707,1280,61,'#244fce');
    text('⑂  main',32,748,30);
    text(['TypeScript','Diagram','Terminal'][mode]+'    UTF-8',828,748,30);
  });
}
