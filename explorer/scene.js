import {adaptGain,visibilityForGain} from './vision.mjs';
import {makeDisplayComparison} from './display-comparison.js';
import {makeSky} from './sky.js';
import {EAGLE_PLACEMENT,eagleGeometryFor} from './eagle-model.mjs';
import {makeSiteMarker} from './site-marker.js';
import {makeEquipment} from './equipment.mjs';
import {addSurfaceClasts,middleClastAppearance} from './surface-clasts.mjs';
import {addFootprints,printBounds,printGroupSize} from './footprints.mjs';
import {makeArtifactInspector} from './artifact-inspector.mjs';
import {surfaceAppearance as appearance,surfaceUV,soilSamplingGLSL,surfaceRelief,surfaceReliefGLSL,printSmoothing} from './surface-appearance.mjs';
import {applyLunarPhotometry,cameraExposure} from './photometry.mjs';
import {foilAppearance,crinkleNormals,makeFoilEnvironment} from './foil.mjs';
import {panelAppearance,panelTextures,panelTone} from './panels.mjs';
import {craterletGLSL} from './craterlets.mjs';
import {drapeAppearance,eagleDrapes,drapeVertices} from './drapes.mjs';
import * as T from './vendor/three.module.min.js';

const asset = name => new URL('./assets/' + name, import.meta.url).href;

