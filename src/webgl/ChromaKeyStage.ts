/**
 * Custom Raw WebGL2 / WebGL1 Chroma-Key Renderer for Project 001
 * - Measured chroma target: RGB (0.078, 0.914, 0.118) across Google Flow poster & Veo video
 * - Dark-fudge crevice protection (never punches holes in dark chocolate folds)
 * - Warm-preserving green spill suppression (keeps caramel golden & sea salt pure white)
 * - Soft neutral dark contact shadow synthesis beneath the charcoal basalt disk rim
 * - Feathered corner garbage-mattes cleanly masking Veo top-left ("4300K" + flare) & top-right ("#0AF813")
 * - Clean webglcontextlost recovery & zero-leak disposal
 */

const VERTEX_SHADER_SRC = `
attribute vec2 aPos;
uniform float uCanvasAspect;
uniform float uMediaAspect;
uniform float uScale;
uniform float uOffsetY;
varying vec2 vUv;

void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
  // Top-left clip (-1, +1) -> screenUv (0, 0); Bottom-right (+1, -1) -> screenUv (1, 1)
  vec2 screenUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  vec2 p = screenUv - vec2(0.5, 0.5);
  // Positive uOffsetY moves cookie upward on screen
  p.y += uOffsetY;

  vec2 mediaP;
  if (uCanvasAspect < uMediaAspect) {
    // Fit horizontally, scale vertically by aspect ratio
    mediaP.x = p.x / uScale;
    mediaP.y = p.y / (uScale * (uCanvasAspect / uMediaAspect));
  } else {
    // Fit vertically, scale horizontally by aspect ratio
    mediaP.x = p.x / (uScale * (uMediaAspect / uCanvasAspect));
    mediaP.y = p.y / uScale;
  }

  vUv = mediaP + vec2(0.5, 0.5);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;

uniform sampler2D uTexture;
uniform vec3 uKeyColor;
uniform float uSimilarity;
uniform float uSmoothness;
uniform float uSpillStrength;
uniform float uApplyCornerMatte;
varying vec2 vUv;

vec2 rgbToCbCr(vec3 c) {
  float cb = -0.1146 * c.r - 0.3854 * c.g + 0.5000 * c.b;
  float cr =  0.5000 * c.r - 0.4542 * c.g - 0.0458 * c.b;
  return vec2(cb, cr);
}

void main() {
  if (vUv.x < 0.0 || vUv.x > 1.0 || vUv.y < 0.0 || vUv.y > 1.0) {
    discard;
  }

  vec3 col = texture2D(uTexture, vUv).rgb;

  // 1. Feathered corner garbage-mattes + smooth top-edge vertical feather (Ch 3 caramel ribbon!)
  // vUv.y = 0.0 is TOP edge of video frame; leaves cookie dome (vUv.y >= 0.16), basalt disk,
  // and falling salt completely untouched while softening top pour entry & erasing corner artifacts.
  float cornerMask = 1.0;
  if (uApplyCornerMatte > 0.5) {
    // Top-left text & core flare oval mask
    float tlDist = length(vec2(vUv.x / 0.235, vUv.y / 0.30));
    float tlMask = smoothstep(0.74, 1.04, tlDist);

    // Targeted yellow-green upper-left haze killer (protects dark chocolate cookie edges)
    float tlFlareZone = (1.0 - smoothstep(0.18, 0.36, vUv.x)) * (1.0 - smoothstep(0.24, 0.44, vUv.y));
    float isWarmGreenFlare = smoothstep(0.42, 0.70, col.g) * (1.0 - smoothstep(0.26, 0.48, col.b));
    float flareKill = 1.0 - tlFlareZone * isWarmGreenFlare;

    // Top-right "#0AF813" mask
    float trDist = length(vec2((1.0 - vUv.x) / 0.24, vUv.y / 0.22));
    float trMask = smoothstep(0.74, 1.05, trDist);

    // Gentle top-edge vertical feather so Ch 3's golden caramel ribbon emerges smoothly beneath headline
    float topFade = smoothstep(0.0, 0.072, vUv.y);

    cornerMask = tlMask * flareKill * trMask * topFade;
  }

  // 2. YCbCr chroma distance + green-dominance keying
  vec2 keyCbCr = rgbToCbCr(uKeyColor);
  vec2 pixCbCr = rgbToCbCr(col);
  float chromaDist = distance(pixCbCr, keyCbCr);
  float maxRB = max(col.r, col.b);
  float gExcess = col.g - maxRB;

  float alpha = smoothstep(uSimilarity, uSimilarity + uSmoothness, chromaDist);

  // Additional saturated-green screen suppression (handles subtle studio green brightness variation)
  float greenScreenScore = smoothstep(0.09, 0.22, gExcess) * smoothstep(0.20, 0.48, col.g);
  alpha *= (1.0 - greenScreenScore * (1.0 - smoothstep(uSimilarity + 0.06, uSimilarity + 0.22, chromaDist)));

  // Eliminate tiny green-screen specks trapped along craggy dark-brownie crust rims
  float greenRatio = col.g / max(maxRB, 0.015);
  float cavitySpeck = smoothstep(0.045, 0.125, gExcess) * smoothstep(1.14, 1.38, greenRatio);
  alpha *= (1.0 - cavitySpeck * 0.88);

  // 3. Dark fudge crevice guard (protects deep neutral #26130C chocolate shadows, never green specks)
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  float darkGuard = (1.0 - smoothstep(0.01, 0.038, gExcess)) * (1.0 - smoothstep(0.14, 0.30, luma));
  alpha = max(alpha, darkGuard * step(0.18, chromaDist));

  // Tighter anti-alias halo cleanup eliminating faint green crust fringes on Cream/Cobalt/Cocoa
  alpha = smoothstep(0.13, 0.90, alpha);

  // 4. Neutral dark contact shadow synthesis under the charcoal basalt disk rim
  float plateZone =
    smoothstep(0.17, 0.25, vUv.x) *
    (1.0 - smoothstep(0.75, 0.83, vUv.x)) *
    smoothstep(0.38, 0.52, vUv.y) *
    (1.0 - smoothstep(0.84, 0.93, vUv.y));

  float shadowDepth = clamp((0.84 - col.g) / 0.48, 0.0, 1.0);
  float isGreenShadow = smoothstep(0.10, 0.22, gExcess) * (1.0 - alpha);
  float shadowAlpha = shadowDepth * isGreenShadow * plateZone * 0.42;

  // 5. Aggressive natural-food green spill suppression
  // Dark cocoa, golden caramel & flaky white sea salt NEVER naturally have green > max(r, b).
  // Preserves pure crisp white sea salt while converting any green rim spill on dark crust to warm cocoa.
  float isBrightNeutral = smoothstep(0.60, 0.82, min(col.r, col.b));
  float gFloor = mix(maxRB * 0.95, maxRB * 0.995, isBrightNeutral);
  float spillExcess = max(0.0, col.g - gFloor);
  vec3 despill = col;
  despill.g -= spillExcess * (1.16 * uSpillStrength);
  despill.r += spillExcess * mix(0.16, 0.04, isBrightNeutral) * uSpillStrength;
  despill.b += spillExcess * mix(0.04, 0.04, isBrightNeutral) * uSpillStrength;
  despill = clamp(despill, 0.0, 1.0);

  // Premultiplied alpha composite: cookie subject + soft neutral dark contact shadow
  vec3 shadowColor = vec3(0.063, 0.031, 0.016);
  vec3 premulRgb = (despill * alpha + shadowColor * shadowAlpha) * cornerMask;
  float outAlpha = clamp(alpha + shadowAlpha, 0.0, 1.0) * cornerMask;

  if (outAlpha < 0.004) {
    discard;
  }

  gl_FragColor = vec4(premulRgb, outAlpha);
}
`;

