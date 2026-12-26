const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float power;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }

void main(){
  vec2 uv = gl_FragCoord.xy / size;
  float height = mix(0.34, 0.96, power);
  float y = uv.y / height;
  float x = (uv.x - 0.5) * 2.0;
  float turbulence = fbm(vec2(x * 2.4, uv.y * 3.2 - time * 1.9)) - 0.5;
  x += turbulence * 0.75 * y + sin(time * 2.3 + uv.y * 5.0) * 0.05 * y;

  float width = mix(0.34, 0.68, power) * pow(y + 0.04, 0.32) * max(1.0 - y, 0.0) * 1.5;
  float heat = clamp(1.0 - abs(x) / max(width, 0.001), 0.0, 1.0);
  heat = clamp(heat * (1.15 - y * 0.35) + turbulence * 0.7 * y * step(0.001, heat), 0.0, 1.0);

  vec3 color = mix(vec3(0.72, 0.12, 0.01), vec3(1.0, 0.45, 0.04), smoothstep(0.05, 0.4, heat));
  color = mix(color, vec3(1.0, 0.82, 0.32), smoothstep(0.35, 0.7, heat));
  color = mix(color, vec3(1.0, 0.98, 0.9), smoothstep(0.7, 1.0, heat));
  float alpha = smoothstep(0.02, 0.32, heat);

  vec2 glow = vec2((uv.x - 0.5) * 1.5, (uv.y - height * 0.32) * 1.1);
  float halo = exp(-dot(glow, glow) * 9.0) * mix(0.14, 0.36, power);

  // Fagulhas que sobem com o ar quente
  vec2 grid = vec2(uv.x * 9.0, uv.y * 9.0 - time * 2.2);
  vec2 cell = floor(grid);
  float seed = hash(cell);
  vec2 offset = fract(grid) - vec2(0.2 + 0.6 * hash(cell + 4.0), 0.5);
  float spark = step(0.93, seed) * smoothstep(0.11, 0.0, length(offset));
  spark *= power * smoothstep(0.5, 0.1, abs(uv.x - 0.5)) * smoothstep(1.0, 0.6, uv.y);

  vec3 light = color * alpha + vec3(1.0, 0.42, 0.06) * halo * (1.0 - alpha) + vec3(1.0, 0.7, 0.3) * spark;
  gl_FragColor = vec4(light, clamp(alpha + halo * (1.0 - alpha) + spark, 0.0, 1.0));
}`;

/** Chama procedural. Retorna null sem WebGL. `setPower(0..1)` ajusta a intensidade. */
export function createFlame(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const uniforms = { size: uniform("size"), time: uniform("time"), power: uniform("power") };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let target = 0;
  let power = 0;
  let burst = 0;
  let frame = 0;

  const draw = (now) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    power = reduced ? target : power + (target - power) * 0.025;
    gl.uniform2f(uniforms.size, width, height);
    gl.uniform1f(uniforms.time, reduced ? 2 : (now / 1000) % 600);
    burst *= 0.985;
    gl.uniform1f(uniforms.power, Math.min(1, power + burst));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduced) frame = requestAnimationFrame(draw);
  };

  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  visibility.observe(canvas);

  return {
    setPower(value) {
      target = value;
      if (reduced) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      }
    },
    /** Labareda curta, que some sozinha. */
    flare() {
      if (!reduced) burst = 0.55;
    },
    dispose() {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      gl.deleteProgram(program);
    },
  };
}