function makeSurface(terrain, ortho, regional, soil) {
  const {x, z, heights, half} = terrain;
  const vertices = new Float32Array(heights.length * 3);
  const normals = terrain.normals;
  const uvs = new Float32Array(2 * heights.length);
  const indices = new Uint32Array(6 * (x.length - 1) * (z.length - 1));
  let n = 0;
  for (let j = 0; j < z.length; j++) {
    for (let i = 0; i < x.length; i++) {
      const k = j * x.length + i;
      vertices.set([x[i], heights[k], z[j]], k*3);
      uvs.set(surfaceUV(x[i],z[j]), k*2);
      if (i === x.length - 1 || j === z.length - 1) continue;
      const south = k + x.length;
      indices.set([k, south, k+1, k+1, south, south+1], n);
      n += 6;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(vertices, 3));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  geo.setAttribute('normal', new T.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
  soil.wrapS = soil.wrapT = T.MirroredRepeatWrapping;
  soil.generateMipmaps=true;
  soil.minFilter=T.LinearMipmapLinearFilter;
  soil.magFilter=T.LinearFilter;
  const mat = new T.MeshStandardMaterial({roughness: 1, bumpMap: soil, bumpScale: appearance.bumpStrength});
  mat.userData.surfaceAppearance=appearance;
  const imageryEnabled={value:true};
  mat.userData.imageryEnabled=imageryEnabled;
  const printFrames={value:Array.from({length:printSmoothing.count},()=>new T.Vector4())};
  const printCount={value:0};
  const printSet={value:new T.Vector4(0,0,1e4,0)}; // Centre x, z, fade radius, reach.
  const printBoxes={value:Array.from({length:printSmoothing.count/printGroupSize},()=>new T.Vector4(1,1,-1,-1))};
  mat.userData.prints={frames:printFrames,count:printCount,set:printSet,boxes:printBoxes};
  mat.onBeforeCompile = shader => {
    shader.uniforms.imageryEnabled=imageryEnabled;
    shader.uniforms.printFrames=printFrames;
    shader.uniforms.printCount=printCount;
    shader.uniforms.printSet=printSet;
    shader.uniforms.printBoxes=printBoxes;
    shader.uniforms.aerial = {value: ortho};
    shader.uniforms.regional = {value: regional};
    shader.uniforms.regionCentre = {value: new T.Vector2(terrain.stationE, terrain.stationS)};
    shader.uniforms.regionSpan = {value: x.at(-1)-x[0]};
    shader.uniforms.soil = {value: soil};
    shader.uniforms.surveyHalf = {value: half};
    shader.vertexShader = 'varying vec2 siteXZ;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n siteXZ = position.xz;');
    shader.fragmentShader = `
      varying vec2 siteXZ;
      uniform sampler2D aerial, regional, soil;
      uniform vec2 regionCentre;
      uniform float regionSpan;
      uniform float surveyHalf;
      uniform bool imageryEnabled;
      uniform vec4 printFrames[${printSmoothing.count}];
      uniform int printCount;
      uniform vec4 printSet;
      uniform vec4 printBoxes[${printSmoothing.count/printGroupSize}];
      ${soilSamplingGLSL}
      ${surfaceReliefGLSL}
      ${craterletGLSL}
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      // The north-up image is flipped on upload. North is negative scene Z.
      vec2 uv = vec2(siteXZ.x, -siteXZ.y) / (2. * surveyHalf) + .5;
      float edge = surveyHalf - max(abs(siteXZ.x), abs(siteXZ.y));
      float photographic = texture2D(aerial, uv).r;
      // Subpixel fines contribute to a rough material, not large visible clasts.
      // A world-space pixel footprint suppresses detail before it can shimmer
      // in grazing/distant views. Texture mipmaps and anisotropy also filter it.
      float surfacePixelM=max(length(dFdx(siteXZ)),length(dFdy(siteXZ)));
      vec3 mesoRelief=soilReliefAt(siteXZ,surfacePixelM);
      float compacted=0.;
      // Most ground pixels lie outside every print and skip the scan.
      int printsHere=distance(siteXZ,printSet.xy)<printSet.w?printCount:0;
      for(int g=0;g<${printSmoothing.count/printGroupSize};g++){
        if(g*${printGroupSize}>=printsHere)break;
        vec4 box=printBoxes[g];
        if(any(lessThan(siteXZ,box.xy))||any(greaterThan(siteXZ,box.zw)))continue;
        for(int i=g*${printGroupSize};i<min((g+1)*${printGroupSize},printsHere);i++){
          vec2 d=siteXZ-printFrames[i].xy;
          if(dot(d,d)>.06)continue;
          vec2 local=vec2(d.x*printFrames[i].w+d.y*printFrames[i].z,d.x*printFrames[i].z-d.y*printFrames[i].w);
          float r=length(local/vec2(${printSmoothing.halfWidthM},${printSmoothing.halfLengthM}));
          float member=1.-smoothstep(${printSmoothing.fadeFrom}*printSet.z,printSet.z,distance(printFrames[i].xy,printSet.xy));
          compacted=max(compacted,member*(1.-smoothstep(.95,1.2,r)));
        }
      }
      mesoRelief*=mix(1.,${printSmoothing.retained},compacted);
      mesoRelief.yz+=craterletsAt(siteXZ,surfacePixelM).yz;
      float surfaceDetailWeight=1.-smoothstep(${appearance.detailFadeStartMPerPixel},${appearance.detailFadeEndMPerPixel},surfacePixelM);
      float aggregateWeight=1.-smoothstep(${appearance.aggregateFadeStartMPerPixel},${appearance.aggregateFadeEndMPerPixel},surfacePixelM);
      float broad = texture2D(soil, siteXZ / ${appearance.broadPeriodM}).r;
      float flecks = texture2D(soil, siteXZ / ${appearance.aggregatePeriodM} + .31).r;
      vec2 cropUV=siteXZ*vec2(1.,-1.)/vec2(${appearance.cropWidthM},${appearance.cropDepthM});
      // Gradients must be computed outside the fade branch. Once the fine
      // material is fully unresolved, avoid its four translated texture taps.
      vec2 cropDX=dFdx(cropUV),cropDY=dFdy(cropUV);
      float grains=.5;
      if(surfaceDetailWeight>0.) grains=soilSampleGrad(cropUV,cropDX,cropDY);
      vec2 wideUV = (siteXZ - regionCentre) * vec2(1., -1.) / regionSpan + .5;
      // The regional browse mosaic is independently contrast-stretched. Match its median
      // to the close image while retaining its mapped surface markings.
      float wide = .29 + .37*(texture2D(regional, wideUV).r - .27);
      float grey = mix(wide, photographic, smoothstep(0., 24., edge));
      // The unregistered close-up remains an illustrative material texture.
      // Disable the later orbital photographs when reconstructing an earlier epoch.
      if(!imageryEnabled) grey=.29;
      diffuseColor.rgb = vec3(1.015, 1., .974) * grey * ${appearance.meanMultiplier} *
        (1.+${appearance.broadContrast}*(broad-.5)+${appearance.aggregateContrast}*aggregateWeight*(flecks-.5)+
          ${appearance.grainContrast}*surfaceDetailWeight*(grains-.5)+${surfaceRelief.albedoContrast}*mesoRelief.x);
    `).replace('#include <normal_fragment_maps>',`vec3 surfaceBaseNormal=normal;
      // Analytic slopes of an illustrative height field, expressed in world
      // metres, add to the terrain/footprint slope without moving either mesh.
      vec3 surfaceWorldNormal=inverseTransformDirection(normal,viewMatrix);
      normal=normalize(normal-surfaceWorldNormal.y*(viewMatrix*vec4(mesoRelief.y,0.,mesoRelief.z,0.)).xyz);
      // Colour and bump use the same blended height sample. Screen derivatives
      // avoid twelve additional texture reads for forward-difference bump taps.
      vec3 mesoNormal=normal;
      normal=perturbNormalArb(-vViewPosition,normal,
        bumpScale*vec2(dFdx(grains),dFdy(grains)),faceDirection);
      normal=normalize(mix(mesoNormal,normal,surfaceDetailWeight));
      // surface-detail-normal`);
    applyLunarPhotometry(shader);
  };
  const mesh = new T.Mesh(geo, mat);
  mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}