export type TextureSource = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap;

export interface ChromaRenderParams {
  scale: number;
  offsetY: number;
  applyCornerMatte: boolean;
}

export class ChromaKeyStage {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private buffer: WebGLBuffer | null = null;

  private uCanvasAspectLoc: WebGLUniformLocation | null = null;
  private uMediaAspectLoc: WebGLUniformLocation | null = null;
  private uScaleLoc: WebGLUniformLocation | null = null;
  private uOffsetYLoc: WebGLUniformLocation | null = null;
  private uKeyColorLoc: WebGLUniformLocation | null = null;
  private uSimilarityLoc: WebGLUniformLocation | null = null;
  private uSmoothnessLoc: WebGLUniformLocation | null = null;
  private uSpillStrengthLoc: WebGLUniformLocation | null = null;
  private uApplyCornerMatteLoc: WebGLUniformLocation | null = null;

  private mediaAspect = 16 / 9;
  private hasTexture = false;
  private contextLost = false;
  private onContextLostCb?: () => void;

  constructor(canvas: HTMLCanvasElement, onContextLost?: () => void) {
    this.canvas = canvas;
    this.onContextLostCb = onContextLost;
    this.init();
  }

  public isReady(): boolean {
    return this.gl !== null && !this.contextLost;
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.onContextLostCb?.();
  };

