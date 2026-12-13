import * as T from 'three'
import { sites } from './game.ts'

export function sea() {
  const material = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      isles: {
        value: Object.values(sites).map((s) => new T.Vector3(s.x, s.z, s.r)),
      },
    },
    vertexShader: `
 varying vec2 p;
 void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,0.,position.y,1.);}`,
    fragmentShader: `
 varying vec2 p;
 uniform vec3 isles[${Object.keys(sites).length}];
 uniform float time;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n(vec2 x){vec2 i=floor(x),u=fract(x);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){
 float t=time*.28;
 vec2 q=p+vec2(t*.2,0.);
 float v=n(q*1.4)+.52*n(q*3.)+.23*n(q*7.);
 float d=100.;
 for(int i=0;i<${Object.keys(sites).length};i++){vec2 a=p-isles[i].xy;
 d=min(d,length(a*vec2(.95,1.19))-isles[i].z);}
 d+=v*.38-.25;
 float shallow=1.-smoothstep(-.42,1.6,d);
 float outer=smoothstep(8.,19.8,length(p*vec2(.92,1.12)));
 vec3 col=mix(vec3(.064,.335,.398),vec3(.037,.166,.217),outer);
 col+=vec3(.055,.095,.088)*(v-.73)+vec3(.17,.39,.262)*shallow;
 float rip=n(p*vec2(1.9,24.)+vec2(t,-t*.8))*.72+n(p*vec2(.8,12.)-t)*.28;
 col+=vec3(.65,.8,.74)*smoothstep(.76,.92,rip)*(.88-.62*outer);
 col+=.024*(rip-.4);
 float line=abs(fract((d+.035*sin(p.x*4.+t))*2.4-t*.28)-.5);
 col+=vec3(.25,.32,.27)*smoothstep(.44,.5,line)*shallow*smoothstep(.32,.7,rip);
 float contour=abs(fract(d*.85+.07*sin(t+p.x))-.5);
 col+=vec3(.045,.09,.091)*smoothstep(.472,.5,contour)*smoothstep(0.,1.,d);
 col*=.96+.08*n(p*.35-vec2(t*.2,t*.38));
 col+=.014*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
 }`,
    side: T.DoubleSide,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(160, 160), material)
  mesh.frustumCulled = false
  return mesh
}
