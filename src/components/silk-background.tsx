"use client";

import { useEffect, useRef } from "react";
import { silkFragmentShader } from "./silk-fragment-shader";

const vertexShader = "attribute vec2 a_position; void main() { gl_Position = vec4(a_position, 0.0, 1.0); }";
function packColors(palette: number[]) {
  const colors = new Float32Array(8 * 3);
  palette.forEach((color, index) => {
    colors.set([(color >> 16 & 255) / 255, (color >> 8 & 255) / 255, (color & 255) / 255], index * 3);
  });
  return colors;
}

const darkColors = packColors([0x111315, 0x234fc2, 0x8ba8ff, 0xc7e85b]);
const lightColors = packColors([0x9db3e9, 0xc1cbf4, 0xe6ecff, 0xf2f6da]);

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createRenderer(gl: WebGLRenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, silkFragmentShader);
  const program = gl.createProgram();
  const triangle = gl.createBuffer();

  function dispose() {
    gl.deleteProgram(program);
    gl.deleteBuffer(triangle);
  }

  if (vertex && fragment && program && triangle) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!vertex || !fragment || !program || !triangle || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const scene = gl.getUniformLocation(program, "u_scene");
  const colors = gl.getUniformLocation(program, "u_colors[0]");
  gl.uniform4f(gl.getUniformLocation(program, "u_shape"), 1.94, 0, .28, 0);
  gl.uniform4f(gl.getUniformLocation(program, "u_surface"), 1.82, .68, 0, 1);
  gl.uniform4f(gl.getUniformLocation(program, "u_finish"), 0, 0, 0, .04);
  gl.uniform4f(gl.getUniformLocation(program, "u_transform"), 1581, .58, 0, 0);
  gl.uniform4f(gl.getUniformLocation(program, "u_space"), -1, 0, 0, 0);
  gl.uniform4f(gl.getUniformLocation(program, "u_cursor"), 0, 2, .65, .46);

  return {
    setTheme(dark: boolean) {
      gl.uniform3fv(colors, dark ? darkColors : lightColors);
    },
    draw(width: number, height: number, seconds: number) {
      gl.uniform4f(scene, width, height, seconds * .57, 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export function SilkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const element = canvas;
    const context = gl;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer = createRenderer(context);
    let frame = 0;
    let lastFrame: number | undefined;
    let seconds = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = undefined;
    }

    function draw() {
      renderer?.draw(element.width, element.height, seconds);
    }

    function tick(now: number) {
      if (lastFrame !== undefined) seconds += (now - lastFrame) / 1000;
      lastFrame = now;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      stop();
      if (renderer && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!renderer) return;
      const { clientWidth, clientHeight } = element;
      if (!clientWidth || !clientHeight) return;
      // Bound pixel cost on large displays as well as high-DPI phones.
      const dpi = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1_600_000 / (clientWidth * clientHeight)));
      const width = Math.max(1, Math.round(clientWidth * dpi));
      const height = Math.max(1, Math.round(clientHeight * dpi));
      if (element.width !== width) element.width = width;
      if (element.height !== height) element.height = height;
      context.viewport(0, 0, width, height);
      draw();
      element.dataset.silkReady = "";
    }

    function contextLost(event: Event) {
      event.preventDefault();
      stop();
      renderer = null;
      delete element.dataset.silkReady;
    }

    function contextRestored() {
      renderer = createRenderer(context);
      applyTheme();
      resize();
      syncAnimation();
    }

    function applyTheme() {
      renderer?.setTheme(document.documentElement.classList.contains("dark"));
      draw();
    }

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncAnimation);
    reducedMotion.addEventListener("change", syncAnimation);
    element.addEventListener("webglcontextlost", contextLost);
    element.addEventListener("webglcontextrestored", contextRestored);
    applyTheme();
    resize();
    syncAnimation();

    return () => {
      stop();
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncAnimation);
      reducedMotion.removeEventListener("change", syncAnimation);
      element.removeEventListener("webglcontextlost", contextLost);
      element.removeEventListener("webglcontextrestored", contextRestored);
      renderer?.dispose();
      delete element.dataset.silkReady;
    };
  }, []);

  return (
    <div className="silk-background" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
