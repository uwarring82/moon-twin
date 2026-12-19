// Orthographic lunar globe. The display curve and night fill are illustrative.
// The red channel is base tone. Green and blue carry east and north slopes.
import {basis} from './navigation.mjs';
import {uncovered, radiusKm} from '../explorer/ephemeris.mjs';

const unit=x=>Math.max(0,Math.min(1,x));
const moonRadius=1737.4;

// Only needed close to a lunar eclipse. Sun and Earth vectors are in km,
// expressed in an orthogonal camera frame. Resolve parallax across the disk.
export function eclipse(camera,sky){
  if(sky.fraction<.9997)return null;
  const vector=(p,d)=>{
    const {x,y,z}=camera.project(p);
    return [x*d,y*d,z*d];
  };
  return {sun:vector(sky.sun,sky.sunDistanceKm),earth:vector(sky.earth,sky.earthDistanceKm)};
}
export function transmission({sun,earth},x,y,z){
  const local=v=>[v[0]-x*moonRadius,v[1]-y*moonRadius,v[2]-z*moonRadius];
  const s=local(sun), e=local(earth), ds=Math.hypot(...s), de=Math.hypot(...e);
  const separation=Math.hypot(...s.map((v,i)=>v/ds-e[i]/de));
  return uncovered(Math.asin(radiusKm.Sun/ds),Math.asin(radiusKm.Earth/de),2*Math.asin(separation/2));
}

const fragment=`#version 300 es
precision highp float;
uniform sampler2D ground;
uniform vec3 light, camera, earthKm, sunKm;
uniform vec2 centre;
uniform float radius;
out vec4 pixel;

float visibility(vec3 normal){
  if(earthKm.z==0. && earthKm.x==0. && earthKm.y==0.)return 1.;
  vec3 s=sunKm-1737.4*normal, e=earthKm-1737.4*normal;
  float a=asin(695700./length(s)), b=asin(6378.137/length(e));
  float d=2.*asin(.5*length(normalize(s)-normalize(e)));
  if(d>=a+b)return 1.;
  if(d<=b-a)return 0.;
  float alpha=acos(clamp((d*d+a*a-b*b)/(2.*d*a),-1.,1.));
  float beta =acos(clamp((d*d+b*b-a*a)/(2.*d*b),-1.,1.));
  return clamp(1.-(a*a*alpha+b*b*beta-a*d*sin(alpha))/(3.14159265*a*a),0.,1.);
}

void main(){
  vec2 p=(gl_FragCoord.xy-centre)/radius;
  float r=length(p);
  if(r>1.+.5/radius){pixel=vec4(0.);return;}
  float z=sqrt(max(0.,1.-dot(p,p)));
  vec3 n=vec3(p,z);
  float q=camera.x*z-camera.y*p.y, sl=clamp(camera.x*p.y+camera.y*z,-1.,1.);
  float cl=max(.00001,length(vec2(p.x,q)));
  vec2 uv=vec2(camera.z+atan(p.x,q)/6.28318530718,.5-asin(sl)/3.14159265359);
  vec3 texel=texture(ground,uv).rgb;
  vec2 slope=(texel.gb*255.-128.)/256.;
  float mu=dot(light,n);
  float east=(light.x*q-(camera.x*light.z-camera.y*light.y)*p.x)/cl;
  float north=(camera.x*light.y+camera.y*light.z-mu*sl)/cl;
  vec3 terrain=normalize(vec3(-1.55*slope,1.));
  float incidence=max(0.,dot(terrain,vec3(east,north,mu)));
  float day=clamp(.5+mu*60.,0.,1.)*visibility(n);
  float foil=clamp(.51+.74*p.x-.24*p.y,0.,1.);
  float albedo=max(0.,1.18*texel.r-.115);
  float fill=clamp(1.+slope.x-slope.y,.56,1.44)*(.70+.30*z);
  vec3 night=vec3(34.,43.,58.)*fill;
  vec3 sunlit=(vec3(240.,245.,255.)+foil*vec3(39.,-3.,-43.))*
    ((.12+1.02*pow(incidence,.39))*(.86+.14*z));
  pixel=vec4(mix(night,sunlit,day)*albedo/255.,clamp(.5+(1.-r)*radius,0.,1.));
}`;

