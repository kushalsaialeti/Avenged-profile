// Analytic studio lighting: long white soft boxes, a cool ceiling and
// warm rim light. No environment download or postprocessing frame buffers.
export const coachVertex = /* glsl */ `
  attribute vec4 color;
  varying vec3 normalV;
  varying vec3 positionV;
  varying vec4 paint;
  void main() {
    vec4 p = modelViewMatrix * vec4(position,1.);
    normalV = normalize(normalMatrix * normal);
    positionV = p.xyz;
    paint = color;
    gl_Position = projectionMatrix * p;
  }
`;

export const coachFragment = /* glsl */ `
  varying vec3 normalV;
  varying vec3 positionV;
  varying vec4 paint;
  uniform float lights;
  float boxLight(float x, float width, float softness) {
    return 1. - smoothstep(width,width+softness,abs(x));
  }
  void main(){
    vec3 n = normalize(normalV);
    vec3 v = normalize(vec3(-positionV.xy * .00045, 1.));
    if(dot(n,v)<0.) n = -n;
    vec3 r = reflect(-v,n);
    float edge = pow(clamp(1.-dot(n,v),0.,1.), 3.6);
    float finish = paint.a;
    float polished = smoothstep(.025,.5,finish);
    float gloss = smoothstep(.32,.78,finish);
    float rough = mix(.21,.025,polished);
    float reflected = r.y+.00022*positionV.x;
    float ceiling = boxLight(reflected-.76,.085,rough+.09);
    float band = boxLight(reflected-.36+.19*r.x,.023,rough)*smoothstep(-.52,.4,r.z);
    float streak = boxLight(r.x+.87-.12*r.y,.045,rough)*smoothstep(-.58,.42,r.y);
    float key = max(0.,dot(n,vec3(.38,.82,.42)));
    float fill = max(0.,dot(n,vec3(-.78,.38,.49)));
    float up = .5+.5*n.y;
    vec3 base = paint.rgb;
    vec3 lit = base*(.26+.55*up+.42*key+.14*fill);
    lit += base * vec3(.41,.21,.04) * pow(key,5.);
    float shine = .075 + .15*gloss + .4*edge;
    vec3 sky = mix(vec3(.023,.018,.025), vec3(.26,.31,.4),smoothstep(-.27,.74,r.y));
    vec3 env = sky + vec3(.91,.945,1.)*(1.72*ceiling+1.1*band+1.9*streak);
    env += vec3(.98,.43,.16)*boxLight(reflected+.64,.015,rough)*.72;
    if(finish > .76 && finish < .89) {
      // Tinted glass reflects the soft boxes at grazing angles.
      float line = boxLight(reflected+.46*r.x-.62,.035,.05);
      lit=base*.38+env*(.13+.42*edge)+vec3(.022,.054,.084)*up+vec3(.14,.16,.21)*line;
    } else {
      lit+=env*shine*polished;
      lit+=vec3(.95,.95,1.)*pow(max(dot(r,normalize(vec3(.7,.37,.62))),0.),60.)*polished;
      lit+=vec3(.84,.76,.68)*edge*(.06+.29*polished);
    }
    if(finish>.9) lit=mix(base*.54,base*1.5, .28+.72*lights);
    gl_FragColor=vec4(lit,1.);
  }
`;

// Soft clouds use a tileable two-channel noise field. Only the fragments
// inside the expanding jet need to evaluate the higher frequencies.
export const smokeVertex = /* glsl */ `
  varying vec2 tex;
  void main(){
    tex=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }
`;
export const smokeFragment = /* glsl */ `
  varying vec2 tex;
  uniform sampler2D field;
  uniform vec2 extent;
  uniform vec2 outlet;
  uniform vec2 lamp;
  uniform vec2 tail;
  uniform float time;
  uniform float lights;
  vec2 noise(vec2 p) { return texture2D(field,p/128.).rg-.5; }
  float glow(vec2 p,vec2 s) {
    vec2 d=p/s;
    return 1./(1.+dot(d,d));
  }
  void main(){
    vec2 p=(tex-.5)*extent;
    vec2 q=p-lamp;
    float flash=lights*(glow(q,vec2(46.,19.))*.65+glow(q,vec2(122.,1.4))*.63+glow(q,vec2(11.,7.)));
    float rear=lights*glow(p-tail,vec2(27.,6.))*.54;
    float t = (time-.572)*7.6;
    // Pull the stream to the left of the moving exhaust, then sweep it
    // over the lens as the car accelerates through the frame.
    vec2 d=outlet-p;
    float lengthX=max(0.,d.x);
    float expand=smoothstep(.665,.806,time);
    float wind=28.*t*t;
    float radius=13.+.285*lengthX;
    float center=-.10*lengthX-.00023*lengthX*lengthX;
    float pulse=.5+.5*sin(16.*t-lengthX*.043);
    float jet=clamp((t*340.-lengthX+24.)/52.,0.,1.)*smoothstep(-8.,10.,d.x);
    jet*=(1.-smoothstep(.672,.762,time))*(1.-smoothstep(225.,620.,lengthX));
    float dist=abs(d.y-center)/radius;
    vec2 screen=tex-.5;
    float front=expand*1.73 - .17 - length((screen-vec2(-.45,.03))*vec2(1.,.83));
    float dry=1.-smoothstep(.79,.995,time);
    float alpha=0.;
    vec3 rgb=vec3(0.);
    if((jet>.001 && dist<2.7) || (front>-.32 && expand>.001 && dry>.001)){
      float wave=smoothstep(.646,.833,time);
      // Expand the same moving field around the tailpipe, so the jet
      // remains continuous as the camera enters the smoke.
      vec2 flow=(p+vec2(328.,44.))*mix(.018,6.8/max(extent.x,extent.y),wave)
                  +vec2(1.62*t+.002*wind,-.68*t);
      vec2 warp=noise(flow*.92+vec2(-.52*t,.18*t));
      vec2 st=flow+.91*warp+noise(flow*1.84-vec2(.33*t,.28*t))*.55;
      st+=noise(st*3.15+vec2(.22*t,0.))*.31;
      vec2 rough=noise(st*2.5)+.56*noise(st*5.7+vec2(.17*t,0.))+.32*noise(st*12.5)+.18*noise(st*27.)+.095*noise(st*51.);
      float vapor=rough.r+.63*warp.y;
      float stream=jet*(1.-smoothstep(.14,1.76,abs((d.y-center)/radius + .74*vapor + warp.x)))*(.58+.21*pulse+.38*rough.g);
      float cover=smoothstep(-.19,.27,front+.27*vapor+.12*warp.x)*smoothstep(0.,.12,expand);
      float mist=smoothstep(-.25,.96,dry+vapor*.38+rough.g*.25)*dry;
      alpha=clamp(max(stream,cover*mist*1.5),0.,.975);
      float luma=.47+.19*rough.g+.11*vapor+.13*warp.y+.085*screen.y;
      rgb=vec3(.94,.97,1.07)*luma+vec3(.18,.066,.008)*(1.-wave)*jet;
    }
    float a=clamp(alpha+flash+rear,0.,1.);
    if(a<.004)discard;
    gl_FragColor=vec4((rgb*alpha+vec3(1.,.965,.87)*flash+vec3(1.,.16,.06)*rear)/a,a);
  }
`;
