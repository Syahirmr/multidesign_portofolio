import { gsap } from 'gsap';

const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D trail;
uniform vec2 size;
uniform float radius;
`;

// R is a distance ramp (0.2 at the wet edge). GB carry signed velocity.
// Sweep a capsule between samples so quick strokes never turn into dots.
const flow = fragment + `
uniform vec2 start, endPoint, velocity;
uniform float decay, dt, strength;
void main() {
  vec4 old = texture(trail, uv);
  vec2 drift = (old.gb * 2.0 - 1.0) * old.r;
  old = texture(trail, uv - drift * (dt * radius * 0.24) / size);
  float wet = max(0.0, old.r - decay);
  vec2 a = start - velocity * radius * 0.48;
  vec2 path = endPoint - a;
  vec2 p = uv * size - a;
  float t = clamp(dot(p, path) / max(dot(path, path), 0.001), 0.0, 1.0);
  float taper = 1.0 - 0.32 * length(velocity) * (1.0 - t);
  float stamp = strength * taper - 0.8 * length(p - path * t) / radius;
  color = stamp > wet ? vec4(stamp, velocity * 0.5 + 0.5, 1.0)
                      : vec4(wet, old.gb, 1.0);
}`;

const composite = fragment + `
uniform sampler2D human, android;
uniform vec2 cursor;
uniform float strength, sweep;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  return 0.57 * noise(p) + 0.29 * noise(turn * p) + 0.14 * noise(turn * turn * p);
}

