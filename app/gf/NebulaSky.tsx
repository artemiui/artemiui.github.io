"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/*
 * Full-viewport sky for /gf. One WebGL2 canvas draws:
 *   1. the Heart Nebula (IC 1805), drifting, beating, bending around the pointer
 *   2. square tiles: the heart breaks into pixels, which travel together into a mosaic of her
 *   3. the mosaic sharpening into the portrait, feathered so it melts back into the nebula
 * Scroll position inside `heroRef` drives the whole thing, so it runs both ways.
 */

export const NEBULA_SRC = "/gf-heart-nebula.jpg"; // Patricebaumelle, CC0 (Wikimedia Commons), rotated upright
export const PORTRAIT_SRC = "/gf-sophia.jpg";

/** Where the heart sits inside the nebula photo, as fractions of its size. */
const HEART = { cx: 0.45, cy: 0.595, w: 0.46, h: 0.66 };

/** Mosaic columns across the portrait (rows follow its 4:3 shape). Fewer = bigger pixels. */
const COLS = { wide: 72, narrow: 48 };
/** Grid the heart is pixelated on, in columns across the whole nebula image. */
const NEB_COLS = { wide: 120, narrow: 96 };

type Props = {
  heroRef: RefObject<HTMLElement | null>;
  unlocked: boolean;
  /** p: 0 nebula → 1 her. away: 0 → 1 once the page has scrolled past the transition. */
  onProgress: (p: number, away: number) => void;
};

const COMMON = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;        // css px
uniform float uTime;
uniform vec4 uNeb;        // screen centre xy, drawn size zw
uniform vec4 uPho;        // screen centre xy, drawn size zw
uniform float uQ;         // transition 0..1
uniform float uAway;
uniform float uQuiet;     // 1 while the dialogue is up

float portraitMask(vec2 uv) {
  float edge = smoothstep(0.0, 0.16, uv.x) * smoothstep(0.0, 0.16, 1.0 - uv.x)
             * smoothstep(0.0, 0.14, uv.y) * smoothstep(0.0, 0.10, 1.0 - uv.y);
  float d = length((uv - vec2(0.48, 0.55)) * vec2(1.25, 0.9));
  return edge * (1.0 - 0.6 * smoothstep(0.34, 0.68, d));
}
`;

const QUAD_VS = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const SKY_FS = `${COMMON}
uniform sampler2D uNebTex;
uniform sampler2D uPhoTex;
uniform vec2 uPointer;
uniform float uForce;
uniform float uDpr;
uniform float uCols;
uniform float uPlain;     // 1 = reduced motion: a straight crossfade, no mosaic
out vec4 outColor;