function addRocks(scene, terrain, soil) {
  let seed = 19690720;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const transform = new T.Object3D(), tint = new T.Color();
  const material = new T.MeshStandardMaterial({roughness: 1, map: soil, bumpMap: soil, bumpScale: .0006});
  material.onBeforeCompile = applyLunarPhotometry;
  for (let shape = 0; shape < 4; shape++) {
    const geo = new T.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const r = .94 + .24 * Math.sin(x*(5+shape) + 4*y - 7*z);
      pos.setXYZ(i, r*x + .18*y, r*y, r*z);
    }
    const radial = geo.attributes.normal.clone();
    geo.computeVertexNormals();
    const normal = new T.Vector3(), rounded = new T.Vector3();
    for (let i=0; i<pos.count; i++) {
      normal.fromBufferAttribute(geo.attributes.normal,i)
        .lerp(rounded.fromBufferAttribute(radial,i), .65).normalize();
      geo.attributes.normal.setXYZ(i,normal.x,normal.y,normal.z);
    }
    const mesh = new T.InstancedMesh(geo, material, 1100);
    mesh.name='illustrative-rocks-'+shape;
    mesh.userData.evidence='Seeded display population; no measured rock catalogue or grain-size distribution';
    for (let i = 0; i < mesh.count; i++) {
      const reach = i < 500 ? 33 : terrain.half;
      const x = (2*random()-1)*reach, z = (2*random()-1)*reach;
      // Sparse larger clasts sit in a much finer matrix. This seeded size
      // recipe is an illustration, not a sample-derived abundance model.
      const r = (reach < 40 ? .004 : .008) + (reach < 40 ? .11 : .30)*random()**5;
      transform.scale.set(r*(1+.8*random()), r*(.35+.4*random()), r);
      transform.rotation.set(.5*random(), 2*Math.PI*random(), .4*random());
      transform.position.set(x, terrain.ground(x,z) - r*.25, z);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      const g = .30 + .18*random();
      mesh.setColorAt(i, tint.setRGB(g, g*.986, g*.964));
    }
    mesh.receiveShadow = mesh.castShadow = true;
    scene.add(mesh);
  }
}

