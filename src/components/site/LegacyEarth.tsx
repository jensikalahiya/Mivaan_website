import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Suspense, useMemo, useRef, type RefObject } from "react";
import { MathUtils, RepeatWrapping, SRGBColorSpace, TextureLoader, type ShaderMaterial } from "three";

const vertex = `varying vec2 disc;
void main(){disc=position.xy;gl_Position=vec4(position.xy,0.,1.);}`;
const fragment = `uniform sampler2D earthFrame;
uniform sampler2D world;
uniform sampler2D clouds;
uniform float yaw;
uniform float archiveMix;
varying vec2 disc;
void main(){
  float r=dot(disc,disc);
  if(r>1.) discard;
  float z=sqrt(max(0.,1.-r));
  float sx=disc.x*cos(yaw)+z*sin(yaw);
  float sz=z*cos(yaw)-disc.x*sin(yaw);
  vec3 n=vec3(sx,disc.y,sz);
  // The archive supplies the visible hemisphere; the existing complete
  // world texture supplies the reverse side of the rotating globe.
  float tilt=radians(21.1983407);
  vec3 axis=vec3(0.,cos(tilt),sin(tilt));
  float lat=asin(clamp(dot(n,axis),-1.,1.));
  float lon=atan(n.x,n.z*cos(tilt)-n.y*sin(tilt))+radians(72.7713389);
  vec2 worldUV=vec2(.5+lon/6.2831853,.5+lat/3.14159265);
  vec2 gx=dFdx(worldUV),gy=dFdy(worldUV);
  gx.x-=round(gx.x); gy.x-=round(gy.x);
  vec3 surface=textureGrad(world,worldUV,gx,gy).rgb;
  vec4 cloud=textureGrad(clouds,worldUV,gx,gy);
  surface=mix(surface,vec3(.77,.81,.86),cloud.r*cloud.a*.72);
  float day=smoothstep(-.24,.72,dot(vec3(disc,z),normalize(vec3(-.62,.66,.93))));
  surface*=.19+.94*day;
  vec2 uv=vec2((959.+470.*sx)/1920.,1.-(539.-470.*disc.y)/1080.);
  vec3 archive=texture2D(earthFrame,uv).rgb;
  // Crossfade the complete disc only when it is facing the footage.
  // Never stitch two different textures across the visible hemisphere.
  vec3 color=mix(surface,archive,archiveMix);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`;

function ArchivePlanet({progress,reducedMotion}:{progress:RefObject<number>;reducedMotion:boolean}){
  const [texture,world,clouds]=useLoader(TextureLoader,["/frames/0001.jpg","/textures/earth.jpg","/textures/clouds.png"]);
  const uniforms=useMemo(()=>{
    texture.colorSpace=world.colorSpace=clouds.colorSpace=SRGBColorSpace;
    world.wrapS=clouds.wrapS=RepeatWrapping;
    return {earthFrame:{value:texture},world:{value:world},clouds:{value:clouds},yaw:{value:0},archiveMix:{value:0}};
  },[texture,world,clouds]);
  const material=useRef<ShaderMaterial>(null);
  const phase=useRef(0);
  const approach=useRef<number|null>(null);
  useFrame((_,delta)=>{
    if(!material.current)return;
    const p=progress.current;
    if(reducedMotion){phase.current=0;}
    else if(p<.005){
      approach.current=null;
      phase.current=MathUtils.euclideanModulo(phase.current+Math.min(delta,.1)*.48,Math.PI*2);
    }else{
      if(approach.current===null)approach.current=MathUtils.euclideanModulo(phase.current+Math.PI,Math.PI*2)-Math.PI;
      phase.current=approach.current*(1-MathUtils.smoothstep(p,.005,.09));
    }
    material.current.uniforms.yaw.value=phase.current;
    material.current.uniforms.archiveMix.value=MathUtils.smoothstep(p,.065,.09);
  });
  return <mesh frustumCulled={false}><planeGeometry args={[2,2]}/><shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}/></mesh>;
}

/** Same archive image, reprojected around the globe's vertical axis. */
export function LegacyEarth({ progress, active, reducedMotion }: { progress: RefObject<number>; active: boolean; reducedMotion: boolean }) {
  return <div className="studio-earth" aria-hidden="true">
    <div className="studio-earth-source" />
    {!reducedMotion && active && <div className="studio-earth-live"><Canvas orthographic dpr={[1,2]} gl={{alpha:true,antialias:true}} fallback={null}>
      <Suspense fallback={null}><ArchivePlanet progress={progress} reducedMotion={reducedMotion}/></Suspense>
    </Canvas></div>}
  </div>;
}
