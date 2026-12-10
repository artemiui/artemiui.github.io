"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/*
 * Full-viewport sky for /gf. One WebGL2 canvas draws:
 *   1. the Heart Nebula (IC 1805), drifting, beating, bending around the pointer
 *   2. stardust that lifts off the red filaments and settles into the portrait
 *   3. the sharp portrait, feathered so it melts back into the nebula
 * Scroll position inside `heroRef` drives the whole thing, so it runs both ways.
 */

export const NEBULA_SRC = "/gf-heart-nebula.jpg"; // Giuseppe Donatiello, CC0 (Wikimedia Commons)
export const PORTRAIT_SRC = "/gf-sophia.jpg";

/** Where the heart sits inside the nebula photo, as fractions of its size. */
const HEART = { cx: 0.55, cy: 0.575, w: 0.43, h: 0.72 };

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
out vec4 outColor;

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

  vec2 drift = vec2(sin(uTime * 0.07 + bent.y * 0.004), cos(uTime * 0.05 + bent.x * 0.003)) * 5.0;
  float zoom = 1.0 + 0.008 * beat + 0.015 * sin(uTime * 0.06) + uQ * 0.22;
  vec2 nuv = (bent + drift - uNeb.xy) / (uNeb.zw * zoom) + vec2(${HEART.cx}, ${HEART.cy});
  vec3 col = texture(uNebTex, nuv).rgb;

  float heart = exp(-dot((nuv - vec2(${HEART.cx}, ${HEART.cy})) * vec2(3.2, 2.1), (nuv - vec2(${HEART.cx}, ${HEART.cy})) * vec2(3.2, 2.1)));
  col *= mix(0.55, 1.08, heart) + 0.16 * beat * heart;
  col *= 1.0 - 0.55 * smoothstep(0.05, 0.7, uQ);
  col += vec3(0.9, 0.85, 1.0) * (stars(px + uTime * 1.5, 46.0, 0.12) + stars(px - uTime * 0.7, 83.0, 0.18)) * 0.55;

  // the portrait, sharp
  vec2 puv = (bent - uPho.xy) / uPho.zw + 0.5;
  if (puv.x > 0.0 && puv.x < 1.0 && puv.y > 0.0 && puv.y < 1.0) {
    float a = portraitMask(puv) * smoothstep(0.8, 1.0, uQ) * mix(1.0, 0.16, uAway);
    col = mix(col, texture(uPhoTex, puv).rgb, a);
  }

  col *= mix(1.0, 0.55, uAway) * mix(1.0, 0.68, uQuiet);
  col += vec3(1.0, 0.45, 0.6) * f * 0.07;
  outColor = vec4(col, 1.0);
}
`;

const DUST_VS = `${COMMON}
in vec2 aStart;      // uv in nebula
in vec2 aUv;         // uv in portrait
in vec3 aStartColor;
in vec3 aEndColor;
in vec4 aSeed;
uniform vec2 uPointer;
uniform float uForce;
uniform float uDpr;
uniform float uCell;
out vec4 vColor;

