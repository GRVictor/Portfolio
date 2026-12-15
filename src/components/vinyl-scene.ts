import {
  ExtrudeGeometry, Group, Mesh, OrthographicCamera, Scene,
  ShaderMaterial, Shape, WebGLRenderer,
} from "three";

const turn = Math.PI * 2;
const pieces = 12;

// Each sector has a raised lip, a grooved face and a dark, bevelled edge.
function sector(radius: number) {
  const shape = new Shape();
  const angle = turn / pieces - .007;
  shape.absarc(0, 0, radius + .096, 0, angle, false);
  shape.absarc(0, 0, radius - .096, angle, 0, true);
  shape.closePath();
  return new ExtrudeGeometry(shape, {
    depth: .064, bevelSize: .006, bevelThickness: .009,
    bevelSegments: 2, curveSegments: 14,
  });
}

function vinylMaterial(radius: number) {
  return new ShaderMaterial({
    uniforms: {
      radius: { value: radius },
      locked: { value: 0 },
      light: { value: 0 },
    },
    vertexShader: `
      varying vec3 point;
      varying vec3 surface;
      varying vec2 local;
      void main() {
        point = (modelMatrix * vec4(position, 1.)).xyz;
        surface = normalMatrix * normal;
        local = position.xy;
        gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
      }`,
    fragmentShader: `
      uniform float radius, locked, light;
      varying vec3 point;
      varying vec3 surface;
      varying vec2 local;
      void main() {
        float r = length(local);
        float edge = abs(r - radius);
        float a = atan(point.y, point.x);
        float grooves = .5 + .5 * cos(r * 440.);
        float ticks = smoothstep(.76, .96, cos(atan(local.y, local.x) * 144.));
        float shine = pow(abs(cos(a - .78)), 9.) + .45 * pow(abs(cos(a + .72)), 20.);
        vec3 ink = vec3(.052,.068,.108) + light * .046;
        vec3 silver = vec3(.55,.69,1.);
        vec3 color = ink + silver * (.09 + .38 * shine + .085 * grooves);
        float bevel = 1. - smoothstep(.45,.89,normalize(surface).z);
        color = mix(color, ink * .64 + silver * (.07 + .48 * shine), bevel);
        color += silver * smoothstep(.088,.096,edge) * (.17 + .48 * shine);
        color += silver * ticks * smoothstep(.05,.055,r-radius) * (1.-smoothstep(.078,.081,r-radius)) * .65;
        color += vec3(.69,.86,.22) * locked * (1. - smoothstep(.003,.01,abs(r-radius+.073)));
        float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898,78.233))) * 43758.5453);
        gl_FragColor = vec4(color + (grain - .5)*.045, 1.);
      }`,
  });
}

export function createVinyl(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-1.16, 1.16, 1.16, -1.16, .1, 12);
  camera.position.z = 5;
  const scene = new Scene();
  const platter = new Group();
  platter.rotation.x = -Math.PI / 6;
  scene.add(platter);
  const rings = [.9, .67, .44].map((radius, index) => {
    const geometry = sector(radius);
    const material = vinylMaterial(radius);
    const ring = new Group();
    platter.add(ring);
    for (let i = 0; i < pieces; i++) {
      const piece = new Mesh(geometry, material);
      piece.rotation.z = i * turn / pieces;
      ring.add(piece);
    }
    return { geometry, material, ring, offset: index * 2.1 };
  });

  return {
    draw(seconds: number, hits: number, light: boolean, still: boolean) {
      const size = Math.min(960, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
      if (!size) return;
      if (size !== canvas.width || size !== canvas.height) renderer.setSize(size, size, false);
      rings.forEach(({ ring, material, offset }, index) => {
        const progress = Math.max(0, Math.min(1, (hits - index * 3) / 3));
        const loose = 1 - progress;
        material.uniforms.locked.value = progress;
        material.uniforms.light.value = Number(light);
        ring.rotation.z = offset + seconds * (index === 1 ? .12 : -.09);
        ring.children.forEach((piece, i) => {
          const angle = (i + .5) * turn / pieces;
          const wave = Math.sin(seconds * 1.6 + i * 2.4 + offset);
          const gap = loose * (.014 + .011 * wave);
          piece.position.set(gap * Math.cos(angle), gap * Math.sin(angle), -.073 + loose * .047 * wave);
          piece.rotation.x = still ? 0 : loose * wave * .026;
        });
      });
      renderer.render(scene, camera);
    },
    dispose() {
      for (const { geometry, material } of rings) {
        geometry.dispose();
        material.dispose();
      }
      renderer.dispose();
    },
  };
}
