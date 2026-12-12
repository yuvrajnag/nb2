import { useEffect, useRef } from 'react';

export type DriftVariant = 'magenta' | 'green' | 'violet' | 'amber' | 'ember' | 'rust';

interface DriftCanvasProps {
  variant: DriftVariant;
  className?: string;
}

const VERTEX_SHADER = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';

const FRAGMENT_SHADERS: Record<DriftVariant, string> = {
  magenta: `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 rgb(float a,float b,float c){return vec3(a,b,c)/255.;}
void main(){
 vec2 u=gl_FragCoord.xy/r;
 vec2 p=vec2(u.x*2.2,u.y);
 float w=n(p*1.1+vec2(t*.11,-t*.07))-.5;
 float w2=n(p*1.8+vec2(-t*.09,t*.05)+7.)-.5;
 float y=1.-u.y+w*.5+w2*.22+(u.x-.5)*.28*sin(t*.23);
 vec3 col=rgb(100.,3.,64.);
 col=mix(col,rgb(127.,3.,81.),smoothstep(0.,.3,y));
 col=mix(col,rgb(162.,3.,101.),smoothstep(.25,.55,y));
 col=mix(col,rgb(214.,3.,134.),smoothstep(.5,.78,y));
 col=mix(col,rgb(252.,11.,176.),smoothstep(.72,.96,y));
 col=mix(col,rgb(255.,34.,196.),smoothstep(.95,1.15,y));
 vec2 b=vec2(.93+.28*sin(t*.19),.3+.18*cos(t*.27));
 vec2 d=(u-b)*vec2(2.4,2.8);
 col=mix(col,rgb(255.,4.,166.),exp(-dot(d,d))*.8);
 float s=u.y-u.x*.75-.22+w*.3-.18*sin(t*.16);
 col+=rgb(50.,0.,30.)*exp(-s*s*70.)*(1.-smoothstep(.1,.6,u.x))*.6;
 col+=(h(gl_FragCoord.xy)-.5)/255.*2.;
 gl_FragColor=vec4(col,1);
}`,
  green: `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 rgb(float a,float b,float c){return vec3(a,b,c)/255.;}
void main(){
 vec2 u=gl_FragCoord.xy/r;
 vec2 p=vec2(u.x*2.2,u.y);
 float w=n(p*1.1+vec2(t*.11,-t*.07))-.5;
 float w2=n(p*1.8+vec2(-t*.09,t*.05)+7.)-.5;
 float y=1.-u.y+w*.5+w2*.22+(u.x-.5)*.28*sin(t*.23);
 vec3 col=rgb(5.,68.,6.);
 col=mix(col,rgb(5.,86.,5.),smoothstep(0.,.3,y));
 col=mix(col,rgb(4.,118.,4.),smoothstep(.25,.55,y));
 col=mix(col,rgb(7.,162.,3.),smoothstep(.5,.78,y));
 col=mix(col,rgb(34.,232.,3.),smoothstep(.72,.96,y));
 col=mix(col,rgb(55.,250.,6.),smoothstep(.95,1.15,y));
 vec2 b=vec2(.06+.28*sin(t*.19),.3+.18*cos(t*.27));
 vec2 d=(u-b)*vec2(2.4,2.8);
 col=mix(col,rgb(54.,238.,4.),exp(-dot(d,d))*.8);
 float s=u.y-(1.-u.x)*.75-.22+w*.3-.18*sin(t*.16);
 col+=rgb(4.,40.,0.)*exp(-s*s*70.)*smoothstep(.4,.9,u.x)*.6;
 col+=(h(gl_FragCoord.xy)-.5)/255.*2.;
 gl_FragColor=vec4(col,1);
}`,
  violet: `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 rgb(float a,float b,float c){return vec3(a,b,c)/255.;}
void main(){
 vec2 u=gl_FragCoord.xy/r;
 vec2 p=vec2(u.x*2.2,u.y);
 float w=n(p*1.1+vec2(t*.11,-t*.07))-.5;
 float w2=n(p*1.8+vec2(-t*.09,t*.05)+7.)-.5;
 float y=1.-u.y+w*.5+w2*.22+(u.x-.5)*.28*sin(t*.23);
 vec3 col=rgb(49.,10.,112.);
 col=mix(col,rgb(67.,8.,141.),smoothstep(0.,.3,y));
 col=mix(col,rgb(80.,6.,156.),smoothstep(.25,.55,y));
 col=mix(col,rgb(107.,5.,192.),smoothstep(.5,.78,y));
 col=mix(col,rgb(152.,6.,246.),smoothstep(.72,.96,y));
 col=mix(col,rgb(178.,30.,255.),smoothstep(.95,1.15,y));
 vec2 b=vec2(.06+.28*sin(t*.19),.3+.18*cos(t*.27));
 vec2 d=(u-b)*vec2(2.4,2.8);
 col=mix(col,rgb(168.,8.,250.),exp(-dot(d,d))*.8);
 float s=u.y-(1.-u.x)*.75-.22+w*.3-.18*sin(t*.16);
 col+=rgb(20.,0.,40.)*exp(-s*s*70.)*smoothstep(.4,.9,u.x)*.6;
 col+=(h(gl_FragCoord.xy)-.5)/255.*2.;
 gl_FragColor=vec4(col,1);
}`,
  amber: `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 rgb(float a,float b,float c){return vec3(a,b,c)/255.;}
void main(){
 vec2 u=gl_FragCoord.xy/r;
 vec2 p=vec2(u.x*1.4,u.y*1.4);
 float w=n(p*1.1+vec2(t*.11,-t*.07))-.5;
 float w2=n(p*1.8+vec2(-t*.09,t*.05)+7.)-.5;
 float y=1.-u.y+w*.5+w2*.22+(u.x-.5)*.28*sin(t*.23);
 vec3 col=rgb(253.,168.,5.);
 col=mix(col,rgb(253.,177.,7.),smoothstep(0.,.3,y));
 col=mix(col,rgb(253.,192.,7.),smoothstep(.25,.55,y));
 col=mix(col,rgb(253.,214.,7.),smoothstep(.5,.78,y));
 col=mix(col,rgb(253.,239.,8.),smoothstep(.72,.96,y));
 col=mix(col,rgb(253.,250.,12.),smoothstep(.95,1.15,y));
 vec2 b=vec2(.06+.28*sin(t*.19),.3+.18*cos(t*.27));
 vec2 d=(u-b)*vec2(2.4,2.8);
 col=mix(col,rgb(255.,224.,12.),exp(-dot(d,d))*.45);
 float s=u.y-(1.-u.x)*.75-.22+w*.3-.18*sin(t*.16);
 col+=rgb(10.,18.,0.)*exp(-s*s*70.)*smoothstep(.4,.9,u.x)*.6;
 col+=(h(gl_FragCoord.xy)-.5)/255.*2.;
 gl_FragColor=vec4(col,1);
}`,
  ember: `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 rgb(float a,float b,float c){return vec3(a,b,c)/255.;}
void main(){
 vec2 u=gl_FragCoord.xy/r;
 vec2 p=vec2(u.x*1.4,u.y*1.4);
 float w=n(p*1.1+vec2(t*.11,-t*.07))-.5;
 float w2=n(p*1.8+vec2(-t*.09,t*.05)+7.)-.5;
 float y=1.-u.y+w*.5+w2*.22+(u.x-.5)*.28*sin(t*.23);
 vec3 col=rgb(252.,64.,2.);
 col=mix(col,rgb(252.,83.,2.),smoothstep(0.,.3,y));
 col=mix(col,rgb(252.,107.,3.),smoothstep(.25,.55,y));
 col=mix(col,rgb(252.,136.,2.),smoothstep(.5,.78,y));
 col=mix(col,rgb(253.,181.,2.),smoothstep(.72,.96,y));
 col=mix(col,rgb(253.,202.,4.),smoothstep(.95,1.15,y));
 vec2 b=vec2(.06+.28*sin(t*.19),.3+.18*cos(t*.27));
 vec2 d=(u-b)*vec2(2.4,2.8);
 col=mix(col,rgb(255.,150.,3.),exp(-dot(d,d))*.45);
 float s=u.y-(1.-u.x)*.75-.22+w*.3-.18*sin(t*.16);
 col+=rgb(6.,22.,0.)*exp(-s*s*70.)*smoothstep(.4,.9,u.x)*.6;
 col+=(h(gl_FragCoord.xy)-.5)/255.*2.;
 gl_FragColor=vec4(col,1);
}`,
  rust: `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 rgb(float a,float b,float c){return vec3(a,b,c)/255.;}
void main(){
 vec2 u=gl_FragCoord.xy/r;
 vec2 p=vec2(u.x*2.2,u.y);
 float w=n(p*1.1+vec2(t*.11,-t*.07))-.5;
 float w2=n(p*1.8+vec2(-t*.09,t*.05)+7.)-.5;
 float y=1.-u.y+w*.5+w2*.22+(u.x-.5)*.28*sin(t*.23);
 vec3 col=rgb(138.,41.,2.);
 col=mix(col,rgb(150.,47.,2.),smoothstep(0.,.3,y));
 col=mix(col,rgb(164.,54.,2.),smoothstep(.25,.55,y));
 col=mix(col,rgb(182.,61.,2.),smoothstep(.5,.78,y));
 col=mix(col,rgb(205.,70.,2.),smoothstep(.72,.96,y));
 col=mix(col,rgb(230.,82.,2.),smoothstep(.95,1.15,y));
 vec2 b=vec2(.93+.28*sin(t*.19),.3+.18*cos(t*.27));
 vec2 d=(u-b)*vec2(2.4,2.8);
 col=mix(col,rgb(255.,104.,3.),exp(-dot(d,d))*.8);
 float s=u.y-u.x*.75-.22+w*.3-.18*sin(t*.16);
 col+=rgb(36.,10.,0.)*exp(-s*s*70.)*(1.-smoothstep(.1,.6,u.x))*.6;
 col+=(h(gl_FragCoord.xy)-.5)/255.*2.;
 gl_FragColor=vec4(col,1);
}`,
};

