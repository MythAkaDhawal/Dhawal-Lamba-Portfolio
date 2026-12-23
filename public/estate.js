// Right-handed estate coordinates: x across the villa, y toward shore, z up.
function estateMesh() {
  const data = [];
  let seed = 77;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = list => list[Math.floor(random() * list.length)];
  const stone = 0xffedcf, sand = 0xe9c697, cedar = 0xba693c, ink = 0x233535;
  const pane = 0x44646a, brass = 0xe89747, cream = 0xfff1d5;
  const leaf = [0x638045, 0x527044, 0x869345, 0x336653, 0x315545];

  // The last attribute distinguishes solid surfaces, glazing, lamps and water.
  function triangle(a,b,c,color,kind=0) {
    const u = b.map((v,i)=>v-a[i]), v = c.map((n,i)=>n-a[i]);
    const x = u[1]*v[2]-u[2]*v[1], y = u[2]*v[0]-u[0]*v[2], z = u[0]*v[1]-u[1]*v[0];
    const len = Math.hypot(x,y,z);
    if (!len) return;
    const light = (x*.73-y*.32+z*.61)/len;
    for(const p of [a,b,c]) data.push(...p, (color>>16)/255, (color>>8&255)/255, (color&255)/255, light,kind);
  }
  function quad(a,b,c,d,color,kind) {
    triangle(a,b,c,color,kind);
    triangle(a,c,d,color,kind);
  }
  function block(x,y,z,w,d,h,color,kind) {
    const l=x-w/2,r=x+w/2,b=y-d/2,f=y+d/2,t=z+h;
    const base=[[l,b,z],[r,b,z],[r,f,z],[l,f,z]];
    const top=base.map(([a,b])=>[a,b,t]);
    quad(...top,color,kind);
    quad(...base.slice().reverse(),color,kind);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(base[i],base[j],top[j],top[i],color,kind);
    }
  }
  function taper(x,y,z,r,t,h,color,n=9,kind=0) {
    const point=(i,r,z)=>[x+r*Math.cos(2*Math.PI*i/n),y+r*Math.sin(2*Math.PI*i/n),z];
    for(let i=0;i<n;i++) {
      const a=point(i,r,z), b=point(i+1,r,z), c=point(i+1,t,z+h), d=point(i,t,z+h);
      quad(a,b,c,d,color,kind);
      triangle([x,y,z+h],d,c,color,kind);
    }
  }
  function rock(x,y,z,r,color) {
    taper(x,y,z,r*.76,r,.48*r,color,6);
    taper(x,y,z+.48*r,r,.55*r,r*.52,color,6);
  }
  function tree(x,y,h) {
    taper(x,y,0,.034*h,.016*h,h*.75,0x714434,6);
    const hue=pick(leaf);
    for(let i=0;i<4;i++) taper(x,y,h*(.15+i*.158),h*(.205-i*.029),0,h*.4,i===3?0x779249:hue,8);
  }
  // Two sloping shelves of basalt and a strip of grass above the high-water line.
  const rim=[];
  for(let i=0;i<76;i++){
    const a=i*Math.PI/38, f=.97+.052*random();
    const p=(s,z)=>[8.85*s*f*Math.cos(a),7.04*s*f*Math.sin(a),z];
    rim.push([p(.985,0),p(1,-.19),p(1.035,-.69-random()*.48),p(1.08,-1.28)]);
  }
  rim.forEach((row,i)=>{
    const next=rim[(i+1)%rim.length];
    triangle([0,0,0],row[0],next[0],0x80934d);
    for(let j=0;j<3;j++) quad(row[j+1],next[j+1],next[j],row[j],
      j===0?0x718442:pick([0x635847,0x524d45,0x87735b,0x987d62]));
    const [x,y]=row[0];
    if(i%2) rock(x*1.07,y*1.07,-1.29,.27+random()*.62,0x746657);
    if(i%3!==0) rock(x*.94,y*.94,-.09,.22+random()*.35,pick(leaf));
  });
  for(let i=0;i<20;i++) tree(-5+i*.51,-4.2-random()*1.1,2.2+random()*3.6);
  for(let i=0;i<10;i++) tree(-6.15-random()*1.3,-3+i*.53,2.6+random()*2.4);
  tree(5.7,-3.8,4.3);
  tree(6.65,-3.1,3.2);
  tree(7.6,-1.1,3.65);

  // Limestone plinth, boardwalk and infinity edge.
  block(0,-.35,0,10.9,6.95,.46,sand);
  block(0,-.35,.46,11.24,7.25,.12,stone);
  for(let j=0;j<5;j++) block(-2.35,3.4+j*.36,0,2.1,.35,.55-j*.105,stone);
  block(1.86,4.08,0,5.88,2.81,.46,sand);
  block(1.86,4.08,.46,5.99,2.92,.09,stone);
  block(1.86,4.18,.55,5.65,2.72,.035,0x43c0c4,3);
  block(1.86,5.545,.02,5.65,.035,.56,0x2c949c,3);
  for(let i=0;i<32;i++) block(-4.91+i*.31,1.98,.58,.303,1.22,.025,i%4?0xb47546:0xc68952);

  // Open galleries, overhanging roofs and full-height timber sun screens.
  function pavilion(x,y,z,w,d,h) {
    block(x,y-d/2,z,w,.14,h,cedar);
    block(x-w/2,y,z,.16,d,h,sand);
    block(x+w/2,y,z,.12,d,h,pane,1);
    for(let i=0;i<d*5;i++) block(x+w/2+.08,y-d/2+.2*i,z,.16,.064,h,cedar);
    block(x,y+d/2-1.08,z,w-.1,.09,h,pane,1);
    for(let i=0;i<=w;i++) block(x-w/2+i,y+d/2,z,.055,.07,h,ink);
    block(x,y+d/2,z,w,.1,.08,ink);
    block(x,y+d/2,z+h-.18,w,.12,.13,ink);
    block(x,y,z+h,w+1,d+.98,.105,cedar);
    block(x,y,z+h+.105,w+1.12,d+1.04,.22,stone);
    block(x,y,z+h+.325,w+.6,d+.55,.025,sand);
    block(x,y+d/2+.24,z+h-.03,w+.48,.045,.042,0xffcb79,2);
    for(let i=0;i<11;i++) block(x-w/2+.09*i,y+d/2+.08,z,.045,.17,h,cedar);
  }
  pavilion(-.35,-1.21,.58,9,4.2,2.14);
  pavilion(-1.5,-1.41,3.07,6,3.02,1.94);
  block(-3.69,-1.21,5.36,1,1.38,.39,cedar);
  block(-3.69,-1.21,5.75,1.09,1.5,.06,ink);
  // Recessed roof panels and bronze balcony rails.
  for(let i=0;i<4;i++) for(let j=0;j<2;j++){
    const x=-2.36+i*1.03, y=-2.46+j*.87;
    block(x,y,5.36,1,.83,.042,ink);
    for(let k=0;k<4;k++)block(x-.365+.244*k,y,5.402,.226,.745,.014,0x455865);
  }
  for(let i=0;i<=9;i++)block(-4.73+i,1.32,3.07,.032,.032,.58,ink);
  block(-.23,1.32,3.65,9.06,.04,.045,cedar);
  // Studio desk, task lights, books and two monitors.
  block(-1.32,-.45,3.73,3.33,.48,.08,cedar);
  for(const x of [-2.8,.15]) block(x,-.44,3.07,.08,.39,.66,ink);
  for(const x of [-1.85,-.98]){
    block(x,-.45,3.81,.05,.08,.27,ink);
    block(x,-.45,3.94,.82,.08,.51,ink);
    block(x,-.397,3.97,.75,.035,.436,0x8bd5cf,2);
    for(let i=0;i<4;i++) block(x-.11,-.375,4.28-i*.072,.2+random()*.24,.015,.025,0x134354);
  }
  for(const x of [-2.84,.52,2.95]){
    const z=x>2?.58:3.07;
    taper(x,.03,z+1.5,.014,.014,.62,ink);
    taper(x,.03,z+1.42,.14,.06,.13,0xffb947,8,2);
  }
  for(let i=0;i<18;i++) block(-3.8+i*.096,.32,.59,.08,.48,.25+random()*.8,pick([cedar,cream,ink,brass]));
  block(1.15,.29,.58,3.65,.68,.4,cream);
  block(1.15,.04,.95,3.65,.25,.49,sand);
  for(let i=0;i<3;i++)block(.05+i*1.1,.44,.98,.89,.42,.075,cream);

  // Slatted pergola above the campus terrace.
  for(const x of [2.32,4.51])for(const y of [-1.99,.74])block(x,y,3.07,.085,.085,1.5,ink);
  for(let i=0;i<14;i++)block(2.12+i*.2,-.63,4.57,.115,3.27,.12,cedar);
  for(const y of [-1.99,.74])block(3.42,y,4.45,2.7,.1,.12,ink);
  taper(3.4,-.51,3.07,.09,.09,.47,ink);
  taper(3.4,-.51,3.54,.56,.56,.065,stone,16);
  for(const x of [2.53,4.25])block(x,-.51,3.07,.43,.5,.36,sand);
  for(const x of [2.6,3.62]){
    block(x,1.92,.61,.68,1.17,.16,ink);
    block(x,1.92,.77,.68,1.17,.09,cream);
    block(x,1.52,.86,.63,.29,.09,brass);
  }

  // A simple suited stand-in until the portrait model is available.
  for(const x of [.92,1.12])block(x,1.96,.61,.142,.19,.71,ink);
  taper(1.02,1.96,1.31,.181,.248,.6,0x1a262c);
  triangle([.91,2.18,1.91],[1.13,2.18,1.91],[1.02,2.19,1.62],cream);
  for(const x of [.76,1.28])taper(x,1.96,1.29,.065,.092,.56,0x202e33);
  taper(1.02,1.96,1.91,.135,.165,.28,0xc38358);
  taper(1.02,1.96,2.14,.176,.152,.14,0x261f21);

  // Heavy bag and timber training platform.
  for(let i=0;i<15;i++)block(-6.23+i*.166,3.61,0,.161,2.02,.17,cedar);
  block(-5.85,3.48,.17,.105,.105,2.48,ink);
  block(-5.37,3.48,2.59,1.07,.1,.11,ink);
  taper(-4.97,3.48,2.23,.023,.023,.4,ink);
  taper(-4.97,3.48,.67,.253,.265,1.56,0xb53016,16);
  for(const z of [.68,1.93,2.12])taper(-4.97,3.48,z,.269,.269,.09,ink,16);
  // Wall timer and wraps beside the heavy bag.
  block(-5.87,3.55,1.94,.39,.09,.24,ink);
  for(let i=0;i<3;i++)block(-5.98+i*.11,3.605,2,.065,.02,.115,0xffaf52,2);
  for(let i=0;i<2;i++)taper(-5.67+i*.28,4.12,.17,.11,.114,.15,i?ink:cream);
  // Garden path, stone lanterns and purple orchid sprays.
  for(let i=0;i<9;i++){
    block(6.05+.32*Math.sin(.56*i),-2.32+i*.68,.01,.8,.52,.075,stone);
  }
  for(const [x,y] of [[6.95,-.7],[6.46,2.71],[-3.7,4.63],[-1.12,5.6]]){
    taper(x,y,0,.07,.07,.48,ink);
    taper(x,y,.48,.085,.085,.19,0xffd598,8,2);
    taper(x,y,.67,.118,.115,.044,ink);
  }
  for(let i=0;i<46;i++){
    const x=6.7+random()*.94,y=-1.81+random()*3.98,z=.53+random()*.64;
    rock(x,y,0,.26+random()*.32,pick(leaf));
    taper(x,y,0,.015,.011,z,0x386233,4);
    const bloom=pick([0xab47cf,0xd38adb,0xebafea]);
    for(let j=0;j<5;j++){
      const theta=j*Math.PI*.4;
      const petal=(a,r,h)=>[x+r*Math.cos(a),y+r*Math.sin(a),z+h];
      const core=[x,y,z],tip=petal(theta,.198,.109);
      triangle(core,petal(theta-.58,.132,.064),tip,bloom);
      triangle(core,tip,petal(theta+.58,.132,.064),bloom);
    }
    rock(x,y,z,.072,brass);
  }
  for(let i=0;i<16;i++)rock(-3.63+random()*2.15,5.45+random()*.58,0,.26+random()*.31,pick(leaf));
  tree(5.31,4.05,2.22);
  tree(-6.74,2.35,2.6);
  return new Float32Array(data);
}

