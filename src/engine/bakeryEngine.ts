import { CLIPS, MINIMAP_PATH, NODES, PINS, resizePhotoUrl, type SwitchKey } from '../data/bakeryData';

export interface EngineSnapshot {
  pos: number;
  currentNode: number;
  settledNode: number | null;
  isWalking: boolean;
  lastRoomNode: number;
  switches: Record<SwitchKey, boolean>;
  decodingClip: { clipId: number; progress: number } | null;
  minimap: { x: number; y: number; heading: number };
  loadProgress: number;
  loaderReady: boolean;
  hasInteractedCount: number;
}

export interface PinProjectedPos {
  id: string;
  x: number;
  y: number;
  inView: boolean;
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vScreenUv;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
  vScreenUv = vec2((aPos.x + 1.0) * 0.5, (1.0 - aPos.y) * 0.5);
}
`;

const PHOTO_FRAG_SRC = `
precision highp float;
varying vec2 vScreenUv;

uniform vec2 uViewport;
uniform vec2 uFrameSize;
uniform vec2 uCamOffset;
uniform vec2 uParallax;
uniform float uIsWide;
uniform float uNode;

uniform sampler2D uBase;
uniform sampler2D uLights;
uniform sampler2D uOvens;
uniform sampler2D uLamps;
uniform sampler2D uBread;
uniform sampler2D uDoor;
uniform sampler2D uLightsBoth;

uniform float uHasLights;
uniform float uHasOvens;
uniform float uHasLamps;
uniform float uHasBread;
uniform float uHasDoor;
uniform float uHasLightsBoth;

uniform float uLightsW;
uniform float uOvensW;
uniform float uLampsW;
uniform float uBreadW;
uniform float uDoorW;

vec3 sampleClamped(sampler2D tex, vec2 uv) {
  return texture2D(tex, clamp(uv, 0.0005, 0.9995)).rgb;
}

void main() {
  vec2 screenPx = vScreenUv * uViewport;
  vec2 fuv = 0.5 + (screenPx - uViewport * 0.5) / uFrameSize + uCamOffset + uParallax;

  vec2 puv;
  vec2 outDist;
  if (uIsWide > 0.5) {
    puv = vec2(0.15 + fuv.x * 0.70, 0.04126 + fuv.y * 0.9175);
    vec2 outP = max(vec2(0.0), max(-puv, puv - 1.0));
    outDist = vec2(outP.x / 0.70, outP.y / 0.9175);
  } else {
    puv = fuv;
    outDist = max(vec2(0.0), max(-fuv, fuv - 1.0));
  }

  vec3 b = sampleClamped(uBase, puv);
  vec3 q = b;

  float wDoor = uDoorW;
  float wBread = uBreadW;

  if (abs(uNode - 1.0) < 0.1) {
    float mx = smoothstep(0.365 - 0.006, 0.365 + 0.006, puv.x) *
               (1.0 - smoothstep(0.44 - 0.006, 0.44 + 0.006, puv.x));
    float my = smoothstep(0.60 - 0.006, 0.60 + 0.006, puv.y) *
               (1.0 - smoothstep(0.83 - 0.006, 0.83 + 0.006, puv.y));
    float doorMask = mx * my;
    wDoor = uDoorW * doorMask;
    wBread = uBreadW * (1.0 - doorMask);
  }

  float replaced = clamp(wBread + wDoor, 0.0, 1.0);

  if (uHasBread > 0.5 && wBread > 0.0005) {
    q = mix(q, sampleClamped(uBread, puv), wBread);
  }
  if (uHasDoor > 0.5 && wDoor > 0.0005) {
    q = mix(q, sampleClamped(uDoor, puv), wDoor);
  }
  if (uHasLights > 0.5 && uLightsW > 0.0005) {
    vec3 darkBase = sampleClamped(uLights, puv);
    vec3 darkTarget = darkBase;
    if (uHasLightsBoth > 0.5 && replaced > 0.0005) {
      darkTarget = mix(darkBase, sampleClamped(uLightsBoth, puv), replaced);
    }
    q = mix(q, darkTarget, uLightsW);
  }
  if (uHasOvens > 0.5 && uOvensW > 0.0005) {
    vec3 ov = sampleClamped(uOvens, puv);
    vec3 mul = q * (ov + 0.012) / (b + 0.012);
    q = mix(q, mul, uOvensW);
  }
  if (uHasLamps > 0.5 && uLampsW > 0.0005) {
    vec3 lp = sampleClamped(uLamps, puv);
    vec3 mul = q * (lp + 0.012) / (b + 0.012);
    q = mix(q, mul, uLampsW);
  }

  float dist = length(outDist);
  float bleed = smoothstep(0.0, 0.14, dist);
  vec3 paperBg = vec3(0.955, 0.91, 0.82);
  q = mix(q, paperBg, bleed);

  gl_FragColor = vec4(q, 1.0);
}
`;

const FILM_FRAG_SRC = `
precision highp float;
varying vec2 vScreenUv;

uniform vec2 uViewport;
uniform vec2 uFrameSize;
uniform vec2 uCamOffset;
uniform vec2 uParallax;

uniform sampler2D uFrameA;
uniform sampler2D uFrameB;
uniform float uBlend;
uniform float uDarkTint;
uniform float uAlpha;

void main() {
  vec2 screenPx = vScreenUv * uViewport;
  vec2 fuv = 0.5 + (screenPx - uViewport * 0.5) / uFrameSize + uCamOffset + uParallax;

  vec2 cl = clamp(fuv, 0.0005, 0.9995);
  vec3 cA = texture2D(uFrameA, cl).rgb;
  vec3 cB = texture2D(uFrameB, cl).rgb;
  vec3 col = mix(cA, cB, uBlend);

  vec3 darkMul = mix(vec3(1.0), vec3(0.42, 0.50, 0.66), uDarkTint);
  col *= darkMul;

  vec2 outDist = max(vec2(0.0), max(-fuv, fuv - 1.0));
  float dist = length(outDist);
  float bleed = smoothstep(0.0, 0.14, dist);
  vec3 paperBg = vec3(0.955, 0.91, 0.82);
  col = mix(col, paperBg, bleed);

  gl_FragColor = vec4(col, uAlpha);
}
`;

const WORKER_SCRIPT = `
importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');

