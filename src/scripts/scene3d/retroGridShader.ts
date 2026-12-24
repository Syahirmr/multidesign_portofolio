import { Mesh, PlaneGeometry, ShaderMaterial } from 'three';

export function floorGrid() {
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { strength: {value: 1}, contact: {value: 1} },
    vertexShader: `
      varying vec3 world;
      void main(){
        world = (modelMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }`,
    fragmentShader: `
      varying vec3 world;
      uniform float strength, contact;
      void main(){
        vec2 uv = world.xz / .82;
        vec2 width = max(fwidth(uv),vec2(.0001));
        vec2 edge = abs(fract(uv+.5)-.5)/width;
        float line = 1.-smoothstep(.18,1.,min(edge.x,edge.y));
        float fade = 1.-smoothstep(6.,24.+contact*9.,distance(cameraPosition,world));
        float shadow = exp(-dot(world.xz*vec2(.32,.78),world.xz*vec2(.32,.78)));
        gl_FragColor = vec4(vec3(.012,.012,.01), strength*line*fade + .27*shadow*contact);
        #include <colorspace_fragment>
      }`
  });
  const grid = new Mesh(new PlaneGeometry(120,120),material);
  grid.rotation.x = -Math.PI/2;
  grid.position.y = -2.12;
  return grid;
}