void main() {
  vec2 p = uv * size;
  vec2 imageSize = vec2(size.y * (16.0 / 9.0), size.y);
  vec2 st = (p - 0.5 * size) / imageSize + 0.5;
  vec4 base = texture(human, st);
  if (base.a == 0.0) {
    color = vec4(0.0);
    return;
  }

  // The live spot has no age. Only the vacated stroke can evaporate.
  float spot = (radius + 14.0) * strength - 14.0 - distance(p, cursor);
  float wake = (texture(trail, uv).r - 0.2) * radius / 0.8;
  float d = max(spot, wake);
  float span = min(size.x * 0.5, size.y * 0.58) + 48.0;
  float wave = (2.0 * sweep - 1.0) * span - (p.x - size.x * 0.5)
             + 15.0 * sin(uv.y * 6.0 + sweep * 4.0) + 8.0 * sin(uv.y * 13.0);
  d = max(d, wave);
  if (d < -12.0) {
    color = base;
    return;
  }

  vec4 metal = texture(android, st);
  vec3 rgb = metal.rgb;
  if (abs(d) <= 12.0) {
    // Spatial noise only: a motionless edge has no time-dependent shimmer.
    float grain = fbm(p / 29.0) - 0.5;
    d += 13.0 * grain;
    float band = 1.0 - smoothstep(0.0, 5.5, abs(d));
    vec2 normal = vec2(cos(grain * 8.0), sin(grain * 8.0));
    vec2 lens = st + normal * (1.65 * band) / imageSize;
    // Never refract the silhouette, even at individual hair strands.
    vec4 glass = mix(texture(human, lens), texture(android, lens), smoothstep(-3.5, 3.5, d));
    vec3 plain = mix(base.rgb, metal.rgb, smoothstep(-3.5, 3.5, d));
    rgb = mix(plain, glass.rgb, step(0.999, min(base.a, glass.a)));
    float rim = 1.0 - smoothstep(0.25, 1.25, abs(d));
    rgb = mix(rgb, vec3(217,107,39) / 255.0 * base.a, 0.42 * rim);
  }
  color = vec4(rgb, base.a);
}`;

const HEAL_SECONDS = 1.8;

function createRenderer(gl: WebGL2RenderingContext, human: HTMLImageElement, android: HTMLImageElement) {
  const resources: (() => void)[] = [];
  function dispose() {
    gl.useProgram(null);
    for (const release of resources.splice(0).reverse()) release();
  }

  function program(source: string) {
    const handle = gl.createProgram();
    if (!handle) throw new Error('Hero program unavailable');
    resources.push(() => gl.deleteProgram(handle));
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, source]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Hero shader unavailable');
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(handle, shader);
      gl.deleteShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? '');
    }
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(handle) ?? '');
    gl.useProgram(handle);
    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(handle, i)!.name;
      uniforms[name] = gl.getUniformLocation(handle, name);
    }
    gl.uniform1i(uniforms.trail, 0);
    return { handle, uniforms };
  }

  function texture(unit: number, image?: HTMLImageElement) {
    const tex = gl.createTexture();
    if (!tex) throw new Error('Hero texture unavailable');
    resources.push(() => gl.deleteTexture(tex));
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (image) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    return tex;
  }

  function target() {
    const tex = texture(0);
    const fbo = gl.createFramebuffer();
    if (!fbo) throw new Error('Hero framebuffer unavailable');
    resources.push(() => gl.deleteFramebuffer(fbo));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo };
  }

  try {
    gl.disable(gl.DITHER);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const update = program(flow);
    const output = program(composite);
    texture(1, human);
    texture(2, android);
    gl.uniform1i(output.uniforms.human, 1);
    gl.uniform1i(output.uniforms.android, 2);
    let read = target(), write = target();
    let width = 0, height = 0, fw = 0, fh = 0, radius = 0;
    let remainder = 0;

    function resize(w: number, h: number) {
      width = w;
      height = h;
      radius = Math.max(56, Math.min(h * 0.16, 166));
      const dprCap = matchMedia('(pointer: coarse), (max-width: 900px)').matches ? 1.75 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      gl.canvas.width = Math.round(w * dpr);
      gl.canvas.height = Math.round(h * dpr);
      const scale = Math.min(0.34, 384 / Math.max(w, h));
      fw = Math.max(1, Math.round(w * scale));
      fh = Math.max(1, Math.round(h * scale));
      for (const { tex, fbo } of [read, write]) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          throw new Error('Incomplete Hero framebuffer');
        }
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (gl.getError() !== gl.NO_ERROR) throw new Error('Hero texture allocation failed');
    }

    function draw(state: Motion, dt: number, moving: boolean, fading: boolean) {
      if (moving || fading) {
        const u = update.uniforms;
        gl.useProgram(update.handle);
        gl.bindFramebuffer(gl.FRAMEBUFFER, write.fbo);
        gl.viewport(0, 0, fw, fh);
        gl.bindTexture(gl.TEXTURE_2D, read.tex);
        gl.uniform2f(u.size, width, height);
        gl.uniform1f(u.radius, radius);
        gl.uniform2f(u.start, state.prevX * width, state.prevY * height);
        gl.uniform2f(u.endPoint, state.x * width, state.y * height);
        gl.uniform2f(u.velocity, state.vx, state.vy);
        gl.uniform1f(u.strength, moving ? state.strength : 0);
        gl.uniform1f(u.dt, dt);
        // Carry fractional RGBA8 steps so healing takes the same time at 60 and 144 Hz.
        remainder += dt * 204 / HEAL_SECONDS;
        gl.uniform1f(u.decay, Math.floor(remainder) / 255);
        remainder %= 1;
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        [read, write] = [write, read];
      }
      const u = output.uniforms;
      gl.useProgram(output.handle);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform2f(u.size, width, height);
      gl.uniform1f(u.radius, radius);
      gl.uniform2f(u.cursor, state.x * width, state.y * height);
      gl.uniform1f(u.strength, state.strength);
      gl.uniform1f(u.sweep, state.wave * state.wave * (3 - 2 * state.wave));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return { resize, draw, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

interface Motion {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  strength: number;
  wave: number;
}

function approach(value: number, target: number, amount: number) {
  const next = value + (target - value) * amount;
  return Math.abs(next - target) < 0.0001 ? target : next;
}

export function mountHeroWipe(hero: HTMLElement) {
  const layer = hero.querySelector<HTMLElement>('.portrait-depth')!;
  const [human, android] = layer.querySelectorAll('img');
  const canvas = layer.querySelector('canvas')!;
  const button = hero.querySelector<HTMLButtonElement>('.portrait-reveal')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  const state: Motion = { x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0, strength: 0, wave: 0 };
  let renderer: ReturnType<typeof createRenderer> | undefined;
  let ready = false, visible = false, running = false, dirty = true;
  let selected = false, active = false;
  let targetX = 0, targetY = 0, trailTime = 0;
  let idleSince = 0;
  let diving = false;

  // Stop before Lenis advances its first frame, including an unfinished hover trail.
  function dive(next: boolean) {
    if (diving === next || reduced.matches && next) return;
    diving = next;
    layer.toggleAttribute('data-dive', next);
    if (next) {
      pause();
      active = false;
      state.strength = state.vx = state.vy = trailTime = 0;
      state.wave = Number(selected);
      dirty = true;
    } else wake();
  }
  // A native wheel step can land at zero briefly before the first smoothed step.
  // Resume only after the top has stayed stationary, never on that intermediate sample.
  let resume = 0;
  function confirmTop() {
    clearTimeout(resume);
    resume = window.setTimeout(() => {
      if (window.scrollY === 0) dive(false);
    }, 64);
  }
  window.addEventListener('wheel', e => {
    if (e.deltaY > 0 && !e.ctrlKey && !diving && !document.querySelector('dialog[open]')) {
      dive(true);
      confirmTop();
    }
  }, { capture: true, passive: true, signal });
  function syncDive() {
    clearTimeout(resume);
    if (reduced.matches) dive(false);
    else if (window.scrollY > 0) dive(true);
    else if (diving) confirmTop();
  }
  window.addEventListener('scroll', syncDive, { passive: true, signal });
  reduced.addEventListener('change', syncDive, { signal });
  syncDive();

  function pause() {
    if (running) gsap.ticker.remove(tick);
    running = false;
  }

  function wake() {
    if (diving) return pause();
    idleSince = 0;
    if (!renderer) {
      layer.toggleAttribute('data-revealed', ready && (selected || active));
      return;
    }
    if (!visible || document.hidden) return pause();
    if (!running) {
      running = true;
      gsap.ticker.add(tick);
    }
  }

  function fallback() {
    pause();
    renderer?.dispose();
    renderer = undefined;
    layer.removeAttribute('data-webgl');
    wake();
  }

  function configure() {
    if (!ready || signal.aborted) return;
    if (reduced.matches) return fallback();
    try {
      const gl = canvas.getContext('webgl2', {
        alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
      });
      if (!gl || gl.isContextLost()) return fallback();
      renderer = createRenderer(gl, human, android);
      dirty = true;
      state.wave = Number(selected);
      state.strength = Number(active);
      wake();
    } catch (error) {
      console.warn('Hero using crossfade', error);
      fallback();
    }
  }

  function tick(_time: number, deltaMs: number) {
    if (diving || !renderer || document.hidden || !visible) return pause();
    // Keep the last composite intact during the quiet window. No GPU work.
    if (idleSince) {
      if (performance.now() - idleSince >= 500) pause();
      return;
    }
    const dt = Math.min(0.1, Math.max(0.001, deltaMs / 1000));
    if (dirty) {
      const w = layerWidth || layer.clientWidth;
      const h = layerHeight || layer.clientHeight;
      if (!w || !h) return pause();
      try {
        renderer.resize(w, h);
      } catch (error) {
        console.warn('Hero using crossfade', error);
        return fallback();
      }
      dirty = false;
      trailTime = 0;
    }

    state.prevX = state.x;
    state.prevY = state.y;
    const follow = 1 - Math.exp(-dt * 24);
    state.x = approach(state.x, targetX, follow);
    state.y = approach(state.y, targetY, follow);
    const dx = state.x - state.prevX, dy = state.y - state.prevY;
    const moving = active && (dx !== 0 || dy !== 0);
    const damping = 1 - Math.exp(60 * Math.log(0.90) * dt);
    const speed = Math.max(dt * 1.6, Math.hypot(dx, dy));
    state.vx = approach(state.vx, dx / speed, damping);
    state.vy = approach(state.vy, dy / speed, damping);
    state.strength = approach(state.strength, Number(active), 1 - Math.exp(-dt * (active ? 16 : 6)));
    state.wave = selected ? Math.min(1, state.wave + dt / 0.95) : Math.max(0, state.wave - dt / 0.95);

    const fading = trailTime > 0;
    // Allow the distance ramp outside the visible edge to drain completely.
    trailTime = moving ? HEAL_SECONDS * 1.26 : Math.max(0, trailTime - dt);
    renderer.draw(state, dt, moving, fading);
    if (!layer.hasAttribute('data-webgl')) {
      layer.removeAttribute('data-revealed');
      layer.setAttribute('data-webgl', '');
    }
    if (!trailTime && state.strength === Number(active) && state.wave === Number(selected)
        && state.x === targetX && state.y === targetY && !state.vx && !state.vy) {
      idleSince = performance.now();
    }
  }

  let layerRect: DOMRect | undefined;
  let layerWidth = 0, layerHeight = 0;

  function cacheRect() {
    layerRect = layer.getBoundingClientRect();
  }

  function point(event: PointerEvent) {
    if (diving || !event.isPrimary || selected) return;
    if (event.pointerType === 'touch' && event.type === 'pointermove' && !active) return;
    if (!layerRect || event.type === 'pointerdown' || event.type === 'pointerenter') cacheRect();
    const rect = layerRect;
    if (!rect || !rect.width || !rect.height) return;
    targetX = (event.clientX - rect.left) / rect.width;
    targetY = 1 - (event.clientY - rect.top) / rect.height;
    if (!active) {
      state.x = targetX;
      state.y = targetY;
      state.vx = state.vy = 0;
    }
    active = true;
    wake();
  }

  function leave() {
    active = false;
    targetX = state.x;
    targetY = state.y;
    wake();
  }

  layer.addEventListener('pointerenter', point, { signal });
  layer.addEventListener('pointermove', point, { signal });
  layer.addEventListener('pointerdown', point, { signal });
  layer.addEventListener('pointerleave', leave, { signal });
  layer.addEventListener('pointercancel', leave, { signal });
  layer.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') leave();
  }, { signal });
  button.addEventListener('click', () => {
    selected = !selected;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? 'Lihat foto' : 'Lihat Android';
    leave();
  }, { signal });

  // Chapter anchors align below the opaque sticky header. Exclude its
  // covered pixels, including when the header changes height at a breakpoint.
  const header = document.querySelector('header')!;
  let intersection: IntersectionObserver;
  let lastHeaderH = -1;
  const headerResize = new ResizeObserver(([entry]) => {
    const h = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
    if (h === lastHeaderH) return;
    lastHeaderH = h;
    intersection?.disconnect();
    intersection = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].intersectionRatio >= 0.001;
      wake();
    }, { rootMargin: `-${h}px 0px 0px`, threshold: 0.001 });
    intersection.observe(hero);
  });
  headerResize.observe(header);
  const resize = new ResizeObserver(([entry]) => {
    layerWidth = Math.round(entry.contentRect.width);
    layerHeight = Math.round(entry.contentRect.height);
    layerRect = undefined;
    dirty = true;
    wake();
  });
  resize.observe(layer);
  window.addEventListener('resize', () => { layerRect = undefined; wake(); }, { signal });
  document.addEventListener('visibilitychange', wake, { signal });
  reduced.addEventListener('change', configure, { signal });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback();
  }, { signal });
  canvas.addEventListener('webglcontextrestored', configure, { signal });

  Promise.all([human.decode(), android.decode()]).then(() => {
    if (signal.aborted) return;
    ready = true;
    button.hidden = false;
    configure();
  }).catch(() => { button.hidden = true; });

  return function dispose() {
    controller.abort();
    clearTimeout(resume);
    headerResize.disconnect();
    intersection?.disconnect();
    resize.disconnect();
    pause();
    renderer?.dispose();
  };
}