// Shared scroll-pause coordinator: pauses all WebGL loops while actively scrolling,
// resumes 150ms after scrolling stops.
type ScrollListener = (scrolling: boolean) => void;
const scrollListeners = new Set<ScrollListener>();
let globalScrolling = false;
let scrollStopTimer: number | undefined;
let scrollAttached = false;

function handleGlobalScroll() {
  if (!globalScrolling) {
    globalScrolling = true;
    scrollListeners.forEach((fn) => fn(true));
  }
  if (scrollStopTimer !== undefined) window.clearTimeout(scrollStopTimer);
  scrollStopTimer = window.setTimeout(() => {
    scrollStopTimer = undefined;
    globalScrolling = false;
    scrollListeners.forEach((fn) => fn(false));
  }, 150);
}

function subscribeScrollState(fn: ScrollListener): () => void {
  scrollListeners.add(fn);
  if (!scrollAttached && typeof window !== 'undefined') {
    scrollAttached = true;
    window.addEventListener('scroll', handleGlobalScroll, { passive: true });
  }
  return () => {
    scrollListeners.delete(fn);
    if (scrollListeners.size === 0 && scrollAttached && typeof window !== 'undefined') {
      scrollAttached = false;
      window.removeEventListener('scroll', handleGlobalScroll);
      if (scrollStopTimer !== undefined) {
        window.clearTimeout(scrollStopTimer);
        scrollStopTimer = undefined;
      }
      globalScrolling = false;
    }
  };
}

