import sharp from 'sharp';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';

const files = existsSync('raw-assets') ? readdirSync('raw-assets') : [];
const find = pattern => files.find(name => pattern.test(name));
const polished = find(/^hero-studio-polished\.png$/i);
const studio = polished ?? find(/^hero-studio-base\.(png|jpe?g|webp)$/i);
const visor = find(/^hero-studio-base ?\(2\)\.(png|jpe?g|webp)$/i);
if (!studio || !visor) {
  console.log('Missing portrait pair. Canvas fallback available.');
  process.exit(0);
}
const width = 1376, height = 774;
const load = name => sharp('raw-assets/' + name).rotate().resize(width, height).removeAlpha();
const gray = await load(studio).greyscale().raw().toBuffer();
const color = await load(visor).toColourspace('srgb').raw().toBuffer();

// Trace the solid core in 700 x 394 reference coordinates. Outside it, matte
// the fine hair against the light backdrop instead of clipping flyaways.
const outline = polished
  ? 'M264 130 L282 82 403 98 422 152 425 185 410 219 Q412 239 422 250 Q430 250 442 260 C515 294 532 268 545 395 H203 Q217 308 227 302 Q239 289 323 260 L323 250 Q305 256 302 244 L288 215 289 206 Q277 191 280 166 Z'
  : 'M260 120 L300 78 410 105 420 165 395 206 Q398 230 410 241 C442 253 495 270 509 294 Q526 329 531 395 H220 Q229 305 238 294 Q250 278 322 250 L322 232 Q298 237 296 223 L285 196 280 170 282 148 Z';
const mask = await sharp(Buffer.from(`<svg width="${width}" height="${height}" viewBox="0 0 700 394" xmlns="http://www.w3.org/2000/svg"><path fill="white" d="${outline}"/></svg>`)).blur(1).extractChannel('alpha').raw().toBuffer();
const layers = [Buffer.alloc(gray.length*4), Buffer.alloc(gray.length*4)];
const clamp = n => Math.min(1,Math.max(0,n));
for (let i=0;i<gray.length;i++) {
  const x = i%width, y = Math.floor(i/width);
  const u = x*700/width, v = y*394/height;
  const g = gray[i];
  const hair = v < 222 && u>205 && u<470 && (v<168 || (u>405 && v<213));
  const edge = v>250 && (u<324 || u>422) ? clamp((198-g)/163) : hair ? clamp((196-g)/152) : clamp((196-g)/34);
  if (u<185 || u>565 || v<16) continue;
  const core = v>248 && v<304 && u>324 && u<420 ? 1 : v>252 || (v>210 && (u<294 || u>405)) ? 0 : mask[i]/255;
  const alpha = Math.max(core,edge);
  if (!alpha) continue;
  const value = Math.max(0, Math.round(206+(g-206)/alpha));
  // Register visor at the pupils. Feather into the studio luminance along
  // the silhouette so switching layers never moves the hair or sweater.
  const row = polished ? Math.round(y*.935-7) : y;
  const col = polished ? x+6 : x;
  const mix = polished ? clamp((v-115)/22)*clamp((248-v)/42)*clamp((410-u)/35)*clamp((u-265)/13) : 1;
  const j = 4*i;
  for(let c=0;c<3;c++){
    layers[0][j+c] = value;
    const tint = value*[1.14,.83,.65][c];
    const sample = color[3*(row*width+col)+c] ?? value;
    layers[1][j+c] = Math.min(255,Math.round(tint*(1-mix)+sample*mix));
  }
  layers[0][j+3] = layers[1][j+3] = Math.round(alpha*255);
}
mkdirSync('public/images',{recursive:true});
const raw = {width,height,channels:4};
const masks = [];
for(const [i,name] of ['studio','blueprint'].entries()){
  const path = 'public/images/hero-'+name+'.webp';
  const file = await sharp(layers[i],{raw}).webp({quality:91,alphaQuality:100}).toBuffer();
  const meta = await sharp(file).metadata();
  if(file.length>=250000 || !meta.hasAlpha || meta.width!==width || meta.height!==height) throw Error(path);
  masks.push(await sharp(file).extractChannel('alpha').raw().toBuffer());
  writeFileSync(path,file);
  console.log(path,width,height,file.length);
}
if(!masks[0].equals(masks[1]) || !masks[0].includes(0) || !masks[0].includes(255)) throw Error('Invalid shared alpha');