// The portrait quantised to n columns of square pixels, averaged by the mip chain.
vec4 mosaic(vec2 uv, float n) {
  vec2 grid = vec2(n, n * uPho.w / uPho.z);
  vec2 centre = (floor(uv * grid) + 0.5) / grid;
  float lod = log2(max(1.0, float(textureSize(uPhoTex, 0).x) / n));
  return vec4(textureLod(uPhoTex, centre, lod).rgb, portraitMask(centre));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float stars(vec2 px, float cell, float density) {
  vec2 id = floor(px / cell);
  float h = hash(id);
  if (h < 1.0 - density) return 0.0;
  vec2 c = (vec2(hash(id + 3.1), hash(id + 7.7)) * 0.6 + 0.2) * cell;
  float tw = 0.55 + 0.45 * sin(uTime * (0.8 + hash(id + 1.3) * 2.2) + h * 60.0);
  return smoothstep(1.6, 0.0, length(mod(px, cell) - c)) * tw;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;

  // bend space around the pointer
  vec2 d = px - uPointer;
  float f = exp(-dot(d, d) / 14000.0) * uForce;
  vec2 bent = px - d * f * 0.28;

  // a slow heartbeat: two soft thumps, then rest
  float t = mod(uTime, 2.4);
  float beat = exp(-pow((t - 0.15) * 9.0, 2.0)) + 0.6 * exp(-pow((t - 0.48) * 9.0, 2.0));

  float zoom = 1.0 + 0.006 * beat + uQ * 0.12;
  vec2 nuv = (bent - uNeb.xy) / (uNeb.zw * zoom) + vec2(${HEART.cx}, ${HEART.cy});
  vec3 col = texture(uNebTex, nuv).rgb;
  vec2 rim = smoothstep(vec2(0.0), vec2(0.06), nuv) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - nuv);
  col = mix(vec3(22.0, 19.0, 19.0) / 255.0, col, rim.x * rim.y);

  vec2 hd = (nuv - vec2(${HEART.cx}, ${HEART.cy})) * vec2(3.0, 2.2);
  float heart = exp(-dot(hd, hd));
  col *= 1.08 + 0.1 * beat * heart;
  col *= 1.0 - 0.62 * smoothstep(0.05, 0.6, uQ);
  col += vec3(0.85, 0.88, 1.0) * stars(px, 71.0, 0.1) * 0.4;

  // her: a mosaic that matches the tiles, then halves its pixel size until it is the photo
  vec2 puv = (bent - uPho.xy) / uPho.zw + 0.5;
  if (puv.x > 0.0 && puv.x < 1.0 && puv.y > 0.0 && puv.y < 1.0) {
    vec4 sharp = vec4(texture(uPhoTex, puv).rgb, portraitMask(puv));
    float k = clamp((uQ - 0.83) / 0.13, 0.0, 1.0) * 4.0;
    float step0 = floor(k);
    vec4 blocks = mix(
      mosaic(puv, uCols * exp2(step0)),
      mosaic(puv, uCols * exp2(min(step0 + 1.0, 4.0))),
      smoothstep(0.65, 1.0, fract(k))
    );
    vec4 her = mix(blocks, sharp, smoothstep(0.95, 0.99, uQ));
    float show = smoothstep(0.76, 0.80, uQ);
    her = mix(her, sharp, uPlain);
    show = mix(show, smoothstep(0.3, 0.7, uQ), uPlain);
    col = mix(col, her.rgb, her.a * show * mix(1.0, 0.16, uAway));
  }

  col *= mix(1.0, 0.55, uAway) * mix(1.0, 0.68, uQuiet);
  outColor = vec4(col, 1.0);
}
`;

const TILE_VS = `${COMMON}
in vec2 aStart;      // uv in nebula
in vec2 aUv;         // uv in portrait
in vec3 aStartColor;
in vec3 aEndColor;
in vec2 aSeed;       // x: departure delay by distance from her face, y: random
uniform vec2 uPointer;
uniform float uForce;
uniform float uDpr;
uniform float uCell;     // mosaic pixel, css px
uniform float uNebCell;  // pixelated-heart pixel, css px
out vec4 vColor;