// One static shadow pass, then one draw per camera change.
const estateVertex = `
attribute vec3 position;
attribute vec3 color;
attribute vec2 surface;
uniform vec4 camera;
uniform vec2 view;
uniform float sunPass;
varying vec3 tint;
varying vec2 material;
varying vec3 point;
varying vec3 lightSpace;
void main(){
  point=position;
  tint=color;
  material=surface;
  vec2 ground=vec2(dot(point.xy,vec2(view.x,-view.y)),dot(point.xy,view.yx));
  vec2 screen=vec2(ground.x,0.91*point.z-0.42*ground.y);
  lightSpace=vec3(dot(point,vec3(.401,.916,0.))/13.,
                  dot(point,vec3(-.558,.245,.795))/13.,
                  -dot(point,vec3(.73,-.32,.61))/14.);
  vec3 ndc=vec3(camera.xy+camera.zw*screen,-(.91*ground.y+.42*point.z)/16.);
  gl_Position=vec4(mix(ndc,lightSpace,sunPass),1.);
}`;
const estateFragment = `
precision highp float;
varying vec3 tint;
varying vec2 material;
varying vec3 point;
varying vec3 lightSpace;
uniform sampler2D shadow;
uniform float sunPass;
void main(){
  if(sunPass>.5){
    float z=gl_FragCoord.z*255.;
    gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
    return;
  }
  vec3 pos=lightSpace*.5+.5;
  float sun=0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){
    vec2 sampleUV=pos.xy+vec2(float(x),float(y))/1024.;
    vec2 depth=texture2D(shadow,sampleUV).rg;
    sun+=step(pos.z-.00335,depth.x+depth.y/255.)/9.;
  }
  float direct=sun*max(material.x,0.);
  vec3 shade=vec3(.66,.685,.735)+.115*material.x;
  vec3 result=tint*(shade+vec3(.59,.39,.19)*direct);
  if(material.y>.5) {
    float glint=smoothstep(.81,.83,fract(point.x*.52+point.z*.38+point.y*.27));
    result=tint*(.77+.15*sun)+vec3(.13,.13,.10)*glint;
  }
  if(material.y>1.5) result=tint;
  if(material.y>2.5){
    float ripples=sin(point.y*97.+4.*sin(point.x*5.+point.y*22.));
    result=mix(vec3(.07,.45,.51),vec3(.39,.89,.84),.53*sun+.16*material.x+.08*ripples);
    result+=vec3(.25)*smoothstep(.92,1.,ripples);
  }
  gl_FragColor=vec4(result,1.);
}`;

