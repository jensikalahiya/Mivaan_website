import { Canvas, useLoader } from "@react-three/fiber";
import { Suspense, useMemo } from "react";
import { SRGBColorSpace, TextureLoader } from "three";

const vertex = `varying vec2 disc;
void main(){disc=position.xy;gl_Position=vec4(position.xy,0.,1.);}`;
const fragment = `uniform sampler2D earthFrame;
varying vec2 disc;
void main(){
  float r=dot(disc,disc);
  if(r>1.) discard;
  vec2 uv=vec2((959.+470.*disc.x)/1920.,1.-(539.-470.*disc.y)/1080.);
  vec3 color=texture2D(earthFrame,uv).rgb;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`;

function ArchivePlanet(){
  const texture=useLoader(TextureLoader,"/frames/0003.webp");
  const uniforms=useMemo(()=>{
    texture.colorSpace=SRGBColorSpace;
    return {earthFrame:{value:texture}};
  },[texture]);
  return <mesh frustumCulled={false}><planeGeometry args={[2,2]}/><shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}/></mesh>;
}

/** Reuses the opening scroll frame so the hero and film show the same Earth. */
export function LegacyEarth({ active }: { active: boolean }) {
  return <div className="studio-earth" aria-hidden="true">
    <div className="studio-earth-source" />
    {active && <div className="studio-earth-live"><Canvas orthographic dpr={[1,2]} gl={{alpha:true,antialias:true}} fallback={null}>
      <Suspense fallback={null}><ArchivePlanet/></Suspense>
    </Canvas></div>}
  </div>;
}
