"use client";
import React, { useEffect, useRef } from "react";

interface SplashCursorProps {
  SIM_RESOLUTION?: number;
  DYE_RESOLUTION?: number;
  CAPTURE_RESOLUTION?: number;
  DENSITY_DISSIPATION?: number;
  VELOCITY_DISSIPATION?: number;
  PRESSURE?: number;
  PRESSURE_ITERATIONS?: number;
  CURL?: number;
  SPLAT_RADIUS?: number;
  SPLAT_FORCE?: number;
  SHADING?: boolean;
  COLOR_UPDATE_SPEED?: number;
  BACK_COLOR?: { r: number; g: number; b: number };
  TRANSPARENT?: boolean;
  FRAME_RATE_LIMIT?: number;
}

function SplashCursor({
  SIM_RESOLUTION = 128,
  DYE_RESOLUTION = 1440,
  CAPTURE_RESOLUTION = 512,
  DENSITY_DISSIPATION = 3.5,
  VELOCITY_DISSIPATION = 2,
  PRESSURE = 0.1,
  PRESSURE_ITERATIONS = 20,
  CURL = 3,
  SPLAT_RADIUS = 0.2,
  SPLAT_FORCE = 6000,
  SHADING = true,
  COLOR_UPDATE_SPEED = 10,
  BACK_COLOR = { r: 0.5, g: 0, b: 0 },
  TRANSPARENT = true,
  FRAME_RATE_LIMIT = 60,
}: SplashCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(performance.now());
  const colorTimerRef = useRef(0);
  const pointerRef = useRef<any>(null);
  const glStateRef = useRef<any>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Ensure canvas has valid dimensions before initializing WebGL
    if (canvas.clientWidth === 0 || canvas.clientHeight === 0) {
      console.warn("Canvas has zero dimensions, skipping WebGL initialization");
      return;
    }

    function scaleByPixelRatio(n: number) {
      const dpr = window.devicePixelRatio || 1;
      return Math.floor(n * dpr);
    }

    function clamp(v: number, a: number, b: number) {
      return Math.max(a, Math.min(b, v));
    }

    function wrap(value: number, min: number, max: number) {
      const range = max - min;
      if (range === 0) return min;
      return ((value - min) % range) + min;
    }

    function HSVtoRGB(h: number, s: number, v: number) {
      let r, g, b;
      const i = Math.floor(h * 6);
      const f = h * 6 - i;
      const p = v * (1 - s);
      const q = v * (1 - f * s);
      const t = v * (1 - (1 - f) * s);
      switch (i % 6) {
        case 0:
          ((r = v), (g = t), (b = p));
          break;
        case 1:
          ((r = q), (g = v), (b = p));
          break;
        case 2:
          ((r = p), (g = v), (b = t));
          break;
        case 3:
          ((r = p), (g = q), (b = v));
          break;
        case 4:
          ((r = t), (g = p), (b = v));
          break;
        case 5:
          ((r = v), (g = p), (b = q));
          break;
      }
      return { r, g, b };
    }

    function generateColor() {
      // Educational theme colors: blue, teal, purple, green
      const educationalColors = [
        { r: 0.23, g: 0.51, b: 0.96 }, // Blue
        { r: 0.05, g: 0.58, b: 0.53 }, // Teal
        { r: 0.55, g: 0.36, b: 0.97 }, // Purple
        { r: 0.06, g: 0.73, b: 0.51 }, // Green
        { r: 0.97, g: 0.45, b: 0.09 }, // Orange
      ];

      const color =
        educationalColors[Math.floor(Math.random() * educationalColors.length)];
      return {
        r: color.r * 0.3,
        g: color.g * 0.3,
        b: color.b * 0.3,
      };
    }

    function createPointer() {
      return {
        id: -1,
        texcoordX: 0,
        texcoordY: 0,
        prevTexcoordX: 0,
        prevTexcoordY: 0,
        deltaX: 0,
        deltaY: 0,
        down: false,
        moved: false,
        color: generateColor(),
      };
    }

    function initGL(canvas: HTMLCanvasElement) {
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) {
        console.warn("WebGL not supported");
        return null;
      }

      // Check if WebGL2
      const isWebGL2 = gl instanceof WebGL2RenderingContext;

      // WebGL1 requires internalFormat to match format
      // WebGL2 allows different internalFormat and format
      const ext = {
        formatRGBA: { 
          internalFormat: isWebGL2 ? gl.RGBA16F || gl.RGBA : gl.RGBA, 
          format: gl.RGBA 
        },
        formatRG: { 
          internalFormat: isWebGL2 ? gl.RG16F || gl.RG : gl.RGBA, // Fallback to RGBA for WebGL1
          format: isWebGL2 ? gl.RG : gl.RGBA 
        },
        formatR: { 
          internalFormat: isWebGL2 ? gl.R16F || gl.RED : gl.RGBA, // Fallback to RGBA for WebGL1
          format: isWebGL2 ? gl.RED : gl.RGBA 
        },
        halfFloatTexType: isWebGL2 ? gl.HALF_FLOAT : gl.FLOAT,
        supportLinearFiltering: true,
      };

      return { gl, ext };
    }

    const glObj = initGL(canvas);
    if (!glObj) return;
    const { gl, ext } = glObj;
    glStateRef.current = { gl, ext, programs: {} };

    const baseVertexSrc = `
      precision highp float;
      attribute vec2 aPosition;
      varying vec2 vUv;
      varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
      uniform vec2 texelSize;
      void main () {
        vUv = aPosition * 0.5 + 0.5;
        vL = vUv - vec2(texelSize.x, 0.0);
        vR = vUv + vec2(texelSize.x, 0.0);
        vT = vUv + vec2(0.0, texelSize.y);
        vB = vUv - vec2(0.0, texelSize.y);
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const copyFragSrc = `
      precision mediump float;
      precision mediump sampler2D;
      varying highp vec2 vUv;
      uniform sampler2D uTexture;
      void main () {
        gl_FragColor = texture2D(uTexture, vUv);
      }
    `;

    const clearFragSrc = `
      precision mediump float;
      precision mediump sampler2D;
      varying highp vec2 vUv;
      uniform sampler2D uTexture;
      uniform float value;
      void main () {
        gl_FragColor = value * texture2D(uTexture, vUv);
      }
    `;

    const splatFragSrc = `
      precision highp float;
      precision highp sampler2D;
      varying vec2 vUv;
      uniform sampler2D uTarget;
      uniform float aspectRatio;
      uniform vec3 color;
      uniform vec2 point;
      uniform float radius;
      void main () {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        vec3 splat = exp(-dot(p, p) / radius) * color;
        vec3 base = texture2D(uTarget, vUv).xyz;
        gl_FragColor = vec4(base + splat, 1.0);
      }
    `;

    const advectionFragSrc = `
      precision highp float;
      precision highp sampler2D;
      varying vec2 vUv;
      uniform sampler2D uVelocity;
      uniform sampler2D uSource;
      uniform vec2 texelSize;
      uniform vec2 dyeTexelSize;
      uniform float dt;
      uniform float dissipation;
      vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
        vec2 st = uv / tsize - 0.5;
        vec2 iuv = floor(st);
        vec2 fuv = fract(st);
        vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
        vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
        vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
        vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
        return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
      }
      void main () {
        vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
        gl_FragColor = dissipation * bilerp(uSource, coord, dyeTexelSize);
        gl_FragColor.a = 1.0;
      }
    `;

    function compileShader(type: number, source: string, keywords?: string[]) {
      if (keywords && keywords.length) {
        const prefix = keywords.map((k) => `#define ${k}\n`).join("");
        source = prefix + source;
      }
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Shader compile error:", gl.getShaderInfoLog(shader));
      }
      return shader;
    }

    function createProgram(
      vertexSrc: string,
      fragmentSrc: string,
      keywords: string[] | null = null,
    ) {
      const vs = compileShader(gl.VERTEX_SHADER, vertexSrc);
      const fs = compileShader(
        gl.FRAGMENT_SHADER,
        fragmentSrc,
        keywords || undefined,
      );
      if (!vs || !fs) return null;

      const prog = gl.createProgram();
      if (!prog) return null;

      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn("Program link error:", gl.getProgramInfoLog(prog));
      }
      gl.bindAttribLocation(prog, 0, "aPosition");
      const uniforms: { [key: string]: WebGLUniformLocation | null } = {};
      const cnt = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < cnt; i++) {
        const u = gl.getActiveUniform(prog, i);
        if (u) {
          uniforms[u.name] = gl.getUniformLocation(prog, u.name);
        }
      }
      return { prog, uniforms };
    }

    // Initialize quad geometry
    const quadVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVBO);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW,
    );
    const quadIBO = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIBO);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW,
    );

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Create programs
    const copyProgram = createProgram(baseVertexSrc, copyFragSrc);
    const clearProgram = createProgram(baseVertexSrc, clearFragSrc);
    const splatProgram = createProgram(baseVertexSrc, splatFragSrc);
    const advectionProgram = createProgram(baseVertexSrc, advectionFragSrc);

    const displayFragSrc = `
      precision highp float; 
      varying vec2 vUv; 
      uniform sampler2D uTexture; 
      void main(){ 
        vec3 c = texture2D(uTexture, vUv).rgb; 
        float a = max(c.r, max(c.g, c.b)); 
        gl_FragColor = vec4(c, a); 
      }
    `;
    const displayMaterial = createProgram(
      baseVertexSrc,
      displayFragSrc,
      SHADING ? ["SHADING"] : null,
    );

    if (
      !copyProgram ||
      !clearProgram ||
      !splatProgram ||
      !advectionProgram ||
      !displayMaterial
    ) {
      console.warn("Failed to create shader programs");
      return;
    }

    function createTexture(
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number,
    ) {
      // Ensure dimensions are valid (at least 1x1)
      const width = Math.max(1, Math.floor(w));
      const height = Math.max(1, Math.floor(h));

      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        internalFormat,
        width,
        height,
        0,
        format,
        type,
        null,
      );
      return texture;
    }

    function createFBO(
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number,
    ) {
      const texture = createTexture(w, h, internalFormat, format, type, param);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const texelSizeX = 1.0 / w;
      const texelSizeY = 1.0 / h;
      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX,
        texelSizeY,
        attach(id: number) {
          gl.activeTexture(gl.TEXTURE0 + id);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return id;
        },
      };
    }

    function createDoubleFBO(
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number,
    ) {
      const a = createFBO(w, h, internalFormat, format, type, param);
      const b = createFBO(w, h, internalFormat, format, type, param);
      return {
        read: a,
        write: b,
        width: w,
        height: h,
        texelSizeX: a.texelSizeX,
        texelSizeY: a.texelSizeY,
        swap() {
          const tmp = this.read;
          this.read = this.write;
          this.write = tmp;
        },
      };
    }

    function getResolution(res: number) {
      let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      if (aspect < 1) aspect = 1.0 / aspect;
      const min = Math.round(res);
      const max = Math.round(res * aspect);
      if (gl.drawingBufferWidth > gl.drawingBufferHeight)
        return { width: max, height: min };
      return { width: min, height: max };
    }

    let dye: any,
      velocity: any,
      divergence: any,
      curlFBO: any,
      pressureFBO: any;

    function initFramebuffers() {
      const simRes = getResolution(SIM_RESOLUTION);
      const dyeRes = getResolution(DYE_RESOLUTION);
      const texType = ext.halfFloatTexType;
      const rgba = ext.formatRGBA;
      const rg = ext.formatRG;
      const r = ext.formatR;
      const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

      if (!dye) {
        dye = createDoubleFBO(
          dyeRes.width,
          dyeRes.height,
          rgba.internalFormat,
          rgba.format,
          texType,
          filtering,
        );
      }
      if (!velocity) {
        velocity = createDoubleFBO(
          simRes.width,
          simRes.height,
          rg.internalFormat,
          rg.format,
          texType,
          filtering,
        );
      }
      divergence = createFBO(
        simRes.width,
        simRes.height,
        r.internalFormat,
        r.format,
        texType,
        gl.NEAREST,
      );
      curlFBO = createFBO(
        simRes.width,
        simRes.height,
        r.internalFormat,
        r.format,
        texType,
        gl.NEAREST,
      );
      pressureFBO = createDoubleFBO(
        simRes.width,
        simRes.height,
        r.internalFormat,
        r.format,
        texType,
        gl.NEAREST,
      );
    }

    function blit(targetFBO: any, clear = false) {
      if (targetFBO == null) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, targetFBO.width, targetFBO.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, targetFBO.fbo);
      }
      if (clear) {
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    function splat(x: number, y: number, dx: number, dy: number, color: any) {
      if (!splatProgram || !velocity || !dye) return;

      gl.useProgram(splatProgram.prog);
      gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(
        splatProgram.uniforms.aspectRatio,
        canvas.width / canvas.height,
      );
      gl.uniform2f(splatProgram.uniforms.point, x, y);
      gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0.0);
      gl.uniform1f(
        splatProgram.uniforms.radius,
        correctRadius(SPLAT_RADIUS / 100.0),
      );
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
      blit(dye.write);
      dye.swap();
    }

    function correctRadius(radius: number) {
      const aspectRatio = canvas.width / canvas.height;
      if (aspectRatio > 1) radius *= aspectRatio;
      return radius;
    }

    pointerRef.current = createPointer();

    function updatePointerDown(p: any, posX: number, posY: number, id = -1) {
      p.id = id;
      p.down = true;
      p.moved = false;
      p.texcoordX = posX / canvas.width;
      p.texcoordY = 1 - posY / canvas.height;
      p.prevTexcoordX = p.texcoordX;
      p.prevTexcoordY = p.texcoordY;
      p.deltaX = 0;
      p.deltaY = 0;
      p.color = generateColor();
    }

    function updatePointerMove(p: any, posX: number, posY: number) {
      p.prevTexcoordX = p.texcoordX;
      p.prevTexcoordY = p.texcoordY;
      p.texcoordX = posX / canvas.width;
      p.texcoordY = 1 - posY / canvas.height;
      p.deltaX = correctDeltaX(p.texcoordX - p.prevTexcoordX);
      p.deltaY = correctDeltaY(p.texcoordY - p.prevTexcoordY);
      p.moved = Math.abs(p.deltaX) > 0 || Math.abs(p.deltaY) > 0;
    }

    function updatePointerUp(p: any) {
      p.down = false;
    }

    function correctDeltaX(delta: number) {
      const aspect = canvas.width / canvas.height;
      if (aspect < 1) delta *= aspect;
      return delta;
    }

    function correctDeltaY(delta: number) {
      const aspect = canvas.width / canvas.height;
      if (aspect > 1) delta /= aspect;
      return delta;
    }

    function splatPointer(p: any) {
      const dx = p.deltaX * SPLAT_FORCE;
      const dy = p.deltaY * SPLAT_FORCE;
      splat(p.texcoordX, p.texcoordY, dx, dy, p.color);
    }

    function clickSplat(p: any) {
      const color = generateColor();
      color.r *= 10;
      color.g *= 10;
      color.b *= 10;
      const dx = 10 * (Math.random() - 0.5);
      const dy = 30 * (Math.random() - 0.5);
      splat(p.texcoordX, p.texcoordY, dx, dy, color);
    }

    function step(dt: number) {
      if (!advectionProgram || !velocity || !dye) return;

      gl.useProgram(advectionProgram.prog);
      gl.uniform2f(
        advectionProgram.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      gl.uniform1i(
        advectionProgram.uniforms.uVelocity,
        velocity.read.attach(0),
      );
      gl.uniform1i(advectionProgram.uniforms.uSource, velocity.read.attach(0));
      gl.uniform1f(advectionProgram.uniforms.dt, dt);
      gl.uniform1f(advectionProgram.uniforms.dissipation, VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      gl.uniform2f(
        advectionProgram.uniforms.dyeTexelSize,
        dye.texelSizeX,
        dye.texelSizeY,
      );
      gl.uniform1i(
        advectionProgram.uniforms.uVelocity,
        velocity.read.attach(0),
      );
      gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectionProgram.uniforms.dissipation, DENSITY_DISSIPATION);
      blit(dye.write);
      dye.swap();
    }

    function renderFrame(target: any = null) {
      if (!displayMaterial || !dye) return;

      gl.useProgram(displayMaterial.prog);
      gl.uniform1i(displayMaterial.uniforms.uTexture, dye.read.attach(0));
      blit(target);
    }

    function resizeCanvasAndFBOs() {
      const width = scaleByPixelRatio(canvas.clientWidth);
      const height = scaleByPixelRatio(canvas.clientHeight);
      
      // Ensure valid dimensions (at least 1x1)
      const validWidth = Math.max(1, width);
      const validHeight = Math.max(1, height);
      
      if (canvas.width !== validWidth || canvas.height !== validHeight) {
        canvas.width = validWidth;
        canvas.height = validHeight;
        initFramebuffers();
        return true;
      }
      return false;
    }

    function onMouseDown(e: MouseEvent) {
      const p = pointerRef.current;
      const rect = canvas.getBoundingClientRect();
      const px = scaleByPixelRatio(e.clientX - rect.left);
      const py = scaleByPixelRatio(e.clientY - rect.top);
      updatePointerDown(p, px, py);
      clickSplat(p);
    }

    function onMouseMove(e: MouseEvent) {
      const p = pointerRef.current;
      const rect = canvas.getBoundingClientRect();
      const px = scaleByPixelRatio(e.clientX - rect.left);
      const py = scaleByPixelRatio(e.clientY - rect.top);
      updatePointerMove(p, px, py);
    }

    function onTouchStart(e: TouchEvent) {
      const touches = e.targetTouches;
      const p = pointerRef.current;
      const rect = canvas.getBoundingClientRect();
      for (let i = 0; i < touches.length; i++) {
        const px = scaleByPixelRatio(touches[i].clientX - rect.left);
        const py = scaleByPixelRatio(touches[i].clientY - rect.top);
        updatePointerDown(p, px, py, touches[i].identifier);
      }
    }

    function onTouchMove(e: TouchEvent) {
      const touches = e.targetTouches;
      const p = pointerRef.current;
      const rect = canvas.getBoundingClientRect();
      for (let i = 0; i < touches.length; i++) {
        const px = scaleByPixelRatio(touches[i].clientX - rect.left);
        const py = scaleByPixelRatio(touches[i].clientY - rect.top);
        updatePointerMove(p, px, py);
      }
    }

    function onTouchEnd(e: TouchEvent) {
      updatePointerUp(pointerRef.current);
    }

    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onTouchEnd);

    let lastFrameTime = performance.now();
    const frameInterval = FRAME_RATE_LIMIT > 0 ? 1000 / FRAME_RATE_LIMIT : 0;

    function loop(now: number) {
      rafRef.current = requestAnimationFrame(loop);
      if (frameInterval > 0 && now - lastFrameTime < frameInterval) return;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.016666);
      lastTimeRef.current = now;
      if (resizeCanvasAndFBOs()) {
      }
      colorTimerRef.current += dt * COLOR_UPDATE_SPEED;
      if (colorTimerRef.current >= 1) {
        colorTimerRef.current = wrap(colorTimerRef.current, 0, 1);
        pointerRef.current.color = generateColor();
      }
      const p = pointerRef.current;
      if (p.moved) {
        p.moved = false;
        splatPointer(p);
      }
      step(dt);
      renderFrame(null);
      lastFrameTime = now;
    }

    initFramebuffers();
    rafRef.current = requestAnimationFrame(loop);

    function cleanup() {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("mousedown", onMouseDown);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
    }

    return cleanup;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
        opacity: TRANSPARENT ? 0.8 : 1,
      }}
    />
  );
}

export default SplashCursor;