// The GLB has a bare separation plane. These blanket edges, deck beams and
// deployed equipment table follow the dimensions of the source reconstruction.
function exposedDeck(foil) {
  const group = new T.Group(), block = new T.BoxGeometry();
  const metal = (color, roughness) => new T.MeshStandardMaterial({color, roughness, metalness: .28});
  const black = metal(0x403b33, .85), frame = metal(0x918572, .56), gold = metal(0xaa804a, .55);
  black.bumpMap = gold.bumpMap = foil;
  black.bumpScale = .018; gold.bumpScale = .025;
  function fit(parent, material, x,y,z, width,height,depth) {
    const mesh = new T.Mesh(block, material);
    mesh.position.set(x,y,z); mesh.scale.set(width,height,depth);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  for (let i=0; i<8; i++) {
    const side = new T.Group();
    side.rotation.y = Math.PI*i/4;
    group.add(side);
    fit(side, black, 0,3.21,2.218, 1.82,.38,.032);
    fit(side, frame, 0,3.41,2.218, 1.85,.032,.055);
    fit(side, gold, 0,3.02,2.22, 1.82,.027,.04);
    for (const x of [-.88,0,.88]) fit(side, frame, x,3.21,2.239, .018,.38,.012);
  }
  const cap = new T.Mesh(new T.CylinderGeometry(2.40,2.40,.035,8,1,false,Math.PI/8), black);
  cap.position.y = 3.40; cap.castShadow = cap.receiveShadow = true; group.add(cap);
  for (const offset of [-.84,.84]) {
    fit(group, frame, offset,3.46,0,.068,.084,4.2);
    fit(group, frame, 0,3.46,offset,4.2,.084,.068);
  }
  const bay = new T.Group(); bay.rotation.y = -Math.PI/4; group.add(bay);
  fit(bay, black,0,2.08,2.24,1.34,1.10,.06);
  fit(bay, frame,0,1.54,2.71,1.4,.07,.94);
  for (const x of [-.66,.66]) {
    fit(bay, gold,x,2.08,2.28,.045,1.15,.06);
    fit(bay, frame,x,2.08,2.70,.022,1.37,.022).rotation.x = -.62;
    fit(bay, frame,x,1.58,2.72,.035,.075,.94);
  }
  return group;
}

function seatEagle(model, terrain, foil, blanketLook, panelLook, complete=false) {
  const pose=EAGLE_PLACEMENT;
  model.scale.setScalar(pose.scale);
  model.rotation.y = pose.yawRadians;
  model.position.y = terrain.ground(0, 0) + pose.centreGroundOffsetM;
  foil.wrapS = foil.wrapT = T.RepeatWrapping;
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.receiveShadow = mesh.castShadow = true;
    const blanket = /^blinn(1|9)SG/.test(mesh.material.name);
    const tone = panelTone(mesh.material.name), skin = tone !== undefined;
    if ((blanket || skin) && mesh.geometry.index) mesh.geometry = mesh.geometry.toNonIndexed();
    const {position} = mesh.geometry.attributes;
    if (blanket || skin) {
      const repeat = blanket ? 1.6 : panelAppearance.uvPerUnit;
      // Project each triangle in its own plane. Choosing a UV plane separately
      // at each shared vertex would stretch the foil across the octagonal body.
      const uv = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
      for (let i=0; i<position.count; i+=3) {
        a.fromBufferAttribute(position,i);
        b.fromBufferAttribute(position,i+1).sub(a);
        c.fromBufferAttribute(position,i+2).sub(a);
        const n = b.cross(c).normalize();
        for (let k=i; k<i+3; k++) {
          const x = position.getX(k), y = position.getY(k), z = position.getZ(k);
          if (Math.abs(n.y) > .75) uv.push(x*repeat,z*repeat);
          else uv.push((Math.abs(n.x)>Math.abs(n.z) ? z : x)*repeat, y*repeat);
        }
      }
      mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    if (skin) {
      Object.assign(mesh.material, panelLook);
      mesh.material.color.setHex(tone);
      mesh.material.needsUpdate = true;
    }
    if (blanket) {
      const gold=mesh.material.name.startsWith('blinn1SG');
      Object.assign(mesh.material, blanketLook.material);
      mesh.material.color.setHex(gold ? foilAppearance.gold : foilAppearance.amber);
      mesh.material.needsUpdate = true;
      blanketLook.users.push(mesh.material);
    }
    for (let i=0; i<position.count; i++) {
      const east = -pose.scale*position.getZ(i), south = pose.scale*position.getX(i);
      // The complete model's upper hardware stays rigid. Fit only its lower
      // outer landing structure, tapering to zero at the source deck height.
      const lower = complete ? 1-T.MathUtils.smoothstep(position.getY(i),pose.fullModelFitFadeStart,pose.fullModelFitFadeEnd) : 1;
      const weight = lower*T.MathUtils.smoothstep(Math.max(Math.abs(east), Math.abs(south)), pose.outerFitStartM, pose.outerFitEndM);
      position.setY(i, position.getY(i) + weight*(terrain.ground(east,south) - terrain.ground(0,0))/pose.scale);
    }
    mesh.geometry.computeBoundingSphere();
    mesh.geometry.computeBoundingBox();
  });
}

