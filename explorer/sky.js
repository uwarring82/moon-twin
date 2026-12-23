import * as T from './vendor/three.module.min.js';
import {loadStars} from './stars.js';

const asset = name => new URL('./assets/'+name,import.meta.url).href;
const vec = a => new T.Vector3(...a);
const globe = new T.SphereGeometry(1,64,40);
export const skyLunarRadiusM=1737400, earthAtmosphereScale=1.015;
export const horizonSine=eyeHeight=>-Math.sqrt(2*Math.max(0,eyeHeight)/skyLunarRadiusM);

function starField(stars) {
  const positions=[], colors=[];
  for(const [x,y,z,magnitude] of stars) {
    positions.push(800*x,800*y,800*z);
    const intensity=Math.min(1,.7*1.72**(-magnitude));
    colors.push(intensity,intensity,intensity);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:1.55,sizeAttenuation:false,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
}

function earthGlobe(land,clouds) {
  const material = new T.ShaderMaterial({
    uniforms:{land:{value:land}, clouds:{value:clouds}, light:{value:new T.Vector3()}},
    vertexShader:`
      varying vec2 coord;
      varying vec3 worldNormal;
      void main() {
        coord=uv;
        worldNormal=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D land, clouds;
      uniform vec3 light;
      varying vec2 coord;
      varying vec3 worldNormal;
      void main() {
        vec3 surface=mix(texture2D(land,coord).rgb,vec3(.92),texture2D(clouds,coord).r);
        float incidence=max(0.,dot(normalize(worldNormal),light));
        gl_FragColor=vec4(surface*incidence*1.6,1.);
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(globe,material);
}

export async function makeSky(loader,{includeEarth=true}={}) {
  const [data,milkyWay,land,clouds]=await Promise.all([
    loadStars(),loader.loadAsync(asset('milchstrasse.webp')),
    includeEarth && loader.loadAsync(asset('earth.webp')),
    includeEarth && loader.loadAsync(asset('earth-cloud-reference.webp'))
  ]);
  milkyWay.colorSpace=T.SRGBColorSpace;
  milkyWay.wrapS=T.RepeatWrapping;
  if(includeEarth) {
    land.colorSpace=T.SRGBColorSpace;
    land.wrapS=clouds.wrapS=T.RepeatWrapping;
  }
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(51,1,.1,1000);
  const equatorial=new T.Group(), stars=starField(data);
  // In the source image RA increases rightward from zero. Map that into equatorial XYZ.
  const galaxyGeometry=globe.clone(), uv=galaxyGeometry.attributes.uv, pos=galaxyGeometry.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const a=uv.getX(i)*2*Math.PI, d=(uv.getY(i)-.5)*Math.PI;
    pos.setXYZ(i,Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d));
  }
  const galaxy=new T.Mesh(galaxyGeometry,new T.MeshBasicMaterial({map:milkyWay,side:T.DoubleSide,
    depthWrite:false,toneMapped:false}));
  galaxy.scale.setScalar(920);
  galaxy.renderOrder=-2;
  equatorial.add(galaxy,stars); scene.add(equatorial);
  const sun=new T.Mesh(globe,new T.MeshBasicMaterial({color:0xfff9ea,toneMapped:false}));
  const earth=includeEarth && earthGlobe(land,clouds);
  const atmosphere=includeEarth && new T.Mesh(globe,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{strength:{value:0}, sunward:{value:new T.Vector3()}},
    vertexShader:`varying vec3 n,p;void main(){n=normalMatrix*normal;
      vec4 v=modelViewMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec3 n,p;uniform float strength;uniform vec3 sunward;void main(){
      float rim=1.-smoothstep(0.,.26,max(0.,dot(normalize(n),-normalize(p))));
      float lit=.7+.3*dot(normalize(n),mat3(viewMatrix)*sunward);
      gl_FragColor=vec4(mix(vec3(.72,.12,.04),vec3(1.,.51,.13),lit*lit),rim*strength*lit);}`
  }));
  scene.add(sun);
  if(includeEarth) scene.add(earth,atmosphere);
  const planets=new Map();
  const point=new T.BufferGeometry();
  point.setAttribute('position',new T.Float32BufferAttribute([0,0,0],3));
  const mask=new T.Mesh(globe,new T.ShaderMaterial({
    side:T.BackSide, uniforms:{up:{value:new T.Vector3(0,1,0)}, horizon:{value:0}},
    vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 ray; uniform vec3 up; uniform float horizon; void main(){if(dot(normalize(ray),up)>horizon) discard; gl_FragColor=vec4(0.,0.,0.,1.);}'
  }));
  mask.scale.setScalar(3); scene.add(mask);
  let previous;
  function update(sky) {
    if (sky===previous) return;
    previous=sky;
    equatorial.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...sky.basis.map(vec)));

    for(const [name,body] of Object.entries(sky.bodies)) {
      if(name==='Earth' && !includeEarth) continue;
      const distance=60+14*Math.log1p(body.distance/400000);
      const radius=distance*Math.sin(body.radius);
      if(name==='Earth' || name==='Sun') {
        const mesh=name==='Earth' ? earth : sun;
        mesh.position.fromArray(body.direction).multiplyScalar(distance);
        mesh.scale.setScalar(radius);
      } else {
        if(!planets.has(name)) {
          const object=new T.Points(point,new T.PointsMaterial({sizeAttenuation:false,
            transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
          planets.set(name,object); scene.add(object);
        }
        const obj=planets.get(name);
        obj.position.fromArray(body.direction).multiplyScalar(distance);
        const intensity=Math.min(1, .6*1.7**(-body.magnitude));
        obj.userData.intensity=intensity;
        obj.material.size=1.6+intensity;
      }
    }
    if(!includeEarth) return;
    const e=sky.bodies.Earth, x=vec(e.prime), y=vec(e.pole);
    earth.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)));
    earth.scale.y*=6356.752/6378.137;
    earth.material.uniforms.light.value.fromArray(e.light);
    atmosphere.position.copy(earth.position); atmosphere.quaternion.copy(earth.quaternion);
    atmosphere.scale.copy(earth.scale).multiplyScalar(earthAtmosphereScale);
    atmosphere.visible=sky.solarFraction<1;
    atmosphere.material.uniforms.strength.value=(1-sky.solarFraction)**2;
    const axis=vec(e.direction), tangent=atmosphere.material.uniforms.sunward.value;
    tangent.fromArray(sky.bodies.Sun.direction);
    tangent.addScaledVector(axis,-tangent.dot(axis)).normalize();
  }
  return function drawSky(renderer,viewCamera,sky,eyeHeight,visibility) {
    update(sky);
    stars.visible=galaxy.visible=visibility>0;
    stars.material.opacity=visibility;
    galaxy.material.color.setScalar(.018*visibility**2);
    for(const obj of planets.values()) {
      obj.material.opacity=obj.userData.intensity*visibility;
      obj.visible=obj.material.opacity>.003;
    }
    camera.quaternion.copy(viewCamera.quaternion);
    if (camera.fov!==viewCamera.fov || camera.aspect!==viewCamera.aspect || camera.zoom!==viewCamera.zoom) {
      camera.fov=viewCamera.fov; camera.aspect=viewCamera.aspect; camera.zoom=viewCamera.zoom;
      camera.updateProjectionMatrix();
    }
    const up=mask.material.uniforms.up.value;
    up.set(viewCamera.position.x,skyLunarRadiusM+viewCamera.position.y,viewCamera.position.z).normalize();
    mask.material.uniforms.horizon.value=horizonSine(eyeHeight);
    renderer.render(scene,camera);
  };
}
