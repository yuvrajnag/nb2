import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

export interface AlphaVideoProps {
  webmSrc: string;
  alphaMp4Src: string;
  poster?: string;
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
  autoPlay?: boolean;
  loop?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  'aria-label'?: string;
  'aria-hidden'?: boolean;
}

type VideoWithVFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

let cachedNeedsStacked: boolean | null = null;

/**
 * Determines whether the current browser requires our stacked-alpha H.264 MP4
 * + WebGL canvas renderer instead of native VP9 WebM alpha.
 *
 * - All iOS/iPadOS browsers (Safari, Chrome iOS, Firefox iOS, Brave iOS, Edge iOS,
 *   and in-app WebViews) use WebKit, which drops VP9 alpha and renders black boxes.
 * - Desktop Safari / AppleWebKit drops VP9 alpha (or lacks VP9 WebM entirely).
 * - Any other browser unable to decode VP9 WebM falls back to stacked-alpha H.264.
 * - Pass ?forceAlphaCanvas=1 in the URL to force-test the stacked-alpha path.
 */
export function needsStackedAlphaVideo(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (window.location.search.includes('forceAlphaCanvas=1')) return true;
  if (cachedNeedsStacked !== null) return cachedNeedsStacked;

  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;

  // 1. Every browser & WebView on iOS / iPadOS runs WebKit
  const isIOS =
    /iP(?:hone|ad|od)/i.test(ua) ||
    (platform === 'MacIntel' && maxTouchPoints > 1);
  if (isIOS) {
    cachedNeedsStacked = true;
    return true;
  }

  // 2. Desktop Safari & non-Blink/non-Gecko WebKit browsers (macOS Safari, Orion, GNOME Web, etc.)
  const isAppleWebKit = /AppleWebKit/i.test(ua);
  const isBlinkOrGecko = /Chrome|Chromium|Edg|OPR|Firefox|Android/i.test(ua);
  if (isAppleWebKit && !isBlinkOrGecko) {
    cachedNeedsStacked = true;
    return true;
  }

  // 3. Capability probe: if VP9 WebM isn't supported, use universally-supported H.264 stacked-alpha
  const probe = document.createElement('video');
  const canVp9 =
    probe.canPlayType('video/webm; codecs="vp9"') ||
    probe.canPlayType('video/webm');
  cachedNeedsStacked = !canVp9;
  return cachedNeedsStacked;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;
uniform sampler2D u_tex;
uniform float u_halfTexelY;
varying vec2 v_uv;
void main() {
  float yRgb = clamp(v_uv.y * 0.5, u_halfTexelY, 0.5 - u_halfTexelY);
  float yAlp = clamp(0.5 + v_uv.y * 0.5, 0.5 + u_halfTexelY, 1.0 - u_halfTexelY);
  vec3 rgb = texture2D(u_tex, vec2(v_uv.x, yRgb)).rgb;
  float rawA = texture2D(u_tex, vec2(v_uv.x, yAlp)).r;
  float a = clamp((rawA - 0.02) / 0.96, 0.0, 1.0);
  gl_FragColor = vec4(min(rgb, vec3(a)), a);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const AlphaVideo = forwardRef<HTMLVideoElement, AlphaVideoProps>(function AlphaVideo(
  {
    webmSrc,
    alphaMp4Src,
    poster,
    width,
    height,
    className = '',
    style,
    autoPlay = false,
    loop = true,
    preload = 'metadata',
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
  },
  forwardedRef,
) {
  const [useStacked, setUseStacked] = useState<boolean>(() => needsStackedAlphaVideo());
  const [hasFrame, setHasFrame] = useState(false);

  const internalVideoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const assignVideoRef = useCallback(
    (node: HTMLVideoElement | null) => {
      internalVideoRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  // Ensure muted + inline attributes are applied imperatively for iOS Safari autoplay compliance
  useEffect(() => {
    const vid = internalVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', 'true');
  }, [useStacked]);

  // Stacked-alpha WebGL (with automatic 2D-canvas fallback) compositor
  useEffect(() => {
    if (!useStacked) return;

    const vid = internalVideoRef.current as VideoWithVFC | null;
    const canvas = canvasRef.current;
    if (!vid || !canvas) return;

    let disposed = false;
    let rafId = 0;
    let vfcId = 0;
    let lastDrawnTime = -1;
    let paintedOnce = false;

    const markPainted = () => {
      if (!paintedOnce && !disposed) {
        paintedOnce = true;
        setHasFrame(true);
      }
    };

    // Try WebGL first (fast GPU shader, zero CPU readback).
    // preserveDrawingBuffer: true is critical so paused frames & 24/30fps video on 60/120Hz displays never blank out.
    const gl = (canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    }) ||
      canvas.getContext('experimental-webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: true,
      })) as WebGLRenderingContext | null;

    let glProgram: WebGLProgram | null = null;
    let glBuffer: WebGLBuffer | null = null;
    let glTex: WebGLTexture | null = null;
    let halfTexelLoc: WebGLUniformLocation | null = null;
    let glReady = false;
    let glContextLost = false;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      if (vs && fs) {
        glProgram = gl.createProgram();
        if (glProgram) {
          gl.attachShader(glProgram, vs);
          gl.attachShader(glProgram, fs);
          gl.linkProgram(glProgram);
          if (gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
            gl.useProgram(glProgram);

            glBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW,
            );
            const posLoc = gl.getAttribLocation(glProgram, 'a_pos');
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            glTex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, glTex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);

            const texLoc = gl.getUniformLocation(glProgram, 'u_tex');
            gl.uniform1i(texLoc, 0);
            halfTexelLoc = gl.getUniformLocation(glProgram, 'u_halfTexelY');
            gl.uniform1f(halfTexelLoc, 0.5 / (height * 2));

            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            glReady = true;
          }
        }
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    }

    // 2D-canvas fallback if WebGL is unavailable on the device
    let ctx2d: CanvasRenderingContext2D | null = null;
    let scratchCanvas: HTMLCanvasElement | null = null;
    let scratchCtx: CanvasRenderingContext2D | null = null;
    if (!glReady) {
      ctx2d = canvas.getContext('2d');
      scratchCanvas = document.createElement('canvas');
      scratchCanvas.width = width;
      scratchCanvas.height = height * 2;
      scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true });
    }

    const drawFrame = (force = false, allowReveal = false) => {
      if (disposed || glContextLost) return;
      if (vid.readyState < 2 || vid.videoWidth === 0 || vid.videoHeight === 0) return;
      if (!force && vid.currentTime === lastDrawnTime) return;
      lastDrawnTime = vid.currentTime;

      if (glReady && gl && glTex) {
        try {
          gl.bindTexture(gl.TEXTURE_2D, glTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
          if (halfTexelLoc && vid.videoHeight > 0) {
            gl.uniform1f(halfTexelLoc, 0.5 / vid.videoHeight);
          }
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (allowReveal) markPainted();
        } catch {
          // Ignore transient Safari decode frame errors while seeking/buffering
        }
      } else if (ctx2d && scratchCtx && scratchCanvas) {
        try {
          scratchCtx.drawImage(vid, 0, 0, width, height * 2);
          const rgbData = scratchCtx.getImageData(0, 0, width, height);
          const alphaData = scratchCtx.getImageData(0, height, width, height);
          const out = rgbData.data;
          const alp = alphaData.data;
          for (let i = 0; i < out.length; i += 4) {
            const rawA = alp[i];
            if (rawA <= 5) {
              out[i] = 0;
              out[i + 1] = 0;
              out[i + 2] = 0;
              out[i + 3] = 0;
            } else {
              const a = rawA >= 250 ? 255 : Math.round(((rawA - 5) / 245) * 255);
              // Un-premultiply for 2D ImageData (which expects straight RGBA)
              if (a < 255) {
                const inv = 255 / a;
                out[i] = Math.min(255, Math.round(out[i] * inv));
                out[i + 1] = Math.min(255, Math.round(out[i + 1] * inv));
                out[i + 2] = Math.min(255, Math.round(out[i + 2] * inv));
              }
              out[i + 3] = a;
            }
          }
          ctx2d.putImageData(rgbData, 0, 0);
          if (allowReveal) markPainted();
        } catch {
          // Ignore transient frame read error
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (vfcId && typeof vid.cancelVideoFrameCallback === 'function') {
        vid.cancelVideoFrameCallback(vfcId);
        vfcId = 0;
      }
    };

    const scheduleTick = () => {
      if (disposed || vid.paused || vid.ended) return;
      if (typeof vid.requestVideoFrameCallback === 'function') {
        if (vfcId) return;
        vfcId = vid.requestVideoFrameCallback(() => {
          vfcId = 0;
          drawFrame(true, true);
          scheduleTick();
        });
      } else {
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          drawFrame(false, vid.currentTime > 0);
          scheduleTick();
        });
      }
    };

    const onLoadedData = () => drawFrame(true, !poster);
    const onPlay = () => {
      if (vid.currentTime > 0 || !poster) {
        drawFrame(true, true);
      }
      scheduleTick();
    };
    const onTimeUpdate = () => {
      if (!paintedOnce && vid.currentTime > 0 && !vid.paused) {
        drawFrame(true, true);
      }
    };
    const onPause = () => stopLoop();
    const onSeeked = () => drawFrame(true, paintedOnce);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      glContextLost = true;
      stopLoop();
      setHasFrame(false);
    };

    vid.addEventListener('loadeddata', onLoadedData);
    vid.addEventListener('canplay', onLoadedData);
    vid.addEventListener('play', onPlay);
    vid.addEventListener('playing', onPlay);
    vid.addEventListener('timeupdate', onTimeUpdate);
    vid.addEventListener('pause', onPause);
    vid.addEventListener('seeked', onSeeked);
    canvas.addEventListener('webglcontextlost', onContextLost);

    if (vid.readyState >= 2) {
      drawFrame(true, !poster || (!vid.paused && vid.currentTime > 0));
    }
    if (!vid.paused && !vid.ended) {
      scheduleTick();
    }

    return () => {
      disposed = true;
      stopLoop();
      vid.removeEventListener('loadeddata', onLoadedData);
      vid.removeEventListener('canplay', onLoadedData);
      vid.removeEventListener('play', onPlay);
      vid.removeEventListener('playing', onPlay);
      vid.removeEventListener('timeupdate', onTimeUpdate);
      vid.removeEventListener('pause', onPause);
      vid.removeEventListener('seeked', onSeeked);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (gl) {
        if (glTex) gl.deleteTexture(glTex);
        if (glBuffer) gl.deleteBuffer(glBuffer);
        if (glProgram) gl.deleteProgram(glProgram);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }, [useStacked, width, height, poster]);

  // Native VP9 WebM alpha path (Chrome, Edge, Brave, Firefox on Desktop & Android)
  if (!useStacked) {
    return (
      <video
        ref={assignVideoRef}
        className={className}
        style={style}
        autoPlay={autoPlay}
        muted
        loop={loop}
        playsInline
        preload={preload}
        poster={poster}
        width={width}
        height={height}
        disablePictureInPicture
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
        onError={() => setUseStacked(true)}
      >
        <source src={webmSrc} type="video/webm" />
      </video>
    );
  }

  // Universal Stacked-Alpha H.264 MP4 + WebGL Canvas path (Safari macOS/iOS, all iOS browsers, fallback)
  const stackedPreload = preload === 'none' ? 'metadata' : preload;

  return (
    <div
      className={`nova-alpha-video ${className}`.trim()}
      style={{ aspectRatio: `${width} / ${height}`, ...style }}
      role={ariaLabel && !ariaHidden ? 'img' : undefined}
      aria-label={ariaHidden ? undefined : ariaLabel}
      aria-hidden={ariaHidden}
    >
      {poster && !hasFrame && (
        <img
          src={poster}
          alt=""
          className="nova-alpha-video-poster"
          width={width}
          height={height}
          decoding="async"
          aria-hidden="true"
        />
      )}

      <canvas
        ref={canvasRef}
        className={`nova-alpha-video-canvas${hasFrame ? ' is-ready' : ''}`}
        width={width}
        height={height}
        aria-hidden="true"
      />

      <video
        ref={assignVideoRef}
        className="nova-alpha-video-source"
        autoPlay={autoPlay}
        muted
        loop={loop}
        playsInline
        preload={stackedPreload}
        disablePictureInPicture
        aria-hidden="true"
      >
        <source src={alphaMp4Src} type="video/mp4" />
      </video>
    </div>
  );
});