// WebGL and Canvas share Earth Twin's projection and filtering convention.
function gpu(gl,map){
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<map.w)throw Error('Insufficient WebGL texture size');
  const program=gl.createProgram();
  function attach(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
    }`);
  attach(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  function allocate(index,name){
    gl.activeTexture(gl.TEXTURE0+index);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.uniform1i(gl.getUniformLocation(program,name),index);
  }
  allocate(0,'ground');
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,map.w,map.h,0,gl.RGBA,gl.UNSIGNED_BYTE,map.bytes);
  gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL map upload failed');
  const loc=name=>gl.getUniformLocation(program,name);
  const centre=loc('centre'), camera=loc('camera'), sun=loc('light'), radius=loc('radius');
  const earthKm=loc('earthKm'), sunKm=loc('sunKm'), zero=[0,0,0];
  return (w,h,R,view,light,event)=>{
    gl.viewport(0,0,w,h);
    gl.uniform2f(centre,w/2,h/2);
    gl.uniform1f(radius,R);
    gl.uniform3f(camera,view.c,view.s,.5+view.lon/360);
    gl.uniform3f(sun,light.x,light.y,light.z);
    gl.uniform3fv(earthKm,event?.earth??zero);
    gl.uniform3fv(sunKm,event?.sun??zero);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}

// Match the GPU's linear filtering between texel centres. Longitude
// repeats at the date line and latitude stops at the last polar row.
function sample(bytes,w,h,u,v,out){
  const x=u*w-.5, y=Math.max(0,Math.min(h-1,v*h-.5));
  const i=Math.floor(x), j=Math.floor(y), fx=x-i, fy=y-j;
  const left=i<0?w-1:i, right=i+1===w?0:i+1;
  const a=4*(j*w+left), b=4*(j*w+right), stride=j===h-1?0:4*w;
  for(let k=0;k<out.length;k++){
    const top=bytes[a+k]*(1-fx)+bytes[b+k]*fx;
    const bottom=bytes[a+stride+k]*(1-fx)+bytes[b+stride+k]*fx;
    out[k]=top*(1-fy)+bottom*fy;
  }
}

// CPU reference and fallback. Use a smaller backing store while moving.
export function software(ctx,map){
  const {w:W,h:H,bytes}=map;
  const texel=new Float64Array(3);
  return (w,h,R,view,light,event)=>{
    const image=ctx.createImageData(w,h), out=image.data;
    for(let j=0;j<h;j++){
      const y=(h/2-j-.5)/R, half=R*Math.sqrt(Math.max(0,1-y*y));
      for(let i=Math.max(0,Math.ceil(w/2-half-.5));i<Math.min(w,w/2+half-.5);i++){
        const x=(i+.5-w/2)/R, z=Math.sqrt(Math.max(0,1-x*x-y*y));
        const u=(1.5+view.lon/360+Math.atan2(x,view.c*z-view.s*y)/(Math.PI*2))%1;
        const v=.5-Math.asin(Math.max(-1,Math.min(1,view.c*y+view.s*z)))/Math.PI;
        sample(bytes,W,H,u,v,texel);
        const p=(j*w+i)*4;
        const q=view.c*z-view.s*y, sl=view.c*y+view.s*z, cl=Math.max(.00001,Math.sqrt(x*x+q*q));
        const mu=light.x*x+light.y*y+light.z*z;
        const east=(light.x*q-(view.c*light.z-view.s*light.y)*x)/cl;
        const north=(view.c*light.y+view.s*light.z-mu*sl)/cl;
        const a=(texel[1]-128)/256,b=(texel[2]-128)/256;
        const incidence=Math.max(0,(mu-1.55*(a*east+b*north))/Math.sqrt(1+1.55**2*(a*a+b*b)));
        const day=unit(.5+mu*60)*(event?transmission(event,x,y,z):1);
        const foil=unit(.51+.74*x-.24*y), albedo=Math.max(0,1.18*texel[0]/255-.115);
        const fill=Math.max(.56,Math.min(1.44,1+a-b))*(.70+.30*z);
        const night=albedo*(1-day)*fill, lit=albedo*day*(.12+1.02*incidence**.39)*(.86+.14*z);
        out[p]=night*34+lit*(240+39*foil);
        out[p+1]=night*43+lit*(245-3*foil);
        out[p+2]=night*58+lit*(255-43*foil);
        out[p+3]=255;
      }
    }
    ctx.putImageData(image,0,0);
  };
}

export async function renderer(canvas,redraw){
  const image=new Image();
  image.src=new URL('./moon-globe.jpg',import.meta.url);
  await image.decode();
  const scratch=document.createElement('canvas');
  const w=scratch.width=image.naturalWidth,h=scratch.height=image.naturalHeight;
  const ctx=scratch.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const map={w,h,bytes:ctx.getImageData(0,0,w,h).data};
  scratch.width=scratch.height=1;
  // A separate canvas allows fallback even after WebGL context acquisition.
  const layer=document.createElement('canvas');
  const gl=layer.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false});
  const cpu=software(canvas.getContext('2d'),map);
  let draw=cpu;
  function enable(){
    try{
      draw=gpu(gl,map);
      canvas.before(layer);
      canvas.classList.add('overlay');
    }catch{
      draw=cpu;
      layer.remove();
      canvas.classList.remove('overlay');
    }
    redraw();
  }
  if(gl){
    layer.setAttribute('aria-hidden','true');
    layer.className='gpu';
    layer.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      draw=cpu;
      canvas.classList.remove('overlay');
      redraw();
    });
    layer.addEventListener('webglcontextrestored',enable);
    enable();
  }
  return (view,radius,sky,moving)=>{
    const target=draw===cpu?canvas:layer;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const maxPixels=draw!==cpu?4600000:moving?140000:1350000;
    const scale=Math.min(devicePixelRatio||1,Math.sqrt(maxPixels/(width*height)),4096/Math.max(width,height));
    const w=Math.round(width*scale), h=Math.round(height*scale);
    if(target.width!==w)target.width=w;
    if(target.height!==h)target.height=h;
    const camera=basis(view.lat,view.lon);
    draw(w,h,radius*scale*view.zoom,camera,camera.project(sky.sun),eclipse(camera,sky));
  };
}