void main() {
  float t = clamp((uQ - 0.14 - aSeed.x * 0.28) / 0.34, 0.0, 1.0);
  float e = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  float lift = sin(3.14159265 * e);

  float zoom = 1.0 + uQ * 0.12;
  vec2 from = uNeb.xy + (aStart - vec2(${HEART.cx}, ${HEART.cy})) * uNeb.zw * zoom;
  vec2 to = uPho.xy + (aUv - 0.5) * uPho.zw;
  // one shared arc, so the whole field turns together instead of scattering
  vec2 path = to - from;
  vec2 pos = mix(from, to, e) + vec2(-path.y, path.x) * lift * 0.18;

  vec2 d = pos - uPointer;
  float len = max(length(d), 0.001);
  pos += d / len * exp(-len * len / 8000.0) * uForce * 22.0 * (1.0 - smoothstep(0.7, 0.8, uQ));

  gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
  float size = mix(uNebCell * zoom, uCell, e) * (1.0 - 0.18 * lift);
  gl_PointSize = size * uDpr + 0.75;

  float appear = smoothstep(aSeed.y * 0.09, aSeed.y * 0.09 + 0.05, uQ);
  float alpha = appear
              * (1.0 - smoothstep(0.80, 0.83, uQ))
              * mix(smoothstep(0.1, 0.3, dot(aStartColor, vec3(0.6, 0.3, 0.1))), portraitMask(aUv), smoothstep(0.0, 0.85, e));
  vColor = vec4(mix(aStartColor, aEndColor, smoothstep(0.25, 0.8, e)), alpha);
}
`;

const TILE_FS = /* glsl */ `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vec4(vColor.rgb * vColor.a, vColor.a);
}
`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function pixels(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h).data;
}

/** Average colour of every cell of a cols × rows grid laid over the image. */
function cells(img: HTMLImageElement, cols: number, rows: number) {
  const SUB = 6;
  const px = pixels(img, cols * SUB, rows * SUB);
  const out = new Float32Array(cols * rows * 3);
  for (let y = 0; y < rows * SUB; y++) {
    for (let x = 0; x < cols * SUB; x++) {
      const from = (y * cols * SUB + x) * 4;
      const to = (Math.floor(y / SUB) * cols + Math.floor(x / SUB)) * 3;
      for (let c = 0; c < 3; c++) out[to + c] += px[from + c] / (255 * SUB * SUB);
    }
  }
  return out;
}

/**
 * One tile per portrait cell. Each starts as a pixel of the heart (the brightest
 * cells of a grid over the nebula), paired left-to-right and top-to-bottom so
 * neighbours stay neighbours in flight.
 */
function buildTiles(neb: HTMLImageElement, pho: HTMLImageElement, cols: number, nebCols: number) {
  const rows = Math.round((cols * pho.height) / pho.width);
  const count = cols * rows;
  const end = cells(pho, cols, rows);

  const nebRows = Math.round((nebCols * neb.height) / neb.width);
  const start = cells(neb, nebCols, nebRows);
  const lit = Array.from({ length: nebCols * nebRows }, (_, i) => {
    const x = ((i % nebCols) + 0.5) / nebCols;
    const y = (Math.floor(i / nebCols) + 0.5) / nebRows;
    const inside = Math.hypot((x - HEART.cx) / (HEART.w * 0.62), (y - HEART.cy) / (HEART.h * 0.62)) < 1;
    const [r, g, b] = start.subarray(i * 3, i * 3 + 3);
    return { i, x, y, light: inside ? r * 0.6 + g * 0.3 + b * 0.1 : -1 };
  })
    .sort((a, b) => b.light - a.light)
    .slice(0, count)
    .sort((a, b) => a.x - b.x || a.y - b.y);

  const STRIDE = 12; // start.xy, uv.xy, startColor.rgb, endColor.rgb, seed.xy
  const data = new Float32Array(count * STRIDE);
  for (let col = 0; col < cols; col++) {
    const column = lit.slice(col * rows, (col + 1) * rows).sort((a, b) => a.y - b.y);
    column.forEach((from, row) => {
      const i = row * cols + col;
      const u = (col + 0.5) / cols;
      const v = (row + 0.5) / rows;
      const nearFace = Math.min(1, Math.hypot((u - 0.48) * 1.33, v - 0.43) / 0.8);
      data.set(
        [
          from.x,
          from.y,
          u,
          v,
          ...Array.from(start.subarray(from.i * 3, from.i * 3 + 3), (c) => Math.min(1, c * 1.12)),
          ...end.subarray(i * 3, i * 3 + 3),
          nearFace * 0.95 + Math.random() * 0.05,
          Math.random(),
        ],
        i * STRIDE,
      );
    });
  }
  return { data, count, stride: STRIDE };
}

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
  return p;
}

export default function NebulaSky({ heroRef, unlocked, onProgress }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const live = useRef({ unlocked, onProgress });

  useEffect(() => {
    live.current = { unlocked, onProgress };
  }, [unlocked, onProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let dead = false;
    let shown = 0; // eased progress
    let quiet = live.current.unlocked ? 0 : 1;
    const pointer = { x: -999, y: -999, force: 0, target: 0 };

    const move = (e: PointerEvent) => {
      if (reduced) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.target = 1;
    };
    const press = (e: PointerEvent) => {
      move(e);
      if (!reduced) pointer.force = 2.4; // a little burst
    };
    const release = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.target = 0;
    };
    const leave = () => (pointer.target = 0);

    const measure = () => {
      const hero = heroRef.current;
      if (!hero) return { p: 0, away: 0 };
      const r = hero.getBoundingClientRect();
      const vh = window.innerHeight;
      return {
        p: clamp(-r.top / Math.max(1, r.height - vh)),
        away: clamp((vh - r.bottom) / (vh * 0.6)),
      };
    };

    const run = async () => {
      const [neb, pho] = await Promise.all([load(NEBULA_SRC), load(PORTRAIT_SRC)]);
      if (dead || !gl) return;

      const sky = program(gl, QUAD_VS, SKY_FS);
      const dust = program(gl, TILE_VS, TILE_FS);
      const size = window.innerWidth < 700 ? "narrow" : "wide";
      const cols = COLS[size];
      const nebCols = NEB_COLS[size];
      const { data, count, stride } = buildTiles(neb, pho, cols, nebCols);

      [neb, pho].forEach((img, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const wrap = gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      });

      const skyVao = gl.createVertexArray();
      const dustVao = gl.createVertexArray();
      gl.bindVertexArray(dustVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      let offset = 0;
      for (const [name, size] of [
        ["aStart", 2],
        ["aUv", 2],
        ["aStartColor", 3],
        ["aEndColor", 3],
        ["aSeed", 2],
      ] as const) {
        const loc = gl.getAttribLocation(dust, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
        offset += size;
      }

      const names = ["uRes", "uTime", "uNeb", "uPho", "uQ", "uAway", "uQuiet", "uPointer", "uForce", "uDpr", "uCell", "uNebCell", "uCols", "uPlain", "uNebTex", "uPhoTex"];
      const locate = (p: WebGLProgram) =>
        Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
      const su = locate(sky);
      const du = locate(dust);
      const start = performance.now();

      const frame = (now: number) => {
        const w = window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          gl.viewport(0, 0, canvas.width, canvas.height);
        }

        const { p, away } = measure();
        const open = live.current.unlocked;
        shown += ((open ? p : 0) - shown) * (reduced ? 1 : 0.09);
        quiet += ((open ? 0 : 1) - quiet) * (reduced ? 1 : 0.05);
        const q = clamp((shown - 0.05) / 0.88);
        pointer.force += (pointer.target - pointer.force) * 0.08;
        live.current.onProgress(shown, away);

        // nebula: cover the screen, but never so large that the heart is cut off
        const ns = Math.min(
          Math.max(w / neb.width, h / neb.height),
          (w * 0.96) / (neb.width * HEART.w),
          (h * 0.9) / (neb.height * HEART.h),
        );
        // portrait: full height on wide screens, gently cropped on narrow ones
        const ps = Math.min(h / pho.height, (w * 1.75) / pho.width);

        const set = (u: typeof su) => {
          gl.uniform2f(u.uRes, w, h);
          gl.uniform1f(u.uTime, reduced ? 0 : (now - start) / 1000);
          gl.uniform4f(u.uNeb, w / 2, h / 2, neb.width * ns, neb.height * ns);
          gl.uniform4f(u.uPho, w / 2, h / 2, pho.width * ps, pho.height * ps);
          gl.uniform1f(u.uQ, q);
          gl.uniform1f(u.uAway, away);
          gl.uniform1f(u.uQuiet, quiet);
          gl.uniform2f(u.uPointer, pointer.x, pointer.y);
          gl.uniform1f(u.uForce, pointer.force);
          gl.uniform1f(u.uDpr, dpr);
        };

        gl.disable(gl.BLEND);
        gl.useProgram(sky);
        gl.bindVertexArray(skyVao);
        set(su);
        gl.uniform1i(su.uNebTex, 0);
        gl.uniform1i(su.uPhoTex, 1);
        gl.uniform1f(su.uCols, cols);
        gl.uniform1f(su.uPlain, reduced ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (!reduced && q > 0.001 && q < 0.84) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.useProgram(dust);
          gl.bindVertexArray(dustVao);
          set(du);
          gl.uniform1f(du.uCell, (pho.width * ps) / cols);
          gl.uniform1f(du.uNebCell, (neb.width * ns) / nebCols);
          gl.drawArrays(gl.POINTS, 0, count);
        }

        canvas.style.opacity = "1";
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", release, { passive: true });
    window.addEventListener("pointercancel", release, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);

    if (!gl) setFailed(true);
    else
      run().catch((err) => {
        console.error(err);
        if (!dead) setFailed(true);
      });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [heroRef]);

  // Without WebGL2 the nebula stays still and scrolling does a plain crossfade.
  useEffect(() => {
    if (!failed) return;
    const update = () => {
      const hero = heroRef.current;
      if (!hero) return live.current.onProgress(0, 0);
      const r = hero.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const away = clamp((vh - r.bottom) / (vh * 0.6));
      const img = document.getElementById("gf-fallback-portrait");
      if (img) img.style.opacity = String(smooth(0.2, 0.9, p) * (1 - 0.84 * away));
      live.current.onProgress(p, away);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [failed, unlocked, heroRef]);

  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 h-[100lvh] -z-10 pointer-events-none overflow-hidden bg-[#0b070b]">
      {failed ? (
        <>
          <div className="absolute inset-0 bg-cover bg-center brightness-75" style={{ backgroundImage: `url(${NEBULA_SRC})` }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="gf-fallback-portrait" src={PORTRAIT_SRC} alt="" className="absolute inset-0 w-full h-full object-cover opacity-0" />
        </>
      ) : (
        <canvas ref={canvasRef} className="w-full h-full opacity-0 transition-opacity duration-1000" />
      )}
    </div>
  );
}
