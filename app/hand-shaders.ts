// Joint coordinates are baked into the shared mesh. Bend distal joints first
// so every fingertip follows the parent knuckles as the palm cups and opens.
export const handVertex = /* glsl */ `
  attribute vec4 color;
  uniform vec4 gesture;
  varying vec3 surfaceNormal, local, world;
  varying vec4 details;
  mat2 turn(float a) {
    float c=cos(a), s=sin(a);
    return mat2(c,s,-s,c);
  }
  void main(){
    vec3 p=position/32., n=normal;
    local=p;
    details=color;
    if (color.r<.5) {
      vec3 hinge=color.gba*255.;
      float finger=smoothstep(-74.,65.,p.z);
      // As a hand opens the index finger leads and the pinky follows.
      float curl=gesture.x*(.74+.44*finger)+gesture.w*(finger-.42);
      if(p.x>114.){
        for(int i=2;i>=0;i--){
          float x=hinge[i];
          vec2 joint=vec2(x,i==2 ? 9. : 1.);
          float angle=curl*smoothstep(x-18.,x+18.,p.x)*(i==1?.44:.27);
          mat2 bend=turn(angle);
          p.xy=bend*(p.xy-joint)+joint;
          n.xy=bend*n.xy;
        }
        mat2 fan=turn(gesture.y*(finger-.45)*.38*smoothstep(128.,175.,p.x));
        p.xz=fan*(p.xz-vec2(125.,0.))+vec2(125.,0.);
        n.xz=fan*n.xz;
      }
      float thumb=smoothstep(42.,93.,-p.z)*smoothstep(1.,42.,p.y)*(1.-smoothstep(98.,135.,p.x));
      mat2 joint=turn(thumb*gesture.z);
      p.xy=joint*(p.xy-vec2(44.,14.))+vec2(44.,14.);
      n.xy=joint*n.xy;
    }
    surfaceNormal=normalize(normalMatrix*n);
    vec4 global=modelMatrix*vec4(p*32.,1.);
    world=global.xyz;
    gl_Position=projectionMatrix*viewMatrix*global;
  }
`;

export const handFragment = /* glsl */ `
  varying vec3 surfaceNormal, local, world;
  varying vec4 details;
  uniform vec3 contact;
  uniform float opacity;
  uniform sampler2D field;
  float line(float x,float width) { return 1.-smoothstep(0.,width,abs(x)); }
  void main(){
    vec3 p=local;
    vec3 n=normalize(surfaceNormal);
    if(n.z<0.) n=-n;
    vec3 key=normalize(vec3(.28,.92,.45));
    vec3 halfV=normalize(key+vec3(0.,0.,1.));
    float exposure=clamp(.52+.48*dot(n,key),0.,1.);
    float edge=pow(1.-clamp(n.z,0.,1.),3.);
    float grain=texture2D(field,(p.xy+vec2(-.35,.64)*p.z)*.006).r-.5;
    vec3 result;
    if(details.r>.5){
      float along=(p.x+.5*(p.y+10.))*.76;
      float phi=atan(p.z,p.y+10.-.63*along);
      float rib=cos(52.*phi+.55*sin(along*.11));
      float seam=line(along+35.,2.5)+line(along+72.,3.);
      float weave=.82+.27*grain+.12*sin(along*2.1);
      vec3 wool=vec3(.09,.105,.145);
      if(details.r<.9){
        wool*=.98+.18*rib;
        float thread=line(along+49.,3.)+.58*line(along+55.,1.85);
        wool=mix(wool,vec3(.86,.35,.11),thread);
      }
      result=wool*(.39+1.35*exposure)*weave*(1.-.25*seam)+vec3(.155,.175,.23)*edge*exposure;
    }else{
      // Diffuse wrap, red transmission on the thinner edges, cooler rim
      // light and a narrow highlight on top of the soft palm lighting.
      float pad=smoothstep(-14.,22.,p.y);
      float fingertip=smoothstep(details.a*255.-7.,details.a*255.+27.,p.x);
      float warmth=clamp(.75*pad+.34*fingertip,0.,1.);
      vec3 skin=mix(vec3(.65,.34,.226),vec3(.99,.669,.467),warmth);
      skin+=vec3(.061,-.009,.016)*fingertip;
      float v=p.x+.14*p.z+.08*p.y;
      float wrist=(line(v-1.,3.)+.48*line(v+6.,2.8)+.31*line(v+12.,3.));
      float folds=line(p.x-119.-.0027*p.z*p.z+.27*p.z,3.1)+
        .8*line(p.x-98.+.23*p.z+.005*p.z*p.z,2.9)+
        .68*line(p.x-86.+.38*(p.z+23.)+.009*(p.z+23.)*(p.z+23.),2.6);
      vec3 d=p.x-details.gba*255.+p.y*.1;
      float creases=line(d.x,3.)+line(d.y,2.6)+.63*line(d.z,2.2)+.45*line(d.y-4.,2.);
      float palm=1.-smoothstep(49.,71.,abs(p.z));
      float shade=1.-min(.31,.11*wrist+.145*pad*(palm*folds+.85*creases));
      shade*=.53+.47*smoothstep(-45.,2.,p.x+.52*p.y);
      float ao=1.-details.r*1.53;
      vec2 delta=(world.xy-contact.xy)/vec2(63.,28.);
      float shadow=1.-contact.z*(.68*exp(-dot(delta,delta))+.19*exp(-dot(delta,delta)*.14));
      float spec=pow(max(0.,dot(n,halfV)),23.);
      result=skin*(vec3(.33,.174,.15)+vec3(.83,.90,.92)*exposure*exposure);
      result+=vec3(.14,.103,.072)*spec*(1.+grain*.6);
      result+=edge*vec3(.29,.162,.076)*(.38+.62*exposure);
      result+=vec3(.074,.094,.16)*pow(max(0.,dot(n,normalize(vec3(-.1,-.8,.4)))),4.);
      result*=shade*ao*shadow*(1.+.064*grain);
    }
    gl_FragColor=vec4(result,opacity*smoothstep(-328.,-122.,p.x));
  }
`;