self.onmessage = async function(ev) {
  const { clipId, url, targetW, targetH } = ev.data;
  try {
    const resp = await fetch(url, { mode: 'cors' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const buf = await resp.arrayBuffer();
    buf.fileStart = 0;

    const mp4boxfile = MP4Box.createFile();
    let trackInfo = null;
    let avccDesc = null;
    const rawSamples = [];
    let samplesDone = false;

    const readyPromise = new Promise((resolve, reject) => {
      mp4boxfile.onError = (e) => reject(new Error(String(e)));
      mp4boxfile.onReady = (info) => {
        const vtrack = info.videoTracks[0];
        if (!vtrack) {
          reject(new Error('No video track'));
          return;
        }
        trackInfo = vtrack;
        try {
          const trak = mp4boxfile.getTrackById(vtrack.id);
          for (const entry of trak.mdia.minf.stbl.stsd.entries) {
            const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
            if (box) {
              const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
              box.write(stream);
              avccDesc = new Uint8Array(stream.buffer, 8);
              break;
            }
          }
        } catch (err) {
          // continue without description if unavailable
        }
        mp4boxfile.setExtractionOptions(vtrack.id, null, { nbSamples: 500 });
        mp4boxfile.start();
      };
      mp4boxfile.onSamples = (id, user, samples) => {
        for (let i = 0; i < samples.length; i++) {
          rawSamples.push(samples[i]);
        }
        if (trackInfo && rawSamples.length >= trackInfo.nb_samples) {
          samplesDone = true;
          resolve();
        }
      };
    });

    mp4boxfile.appendBuffer(buf);
    mp4boxfile.flush();

    // Wait briefly if onSamples finished asynchronously
    if (!samplesDone) {
      await Promise.race([
        readyPromise,
        new Promise((r) => setTimeout(r, 8000)),
      ]);
    }

    if (!trackInfo || rawSamples.length === 0) {
      throw new Error('No samples extracted');
    }

    const totalFrames = rawSamples.length;
    const canvas = new OffscreenCanvas(targetW, targetH);
    const ctx = canvas.getContext('2d');
    const decoded = [];
    const blobTasks = [];

    const decoder = new VideoDecoder({
      output(frame) {
        const ts = frame.timestamp;
        ctx.drawImage(frame, 0, 0, targetW, targetH);
        frame.close();
        const p = canvas.convertToBlob({ type: 'image/jpeg', quality: 0.87 }).then((blob) => {
          decoded.push({ ts, blob });
          if (decoded.length % 6 === 0 || decoded.length === totalFrames) {
            self.postMessage({
              type: 'progress',
              clipId,
              progress: Math.min(0.99, decoded.length / totalFrames),
            });
          }
        });
        blobTasks.push(p);
      },
      error(e) {
        self.postMessage({ type: 'error', clipId, message: String(e) });
      },
    });

    const config = {
      codec: trackInfo.codec,
      codedWidth: trackInfo.video ? trackInfo.video.width : trackInfo.track_width,
      codedHeight: trackInfo.video ? trackInfo.video.height : trackInfo.track_height,
      hardwareAcceleration: 'prefer-hardware',
    };
    if (avccDesc) config.description = avccDesc;

    decoder.configure(config);

    for (let i = 0; i < rawSamples.length; i++) {
      const s = rawSamples[i];
      const chunk = new EncodedVideoChunk({
        type: s.is_sync ? 'key' : 'delta',
        timestamp: Math.round((s.cts * 1e6) / s.timescale),
        duration: Math.round((s.duration * 1e6) / s.timescale),
        data: s.data,
      });
      decoder.decode(chunk);
    }

    await decoder.flush();
    decoder.close();
    await Promise.all(blobTasks);

    decoded.sort((a, b) => a.ts - b.ts);
    const blobs = decoded.map((d) => d.blob);
    self.postMessage({ type: 'done', clipId, blobs });
  } catch (err) {
    self.postMessage({ type: 'error', clipId, message: err && err.message ? err.message : String(err) });
  }
};
`;

interface ClipDecodeState {
  status: 'idle' | 'queued' | 'decoding' | 'ready' | 'failed';
  progress: number;
  blobs: Blob[];
}

interface PhotoTexSlot {
  tex: WebGLTexture | null;
  loaded: boolean;
  loading: boolean;
  img: HTMLImageElement | null;
}

type NodePhotoTextures = Partial<Record<'base' | 'lights' | 'ovens' | 'lamps' | 'bread' | 'door' | 'lightsBoth', PhotoTexSlot>>;

interface FrameTexEntry {
  clipId: number;
  frameIdx: number;
  tex: WebGLTexture;
  lastUsed: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function evalTimingTable(table: number[], t: number): number {
  const ct = clamp(t, 0, 1);
  const segs = table.length - 1;
  const scaled = ct * segs;
  const i = Math.min(segs - 1, Math.floor(scaled));
  const frac = scaled - i;
  return lerp(table[i], table[i + 1], frac);
}

function easeTrip(t: number): number {
  const ct = clamp(t, 0, 1);
  const quad = ct < 0.5 ? 2 * ct * ct : 1 - Math.pow(-2 * ct + 2, 2) / 2;
  const smooth = ct * ct * (3 - 2 * ct);
  return lerp(quad, smooth, 0.55);
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Shader creation failed');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error('Shader compile error: ' + log);
  }
  return sh;
}

function createProgram(gl: WebGLRenderingContext, vSrc: string, fSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Program creation failed');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    throw new Error('Program link error: ' + log);
  }
  return prog;
}

function createTexture(gl: WebGLRenderingContext): WebGLTexture {
  const tex = gl.createTexture();
  if (!tex) throw new Error('Texture creation failed');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

export class BakeryEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private photoProg: WebGLProgram;
  private filmProg: WebGLProgram;
  private dummyTex: WebGLTexture;

  private photoLocs: Record<string, WebGLUniformLocation | null> = {};
  private filmLocs: Record<string, WebGLUniformLocation | null> = {};

  private nodeTextures: NodePhotoTextures[] = [];
  private uploadQueue: { nodeId: number; key: keyof NodePhotoTextures; img: HTMLImageElement }[] = [];

  // Video decoding & frame caches
  private supportsClips: boolean;
  private clipStates: ClipDecodeState[] = [];
  private workerQueue: number[] = [1, 2, 3, 4, 5, 0];
  private activeWorkers = 0;
  private workerUrl: string | null = null;
  private bitmapCache = new Map<string, ImageBitmap>();
  private bitmapPending = new Set<string>();
  private frameTexPool: FrameTexEntry[] = [];
  private frameTick = 0;

  // Camera & movement state
  private pos = 1; // Starts on 3D view (Node 1)
  private lastRoomNode = 2; // Front door at first
  private speed = 0;
  private lookX = 0;
  private lookTarget = 0;
  private tiltX = 0;
  private tiltY = 0;
  private tiltTargetX = 0;
  private tiltTargetY = 0;
  private mouseX = 0;
  private mouseY = 0;
  private parX = 0;
  private parY = 0;

  // Trip / auto-navigation state
  private trip: {
    phase: 'prepare' | 'wait-clip' | 'move';
    from: number;
    to: number;
    elapsed: number;
    duration: number;
    prepareTime: number;
    waitingClipId: number | null;
  } | null = null;

  // Film handover on arrival
  private handoverAlpha = 0;
  private handoverClipId = 1;
  private handoverFrame = 0;
  private darkFilmWeight = 0;

  // Switches (true = ON, false = OFF; shader weight 0 = ON, 1 = OFF)
  private switches: Record<SwitchKey, boolean> = {
    lights: true,
    ovens: true,
    lamps: true,
    bread: true,
    door: true,
  };
  private switchWeights: Record<SwitchKey, number> = {
    lights: 0,
    ovens: 0,
    lamps: 0,
    bread: 0,
    door: 0,
  };

  // Input state
  private keys = new Set<string>();
  private dragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragLastX = 0;
  private dragMoved = false;
  private interactCount = 0;

  // Loader state
  private baseHeroLoaded = false;
  private fontsLoaded = false;
  private loaderReady = false;
  private loadProgress = 0.15;

  // Callbacks & lifecycle
  private onStateChange: (snap: EngineSnapshot) => void;
  private onPinsProject: (pins: PinProjectedPos[], settledNode: number | null) => void;
  private onSceneClick: () => void;
  private rafId = 0;
  private lastTime = 0;
  private dirty = true;
  private destroyed = false;
  private viewW = 1440;
  private viewH = 800;
  private lastSnapshotTime = 0;
  private modalBlocked = false;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onStateChange: (snap: EngineSnapshot) => void;
      onPinsProject: (pins: PinProjectedPos[], settledNode: number | null) => void;
      onSceneClick: () => void;
    },
  ) {
    this.canvas = canvas;
    this.onStateChange = callbacks.onStateChange;
    this.onPinsProject = callbacks.onPinsProject;
    this.onSceneClick = callbacks.onSceneClick;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL 1 not supported');
    this.gl = gl;

    // Setup full-screen triangle buffer
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    this.photoProg = createProgram(gl, VERT_SRC, PHOTO_FRAG_SRC);
    this.filmProg = createProgram(gl, VERT_SRC, FILM_FRAG_SRC);

    // Dummy 1x1 cream texture for unloaded slots
    this.dummyTex = createTexture(gl);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([244, 233, 207, 255]),
    );

    // Cache uniform locations
    const photoUniforms = [
      'uViewport', 'uFrameSize', 'uCamOffset', 'uParallax', 'uIsWide', 'uNode',
      'uBase', 'uLights', 'uOvens', 'uLamps', 'uBread', 'uDoor', 'uLightsBoth',
      'uHasLights', 'uHasOvens', 'uHasLamps', 'uHasBread', 'uHasDoor', 'uHasLightsBoth',
      'uLightsW', 'uOvensW', 'uLampsW', 'uBreadW', 'uDoorW',
    ];
    for (const u of photoUniforms) {
      this.photoLocs[u] = gl.getUniformLocation(this.photoProg, u);
    }

    const filmUniforms = [
      'uViewport', 'uFrameSize', 'uCamOffset', 'uParallax',
      'uFrameA', 'uFrameB', 'uBlend', 'uDarkTint', 'uAlpha',
    ];
    for (const u of filmUniforms) {
      this.filmLocs[u] = gl.getUniformLocation(this.filmProg, u);
    }

    // 6 reusable textures for video frames
    for (let i = 0; i < 6; i++) {
      this.frameTexPool.push({
        clipId: -1,
        frameIdx: -1,
        tex: createTexture(gl),
        lastUsed: 0,
      });
    }

    // Init node texture slots
    for (let n = 0; n < NODES.length; n++) {
      this.nodeTextures.push({});
    }

    // Init clip decode states
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.supportsClips =
      !reducedMotion &&
      typeof VideoDecoder !== 'undefined' &&
      typeof OffscreenCanvas !== 'undefined' &&
      typeof Worker !== 'undefined';

    for (let i = 0; i < CLIPS.length; i++) {
      this.clipStates.push({ status: 'idle', progress: 0, blobs: [] });
    }

    this.handleResize();
    this.bindEvents();
    this.startBootstrap();
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public setModalBlocked(blocked: boolean): void {
    this.modalBlocked = blocked;
    if (blocked) {
      this.keys.clear();
      this.dragging = false;
      this.canvas.classList.remove('grabbing');
    }
  }

  public getSnapshot(): EngineSnapshot {
    const settledNode = this.getSettledNode();
    const currentNode = clamp(Math.round(this.pos), 0, 6);
    let decodingClip: { clipId: number; progress: number } | null = null;
    if (this.trip?.phase === 'wait-clip' && this.trip.waitingClipId !== null) {
      const st = this.clipStates[this.trip.waitingClipId];
      decodingClip = {
        clipId: this.trip.waitingClipId,
        progress: Math.round((st?.progress ?? 0) * 100),
      };
    }
    return {
      pos: this.pos,
      currentNode,
      settledNode,
      isWalking: this.pos > 1.3,
      lastRoomNode: this.lastRoomNode,
      switches: { ...this.switches },
      decodingClip,
      minimap: this.computeMinimapPose(),
      loadProgress: this.loadProgress,
      loaderReady: this.loaderReady,
      hasInteractedCount: this.interactCount,
    };
  }

  public toggleSwitch(key: SwitchKey): void {
    this.switches[key] = !this.switches[key];
    // Ensure required photos for current node are loaded
    const curr = clamp(Math.round(this.pos), 0, 6);
    this.ensureNodePhotos(curr);
    this.dirty = true;
    this.emitSnapshot(true);
  }

  public setSwitch(key: SwitchKey, value: boolean): void {
    if (this.switches[key] === value) return;
    this.switches[key] = value;
    this.dirty = true;
    this.emitSnapshot(true);
  }

  public goToNode(target: number): void {
    const dest = clamp(Math.round(target), 0, 6);
    if (dest >= 2) this.lastRoomNode = dest;
    this.ensureNodePhotos(dest);

    if (!this.supportsClips) {
      // Instant cut fallback when VideoDecoder/OffscreenCanvas unavailable or reduced motion
      this.trip = null;
      this.speed = 0;
      this.lookX = 0;
      this.lookTarget = 0;
      if ((this.pos <= 2.5 && dest >= 3) || (this.pos >= 3 && dest <= 2)) {
        this.switches.door = true;
      }
      this.pos = dest;
      this.dirty = true;
      this.emitSnapshot(true);
      return;
    }

    if (Math.abs(this.pos - dest) < 0.002 && !this.trip) {
      this.lookTarget = 0;
      this.dirty = true;
      return;
    }

    // Prioritize clips along the route
    const low = Math.floor(Math.min(this.pos, dest));
    const high = Math.ceil(Math.max(this.pos, dest));
    for (let c = low; c < high; c++) {
      if (c >= 0 && c < CLIPS.length) {
        this.prioritizeClip(c);
      }
    }

    const hops = Math.max(1, Math.abs(dest - this.pos));
    const duration = hops <= 1.05 ? 3.5 : Math.min(6.5, 2.1 * hops + 0.9);
    const needsPrep = Math.abs(this.lookX) > 0.015;

    this.speed = 0;
    this.lookTarget = 0;
    this.trip = {
      phase: needsPrep ? 'prepare' : 'move',
      from: this.pos,
      to: dest,
      elapsed: 0,
      duration,
      prepareTime: needsPrep ? Math.min(0.45, Math.max(0.18, Math.abs(this.lookX) * 1.4)) : 0,
      waitingClipId: null,
    };
    this.dirty = true;
    this.emitSnapshot(true);
  }

  public centerOnPin(pinX: number): void {
    const node = this.getSettledNode();
    if (node === null || !NODES[node].isWide) return;
    const { maxLook } = this.computeLayout(this.pos);
    this.lookTarget = clamp(pinX - 0.5, -maxLook, maxLook);
    this.dirty = true;
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.unbindEvents();
    if (this.workerUrl) {
      URL.revokeObjectURL(this.workerUrl);
      this.workerUrl = null;
    }
    this.bitmapCache.forEach((bm) => bm.close());
    this.bitmapCache.clear();
  }

  // --- Bootstrap & Asset Loading ---

  private startBootstrap(): void {
    // Load fonts readiness
    const fontPromise =
      document.fonts?.ready
        ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2200))])
        : Promise.resolve();

    fontPromise.then(() => {
      this.fontsLoaded = true;
      this.updateLoaderProgress();
    });

    // Load 3D view (Node 1) base photo immediately
    this.loadPhoto(1, 'base', true).then(() => {
      this.baseHeroLoaded = true;
      this.updateLoaderProgress();
      // Background preload rest of node 1 & other nodes
      this.ensureNodePhotos(1);
      setTimeout(() => {
        if (this.destroyed) return;
        this.ensureNodePhotos(2);
        this.ensureNodePhotos(3);
        this.ensureNodePhotos(0);
        this.ensureNodePhotos(4);
        this.ensureNodePhotos(5);
        this.ensureNodePhotos(6);
        if (this.supportsClips) {
          this.pumpClipWorkers();
        }
      }, 150);
    });

    // Safety loader timeout so user is never trapped if network lags
    setTimeout(() => {
      if (!this.loaderReady && !this.destroyed) {
        this.loadProgress = 1;
        this.loaderReady = true;
        this.dirty = true;
        this.emitSnapshot(true);
      }
    }, 5500);
  }

  private updateLoaderProgress(): void {
    const p = (this.baseHeroLoaded ? 0.65 : 0.2) + (this.fontsLoaded ? 0.35 : 0);
    this.loadProgress = Math.max(this.loadProgress, p);
    if (this.baseHeroLoaded && this.fontsLoaded && !this.loaderReady) {
      this.loadProgress = 1;
      this.loaderReady = true;
    }
    this.dirty = true;
    this.emitSnapshot(true);
  }

  private ensureNodePhotos(nodeId: number): void {
    const spec = NODES[nodeId];
    if (!spec) return;
    const keys = Object.keys(spec.photos) as (keyof NodePhotoTextures)[];
    for (const key of keys) {
      this.loadPhoto(nodeId, key, false);
    }
  }

  private loadPhoto(nodeId: number, key: keyof NodePhotoTextures, immediateUpload: boolean): Promise<void> {
    const spec = NODES[nodeId];
    const rawUrl = spec?.photos[key];
    if (!rawUrl) return Promise.resolve();

    const slots = this.nodeTextures[nodeId];
    if (slots[key]?.loaded || slots[key]?.loading) {
      return Promise.resolve();
    }

    const slot: PhotoTexSlot = { tex: null, loaded: false, loading: true, img: null };
    slots[key] = slot;

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        if (this.destroyed) {
          resolve();
          return;
        }
        slot.img = img;
        if (immediateUpload) {
          this.uploadPhotoNow(nodeId, key, img);
        } else {
          this.uploadQueue.push({ nodeId, key, img });
        }
        this.dirty = true;
        resolve();
      };
      img.onerror = () => {
        slot.loading = false;
        resolve();
      };
      img.src = resizePhotoUrl(rawUrl);
    });
  }

  private uploadPhotoNow(nodeId: number, key: keyof NodePhotoTextures, img: HTMLImageElement): void {
    const slot = this.nodeTextures[nodeId]?.[key];
    if (!slot || slot.loaded) return;
    const gl = this.gl;
    const tex = createTexture(gl);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    slot.tex = tex;
    slot.loaded = true;
    slot.loading = false;
    slot.img = null;
    this.dirty = true;
  }

  // --- Clip Worker Pool ---

  private prioritizeClip(clipId: number): void {
    if (!this.supportsClips) return;
    const st = this.clipStates[clipId];
    if (!st || st.status === 'ready' || st.status === 'decoding' || st.status === 'failed') return;
    this.workerQueue = [clipId, ...this.workerQueue.filter((id) => id !== clipId)];
    this.pumpClipWorkers();
  }

  private pumpClipWorkers(): void {
    if (!this.supportsClips || this.destroyed) return;
    while (this.activeWorkers < 2 && this.workerQueue.length > 0) {
      const clipId = this.workerQueue.shift()!;
      const st = this.clipStates[clipId];
      if (!st || st.status !== 'idle') continue;
      this.startClipWorker(clipId);
    }
  }

  private startClipWorker(clipId: number): void {
    const clip = CLIPS[clipId];
    const st = this.clipStates[clipId];
    if (!clip || !st) return;

    if (!this.workerUrl) {
      this.workerUrl = URL.createObjectURL(new Blob([WORKER_SCRIPT], { type: 'application/javascript' }));
    }

    st.status = 'decoding';
    st.progress = 0.02;
    this.activeWorkers++;

    const isSmall = Math.min(window.screen.width, window.screen.height) < 700;
    const targetW = isSmall ? 1120 : 1600;
    const targetH = isSmall ? 630 : 900;

    const worker = new Worker(this.workerUrl);
    worker.onmessage = (ev) => {
      if (this.destroyed) {
        worker.terminate();
        return;
      }
      const msg = ev.data;
      if (msg.type === 'progress') {
        st.progress = msg.progress;
        if (this.trip?.phase === 'wait-clip' && this.trip.waitingClipId === clipId) {
          this.emitSnapshot(true);
        }
      } else if (msg.type === 'done') {
        st.blobs = msg.blobs;
        st.progress = 1;
        st.status = 'ready';
        this.activeWorkers = Math.max(0, this.activeWorkers - 1);
        worker.terminate();
        this.dirty = true;
        this.emitSnapshot(true);
        this.pumpClipWorkers();
      } else if (msg.type === 'error') {
        st.status = 'failed';
        this.activeWorkers = Math.max(0, this.activeWorkers - 1);
        worker.terminate();
        this.dirty = true;
        this.emitSnapshot(true);
        this.pumpClipWorkers();
      }
    };
    worker.onerror = () => {
      st.status = 'failed';
      this.activeWorkers = Math.max(0, this.activeWorkers - 1);
      worker.terminate();
      this.pumpClipWorkers();
    };

    worker.postMessage({ clipId, url: clip.url, targetW, targetH });
  }

  private prefetchBitmaps(clipId: number, frameIdx: number, dir: number): void {
    const st = this.clipStates[clipId];
    if (!st || st.status !== 'ready' || st.blobs.length === 0) return;

    const step = dir >= 0 ? 1 : -1;
    const maxF = st.blobs.length - 1;
    const want: number[] = [clamp(frameIdx, 0, maxF), clamp(frameIdx + step, 0, maxF)];
    for (let k = 1; k <= 7; k++) {
      want.push(clamp(frameIdx + step * k, 0, maxF));
    }

    for (const idx of want) {
      const key = `${clipId}:${idx}`;
      if (this.bitmapCache.has(key) || this.bitmapPending.has(key)) continue;
      const blob = st.blobs[idx];
      if (!blob) continue;
      this.bitmapPending.add(key);
      createImageBitmap(blob)
        .then((bm) => {
          this.bitmapPending.delete(key);
          if (this.destroyed) {
            bm.close();
            return;
          }
          this.bitmapCache.set(key, bm);
          // LRU trim to cache of 40
          if (this.bitmapCache.size > 40) {
            const oldestKey = this.bitmapCache.keys().next().value;
            if (oldestKey !== undefined) {
              this.bitmapCache.get(oldestKey)?.close();
              this.bitmapCache.delete(oldestKey);
            }
          }
          this.dirty = true;
        })
        .catch(() => {
          this.bitmapPending.delete(key);
        });
    }
  }

  private getFrameTexture(clipId: number, frameIdx: number): WebGLTexture | null {
    this.frameTick++;
    for (const entry of this.frameTexPool) {
      if (entry.clipId === clipId && entry.frameIdx === frameIdx) {
        entry.lastUsed = this.frameTick;
        return entry.tex;
      }
    }
    const key = `${clipId}:${frameIdx}`;
    const bm = this.bitmapCache.get(key);
    if (!bm) return null;

    // Pick least recently used texture slot from pool of 6
    let victim = this.frameTexPool[0];
    for (let i = 1; i < this.frameTexPool.length; i++) {
      if (this.frameTexPool[i].lastUsed < victim.lastUsed) {
        victim = this.frameTexPool[i];
      }
    }

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, victim.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bm);
    victim.clipId = clipId;
    victim.frameIdx = frameIdx;
    victim.lastUsed = this.frameTick;
    return victim.tex;
  }

  // --- Layout & Minimap Math ---

  private computeLayout(pos: number): {
    frameW: number;
    frameH: number;
    camOffsetX: number;
    maxLook: number;
  } {
    const W = this.viewW;
    const H = this.viewH;
    const cover = Math.max(W, (H * 16) / 9);
    const isMobile = W <= 820;
    const modelCap = isMobile ? W / 0.66 : W / 0.8;
    const modelW = Math.min(cover, modelCap);

    let frameW: number;
    if (pos <= 1) {
      frameW = lerp(modelW * 0.9, modelW, clamp(pos, 0, 1));
    } else if (pos < 2) {
      frameW = lerp(modelW, cover, clamp(pos - 1, 0, 1));
    } else {
      frameW = cover;
    }
    const frameH = (frameW * 9) / 16;

    // On desktop, shift model views LEFT to clear the right-aligned Arabic heading & switches
    let camOffsetX = 0;
    if (!isMobile) {
      if (pos <= 1) {
        camOffsetX = lerp(0.05, 0.045, clamp(pos, 0, 1));
      } else if (pos < 2) {
        camOffsetX = lerp(0.045, 0, clamp(pos - 1, 0, 1));
      }
    }

    const maxLook = Math.max(0, 0.7142857 - (0.5 * W) / frameW);
    return { frameW, frameH, camOffsetX, maxLook };
  }

  private computeMinimapPose(): { x: number; y: number; heading: number } {
    const p = clamp(this.pos, 1.3, 6);
    const pts = MINIMAP_PATH;
    let a = pts[0];
    let b = pts[pts.length - 1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (p >= pts[i].pos && p <= pts[i + 1].pos) {
        a = pts[i];
        b = pts[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, b.pos - a.pos);
    const t = clamp((p - a.pos) / span, 0, 1);
    const x = lerp(a.x, b.x, t);
    const y = lerp(a.y, b.y, t);
    const heading = lerp(a.heading, b.heading, t) + this.lookX * 110;
    return { x, y, heading };
  }

  private getSettledNode(): number | null {
    if (this.trip) return null;
    if (Math.abs(this.speed) > 0.004) return null;
    const nearest = clamp(Math.round(this.pos), 0, 6);
    if (Math.abs(this.pos - nearest) < 0.015) return nearest;
    return null;
  }

  // --- Main Render & Physics Loop ---

  private loop = (now: number): void => {
    if (this.destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.stepSimulation(dt);

    // Upload queued photos one at a time while standing still
    const settled = this.getSettledNode();
    if (settled !== null && this.uploadQueue.length > 0) {
      const next = this.uploadQueue.shift()!;
      this.uploadPhotoNow(next.nodeId, next.key, next.img);
    }

    if (this.dirty) {
      this.render();
      this.projectPins(settled);
      this.dirty = false;
    }

    if (now - this.lastSnapshotTime > 65) {
      this.emitSnapshot(false);
      this.lastSnapshotTime = now;
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private stepSimulation(dt: number): void {
    const prevPos = this.pos;

    // 1. Switch weights easing (7/s in to off, 9/s out to on)
    const keys: SwitchKey[] = ['lights', 'ovens', 'lamps', 'bread', 'door'];
    for (const k of keys) {
      const target = this.switches[k] ? 0 : 1;
      const diff = target - this.switchWeights[k];
      if (Math.abs(diff) > 0.0005) {
        const rate = target > this.switchWeights[k] ? 7 : 9;
        this.switchWeights[k] += diff * (1 - Math.exp(-rate * dt));
        this.dirty = true;
      } else if (this.switchWeights[k] !== target) {
        this.switchWeights[k] = target;
        this.dirty = true;
      }
    }

    // Dark tint for walking film when lights are off (rate 8)
    const darkTarget = !this.switches.lights && this.pos > 1.2 ? 1 : 0;
    if (Math.abs(darkTarget - this.darkFilmWeight) > 0.001) {
      this.darkFilmWeight += (darkTarget - this.darkFilmWeight) * (1 - Math.exp(-8 * dt));
      this.dirty = true;
    }

    // 2. Arrival handover decay (0.2s)
    if (this.handoverAlpha > 0.001) {
      this.handoverAlpha = Math.max(0, this.handoverAlpha - dt / 0.2);
      this.dirty = true;
    }

    // 3. Movement: Trip OR Keyboard/Wheel manual walk
    if (this.trip) {
      const tr = this.trip;
      if (tr.phase === 'prepare') {
        tr.elapsed += dt;
        this.lookTarget = 0;
        if (tr.elapsed >= tr.prepareTime) {
          tr.phase = 'move';
          tr.elapsed = 0;
        }
        this.dirty = true;
      } else if (tr.phase === 'wait-clip' || tr.phase === 'move') {
        const dir = tr.to >= tr.from ? 1 : -1;
        const neededClip = clamp(dir > 0 ? Math.floor(this.pos + 0.0001) : Math.ceil(this.pos - 0.0001) - 1, 0, CLIPS.length - 1);
        const st = this.clipStates[neededClip];

        if (st && st.status === 'failed') {
          // Graceful cut if a clip failed to fetch/decode
          this.pos = tr.to;
          this.trip = null;
          this.dirty = true;
          this.emitSnapshot(true);
        } else if (st && st.status !== 'ready') {
          this.prioritizeClip(neededClip);
          tr.phase = 'wait-clip';
          tr.waitingClipId = neededClip;
          this.dirty = true;
        } else {
          if (tr.phase === 'wait-clip') {
            tr.phase = 'move';
            tr.waitingClipId = null;
            this.emitSnapshot(true);
          }
          tr.elapsed += dt;
          const t = clamp(tr.elapsed / tr.duration, 0, 1);
          const eased = easeTrip(t);
          this.pos = lerp(tr.from, tr.to, eased);

          // Ensure clip frames along path stay ready
          const nextClip = clamp(
            dir > 0 ? Math.floor(this.pos + 0.0001) : Math.ceil(this.pos - 0.0001) - 1,
            0,
            CLIPS.length - 1,
          );
          if (this.clipStates[nextClip]?.status === 'ready') {
            const localT = this.pos - nextClip;
            const mapped = evalTimingTable(CLIPS[nextClip].table, localT);
            const fIdx = Math.round(mapped * (this.clipStates[nextClip].blobs.length - 1));
            this.prefetchBitmaps(nextClip, fIdx, dir);
          }

          if (t >= 1) {
            this.pos = tr.to;
            // Setup 0.2s arrival handover from last film frame to sharp photo
            const finalClip = clamp(dir > 0 ? tr.to - 1 : tr.to, 0, CLIPS.length - 1);
            const cst = this.clipStates[finalClip];
            if (cst?.status === 'ready' && cst.blobs.length > 0) {
              this.handoverClipId = finalClip;
              this.handoverFrame = dir > 0 ? cst.blobs.length - 1 : 0;
              this.handoverAlpha = 1;
            }
            this.trip = null;
            this.ensureNodePhotos(tr.to);
            this.emitSnapshot(true);
          }
          this.dirty = true;
        }
      }
    } else if (!this.modalBlocked) {
      // Manual W/S / ArrowUp/Down walking
      const forward = this.keys.has('KeyW') || this.keys.has('ArrowUp');
      const backward = this.keys.has('KeyS') || this.keys.has('ArrowDown');
      if (forward !== backward) {
        const targetSpeed = forward ? 0.34 : -0.34;
        this.speed += (targetSpeed - this.speed) * (1 - Math.exp(-8 * dt));
      } else {
        this.speed *= Math.exp(-5 * dt);
        if (Math.abs(this.speed) < 0.002) this.speed = 0;
      }

      if (Math.abs(this.speed) > 0.0005) {
        const dir = this.speed > 0 ? 1 : -1;
        const nextPos = clamp(this.pos + this.speed * dt, 0, 6);
        const neededClip = clamp(
          dir > 0 ? Math.floor(this.pos + 0.0001) : Math.ceil(this.pos - 0.0001) - 1,
          0,
          CLIPS.length - 1,
        );

        if (!this.supportsClips) {
          // Cut to next stop on key press if clips disabled
          const targetStop = clamp(Math.round(this.pos) + dir, 0, 6);
          this.pos = targetStop;
          this.speed = 0;
        } else {
          const st = this.clipStates[neededClip];
          if (st?.status === 'ready') {
            this.pos = nextPos;
            this.lookTarget = 0;
            const localT = this.pos - neededClip;
            const mapped = evalTimingTable(CLIPS[neededClip].table, localT);
            const fIdx = Math.round(mapped * (st.blobs.length - 1));
            this.prefetchBitmaps(neededClip, fIdx, dir);
            if (this.pos <= 0.001 || this.pos >= 5.999) {
              this.speed = 0;
            }
          } else {
            this.prioritizeClip(neededClip);
            this.speed *= 0.85;
          }
        }
        this.dirty = true;
      } else {
        // Within 0.16 of a stop, glide into it
        const nearest = clamp(Math.round(this.pos), 0, 6);
        const dist = nearest - this.pos;
        if (Math.abs(dist) > 0.0005 && Math.abs(dist) < 0.16) {
          this.pos += dist * (1 - Math.exp(-7 * dt));
          if (Math.abs(nearest - this.pos) < 0.0015) {
            this.pos = nearest;
            this.ensureNodePhotos(nearest);
            this.emitSnapshot(true);
          }
          this.dirty = true;
        }
      }

      // Manual A/D / ArrowLeft/Right looking
      const lookLeft = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
      const lookRight = this.keys.has('KeyD') || this.keys.has('ArrowRight');
      if (lookLeft !== lookRight) {
        const { maxLook } = this.computeLayout(this.pos);
        const delta = (lookRight ? 0.42 : -0.42) * dt;
        if (this.pos >= 1.95) {
          this.lookTarget = clamp(this.lookTarget + delta, -maxLook, maxLook);
        } else {
          this.tiltTargetX = clamp(this.tiltTargetX + delta * 0.2, -0.025, 0.025);
        }
        this.dirty = true;
      }
    }

    // Track last visited room & auto-open Front door when passing between 2 and 3
    if (this.pos >= 2) {
      const r = clamp(Math.round(this.pos), 2, 6);
      if (r !== this.lastRoomNode && Math.abs(this.pos - r) < 0.25) {
        this.lastRoomNode = r;
      }
    }
    if ((prevPos <= 2.35 && this.pos > 2.35) || (prevPos >= 2.65 && this.pos < 2.65)) {
      if (!this.switches.door) {
        this.switches.door = true;
        this.emitSnapshot(true);
      }
    }

    // 4. Look & tilt easing (rate 7)
    const { maxLook } = this.computeLayout(this.pos);
    if (this.pos < 1.95) {
      this.lookTarget = 0;
    } else {
      this.lookTarget = clamp(this.lookTarget, -maxLook, maxLook);
    }
    if (Math.abs(this.lookTarget - this.lookX) > 0.0002) {
      this.lookX += (this.lookTarget - this.lookX) * (1 - Math.exp(-7 * dt));
      this.dirty = true;
    }

    // Spring tilt back to 0 when not dragging
    if (!this.dragging) {
      this.tiltTargetX = 0;
      this.tiltTargetY = 0;
    }
    if (Math.abs(this.tiltTargetX - this.tiltX) > 0.0001 || Math.abs(this.tiltTargetY - this.tiltY) > 0.0001) {
      this.tiltX += (this.tiltTargetX - this.tiltX) * (1 - Math.exp(-7 * dt));
      this.tiltY += (this.tiltTargetY - this.tiltY) * (1 - Math.exp(-7 * dt));
      this.dirty = true;
    }

    // 5. Mouse parallax (1.2% horizontal, 0.8% vertical when settled)
    const settled = this.getSettledNode();
    const targetParX = settled !== null ? this.mouseX * 0.012 + this.tiltX : 0;
    const targetParY = settled !== null ? this.mouseY * 0.008 + this.tiltY : 0;
    if (Math.abs(targetParX - this.parX) > 0.0001 || Math.abs(targetParY - this.parY) > 0.0001) {
      this.parX += (targetParX - this.parX) * (1 - Math.exp(-6 * dt));
      this.parY += (targetParY - this.parY) * (1 - Math.exp(-6 * dt));
      this.dirty = true;
    }
  }

  private render(): void {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    const { frameW, frameH, camOffsetX } = this.computeLayout(this.pos);
    const nearest = clamp(Math.round(this.pos), 0, 6);
    const distFromStop = Math.abs(this.pos - nearest);
    const inTransition = distFromStop > 0.003;

    let drewFilmFull = false;

    if (inTransition && this.supportsClips) {
      const clipId = clamp(Math.floor(this.pos), 0, CLIPS.length - 1);
      const st = this.clipStates[clipId];
      if (st && st.status === 'ready' && st.blobs.length > 1) {
        const localT = clamp(this.pos - clipId, 0, 1);
        const mapped = evalTimingTable(CLIPS[clipId].table, localT);
        const fFloat = mapped * (st.blobs.length - 1);
        const fA = Math.floor(fFloat);
        const fB = Math.min(st.blobs.length - 1, fA + 1);
        const blend = fFloat - fA;

        this.prefetchBitmaps(clipId, fA, this.trip ? (this.trip.to >= this.trip.from ? 1 : -1) : this.speed >= 0 ? 1 : -1);
        const texA = this.getFrameTexture(clipId, fA);
        const texB = this.getFrameTexture(clipId, fB) ?? texA;

        if (texA && texB) {
          gl.disable(gl.BLEND);
          this.drawFilm(texA, texB, blend, 1.0, frameW, frameH, camOffsetX);
          drewFilmFull = true;
        }
      }
    }

    if (!drewFilmFull) {
      gl.disable(gl.BLEND);
      this.drawPhoto(nearest, frameW, frameH, camOffsetX);

      // Arrival 0.2s smooth handover from clip end frame to sharp photo
      if (this.handoverAlpha > 0.005 && this.supportsClips) {
        const tex = this.getFrameTexture(this.handoverClipId, this.handoverFrame);
        if (tex) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          this.drawFilm(tex, tex, 0, this.handoverAlpha, frameW, frameH, camOffsetX);
          gl.disable(gl.BLEND);
        }
      }
    }
  }

  private drawPhoto(nodeId: number, frameW: number, frameH: number, camOffsetX: number): void {
    const gl = this.gl;
    const prog = this.photoProg;
    const spec = NODES[nodeId];
    const slots = this.nodeTextures[nodeId] ?? {};

    gl.useProgram(prog);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(this.photoLocs.uViewport, this.viewW, this.viewH);
    gl.uniform2f(this.photoLocs.uFrameSize, frameW, frameH);
    gl.uniform2f(this.photoLocs.uCamOffset, camOffsetX + this.lookX, 0);
    gl.uniform2f(this.photoLocs.uParallax, this.parX, this.parY);
    gl.uniform1f(this.photoLocs.uIsWide, spec.isWide ? 1 : 0);
    gl.uniform1f(this.photoLocs.uNode, nodeId);

    const bindSlot = (unit: number, name: string, slotKey: keyof NodePhotoTextures, hasName?: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      const slot = slots[slotKey];
      const ready = Boolean(slot?.loaded && slot.tex);
      gl.bindTexture(gl.TEXTURE_2D, ready && slot?.tex ? slot.tex : this.dummyTex);
      gl.uniform1i(this.photoLocs[name], unit);
      if (hasName) {
        gl.uniform1f(this.photoLocs[hasName], ready ? 1 : 0);
      }
    };

    bindSlot(0, 'uBase', 'base');
    bindSlot(1, 'uLights', 'lights', 'uHasLights');
    bindSlot(2, 'uOvens', 'ovens', 'uHasOvens');
    bindSlot(3, 'uLamps', 'lamps', 'uHasLamps');
    bindSlot(4, 'uBread', 'bread', 'uHasBread');
    bindSlot(5, 'uDoor', 'door', 'uHasDoor');
    bindSlot(6, 'uLightsBoth', 'lightsBoth', 'uHasLightsBoth');

    gl.uniform1f(this.photoLocs.uLightsW, this.switchWeights.lights);
    gl.uniform1f(this.photoLocs.uOvensW, this.switchWeights.ovens);
    gl.uniform1f(this.photoLocs.uLampsW, this.switchWeights.lamps);
    gl.uniform1f(this.photoLocs.uBreadW, this.switchWeights.bread);
    gl.uniform1f(this.photoLocs.uDoorW, this.switchWeights.door);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawFilm(
    texA: WebGLTexture,
    texB: WebGLTexture,
    blend: number,
    alpha: number,
    frameW: number,
    frameH: number,
    camOffsetX: number,
  ): void {
    const gl = this.gl;
    const prog = this.filmProg;
    gl.useProgram(prog);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(this.filmLocs.uViewport, this.viewW, this.viewH);
    gl.uniform2f(this.filmLocs.uFrameSize, frameW, frameH);
    gl.uniform2f(this.filmLocs.uCamOffset, camOffsetX + this.lookX, 0);
    gl.uniform2f(this.filmLocs.uParallax, this.parX, this.parY);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.uniform1i(this.filmLocs.uFrameA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(this.filmLocs.uFrameB, 1);

    gl.uniform1f(this.filmLocs.uBlend, blend);
    gl.uniform1f(this.filmLocs.uDarkTint, this.darkFilmWeight);
    gl.uniform1f(this.filmLocs.uAlpha, alpha);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private projectPins(settledNode: number | null): void {
    if (settledNode === null) {
      this.onPinsProject([], null);
      return;
    }
    const { frameW, frameH, camOffsetX } = this.computeLayout(this.pos);
    const nodePins = PINS.filter((p) => p.node === settledNode);
    const out: PinProjectedPos[] = nodePins.map((p) => {
      const x = this.viewW * 0.5 + (p.x - 0.5 - camOffsetX - this.lookX - this.parX) * frameW;
      const y = this.viewH * 0.5 + (p.y - 0.5 - this.parY) * frameH;
      const inView = x >= -36 && x <= this.viewW + 36 && y >= -36 && y <= this.viewH + 36;
      return { id: p.id, x, y, inView };
    });
    this.onPinsProject(out, settledNode);
  }

  private emitSnapshot(force: boolean): void {
    if (force || !this.destroyed) {
      this.onStateChange(this.getSnapshot());
    }
  }

  // --- Event Listeners ---

  private handleResize = (): void => {
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    const isSmall = Math.min(window.screen.width, window.screen.height) < 700;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 2 : 1.5);
    this.canvas.width = Math.max(1, Math.round(this.viewW * dpr));
    this.canvas.height = Math.max(1, Math.round(this.viewH * dpr));
    this.dirty = true;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.modalBlocked) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.dragging = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragLastX = e.clientX;
    this.canvas.classList.add('grabbing');
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.modalBlocked) return;
    // Normalized mouse for subtle parallax
    if (e.pointerType === 'mouse') {
      this.mouseX = (e.clientX / Math.max(1, this.viewW) - 0.5) * 2;
      this.mouseY = (e.clientY / Math.max(1, this.viewH) - 0.5) * 2;
      this.dirty = true;
    }

    if (!this.dragging) return;

    const dxTotal = e.clientX - this.dragStartX;
    const dyTotal = e.clientY - this.dragStartY;
    if (Math.hypot(dxTotal, dyTotal) > 6) {
      if (!this.dragMoved) {
        this.dragMoved = true;
        if (this.pos > 1.3) this.bumpInteract();
      }
    }

    const dx = e.clientX - this.dragLastX;
    this.dragLastX = e.clientX;

    const { frameW, maxLook } = this.computeLayout(this.pos);
    if (this.pos >= 1.95 && !this.trip) {
      this.lookTarget = clamp(this.lookTarget - (dx / frameW) * 1.15, -maxLook, maxLook);
      this.dirty = true;
    } else if (!this.trip) {
      // Gentle spring tilt on model views (nodes 0 & 1)
      this.tiltTargetX = clamp((-dxTotal / Math.max(300, frameW)) * 0.06, -0.025, 0.025);
      this.tiltTargetY = clamp((-dyTotal / Math.max(300, frameW)) * 0.06, -0.02, 0.02);
      this.dirty = true;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    this.canvas.classList.remove('grabbing');
    try {
      this.canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!this.dragMoved) {
      this.onSceneClick();
    }
    this.dirty = true;
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.modalBlocked) return;
    e.preventDefault();
    if (this.trip) this.trip = null;
    const add = e.deltaY * 0.0011;
    this.speed = clamp(this.speed + add, -0.42, 0.42);
    if (this.pos > 1.3) this.bumpInteract();
    this.dirty = true;
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.modalBlocked) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      this.keys.add(e.code);
      if (this.trip && ['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        this.trip = null;
      }
      if (this.pos > 1.3) this.bumpInteract();
      this.dirty = true;
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private bumpInteract(): void {
    if (this.interactCount < 3) {
      this.interactCount++;
      this.emitSnapshot(true);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }
}