void main() {
  float t = clamp((uQ - aSeed.x * 0.38) / 0.62, 0.0, 1.0);
  float e = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  float lift = sin(3.14159265 * e);

  float zoom = 1.0 + uQ * 0.22;
  vec2 from = uNeb.xy + (aStart - vec2(${HEART.cx}, ${HEART.cy})) * uNeb.zw * zoom;
  vec2 to = uPho.xy + (aUv - 0.5) * uPho.zw;
  vec2 pos = mix(from, to, e);

  vec2 rel = pos - uRes * 0.5;
  float ang = lift * (0.7 + aSeed.y * 0.9);
  rel = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * rel * (1.0 + lift * 0.45 * (aSeed.z - 0.35));
  pos = uRes * 0.5 + rel;
  pos += lift * 14.0 * vec2(sin(uTime * 1.3 + aSeed.w * 40.0), cos(uTime * 1.1 + aSeed.y * 40.0));

  vec2 d = pos - uPointer;
  float len = max(length(d), 0.001);
  pos += d / len * exp(-len * len / 9000.0) * uForce * 55.0;

  gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = mix(1.5 + aSeed.w * 2.6, uCell * 1.7, smoothstep(0.55, 1.0, e)) * uDpr;

  float alpha = smoothstep(aSeed.x * 0.12, aSeed.x * 0.12 + 0.1, uQ)
              * (1.0 - smoothstep(0.9, 1.0, uQ))
              * mix(0.9, portraitMask(aUv), smoothstep(0.5, 1.0, e));
  vec3 c = mix(aStartColor, aEndColor, smoothstep(0.35, 0.92, e));
  vColor = vec4(c * (1.0 + lift * 0.35), alpha);
}
`;

const DUST_FS = /* glsl */ `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  float a = vColor.a * smoothstep(0.5, 0.28, length(gl_PointCoord - 0.5));
  outColor = vec4(vColor.rgb * a, a);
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

/** One particle per portrait cell; each starts on a bright red part of the heart. */
function buildDust(neb: HTMLImageElement, pho: HTMLImageElement, cols: number) {
  const rows = Math.round((cols * pho.height) / pho.width);
  const count = cols * rows;
  const end = pixels(pho, cols, rows);

  const nw = 480;
  const nh = Math.round((nw * neb.height) / neb.width);
  const np = pixels(neb, nw, nh);
  const cdf = new Float64Array(nw * nh);
  let total = 0;
  for (let i = 0; i < nw * nh; i++) {
    const dx = ((i % nw) / nw - HEART.cx) / (HEART.w * 0.6);
    const dy = (Math.floor(i / nw) / nh - HEART.cy) / (HEART.h * 0.6);
    const red = Math.max(0, np[i * 4] - (np[i * 4 + 1] + np[i * 4 + 2]) / 2 - 18);
    if (dx * dx + dy * dy < 1) total += red * red;
    cdf[i] = total;
  }

  const STRIDE = 14; // start.xy, uv.xy, startColor.rgb, endColor.rgb, seed.xyzw
  const data = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    const r = Math.random() * total;
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    data.set(
      [
        ((lo % nw) + Math.random()) / nw,
        (Math.floor(lo / nw) + Math.random()) / nh,
        ((i % cols) + 0.5) / cols,
        (Math.floor(i / cols) + 0.5) / rows,
        Math.min(1, (np[lo * 4] / 255) * 1.35),
        Math.min(1, (np[lo * 4 + 1] / 255) * 1.35),
        Math.min(1, (np[lo * 4 + 2] / 255) * 1.35),
        end[i * 4] / 255,
        end[i * 4 + 1] / 255,
        end[i * 4 + 2] / 255,
        Math.random(),
        Math.random(),
        Math.random(),
        Math.random(),
      ],
      i * STRIDE,
    );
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
      const dust = program(gl, DUST_VS, DUST_FS);
      const { data, count, stride } = buildDust(neb, pho, window.innerWidth < 700 ? 150 : 250);

      [neb, pho].forEach((img, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const wrap = unit === 0 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;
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
        ["aSeed", 4],
      ] as const) {
        const loc = gl.getAttribLocation(dust, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
        offset += size;
      }

      const names = ["uRes", "uTime", "uNeb", "uPho", "uQ", "uAway", "uQuiet", "uPointer", "uForce", "uDpr", "uCell", "uNebTex", "uPhoTex"];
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
          gl.uniform1f(u.uQ, reduced ? smooth(0.3, 0.7, q) : q);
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
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (!reduced && q > 0.001 && q < 0.999) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.useProgram(dust);
          gl.bindVertexArray(dustVao);
          set(du);
          gl.uniform1f(du.uCell, (pho.width * ps) / (window.innerWidth < 700 ? 150 : 250));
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