export async function makeScene(canvas, terrain, {artifactRegistry=null,equipmentManifest=null,hasselbladManifest=null}={}) {
  const renderer = new T.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  // Linear tone mapping only multiplies by the exposure, then clips as before.
  renderer.toneMapping = T.LinearToneMapping;
  const renderComparison=makeDisplayComparison(renderer);
  let displayScale='off';
  function setDisplayScale(scale) {
    if(!['off','linear','logarithmic'].includes(scale)) throw new RangeError('Unknown display scale');
    displayScale=scale;
    canvas.dataset.displayScale=scale;
  }
  setDisplayScale('off');
  // The comparison renders into a float target; not every GPU can.
  const displayComparisonSupported=['EXT_color_buffer_float','EXT_color_buffer_half_float'].some(name=>renderer.extensions.has(name));
  const renderSurface=(surface,camera)=>renderComparison(surface,camera,displayScale);
  const scene = new T.Scene();
  renderer.autoClear = false;
  renderer.setClearColor(0x010102);
  const camera = new T.PerspectiveCamera(51, 1, .075, 16000);
  camera.rotation.order = 'YXZ';
  const loader = new T.TextureLoader();
  // Keep cold-start asset batches within the local Python server's connection backlog.
  const [ortho, regional, soil]=await Promise.all([
    loader.loadAsync(asset('tranquility.webp')), loader.loadAsync(asset('apollo11-region.webp')),
    loader.loadAsync(asset('apollo11-regolith.webp')),
  ]);
  const {GLTFLoader}=await import('./vendor/GLTFLoader-r170.mjs');
  const [foil,eagle,completeEagle]=await Promise.all([loader.loadAsync(asset('eagle-foil.png')),
    new GLTFLoader().loadAsync(asset('eagle-descent.glb')),
    new GLTFLoader().loadAsync(asset('eagle-landed.glb'))]);
  const drawSky=await makeSky(loader);
  ortho.colorSpace = T.SRGBColorSpace;
  ortho.anisotropy = regional.anisotropy = soil.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const surface=makeSurface(terrain, ortho, regional, soil);
  scene.add(surface);
  const [{addTracks},body]=await Promise.all([import('./tracks.js'),
    new T.FileLoader().setResponseType('json').loadAsync(new URL('../data/body.json',import.meta.url).href)]);
  const tracks=addTracks(scene,terrain,surface,body.parameters.surface_gravity.value);
  const surfaceClasts=addSurfaceClasts(scene,terrain);
  // Left out on touch devices, where frame time has not been measured.
  const middleClasts=globalThis.matchMedia?.('(pointer:coarse)').matches ? null
    : addSurfaceClasts(scene,terrain,middleClastAppearance);
  canvas.dataset.middleClastCapacity=String(middleClasts?.stats.fragments ?? 0);
  canvas.dataset.surfaceDetail='illustrative-relief-and-fine-clasts';
  canvas.dataset.surfaceClastCapacity=String(surfaceClasts.stats.fragments);
  canvas.dataset.surfaceClastTriangles=String(surfaceClasts.stats.triangles);
  addRocks(scene, terrain, soil);
  // Without the mapped routes the scene is shown without historical boot prints.
  const site=await new T.FileLoader().setResponseType('json')
    .loadAsync(new URL('../data/sites/apollo11/site.json',import.meta.url).href).catch(()=>null);
  const footprints=site ? addFootprints(scene,terrain,site.traverses) : null;
  const crinkle=new T.DataTexture(crinkleNormals(),foilAppearance.textureSize,foilAppearance.textureSize);
  crinkle.wrapS=crinkle.wrapT=T.RepeatWrapping;
  crinkle.magFilter=T.LinearFilter; crinkle.minFilter=T.LinearMipmapLinearFilter;
  crinkle.generateMipmaps=true; crinkle.needsUpdate=true;
  const blanketLook={users:[],material:{normalMap:crinkle,normalScale:new T.Vector2(foilAppearance.normalScale,foilAppearance.normalScale),
    envMap:makeFoilEnvironment(T,renderer),metalness:foilAppearance.metalness,roughness:foilAppearance.roughness}};
  const skin=panelTextures();
  const skinMap=data=>{
    const texture=new T.DataTexture(data,panelAppearance.textureSize,panelAppearance.textureSize);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.magFilter=T.LinearFilter; texture.minFilter=T.LinearMipmapLinearFilter;
    texture.generateMipmaps=true; texture.anisotropy=ortho.anisotropy; texture.needsUpdate=true;
    return texture;
  };
  // The skin is faceted: flat shading keeps the model's faces distinct.
  const panelLook={map:skinMap(skin.tone),normalMap:skinMap(skin.normal),flatShading:true,
    metalness:panelAppearance.metalness,roughness:panelAppearance.roughness,
    envMap:blanketLook.material.envMap};
  seatEagle(eagle.scene, terrain, foil, blanketLook, panelLook);
  seatEagle(completeEagle.scene, terrain, foil, blanketLook, panelLook, true);
  const drapeMaterial=new T.MeshStandardMaterial({color:drapeAppearance.colour,roughness:drapeAppearance.roughness,
    metalness:drapeAppearance.metalness,flatShading:true,side:T.DoubleSide});
  for(const model of [eagle.scene,completeEagle.scene]) for(const placed of eagleDrapes) {
    const {positions,uvs}=drapeVertices({...drapeAppearance,...placed});
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));
    geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));
    geometry.computeVertexNormals();
    const drape=new T.Mesh(geometry,drapeMaterial);
    drape.name='eagle-drape'; drape.castShadow=drape.receiveShadow=true;
    model.add(drape);
  }
  const lander = new T.Group();
  lander.name='eagle-descent';
  completeEagle.scene.name='eagle-landed';
  const deck=exposedDeck(foil);
  lander.add(eagle.scene, deck);
  scene.add(lander,completeEagle.scene);
  const inspector=makeArtifactInspector({equipmentManifest,hasselbladManifest,eagleModel:lander});
  const setMarker=makeSiteMarker(scene,terrain);
  let equipment=null;
  if(artifactRegistry && equipmentManifest) {
    try { equipment=makeEquipment(terrain,artifactRegistry,equipmentManifest); scene.add(equipment.group); }
    catch { equipment=null; }
  }
  canvas.dataset.equipmentAvailability=equipment?'ready':'unavailable';
  canvas.dataset.equipmentVisible='';
  canvas.dataset.flagGeometry='unresolved';
  const bounce = new T.HemisphereLight(0xbdb9ad,0xb4aaaa);
  const secondary = new T.DirectionalLight();
  scene.add(bounce,secondary,secondary.target);
  const sun = new T.DirectionalLight(0xfffaf0, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(Math.min(2048, renderer.capabilities.maxTextureSize));
  sun.shadow.bias = -.00012;
  sun.shadow.normalBias = .018;
  scene.add(sun, sun.target);
  const eclipseTint=new T.Color(0xff5934);
  const shadowCenter = new T.Vector2(Infinity, Infinity);
  const forward = new T.Vector3();
  let visitorFov=51;
  let gain,lastRay,lastSpan,lastEarthKey,evidenceChanged=false,referencePoint=null;
  let equipmentState={visibleIds:[],flagGeometry:'unresolved'};
  function refreshMarker() {
    setMarker(referencePoint,{compact:equipmentState.visibleIds.includes(referencePoint?.id)});
  }
  function setReferencePoint(point) {
    referencePoint=point;
    refreshMarker();
    canvas.dataset.referenceFeature=point?.id || '';
    evidenceChanged=true;
  }
  function setArtifactStates(states) {
    if(!equipment) return equipmentState;
    if(!states) {
      equipment.group.visible=false;
      canvas.dataset.equipmentAvailability='unavailable';
      equipmentState={visibleIds:[],flagGeometry:'unresolved'};
      evidenceChanged=true;
    } else {
      evidenceChanged ||= !equipment.group.visible;
      equipment.group.visible=true;
      canvas.dataset.equipmentAvailability='ready';
      equipmentState=equipment.update(states);
      evidenceChanged ||= equipmentState.changed;
    }
    canvas.dataset.equipmentVisible=[...equipmentState.visibleIds].sort().join(',');
    canvas.dataset.flagGeometry=equipmentState.flagGeometry;
    refreshMarker();
    return equipmentState;
  }
  function setEvidence({experiment=false,orbitalImagery=true}={}) {
    tracks.setEnabled(experiment);
    // Sandbox marks replace the historical record.
    footprints?.setVisible(!experiment);
    surface.material.userData.imageryEnabled.value=orbitalImagery;
    evidenceChanged=true;
  }
  function adapt(sky,elapsed) {
    if(displayScale!=='off' && gain!==undefined) return false;
    const next=adaptGain(gain,sky.gain,elapsed);
    const changed=next!==gain;
    gain=next;
    return changed;
  }
  function draw(view, sky) {
    const geometry=eagleGeometryFor(sky.eagleState);
    const landerChanged=canvas.dataset.eagleGeometry!==geometry;
    canvas.dataset.eagleGeometry=geometry;
    lander.visible=geometry==='descent';
    completeEagle.scene.visible=geometry==='landed';
    // Historical transitions can occur while the reference scene is drawn.
    // Keep their shadow invalidation until the next surface render.
    evidenceChanged ||= landerChanged;
    // The reflected ground is only as bright as the sunlight on it.
    const reflected=sky.sunlight*gain*Math.min(1,Math.max(0,sky.bodies.Sun.direction[1])*4);
    for(const material of blanketLook.users) material.envMapIntensity=reflected;
    canvas.dataset.displayGain=String(gain);
    if(inspector.draw(renderer,renderSurface)) return;
    const ground = terrain.ground(view.x, view.z);
    const span = Math.max(34, view.height * 2);
    const solar=sky.sunlight*gain, terrestrial=(sky.earthlight+sky.refracted)*gain;
    const earthKey=terrestrial>solar;
    const {Sun,Earth}=sky.bodies;
    const ray=(earthKey?Earth:Sun).direction;
    sun.intensity=2.5*Math.max(solar,terrestrial);
    secondary.intensity=2.5*Math.min(solar,terrestrial);
    bounce.intensity=.22*(solar*Math.max(0,Sun.direction[1])+terrestrial*Math.max(0,Earth.direction[1]));
    sun.color.setHex(earthKey ? 0xc6d8ff : 0xfffaf0);
    secondary.color.setHex(earthKey ? 0xfffaf0 : 0xc6d8ff);
    const earthColor=earthKey?sun.color:secondary.color;
    earthColor.lerp(eclipseTint,sky.refracted/Math.max(1e-14,sky.earthlight+sky.refracted));
    // Keep the depth map while the shadow direction moves less than ~0.08 degrees.
    const soilChanged=tracks.prepare(view);
    surfaceClasts.setSun(...Sun.direction);
    if(footprints) {
      footprints.setSun(...Sun.direction);
      footprints.setTime(sky.utcMs);
      // Centre the smoothed set a little ahead of the camera.
      const {frames,count,set,boxes}=surface.material.userData.prints;
      const x=view.x+1.5*Math.sin(view.heading), z=view.z-1.5*Math.cos(view.heading);
      const nearest=footprints.nearest(x,z,frames.value);
      count.value=nearest.count;
      printBounds(frames.value,nearest.count,boxes.value,Math.sqrt(.06));
      set.value.set(x,z,nearest.radius,nearest.reach);
      canvas.dataset.footprintsVisible=String(footprints.stats.visible);
    }
    surfaceClasts.prepare(view,{terrainChanged:soilChanged||evidenceChanged});
    middleClasts?.setSun(...Sun.direction);
    middleClasts?.prepare(view,{terrainChanged:soilChanged||evidenceChanged});
    canvas.dataset.surfaceClastsVisible=String(surfaceClasts.stats.visible);
    const refresh = evidenceChanged || landerChanged || soilChanged || lastEarthKey!==earthKey || Math.abs(span-lastSpan)>span*.1 ||
      Math.hypot(view.x-shadowCenter.x,view.z-shadowCenter.y)>span*.25 ||
      Math.hypot(ray[0]-lastRay[0],ray[1]-lastRay[1],ray[2]-lastRay[2])>.0014;
    if(refresh) {
      shadowCenter.set(view.x, view.z);
      lastRay=ray; lastSpan=span; lastEarthKey=earthKey;
      const distance = 2*span + 120;
      sun.target.position.set(view.x, ground, view.z);
      secondary.target.position.copy(sun.target.position);
      sun.position.fromArray((earthKey ? Earth : Sun).direction).multiplyScalar(distance).add(sun.target.position);
      secondary.position.fromArray((earthKey ? Sun : Earth).direction).multiplyScalar(distance).add(secondary.target.position);
      Object.assign(sun.shadow.camera, {left: -span, right: span, top: span, bottom: -span,
        near: 1, far: distance*2});
      sun.shadow.camera.updateProjectionMatrix();

    }
    camera.position.set(view.x, ground + view.height, view.z);
    camera.rotation.set(view.pitch, -view.heading, 0, 'YXZ');
    // A photographic pose may fix the lens field of view; visitor views use the
    // viewport-fitted one set by resize().
    const fov=view.verticalFovDeg||visitorFov;
    if (camera.zoom !== view.zoom || camera.fov !== fov) { camera.zoom=view.zoom; camera.fov=fov; camera.updateProjectionMatrix(); }
    renderer.clear();
    drawSky(renderer,camera,sky,view.height,visibilityForGain(gain));
    renderer.clearDepth();
    renderer.shadowMap.needsUpdate = refresh;
    // Exposure applies to everything lit in the surface scene, not to the sky.
    const exposure=displayScale!=='off' || earthKey ? 1 : cameraExposure(Sun.direction,
      camera.getWorldDirection(forward).toArray());
    canvas.dataset.cameraExposure=exposure.toFixed(3);
    renderer.toneMappingExposure = exposure;
    renderSurface(scene, camera);
    renderer.toneMappingExposure = 1;
    evidenceChanged=false;
  }
  function resize(w,h) {
    renderer.setSize(w,h,false);
    surfaceClasts.setViewport(h*renderer.getPixelRatio());
    middleClasts?.setViewport(h*renderer.getPixelRatio());
    inspector.resize(w,h);
    // Keep the original shadow coverage and acne/contact bias. Larger desktop
    // views gain detail without quadrupling the mobile depth-map allocation.
    const coarsePointer=window.matchMedia?.('(pointer: coarse)')?.matches;
    const shadowSize=Math.min(w<700||coarsePointer?2048:4096,renderer.capabilities.maxTextureSize);
    if(sun.shadow.mapSize.x!==shadowSize) {
      sun.shadow.mapSize.setScalar(shadowSize);
      sun.shadow.map?.dispose();
      sun.shadow.map=null;
      evidenceChanged=true;
    }
    canvas.dataset.shadowMapSize=String(shadowSize);
    camera.aspect = w/h;
    // Keep the full landing gear in frame in portrait orientation.
    visitorFov = camera.fov = T.MathUtils.radToDeg(2*Math.atan(Math.tan(51*Math.PI/360)/Math.min(1,camera.aspect)));
    camera.updateProjectionMatrix();
  }
  return {draw, adapt, resize, setDisplayScale, displayComparisonSupported, setEvidence, setReferencePoint, setArtifactStates, inspector, tracks, gravity:body.parameters.surface_gravity.value, ortho: ortho.image, regional: regional.image};
}
