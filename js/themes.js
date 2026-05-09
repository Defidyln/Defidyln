/**
 * themes.js — Five reactive visual world themes for Sonic Worlds.
 *
 * Each class follows the interface:
 *   setup()                 — build scene objects
 *   update(audioData, t)    — drive animation
 *   teardown()              — dispose geometry / materials / remove from scene
 *
 * All classes receive (scene, camera, renderer) in their constructor.
 */

import * as THREE from 'three';

/* ═══════════════════════════════════════════════════════
   Shared GLSL snippets
═══════════════════════════════════════════════════════ */
const SIMPLEX_GLSL = /* glsl */`
vec3 _mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 _mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 _permute(vec4 x){return _mod289(((x*34.)+1.)*x);}
vec4 _taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}

float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=_mod289(i);
  vec4 p=_permute(_permute(_permute(
    i.z+vec4(0.,i1.z,i2.z,1.))
    +i.y+vec4(0.,i1.y,i2.y,1.))
    +i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;
  vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=_taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const HSV2RGB_GLSL = /* glsl */`
vec3 hsv2rgb(vec3 c){
  vec4 K=vec4(1.,2./3.,1./3.,3.);
  vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);
  return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);
}
`;

/* ═══════════════════════════════════════════════════════
   BaseTheme
═══════════════════════════════════════════════════════ */
class BaseTheme {
  constructor(scene, camera, renderer) {
    this.scene    = scene;
    this.camera   = camera;
    this.renderer = renderer;
    this._objs    = []; // objects to auto-remove on teardown
  }

  _add(obj) {
    this.scene.add(obj);
    this._objs.push(obj);
    return obj;
  }

  setup()             {} // override
  update(_audio, _t)  {} // override

  teardown() {
    for (const obj of this._objs) {
      this.scene.remove(obj);
      obj.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(m => {
            Object.values(m).forEach(v => { if (v && v.isTexture) v.dispose(); });
            m.dispose();
          });
        }
      });
    }
    this._objs = [];
    this.scene.fog        = null;
    this.scene.background = null;
  }
}

/* ═══════════════════════════════════════════════════════
   1. CYBER WORLD
   Neon grid floor · floating instanced cubes · torus knot
   · digital-rain particles · reactive neon lighting
═══════════════════════════════════════════════════════ */
export class CyberWorldTheme extends BaseTheme {
  setup() {
    this.scene.background = new THREE.Color(0x000510);
    this.scene.fog        = new THREE.FogExp2(0x000510, 0.035);

    this.camera.position.set(0, 6, 18);
    this.camera.lookAt(0, 0, 0);
    this._camAngle = 0;

    // Lights
    this._add(new THREE.AmbientLight(0x001133, 2));
    this._bassLight = this._add(new THREE.PointLight(0x00e5ff, 4, 35));
    this._bassLight.position.set(0, 4, 0);
    this._orbitLight = this._add(new THREE.PointLight(0xbf00ff, 3, 25));

    // Grid floor (shader-based for dynamic colour)
    const gridMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uBass:  { value: 0 },
        uTime:  { value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,
      fragmentShader: /* glsl */`
        uniform float uBass, uTime;
        varying vec2 vUv;
        void main(){
          vec2 g = fract(vUv * 25.);
          float lx = step(.96, g.x), ly = step(.96, g.y);
          float line = max(lx, ly);
          if(line < 0.01) discard;
          float pulse = .4 + uBass * .6;
          vec3 col = mix(vec3(0.,.15,.8), vec3(0.,1.,1.), uBass) * pulse;
          gl_FragColor = vec4(col, line * .75);
        }
      `,
    });
    const grid = this._add(new THREE.Mesh(new THREE.PlaneGeometry(80, 80), gridMat));
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = -5;
    this._gridMat = gridMat;

    // Instanced floating cubes
    const COUNT = 14;
    const cubeMat = new THREE.MeshStandardMaterial({ color: 0x001133, emissive: 0x003355, metalness: .9, roughness: .1 });
    this._cubes = this._add(new THREE.InstancedMesh(new THREE.BoxGeometry(.8, .8, .8), cubeMat, COUNT));
    this._cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._cubeData = Array.from({ length: COUNT }, (_, i) => {
      const a = (i / COUNT) * Math.PI * 2;
      const r = 5 + (i % 3) * 2.5;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: (i % 2 === 0 ? 1 : -1) * 1.5 + .5 * i, a, r, spd: .18 + i * .01 };
    });
    this._cubeDummy = new THREE.Object3D();

    // Torus knot centrepiece
    const tkMat = new THREE.MeshStandardMaterial({ color: 0x110022, emissive: 0x660099, metalness: 1, roughness: .05, wireframe: true });
    this._torus = this._add(new THREE.Mesh(new THREE.TorusKnotGeometry(2.2, .4, 140, 12, 2, 3), tkMat));
    this._torus.position.set(0, 1, 0);

    // Digital-rain particles
    const N = 4000;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i*3]   = (Math.random() - .5) * 70;
      pos[i*3+1] = (Math.random() - .5) * 40 + 10;
      pos[i*3+2] = (Math.random() - .5) * 70;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0x00e5ff, size: .07, transparent: true, opacity: .55,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this._rain = this._add(new THREE.Points(rainGeo, rainMat));
    this._rainPos = pos;
  }

  update(audio, t) {
    const { bass, mid, high, transient } = audio;

    // Camera orbit
    this._camAngle += .0025;
    this.camera.position.set(
      Math.sin(this._camAngle) * 18,
      5 + bass * 3,
      Math.cos(this._camAngle) * 18,
    );
    this.camera.lookAt(0, 0, 0);

    // Grid
    this._gridMat.uniforms.uBass.value = bass;
    this._gridMat.uniforms.uTime.value = t;

    // Torus knot
    this._torus.rotation.x = t * .25;
    this._torus.rotation.y = t * .45;
    this._torus.scale.setScalar(1 + bass * .35 + (transient ? .2 : 0));
    this._torus.material.emissive.setRGB(.15 + high * .5, 0, .35 + bass * .65);

    // Cubes
    for (let i = 0; i < this._cubeData.length; i++) {
      const d = this._cubeData[i];
      d.a += d.spd * .012;
      this._cubeDummy.position.set(
        Math.cos(d.a) * d.r,
        d.y + Math.sin(t * .6 + i) * .4,
        Math.sin(d.a) * d.r,
      );
      const s = .8 + mid * .7 + (transient ? .5 : 0);
      this._cubeDummy.scale.setScalar(s);
      this._cubeDummy.rotation.set(t*.4+i, t*.3+i, 0);
      this._cubeDummy.updateMatrix();
      this._cubes.setMatrixAt(i, this._cubeDummy.matrix);
    }
    this._cubes.instanceMatrix.needsUpdate = true;
    this._cubes.material.emissive.setRGB(0, .25 + mid * .75, .4 + high * .6);

    // Particle rain
    for (let i = 0; i < 4000; i++) {
      this._rainPos[i*3+1] -= .06 + bass * .12;
      if (this._rainPos[i*3+1] < -20) this._rainPos[i*3+1] = 22;
    }
    this._rain.geometry.attributes.position.needsUpdate = true;
    this._rain.material.size   = .05 + bass * .07;
    this._rain.material.color.setRGB(0, .6 + bass * .4, 1);

    // Lights
    this._bassLight.intensity = 3 + bass * 9;
    this._bassLight.color.setRGB(0, .4 + bass * .6, 1);
    const la = t * .7;
    this._orbitLight.position.set(Math.cos(la) * 10, 5, Math.sin(la) * 10);
    this._orbitLight.intensity = 1 + high * 5;
  }
}

/* ═══════════════════════════════════════════════════════
   2. ALIEN JUNGLE
   Swaying bioluminescent tendrils · floating spore orbs
   · emerald fog · multi-coloured point lights
═══════════════════════════════════════════════════════ */
export class AlienJungleTheme extends BaseTheme {
  setup() {
    this.scene.background = new THREE.Color(0x010d05);
    this.scene.fog        = new THREE.FogExp2(0x010d05, 0.05);

    this.camera.position.set(0, 4, 14);
    this.camera.lookAt(0, 2, 0);

    // Lights
    this._add(new THREE.AmbientLight(0x001a0a, 2.5));
    this._lights = [
      [0x00ff88, 5, 20, 0],
      [0x44ffcc, 3, 18, Math.PI / 2],
      [0xaa00ff, 4, 22, Math.PI],
      [0xff00aa, 3, 16, Math.PI * 1.5],
    ].map(([color, intensity, dist, startA]) => {
      const l = this._add(new THREE.PointLight(color, intensity, dist));
      l._angle = startA;
      return l;
    });

    // Tendrils (line strips updated each frame)
    this._TENDRIL_COUNT  = 10;
    this._TENDRIL_POINTS = 20;
    this._tendrils = [];
    const palette = [0x00ff88, 0x44ffbb, 0x00bbff, 0xaa00ff, 0xff44bb, 0x88ff00];
    for (let i = 0; i < this._TENDRIL_COUNT; i++) {
      const geo = new THREE.BufferGeometry();
      const pts = new Float32Array(this._TENDRIL_POINTS * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: palette[i % palette.length],
        linewidth: 1,
        transparent: true,
        opacity: .85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = this._add(new THREE.Line(geo, mat));
      const baseX = (Math.random() - .5) * 20;
      const baseZ = (Math.random() - .5) * 18 - 4;
      this._tendrils.push({ line, pts, baseX, baseZ, phase: Math.random() * Math.PI * 2, spd: .5 + Math.random() * .5 });
    }

    // Floating orbs (InstancedMesh)
    const ORB_COUNT = 300;
    const orbGeo = new THREE.SphereGeometry(.12, 6, 6);
    const orbMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff44, emissiveIntensity: 1.5 });
    this._orbs = this._add(new THREE.InstancedMesh(orbGeo, orbMat, ORB_COUNT));
    this._orbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._orbData = Array.from({ length: ORB_COUNT }, () => ({
      x: (Math.random() - .5) * 24,
      y: Math.random() * 12,
      z: (Math.random() - .5) * 22 - 2,
      phase: Math.random() * Math.PI * 2,
      spd:   .3 + Math.random() * .5,
    }));
    this._orbDummy = new THREE.Object3D();

    // Spore particles
    const SP = 1200;
    const sporePos = new Float32Array(SP * 3);
    for (let i = 0; i < SP; i++) {
      sporePos[i*3]   = (Math.random() - .5) * 30;
      sporePos[i*3+1] = Math.random() * 15 - 2;
      sporePos[i*3+2] = (Math.random() - .5) * 28;
    }
    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
    this._spores = this._add(new THREE.Points(sporeGeo, new THREE.PointsMaterial({
      color: 0xaaffcc, size: .06, transparent: true, opacity: .5,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })));
    this._sporePos = sporePos;
  }

  update(audio, t) {
    const { bass, mid, high } = audio;

    // Camera gentle bob
    this.camera.position.y = 4 + Math.sin(t * .4) * .5 + bass * 1.5;
    this.camera.lookAt(0, 2, 0);

    // Orbit lights
    const speeds = [.4, .3, .25, .35];
    this._lights.forEach((l, i) => {
      l._angle += speeds[i] * .012;
      l.position.set(Math.cos(l._angle) * 8, 3 + Math.sin(l._angle * .7) * 2, Math.sin(l._angle) * 8);
      l.intensity = (3 + bass * 5) * (i % 2 === 0 ? 1 : .7);
    });

    // Tendrils
    for (const td of this._tendrils) {
      const { pts, baseX, baseZ, phase, spd } = td;
      for (let j = 0; j < this._TENDRIL_POINTS; j++) {
        const tf = j / (this._TENDRIL_POINTS - 1);
        const a  = t * spd + phase + tf * 2;
        pts[j*3]   = baseX + Math.sin(a + tf * 3)   * (1.5 + bass * 3) * tf;
        pts[j*3+1] = -4 + tf * 14;
        pts[j*3+2] = baseZ + Math.cos(a * .7 + tf * 2) * (1 + mid * 2) * tf;
      }
      td.line.geometry.attributes.position.needsUpdate = true;
      td.line.material.opacity = .6 + bass * .4;
    }

    // Orbs
    for (let i = 0; i < this._orbData.length; i++) {
      const d = this._orbData[i];
      const y = d.y + Math.sin(t * d.spd + d.phase) * .5 + (mid * 1.2);
      this._orbDummy.position.set(d.x, y, d.z);
      const s = .8 + bass * .7;
      this._orbDummy.scale.setScalar(s);
      this._orbDummy.updateMatrix();
      this._orbs.setMatrixAt(i, this._orbDummy.matrix);
    }
    this._orbs.instanceMatrix.needsUpdate = true;
    this._orbs.material.emissiveIntensity = 1 + bass * 3;

    // Spores drift upward
    for (let i = 0; i < 1200; i++) {
      this._sporePos[i*3+1] += .01 + high * .02;
      if (this._sporePos[i*3+1] > 15) this._sporePos[i*3+1] = -2;
      this._sporePos[i*3]  += Math.sin(t + i) * .003;
    }
    this._spores.geometry.attributes.position.needsUpdate = true;
  }
}

/* ═══════════════════════════════════════════════════════
   3. DREAMSCAPE
   Morphing noise-displaced icosahedron · soft particle cloud
   · aurora bands · orbiting pastel orbs
═══════════════════════════════════════════════════════ */
export class DreamscapeTheme extends BaseTheme {
  setup() {
    this.scene.background = new THREE.Color(0x030010);
    this.scene.fog        = new THREE.FogExp2(0x030010, 0.025);

    this.camera.position.set(0, 0, 14);
    this.camera.lookAt(0, 0, 0);

    this._add(new THREE.AmbientLight(0x220033, 3));
    this._bassLight = this._add(new THREE.PointLight(0xff99cc, 5, 25));
    this._bassLight.position.set(0, 0, 3);

    // Morphing central sphere (vertex shader noise)
    const sphereGeo = new THREE.IcosahedronGeometry(2.8, 6);
    const sphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:  { value: 0 },
        uBass:  { value: 0 },
        uHigh:  { value: 0 },
        uMid:   { value: 0 },
      },
      vertexShader: SIMPLEX_GLSL + /* glsl */`
        uniform float uTime, uBass, uHigh, uMid;
        varying vec3 vNorm;
        varying float vDisplace;
        void main(){
          float d = snoise(normal * 1.8 + uTime * .4) * (.4 + uBass * .6)
                  + snoise(normal * 3.5 + uTime * .7) * (.15 + uHigh * .3);
          vDisplace = d;
          vec3 pos = position + normal * d;
          vNorm = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
        }
      `,
      fragmentShader: HSV2RGB_GLSL + /* glsl */`
        uniform float uTime, uBass, uMid;
        varying vec3 vNorm;
        varying float vDisplace;
        void main(){
          float h = mod(uTime * .04 + vDisplace * .5 + vNorm.y * .25, 1.);
          float s = .65 + uMid * .2;
          float v = .35 + vDisplace * .4 + uBass * .25;
          vec3 col = hsv2rgb(vec3(h, s, v));
          gl_FragColor = vec4(col, 1.);
        }
      `,
    });
    this._sphere = this._add(new THREE.Mesh(sphereGeo, sphereMat));

    // Aurora bands (horizontal planes with alpha shader)
    const auroraVert = /* glsl */`
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `;
    const auroraFrag = /* glsl */`
      uniform float uTime, uBass;
      uniform vec3  uColor;
      varying vec2 vUv;
      void main(){
        float wave = sin(vUv.x * 8. + uTime * .6) * .5 + .5;
        float alpha = (1. - abs(vUv.y - .5) * 2.) * wave * (.5 + uBass * .5);
        gl_FragColor = vec4(uColor, alpha * .55);
      }
    `;
    const auroraColors = [
      new THREE.Color(0xff88cc),
      new THREE.Color(0x88aaff),
      new THREE.Color(0x88ffcc),
    ];
    this._auroraMats = [];
    auroraColors.forEach((color, i) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uBass: { value: 0 }, uColor: { value: color } },
        vertexShader: auroraVert,
        fragmentShader: auroraFrag,
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = this._add(new THREE.Mesh(new THREE.PlaneGeometry(30, 4), mat));
      mesh.position.y = i * 2.5 - 2;
      mesh.rotation.x = Math.PI / 2;
      this._auroraMats.push(mat);
    });

    // Soft particle cloud
    const PC = 5000;
    const pPos = new Float32Array(PC * 3);
    const pCol = new Float32Array(PC * 3);
    const pastelHues = [0, .25, .5, .75, .85]; // pink, yellow-green, cyan, purple, magenta
    for (let i = 0; i < PC; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 3 + Math.random() * 7;
      pPos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i*3+2] = r * Math.cos(phi);
      const h = pastelHues[i % pastelHues.length] + (Math.random() - .5) * .15;
      const c = new THREE.Color().setHSL(h, .7, .75);
      pCol[i*3] = c.r; pCol[i*3+1] = c.g; pCol[i*3+2] = c.b;
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    cloudGeo.setAttribute('color',    new THREE.BufferAttribute(pCol, 3));
    this._cloud = this._add(new THREE.Points(cloudGeo, new THREE.PointsMaterial({
      size: .08, vertexColors: true, transparent: true, opacity: .65,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })));
  }

  update(audio, t) {
    const { bass, mid, high } = audio;

    this.camera.position.x = Math.sin(t * .07) * 3;
    this.camera.position.y = Math.cos(t * .05) * 2;
    this.camera.lookAt(0, 0, 0);

    // Morphing sphere
    const u = this._sphere.material.uniforms;
    u.uTime.value = t;
    u.uBass.value = bass;
    u.uMid.value  = mid;
    u.uHigh.value = high;
    this._sphere.rotation.y = t * .1;
    this._sphere.rotation.z = t * .07;
    this._sphere.scale.setScalar(1 + bass * .2);

    // Auroras
    for (const mat of this._auroraMats) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uBass.value = bass;
    }

    // Particle cloud
    this._cloud.rotation.y = t * .05;
    this._cloud.rotation.x = t * .03;
    this._cloud.material.size    = .07 + bass * .05;
    this._cloud.material.opacity = .5 + bass * .3;

    // Lights
    this._bassLight.intensity = 4 + bass * 8;
    this._bassLight.color.setRGB(.9 + high * .1, .3 + mid * .4, .7 + bass * .3);
  }
}

/* ═══════════════════════════════════════════════════════
   4. NOSTALGIC Y2K
   DVD-bouncing geometry · starfield · vanishing-point grid
   · beat-triggered colour bursts
═══════════════════════════════════════════════════════ */
export class Y2KTheme extends BaseTheme {
  setup() {
    this.scene.background = new THREE.Color(0x0a0028);
    this.scene.fog        = new THREE.Fog(0x0a0028, 30, 80);

    this.camera.position.set(0, 3, 18);
    this.camera.lookAt(0, 2, 0);
    this._camShake = 0;

    this._add(new THREE.AmbientLight(0x2200ff, 2));
    this._spotA = this._add(new THREE.SpotLight(0xffffff, 6, 50, .4, .5));
    this._spotA.position.set(10, 15, 10);
    this._spotB = this._add(new THREE.SpotLight(0xff0088, 4, 40, .5, .7));
    this._spotB.position.set(-10, 12, -5);

    // Vanishing-point grid floor
    const gridMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uBass: { value: 0 }, uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */`
        uniform float uBass, uTime;
        varying vec2 vUv;
        void main(){
          vec2 g = fract(vUv * 18.);
          float l = max(step(.95, g.x), step(.95, g.y));
          if(l < .01) discard;
          // Rainbow cycling
          float hue = mod(vUv.x * 2. + vUv.y + uTime * .15, 1.);
          float r = abs(hue * 6. - 3.) - 1.;
          float g2 = 2. - abs(hue * 6. - 2.);
          float b = 2. - abs(hue * 6. - 4.);
          vec3 col = clamp(vec3(r, g2, b), 0., 1.) * (.4 + uBass * .6);
          gl_FragColor = vec4(col, l * .7);
        }
      `,
    });
    const floor = this._add(new THREE.Mesh(new THREE.PlaneGeometry(100, 100), gridMat));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -4;
    this._gridMat = gridMat;

    // Bouncing geometric objects
    const geos = [
      new THREE.TorusGeometry(1, .4, 16, 32),
      new THREE.IcosahedronGeometry(1.2, 1),
      new THREE.BoxGeometry(1.5, 1.5, 1.5),
      new THREE.ConeGeometry(.9, 2, 8),
      new THREE.OctahedronGeometry(1.3),
      new THREE.TorusKnotGeometry(1, .3, 64, 8),
      new THREE.SphereGeometry(1, 16, 16),
      new THREE.CylinderGeometry(.8, .8, 1.8, 8),
    ];
    const colors = [0xff2200, 0xffdd00, 0x00ff44, 0x0066ff, 0xff00cc, 0x00ffff, 0xff8800, 0x44ff00];

    this._shapes = geos.map((geo, i) => {
      const mat = new THREE.MeshPhongMaterial({ color: colors[i], specular: 0xffffff, shininess: 120 });
      const mesh = this._add(new THREE.Mesh(geo, mat));
      const spread = 10;
      return {
        mesh,
        pos:  new THREE.Vector3((Math.random() - .5) * spread, (Math.random() - .5) * 5 + 1, (Math.random() - .5) * spread),
        vel:  new THREE.Vector3((Math.random() - .5) * .12, (Math.random() - .5) * .07, (Math.random() - .5) * .08),
        rotSpd: new THREE.Vector3(Math.random() * .03, Math.random() * .04, Math.random() * .02),
      };
    });

    // Starfield
    const STARS = 2000;
    const starPos = new Float32Array(STARS * 3);
    for (let i = 0; i < STARS; i++) {
      starPos[i*3]   = (Math.random() - .5) * 200;
      starPos[i*3+1] = (Math.random() - .5) * 200;
      starPos[i*3+2] = (Math.random() - .5) * 200;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this._stars = this._add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xffffff, size: .25, transparent: true, opacity: .7,
    })));
  }

  update(audio, t) {
    const { bass, mid, high, transient } = audio;

    // Camera shake on beat
    if (transient) this._camShake = .6;
    this._camShake *= .85;
    this.camera.position.x = (Math.random() - .5) * this._camShake;
    this.camera.position.y = 3 + (Math.random() - .5) * this._camShake;
    this.camera.lookAt(0, 2, 0);

    this._gridMat.uniforms.uBass.value = bass;
    this._gridMat.uniforms.uTime.value = t;

    const BOUNDS = 9;
    for (const s of this._shapes) {
      // Speed up with audio
      const spd = 1 + bass * 2 + mid;
      s.pos.addScaledVector(s.vel, spd);
      s.mesh.position.copy(s.pos);
      s.mesh.rotation.x += s.rotSpd.x * (1 + bass);
      s.mesh.rotation.y += s.rotSpd.y * (1 + mid);
      s.mesh.rotation.z += s.rotSpd.z;
      s.mesh.scale.setScalar(1 + bass * .35 + (transient ? .4 : 0));

      // Bounce off bounds
      if (Math.abs(s.pos.x) > BOUNDS) { s.vel.x *= -1; s.pos.x = Math.sign(s.pos.x) * BOUNDS; }
      if (s.pos.y < -2 || s.pos.y > 7) { s.vel.y *= -1; }
      if (Math.abs(s.pos.z) > BOUNDS) { s.vel.z *= -1; s.pos.z = Math.sign(s.pos.z) * BOUNDS; }
    }

    // Stars twinkle
    this._stars.material.opacity = .5 + high * .5;
    this._stars.rotation.y = t * .005;

    // Lights
    this._spotA.intensity = 5 + bass * 10;
    this._spotB.intensity = 3 + high * 6;
  }
}

/* ═══════════════════════════════════════════════════════
   5. XELTREX MODE
   Full-sphere psychedelic shader background · rotating
   crystal shards · RGB aberration on beat
═══════════════════════════════════════════════════════ */
export class XeltrexTheme extends BaseTheme {
  setup() {
    this.scene.background = null;
    this.scene.fog        = null;

    this.camera.position.set(0, 0, 8);
    this.camera.lookAt(0, 0, 0);

    this._add(new THREE.AmbientLight(0x110022, 3));
    this._bassLight = this._add(new THREE.PointLight(0xff2d78, 6, 30));
    this._bassLight.position.set(0, 0, 4);
    this._highLight = this._add(new THREE.PointLight(0x7d00ff, 4, 25));

    // Background sky-sphere with domain-warped FBM shader
    const bgMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTime:     { value: 0 },
        uBass:     { value: 0 },
        uMid:      { value: 0 },
        uHigh:     { value: 0 },
        uTransient:{ value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec3 vDir;
        void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,
      fragmentShader: HSV2RGB_GLSL + /* glsl */`
        uniform float uTime, uBass, uMid, uHigh, uTransient;
        varying vec3 vDir;

        float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float noise(vec2 p){
          vec2 i=floor(p), f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                     mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
        }
        float fbm(vec2 p){
          float v=0.,a=.5;
          for(int i=0;i<6;i++){ v+=a*noise(p); p=p*2.1+vec2(uTime*.08,uTime*.06); a*=.5; }
          return v;
        }

        void main(){
          vec2 uv = vDir.xy / (abs(vDir.z) + 1.);
          float t = uTime * .25;

          // domain warp
          vec2 q = vec2(fbm(uv + t), fbm(uv + t + 1.7));
          vec2 r = vec2(fbm(uv + q * (1.2 + uBass * 2.) + vec2(1.7, 9.2)),
                        fbm(uv + q * (1.5 + uMid  * 1.5) + vec2(8.3, 2.8)));
          float f = fbm(uv + r);

          float hue = mod(f * 1.5 + uTime * .06 + uHigh * .4, 1.);
          float sat = .75 + uMid * .25;
          float val = .08 + f * .9 + uBass * .2 + uTransient * .4;

          vec3 col = hsv2rgb(vec3(hue, sat, val));
          gl_FragColor = vec4(col, 1.);
        }
      `,
    });
    this._bgSphere = this._add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 32), bgMat));
    this._bgMat = bgMat;

    // Crystal shards (OctahedronGeometry with wireframe overlay)
    const SHARD_COUNT = 16;
    this._shards = [];
    for (let i = 0; i < SHARD_COUNT; i++) {
      const sz  = .4 + Math.random() * 1.2;
      const geo = new THREE.OctahedronGeometry(sz, Math.random() > .5 ? 1 : 0);
      const mat = new THREE.MeshPhongMaterial({
        color: new THREE.Color().setHSL(Math.random(), 1, .5),
        emissive: new THREE.Color().setHSL(Math.random(), 1, .25),
        specular: 0xffffff,
        shininess: 200,
        transparent: true,
        opacity: .75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = this._add(new THREE.Mesh(geo, mat));
      const a = (i / SHARD_COUNT) * Math.PI * 2;
      const r = 1.5 + Math.random() * 3.5;
      this._shards.push({
        mesh,
        basePos: new THREE.Vector3(Math.cos(a) * r, (Math.random() - .5) * 4, Math.sin(a) * r),
        rotSpd:  new THREE.Vector3((Math.random() - .5) * .04, (Math.random() - .5) * .06, (Math.random() - .5) * .03),
        orbitSpd: .005 + Math.random() * .015,
        orbitAngle: a,
        orbitR: r,
      });
    }
  }

  update(audio, t) {
    const { bass, mid, high, transient } = audio;

    // Background shader
    const u = this._bgMat.uniforms;
    u.uTime.value      = t;
    u.uBass.value      = bass;
    u.uMid.value       = mid;
    u.uHigh.value      = high;
    u.uTransient.value = transient ? 1 : Math.max(0, u.uTransient.value - .05);

    // Shards orbit + react
    for (const s of this._shards) {
      s.orbitAngle += s.orbitSpd * (1 + bass * 2);
      s.mesh.position.set(
        Math.cos(s.orbitAngle) * s.orbitR,
        s.basePos.y + Math.sin(t * .5 + s.orbitAngle) * (1 + mid),
        Math.sin(s.orbitAngle) * s.orbitR,
      );
      s.mesh.rotation.x += s.rotSpd.x * (1 + bass);
      s.mesh.rotation.y += s.rotSpd.y;
      s.mesh.rotation.z += s.rotSpd.z * (1 + high);
      const sc = 1 + bass * .8 + (transient ? .6 : 0);
      s.mesh.scale.setScalar(sc);
      s.mesh.material.opacity = .5 + bass * .5;
    }

    // Camera: gentle drift + bass pulse zoom
    this.camera.position.z = 8 - bass * 2;
    this.camera.position.x = Math.sin(t * .12) * 1.5;
    this.camera.position.y = Math.cos(t * .09) * 1;
    this.camera.lookAt(0, 0, 0);

    // Lights
    this._bassLight.intensity = 5 + bass * 12;
    this._bassLight.color.setHSL(t * .1 % 1, 1, .5);
    this._highLight.position.set(Math.cos(t * .7) * 6, Math.sin(t * .5) * 4, Math.sin(t * .9) * 5);
    this._highLight.intensity = 3 + high * 8;
  }
}
