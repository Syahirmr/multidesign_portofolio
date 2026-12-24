// Anchors are percentages of the fan, independent of hover and scroll transforms.
export type Slot = { id: number; x: number; y: number; angle: number; layer: number; row: number };
type Pose = number[]; // centre x/y, roll, magnification, manual pan x/y in pixels
const transform = ([x,y,angle,scale,dx,dy]: Pose) =>
  `translate(-50%,-50%) translate3d(${dx}px,${dy}px,0) scale(${scale}) rotate(${-angle}deg) translate3d(${-x}%,${-y}%,0)`;

export function makeCamera(pad: HTMLElement, deck: HTMLElement, reduced: MediaQueryList) {
  const world = pad.querySelector<HTMLElement>('.cert-world')!;
  const images = Array.from(world.querySelectorAll('img'));
  const positions: Pose[] = [];
  let width = 0, height = 0;
  const frame = pad.querySelector<HTMLElement>('.print')!;
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
  }).observe(frame);
  new ResizeObserver(([{ contentRect: box }]) => {
    world.style.aspectRatio = box.width + ' / ' + box.height;
  }).observe(deck);

  function layout(slots: Slot[]) {
    images.forEach((img,i) => {
      const slot = slots.find(s => s.id === i);
      img.hidden = !slot;
      if (!slot) return;
      const { x,y,angle,layer } = slot;
      positions[i] = [x-50,y-50,angle,1,0,0];
      img.style.left = x + '%';
      img.style.top = y + '%';
      img.style.transform = 'translate(-50%,-50%) rotate(' + angle + 'deg)';
      img.style.setProperty('--layer', String(layer));
      img.loading = 'eager';
    });
  }

  // Sample the running curve from the animation clock, never from computed styles.
  // A Hermite tangent carries momentum into a new destination on rapid clicks.
  let target: Pose = [0,0,0,1,0,0];
  let flight: Animation | undefined;
  let path: Pose[] = [];
  let duration = 0;
  function cancel() {
    if (flight) flight.onfinish = null;
    flight?.cancel();
    flight = undefined;
  }
  function fly(to: Pose, ms: number, dip = 0) {
    let start = target;
    let velocity = start.map(() => 0);
    if (flight?.playState === 'running') {
      const t = Math.min(1, Number(flight.currentTime) / duration) * (path.length - 1);
      const n = Math.min(Math.floor(t),path.length - 2);
      const delta = path[n].map((v,i) => path[n+1][i] - v);
      start = path[n].map((v,i) => v + delta[i] * (t-n));
      velocity = delta.map(v => v * (path.length - 1) * ms / duration);
    }
    cancel();
    target = to;
    world.style.transform = transform(to);
    if (reduced.matches || !ms) return;
    duration = ms;
    path = Array.from({ length: 37 }, (_,k) => {
      const t = k/36, u = 1-t;
      const progress = t*t*(3-2*t);
      return start.map((v,i) => {
        const reset = (i === 3 && v > 1 || i > 3) && dip > 0;
        const p = reset ? 1 - u**7 : progress;
        const glide = (reset ? 0 : velocity[i]) * t*u*u;
        return v + (to[i]-v)*p + glide - (i === 3 ? dip * 16*t*t*u*u : 0);
      });
    });
    flight = world.animate(path.map(p => ({ transform: transform(p) })), { duration });
    flight.onfinish = () => { flight = undefined; };
  }

  let focused = 0;
  function focus(i: number, glide: boolean, glideMs = 640) {
    focused = i;
    images.forEach((img,j) => img.setAttribute('aria-hidden', String(j !== i)));
    fly(positions[i], glide ? glideMs : 0, .15);
  }
  // Pull back to the whole table, preserving its real offset in the viewport.
  function dive(table: DOMRect, card: DOMRect, view: DOMRect, duration: number, returning: boolean) {
    const rest = [0,0,0,card.width / view.width,
      table.left - view.left + (table.width - view.width) / 2,
      table.top - view.top + (table.height - view.height) / 2];
    if (!returning) target = rest;
    fly(returning ? rest : positions[focused], duration);
  }
  function pan(zoom: number, dx: number, dy: number) {
    const bound = (amount: number, size: number) => {
      const limit = size * (zoom - 1)/2;
      return Math.min(limit,Math.max(-limit,amount));
    };
    const [x,y,angle] = positions[focused];
    fly([x,y,angle,zoom,bound(target[4]+dx,width),bound(target[5]+dy,height)],
      flight && !dx && !dy ? 180 : 0);
  }
  function settle(done: () => void) {
    if (!flight && target[3] === 1) return done();
    fly(positions[focused], 185);
    if (!flight) return done();
    flight.onfinish = () => { flight = undefined; done(); };
  }
  return { layout, focus, dive, pan, settle, cancel };
}