  private init() {
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost, false);

    const opts: WebGLContextAttributes = {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    };

    const gl =
      (this.canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null) ||
      (this.canvas.getContext('webgl', opts) as WebGLRenderingContext | null);

    if (!gl) {
      this.gl = null;
      return;
    }

    this.gl = gl;

    const vert = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const frag = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vert || !frag) {
      this.gl = null;
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      this.gl = null;
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      this.gl = null;
      return;
    }

    this.program = program;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    this.buffer = buffer;

    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.texture = tex;

    this.uCanvasAspectLoc = gl.getUniformLocation(program, 'uCanvasAspect');
    this.uMediaAspectLoc = gl.getUniformLocation(program, 'uMediaAspect');
    this.uScaleLoc = gl.getUniformLocation(program, 'uScale');
    this.uOffsetYLoc = gl.getUniformLocation(program, 'uOffsetY');
    this.uKeyColorLoc = gl.getUniformLocation(program, 'uKeyColor');
    this.uSimilarityLoc = gl.getUniformLocation(program, 'uSimilarity');
    this.uSmoothnessLoc = gl.getUniformLocation(program, 'uSmoothness');
    this.uSpillStrengthLoc = gl.getUniformLocation(program, 'uSpillStrength');
    this.uApplyCornerMatteLoc = gl.getUniformLocation(program, 'uApplyCornerMatte');

    // Set tuned chroma-key uniform defaults matching measured Flow green screen RGB (0.078, 0.914, 0.118)
    gl.uniform3f(this.uKeyColorLoc, 0.078, 0.914, 0.118);
    gl.uniform1f(this.uSimilarityLoc, 0.295);
    gl.uniform1f(this.uSmoothnessLoc, 0.105);
    gl.uniform1f(this.uSpillStrengthLoc, 1.0);
    gl.uniform1f(this.uApplyCornerMatteLoc, 1.0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  private compileShader(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    type: number,
    src: string
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  public resize(cssWidth: number, cssHeight: number, maxDpr = 2): void {
    const gl = this.gl;
    if (!gl || this.contextLost) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(cssWidth * dpr));
    const h = Math.max(1, Math.round(cssHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }

  public uploadTexture(source: TextureSource): boolean {
    const gl = this.gl;
    if (!gl || this.contextLost || !this.texture) return false;

    let sw = 16;
    let sh = 9;
    if (source instanceof HTMLVideoElement) {
      if (source.readyState < 2 || source.videoWidth === 0) return false;
      sw = source.videoWidth;
      sh = source.videoHeight;
    } else if (source instanceof HTMLImageElement) {
      if (!source.complete || source.naturalWidth === 0) return false;
      sw = source.naturalWidth;
      sh = source.naturalHeight;
    } else {
      sw = source.width;
      sh = source.height;
    }

    if (sw > 0 && sh > 0) {
      this.mediaAspect = sw / sh;
    }

    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    this.hasTexture = true;
    return true;
  }

  public render(params: ChromaRenderParams): void {
    const gl = this.gl;
    if (!gl || this.contextLost || !this.program || !this.hasTexture) return;

    const canvasAspect =
      this.canvas.height > 0 ? this.canvas.width / this.canvas.height : 16 / 9;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniform1f(this.uCanvasAspectLoc, canvasAspect);
    gl.uniform1f(this.uMediaAspectLoc, this.mediaAspect);
    gl.uniform1f(this.uScaleLoc, params.scale);
    gl.uniform1f(this.uOffsetYLoc, params.offsetY);
    gl.uniform1f(this.uApplyCornerMatteLoc, params.applyCornerMatte ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  public dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    const gl = this.gl;
    if (gl && !this.contextLost) {
      if (this.texture) gl.deleteTexture(this.texture);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      if (this.program) gl.deleteProgram(this.program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    this.gl = null;
    this.program = null;
    this.texture = null;
    this.buffer = null;
    this.hasTexture = false;
  }
}

/**
 * Software 2D Canvas single-frame chroma-keyer fallback (used when WebGL is
 * unavailable or in static reduced-motion sections so neon green NEVER appears!).
 */
export function renderSoftwareChromaKey(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  maxWidth = 720
): void {
  if (!img.complete || img.naturalWidth === 0) return;
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  const keyCb = -0.1146 * 0.078 - 0.3854 * 0.914 + 0.5 * 0.118;
  const keyCr = 0.5 * 0.078 - 0.4542 * 0.914 - 0.0458 * 0.118;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255;
    const g = d[i + 1] / 255;
    const b = d[i + 2] / 255;

    const cb = -0.1146 * r - 0.3854 * g + 0.5 * b;
    const cr = 0.5 * r - 0.4542 * g - 0.0458 * b;
    const dist = Math.hypot(cb - keyCb, cr - keyCr);
    const maxRB = Math.max(r, b);
    const gExcess = g - maxRB;

    let alpha = Math.max(0, Math.min(1, (dist - 0.295) / 0.105));
    alpha = alpha * alpha * (3 - 2 * alpha);

    if (gExcess > 0.12 && g > 0.24 && dist < 0.45) {
      alpha *= 0.04;
    }

    // Contact shadow conversion under basalt disk
    let shadowAlpha = 0;
    if (alpha < 0.5 && gExcess > 0.12 && g < 0.83) {
      const px = ((i / 4) % w) / w;
      const py = Math.floor(i / 4 / w) / h;
      if (px > 0.19 && px < 0.81 && py > 0.42 && py < 0.90) {
        shadowAlpha = Math.max(0, Math.min(1, (0.83 - g) / 0.48)) * 0.36 * (1 - alpha);
      }
    }

    const spill = Math.max(0, g - maxRB * 0.95);
    const dr = Math.min(1, r + spill * 0.16);
    const dg = Math.max(0, g - spill * 1.15);
    const db = Math.min(1, b + spill * 0.04);

    const outA = Math.min(1, alpha + shadowAlpha);
    if (outA < 0.01) {
      d[i + 3] = 0;
    } else {
      const mixR = (dr * alpha + 0.063 * shadowAlpha) / outA;
      const mixG = (dg * alpha + 0.031 * shadowAlpha) / outA;
      const mixB = (db * alpha + 0.016 * shadowAlpha) / outA;
      d[i] = Math.round(mixR * 255);
      d[i + 1] = Math.round(mixG * 255);
      d[i + 2] = Math.round(mixB * 255);
      d[i + 3] = Math.round(outA * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}