function makeEstate(layer) {
  const gl=layer.getContext('webgl',{alpha:true,antialias:true,depth:true});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,estateVertex],[gl.FRAGMENT_SHADER,estateFragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const mesh=estateMesh();
  const count=mesh.length/8;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
  for(const [name,n,offset] of [['position',3,0],['color',3,12],['surface',2,24]]){
    const id=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,n,gl.FLOAT,false,32,offset);
  }
  const camera=gl.getUniformLocation(program,'camera');
  const view=gl.getUniformLocation(program,'view');
  const pass=gl.getUniformLocation(program,'sunPass');
  const map=gl.createTexture(), target=gl.createFramebuffer(), depth=gl.createRenderbuffer();
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) return null;
  gl.bindTexture(gl.TEXTURE_2D,null);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.DITHER);
  gl.viewport(0,0,1024,1024);
  gl.uniform1f(pass,1);
  gl.clearColor(1,1,1,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES,0,count);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(target);
  gl.deleteRenderbuffer(depth);
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.uniform1f(pass,0);
  gl.clearColor(0,0,0,0);
  if(gl.getError()!==gl.NO_ERROR) return null;
  return (w,h,x,y,s,a)=>{
    const ratio=Math.min(window.devicePixelRatio||1,1.75,Math.sqrt(2600000/(w*h)));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(layer.width!==width || layer.height!==height){
      layer.width=width;
      layer.height=height;
    }
    gl.viewport(0,0,width,height);
    gl.uniform4f(camera,x*2/w-1,1-y*2/h,2*s/w,2*s/h);
    gl.uniform2f(view,Math.cos(a),Math.sin(a));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,count);
    return !gl.isContextLost();
  };
}
