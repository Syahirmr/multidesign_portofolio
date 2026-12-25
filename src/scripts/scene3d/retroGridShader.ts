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
        vec2 uv = world.xz / .72;
        vec2 width = max(fwidth(uv),vec2(.0001));
        vec2 edge = abs(fract(uv+.5)-.5)/width;
        float line = 1.-smoothstep(.18,1.,min(edge.x,edge.y));
        float fade = 1.-smoothstep(6.,24.+contact*9.,distance(cameraPosition,world));
        vec2 d=max(abs(world.xz)-vec2(2.15,1.12),0.);
        float shadow=.72*exp(-dot(d,d)*1.8)+.28*exp(-.13*dot(world.xz,world.xz));
        vec2 axis=abs(world.xz+vec2(3.6,2.16))/fwidth(world.xz);
        float datum=1.-smoothstep(.25,1.,min(axis.x,axis.y));
        gl_FragColor = vec4(mix(vec3(.012,.012,.01),vec3(1.,.095,0.),datum), strength*(line+datum*.5)*fade + .29*shadow*contact);
        #include <colorspace_fragment>
      }`
  });
  const grid = new Mesh(new PlaneGeometry(120,120),material);
  grid.rotation.x = -Math.PI/2;
  grid.position.y = -1.67;
  return grid;
}