function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number' && cores <= 4) return true;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof mem === 'number' && mem <= 4) return true;
  return false;
}

const MAX_INTERNAL_WIDTH = 256;
const FRAME_INTERVAL_MS = 1000 / 30;

export function DriftCanvas({ variant, className = '' }: DriftCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const staticOnly = reducedMotion.matches || isLowEndDevice();

    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let buffer: WebGLBuffer | null = null;
    let locR: WebGLUniformLocation | null = null;
    let locT: WebGLUniformLocation | null = null;
    let initialized = false;
    let initFailed = false;

    let width = 0;
    let height = 0;
    let inView = false;
    let scrolling = globalScrolling;
    let rafId = 0;
    let disposed = false;
    let lastDrawMs = 0;
    let lastTimestampMs = 0;
    let hasStaticFrame = false;

    const syncSize = (cssW: number, cssH: number) => {
      if (!gl || cssW <= 0 || cssH <= 0) return;
      const targetW = Math.max(32, Math.min(MAX_INTERNAL_WIDTH, Math.round(cssW * 0.5)));
      const targetH = Math.max(16, Math.round(targetW * (cssH / cssW)));
      if (targetW !== width || targetH !== height) {
        width = targetW;
        height = targetH;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const initWebGL = (): boolean => {
      if (initialized) return true;
      if (initFailed || disposed) return false;

      gl = canvas.getContext('webgl', {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'low-power',
      });
      if (!gl) {
        initFailed = true;
        return false;
      }

      program = gl.createProgram();
      vs = gl.createShader(gl.VERTEX_SHADER);
      fs = gl.createShader(gl.FRAGMENT_SHADER);
      if (!program || !vs || !fs) {
        initFailed = true;
        return false;
      }

      gl.shaderSource(vs, VERTEX_SHADER);
      gl.compileShader(vs);
      gl.shaderSource(fs, FRAGMENT_SHADERS[variant]);
      gl.compileShader(fs);
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.useProgram(program);

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      locR = gl.getUniformLocation(program, 'r');
      locT = gl.getUniformLocation(program, 't');
      initialized = true;

      const rect = canvas.getBoundingClientRect();
      syncSize(rect.width, rect.height);
      return true;
    };

    const renderFrame = (ms: number) => {
      if (disposed || !gl || width === 0 || height === 0) return;
      lastTimestampMs = ms;
      gl.uniform2f(locR, width, height);
      gl.uniform1f(locT, staticOnly ? 0 : (ms / 1000) * 3.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      hasStaticFrame = true;
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (ms: number) => {
      rafId = 0;
      if (disposed || !inView || scrolling || staticOnly) return;
      if (ms - lastDrawMs >= FRAME_INTERVAL_MS) {
        lastDrawMs = ms;
        renderFrame(ms);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const updatePlayback = () => {
      if (disposed) return;
      if (!inView) {
        stopLoop();
        return;
      }
      if (scrolling) {
        stopLoop();
        if (initialized && !hasStaticFrame) renderFrame(lastTimestampMs || performance.now());
        return;
      }
      if (!initialized && !initWebGL()) return;
      if (staticOnly) {
        stopLoop();
        if (!hasStaticFrame) renderFrame(0);
        return;
      }
      if (!rafId) {
        lastDrawMs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      if (!initialized) return;
      const box = entries[0]?.contentRect;
      if (!box) return;
      syncSize(box.width, box.height);
      if (!rafId) renderFrame(staticOnly ? 0 : lastTimestampMs);
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        updatePlayback();
      },
      { rootMargin: '0px' },
    );
    intersectionObserver.observe(canvas);

    const unsubScroll = subscribeScrollState((nextScrolling) => {
      scrolling = nextScrolling;
      updatePlayback();
    });

    return () => {
      disposed = true;
      stopLoop();
      unsubScroll();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`nova-drift-canvas nova-drift-canvas--${variant} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
