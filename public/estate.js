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
    const light = kind>=4 ? (x*.48+y*.72+z*.5)/len : (x*.73-y*.32+z*.61)/len;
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
  // Irregular limestone shelves and clusters of leaves on the shoreline.
  function rock(x,y,z,r,color) {
    const count=7, rings=[];
    const green=leaf.includes(color);
    const radii=Array.from({length:count},()=>.68+.46*random());
    for(const [height,width] of [[0,.72],[.39,1],[.84,.78],[1.05,.26]]){
      const ring=radii.map((k,i)=>{
        const a=i*Math.PI*2/count+height*.22;
        return [x+Math.cos(a)*r*width*k,y+Math.sin(a)*r*width*k,z+r*(height+random()*.15)];
      });
      if(rings.length){
        const old=rings[rings.length-1];
        ring.forEach((p,i)=>{
          const j=(i+1)%count;
          quad(old[i],old[j],ring[j],p,color,green?-.5:0);
        });
      }
      rings.push(ring);
    }
    const top=rings[3];
    top.forEach((p,i)=>triangle(p,top[(i+1)%count],[x,y,z+r*1.17],color,green?-.5:0));
  }
  function tree(x,y,h) {
    taper(x,y,0,.026*h,.005*h,h*.96,0x593b28,8);
    const phase=random()*6.28;
    for(let j=0;j<17;j++){
      const level=j/17,z=h*(.22+.74*level);
      const radius=h*(.216-.178*level)*(.85+.24*random());
      const n=15,ring=[],upper=[];
      for(let i=0;i<n;i++){
        const a=i*6.283185/n+j*2.4+phase;
        const r=radius*(.65+.55*random());
        ring.push([x+r*Math.cos(a),y+r*Math.sin(a),z+h*(random()-.66)*.068]);
        upper.push([x+.51*r*Math.cos(a+.15),y+.51*r*Math.sin(a+.15),z+.042*h]);
      }
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        const hue=pick([0x214934,0x375d3a,0x537442,0x2b5034,0x33583e]);
        triangle(ring[i],ring[k],upper[i],hue,-1);
        triangle(upper[i],ring[k],upper[k],hue,-1);
        triangle(upper[i],upper[k],[x,y,z+.119*h],hue,-1);
      }
    }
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
    for(let i=0;i<=w;i++) if(z<3||i!==3) block(x-w/2+i,y+d/2,z,.055,.07,h,ink);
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

  // Desk chair and keyboard. Leave the centre bay open to the balcony.
  taper(-1.42,.385,3.07,.205,.205,.038,ink);
  taper(-1.42,.385,3.1,.046,.046,.37,ink);
  block(-1.42,.385,3.47,.53,.44,.075,ink);
  block(-1.42,.61,3.52,.5,.064,.57,0x38413e);
  block(-1.42,-.241,3.81,.48,.139,.016,ink);
  for(let i=0;i<4;i++)block(-1.42,-.286+i*.03,3.826,.416,.012,.004,0x9daba1);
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

  // Heavy bag and timber training platform.
  for(let i=0;i<20;i++)block(-6.23+i*.166,3.85,0,.161,1.24,.17,cedar);
  block(-5.85,3.48,.17,.105,.105,2.48,ink);
  block(-5.37,3.48,2.59,1.07,.1,.11,ink);
  const bagStart=data.length;
  taper(-4.97,3.48,2.23,.023,.023,.4,ink);
  taper(-4.97,3.48,.67,.253,.265,1.56,0xb53016,16);
  for(const z of [.68,1.93,2.12])taper(-4.97,3.48,z,.269,.269,.09,ink,16);
  for(let k=bagStart+7;k<data.length;k+=8)data[k]=3.25;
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
  // Treads, glass-edge lighting and outdoor furniture details.
  for(let i=0;i<5;i++)block(-2.35,3.58+i*.36,.525-i*.105,1.92,.018,.016,0xffc686,2);
  block(0,-.35,.44,11.13,7.19,.032,0xf5bd77,2);
  for(const x of [2.6,3.62]){
    for(let i=0;i<9;i++)block(x,1.7+i*.083,.865,.645,.012,.004,0xd6b690);
    for(const sign of [-1,1])block(x+sign*.31,1.98,.875,.039,1,.043,cedar);
  }
  for(let i=0;i<25;i++){
    const x=-4.6+i*.375;
    block(x,1.282,2.708,.031,.04,.031,0xffdfa1,2);
  }
  // Loose sedges along the shore, never in the walking path.
  for(let i=0;i<440;i++){
    const a=random()*6.2832,r=.82+random()*.15;
    const x=8.83*r*Math.cos(a),y=6.97*r*Math.sin(a);
    if(x>5.3 && x<6.62 && Math.abs(y)<3)continue;
    for(let j=0;j<6;j++){
      const dx=random()*.23-.115,dy=random()*.23-.115;
      triangle([x+dx-.019,y+dy,0],[x+dx+.019,y+dy,0],
        [x+dx*2,y+dy*2,.12+.29*random()],pick(leaf),-.5);
    }
  }
  // Pendant under the pergola, bollards and the heavy-bag light.
  taper(3.41,-.57,4.16,.015,.015,.46,ink);
  taper(3.41,-.57,4.12,.15,.087,.11,0xffd097,12,2);
  block(-5.55,3.562,2.58,.51,.06,.055,0xffce87,2);
  for(const s of [-1,1]){
    const cx=3.4+s*.87;
    block(cx+s*.21,-.5,3.428,.068,.535,.466,0x915432);
    block(cx,-.5,3.425,.43,.49,.06,0xf5e0b1);
    taper(3.4+s*.28,-.39,3.605,.058,.072,.12,0xf4e1c2,12);
    taper(3.4+s*.28,-.39,3.725,.058,.058,.005,0x6b4132,12);
  }
  // Stitched cushions and contrasting joinery.
  for(const x of [-.13,2.31]){
    block(x,.39,1.036,.45,.214,.417,0xbd6636);
    block(x,.502,1.05,.39,.014,.38,0xe99453);
  }
  for(let j=0;j<6;j++)block(-3.85+.31*j,.46,1.72,.23,.29,.05,cedar);
  for(let j=0;j<16;j++){
    const a=j*.52;
    const x=-2.49+.29*Math.cos(a),y=-.41+.18*Math.sin(a);
    triangle([-2.49,-.41,3.98],[x,y,4.25+random()*.195],[x+.05,y+.04,4.18],pick(leaf),-.5);
  }
  taper(-2.49,-.41,3.8,.091,.139,.23,0xc58350,12);
  for(let i=0;i<4;i++){
    const x=-.83+.037*i;
    block(x,-.65,5.35,.019,1.69,.021,ink);
  }
  const portraitStart=data.length/8;
  buildDhawal(triangle);
  // Share light across matching vertices on the same clothing or skin panel.
  // Colour seams, silhouettes and hard creases stay separate.
  const edges=new Map();
  for(let i=portraitStart*8;i<data.length;i+=8){
    const key=data.slice(i,i+6).join('/')+'/'+data[i+7];
    if(!edges.has(key))edges.set(key,[]);
    edges.get(key).push(i+6);
  }
  for(const group of edges.values()){
    if(group.length<2)continue;
    const l=group.map(i=>data[i]);
    group.forEach((idx,j)=>{
      let n=0,sum=0;
      for(const k of l)if(Math.abs(k-l[j])<.73){n++;sum+=k}
      data[idx]=.12*l[j]+.88*sum/n;
    });
  }
  // Full-screen sky behind the depth-tested world.
  triangle([-1,-1,0],[3,-1,0],[-1,3,0],0,-2);
  return {mesh:new Float32Array(data), portraitStart};
}

// One static shadow pass, then one draw per camera change.
const estateVertex = `
attribute vec3 position;
attribute vec3 color;
attribute vec2 surface;
uniform vec4 camera;
uniform float clockTime;
uniform float reflectionPass;
uniform float portrait;
uniform vec2 view;
uniform float sunPass;
varying vec3 tint;
varying vec2 material;
varying vec3 point;
varying vec3 lightSpace;
// Rig channels share the material tag so the vertex buffer stays compact.
// 4 body, 5/6 legs, 7/8 sleeves, 9 eyes, 10/11 gloves. 3.25 is the bag.
uniform vec4 rootPose; // world foot position and heading
uniform vec4 gait;     // stride, weight, chair blend, guard blend
uniform vec4 gesture;  // breath, eyelids, left and right extensions
uniform float swing;
mat2 bend(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
}
vec3 articulate(vec3 p,float tag){
  float stepAngle=gait.x;
  float moving=gait.y;
  float sit=gait.z;
  float guard=gait.w;
  float lift=gesture.x;
  bool legs=tag==5. || tag==6.;
  bool gloves=tag>=10.;
  bool arms=tag==7. || tag==8. || gloves;
  float side=(tag==5. || tag==7. || tag==10.)?-1.:1.;
  float stride=side*cos(stepAngle)*moving;
  float load=side*sin(stepAngle)*moving;
  float hipDrop=.4*sit+.028*guard+.036*stride*stride;
  if(tag==9.)p.z=mix(p.z,1.659,gesture.y);
  if(legs){
    vec2 hip=vec2(0.,.875);
    vec2 knee=vec2(.005,.47);
    float thigh=.33*stride+.23*max(0.,-load)+1.54*sit+.19*guard*side;
    float flex=.53*max(0.,-load)+1.54*sit+.17*guard;
    float shin=1.-smoothstep(.44,.53,p.z);
    vec2 original=p.yz;
    vec2 bent=knee+bend(-flex)*(p.yz-knee);
    p.yz=hip+bend(thigh)*(mix(original,bent,shin)-hip);
    p.x+=side*guard*.047;
    p.z-=hipDrop;
    // Keep the plant foot near the deck while the other clears it.
    float foot=1.-smoothstep(.08,.45,original.y);
    float heel=hip.y-.405*cos(thigh)-.47*cos(thigh-flex)-hipDrop;
    p.z+=foot*(.085*max(0.,-load)-heel);
    p.z-=foot*(original.x-.026*side)*sin(thigh-flex);
  }else{
    float chest=smoothstep(.9,1.38,p.z);
    p.z+=lift*chest-hipDrop;
    p.y+=lift*.42*chest+.079*sit*chest;
    if(arms){
      float punch=side<0.?gesture.z:gesture.w;
      float work=sit+guard;
      float fore=1.-smoothstep(1.07,1.155,p.z+hipDrop);
      // Bring both hands out of the resting pose before bending the elbows.
      p.x+=side*fore*work*(side<0.?.06:0.);
      p.y-=fore*work*(side<0.?.101:.081);
      vec2 shoulder=vec2(.079*sit,1.392+lift-hipDrop);
      vec2 elbow=shoulder+vec2(.008,-.282);
      float upper=-.235*stride+.62*sit+guard*mix(.26,1.46,punch);
      float lower=sit*1.06+guard*mix(2.29,.18,punch);
      vec2 forearm=elbow+bend(lower)*(p.yz-elbow);
      p.yz=shoulder+bend(upper)*(mix(p.yz,forearm,fore)-shoulder);
      p.x-=side*fore*(.051*sit+.115*guard);
      p.y+=.055*punch;
      p.z+=.023*sit*fore*sin(20.*gait.x+side);
    }
    p.xy=bend(.16*(gesture.z-gesture.w)*chest)*p.xy;
  }
  // Transfer weight to the planted foot and let the head follow the shoulders.
  p.x+=.018*moving*sin(gait.x)*smoothstep(.12,1.05,p.z);
  p.y+=.031*moving*smoothstep(.87,1.62,p.z);
  if(p.z>1.49 && tag<10.){
    p.xy=bend(.041*sin(clockTime*.74)*smoothstep(1.49,1.57,p.z))*p.xy;
  }
  p.xy=bend(-rootPose.w)*p.xy;
  return p+rootPose.xyz;
}
void main(){
  point=position;
  tint=color;
  material=surface;
  if(surface.y<-.1 && surface.y>-1.5){
    float height=max(0.,point.z);
    float wind=sin(clockTime*1.26+point.x*.72+point.y*.41)+.32*sin(3.*clockTime+point.y);
    point.x+=wind*.005*height*height;
    point.y+=cos(clockTime*.83+point.x)*.008*height;
  }
  if(surface.y>=4.){
    point=articulate(position-vec3(1.02,1.96,.607),surface.y);
  }else if(surface.y==3.25){
    point.xz=vec2(-4.97,2.59)+bend(swing)*(point.xz-vec2(-4.97,2.59));
    material.y=0.;
  }
  vec2 ground=vec2(dot(point.xy,vec2(view.x,-view.y)),dot(point.xy,view.yx));
  vec2 screen=vec2(ground.x,0.91*point.z-0.42*ground.y);
  lightSpace=vec3(dot(point,vec3(.401,.916,0.))/13.,
                  dot(point,vec3(-.558,.245,.795))/13.,
                  -dot(point,vec3(.73,-.32,.61))/14.);
  vec3 ndc=vec3(camera.xy+camera.zw*screen,-(.91*ground.y+.42*point.z)/16.);
  if(reflectionPass>.5){
    ndc=vec3(ground.x/11.,(-.91*point.z-.42*ground.y)/8.,-(.91*ground.y-.42*point.z)/16.);
  }
  if(portrait>.5){
    vec3 local=point-vec3(1.02,1.96,.607);
    vec2 p=vec2(dot(local.xy,vec2(view.x,-view.y)),dot(local.xy,view.yx));
    ndc=vec3(camera.xy+camera.zw*vec2(p.x,local.z-.034*p.y),-p.y-.034*local.z);
  }
  gl_Position=vec4(mix(ndc,lightSpace,sunPass),1.);
  if(surface.y< -1.5)gl_Position=vec4(position.xy,.9999,1.);
  if(surface.y>=10. && gait.w<.5)gl_Position=vec4(2.,2.,2.,1.);
}`;
const estateFragment = `
precision highp float;
varying vec3 tint;
varying vec2 material;
varying vec3 point;
varying vec3 lightSpace;
uniform sampler2D shadow;
uniform float dusk;
uniform vec4 rootPose;
uniform float sunPass;
uniform float clockTime;
uniform vec2 view;
uniform vec4 camera;
uniform vec4 climate; // framebuffer width/height, horizon, sunlight x
uniform float reflectionPass;
uniform sampler2D reflection;
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float grain(vec2 p){
  vec2 cell=floor(p),s=fract(p);
  s=s*s*(3.-2.*s);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),s.x),
    mix(hash(cell+vec2(0,1)),hash(cell+vec2(1)),s.x),s.y);
}
float cloud(vec2 q){
  return .54*grain(q)+.27*grain(q*2.17+4.1)+.135*grain(q*4.46-3.7)+.055*grain(q*9.3);
}
vec2 waves(vec2 p){
  vec2 q=p*vec2(1.1,4.7);
  float t=clockTime*.52;
  float v=grain(q*.47+vec2(t,-t*.17));
  float a=grain(q+v*1.68+vec2(-t*.56,t));
  return vec2(a-.5,grain(q*2.61+vec2(v+t,a-t))-.5);
}
vec3 skyAndBay(vec2 uv){
  float aspect=climate.x/climate.y;
  vec2 p=vec2((uv.x-climate.w)*aspect,uv.y-climate.z);
  float h=.154-.23*dusk;
  float sd=length(p-vec2(0.,h));
  float moon=length(p-vec2(.03,.236));
  vec3 horizon=mix(vec3(1.,.703,.455),vec3(.165,.24,.344),dusk);
  vec3 high=mix(vec3(.34,.61,.716),vec3(.018,.038,.11),dusk);
  float t=clockTime;
  if(p.y>0.){
    vec3 sky=mix(horizon,high,1.-exp(-p.y*3.6));
    float haze=cloud(vec2(p.x*3.2+t*.004,p.y*14.)+7.);
    float wisps=smoothstep(.4,.72,haze);
    sky=mix(sky,mix(vec3(1.,.79,.63),vec3(.113,.155,.248),dusk),wisps*.83);
    sky+=vec3(.95,.54,.26)*exp(-sd*8.)*(1.-dusk);
    sky+=vec3(.22,.29,.47)*exp(-moon*12.)*dusk;
    sky=mix(sky,vec3(1.,.98,.843),1.-smoothstep(.035,.037,sd));
    sky+=vec3(.92,.94,1.)*(1.-smoothstep(.017,.018,moon))*dusk;
    vec2 star=p*226.;
    sky+=smoothstep(.9965,1.,hash(floor(star)))*max(0.,1.-length(fract(star)-.5)*3.)*dusk;
    for(int k=0;k<3;k++){
      float band=float(k);
      float x=p.x+band*2.4+view.y*(.07+band*.03);
      float mountain=(.016+.122*cloud(vec2(x*6.,band))+.021*grain(vec2(x*72.,2.)))*(1.-.24*band);
      if(p.y<mountain)sky=mix(sky,mix(vec3(.44,.332,.285),vec3(.052,.092,.149),dusk),.29+band*.185);
    }
    // Separate silhouettes, rooftop mechanical floors and lit office windows.
    for(int k=0;k<2;k++){
      float band=float(k);
      float u=(p.x+view.y*.16)*(57.-band*23.)+band*87.;
      float id=floor(u),rnd=hash(vec2(id,band));
      float height=(.021+.151*pow(rnd,4.))*(1.-band*.18);
      float side=fract(u);
      if(side<.08 || side>.92)height*=.81;
      if(p.y<height){
        vec3 base=mix(vec3(.625,.48,.405),vec3(.063,.103,.16),dusk);
        vec3 city=base*(.82+.16*rnd+.18*step(.68,side));
        vec2 w=vec2(u*6.,p.y*217.);
        float lit=step(.71,hash(floor(w)))*step(.37,fract(w.x))*step(.45,fract(w.y));
        city+=vec3(.83,.56,.23)*lit*(.17+.75*dusk);
        sky=mix(sky,city,.68+.27*band);
      }
    }
    return sky;
  }
  float depth=-p.y;
  vec2 water=vec2(p.x*19.,log(1.+depth*7.)*12.);
  vec2 n=waves(water);
  float ribbon=exp(-abs(p.x-.03*dusk+n.x*.08)/(depth*.14+.009));
  vec3 sea=mix(horizon,mix(vec3(.035,.26,.284),vec3(.009,.059,.098),dusk),1.-exp(-depth*7.));
  sea+=vec3(.11,.145,.164)*(n.x+.4*n.y);
  sea+=mix(vec3(1.,.68,.31),vec3(.32,.52,.72),dusk)*ribbon*(.46+1.65*smoothstep(.05,.36,n.y+n.x));
  // Map the fragment back into the reflected estate's orthographic view.
  vec2 q=(2.*uv-1.-camera.xy)/camera.zw;
  vec2 r=vec2(q.x/22.,(q.y+2.33)/16.)+.5;
  if(min(r.x,r.y)>0. && max(r.x,r.y)<1.){
    vec4 reflected=texture2D(reflection,r+n*vec2(.018,.045));
    float strength=.68*reflected.a;
    sea=mix(sea,reflected.rgb*vec3(.58,.76,.82),strength);
  }
  return sea;
}
void main(){
  if(sunPass>.5){
    float z=gl_FragCoord.z*255.;
    gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
    return;
  }
  if(material.y< -1.5){
    gl_FragColor=vec4(skyAndBay(gl_FragCoord.xy/climate.xy),1.);
    return;
  }
  if(reflectionPass>.5 && material.y>2.5 && material.y<3.5)discard;
  if(material.y>3.5){
    float facing=clamp(material.x,-1.,1.);
    float rim=pow(max(0.,1.-abs(facing)),3.);
    float warm=clamp(facing*.66+.38,0.,1.);
    vec3 result=tint*(vec3(.59,.618,.69)+warm*vec3(.61,.48,.34));
    float fabric=1.-smoothstep(.29,.62,tint.r);
    float detail=grain(point.xz*300.+point.y*133.);
    result+=fabric*(.016*detail+.035*rim);
    result+=vec3(.038,.022,.014)*rim;
    result+=.067*pow(max(0.,facing),20.)*fabric;
    result*=mix(vec3(1.),vec3(.74,.68,.694),dusk);
    gl_FragColor=vec4(result,1.);
    return;
  }
  vec3 pos=lightSpace*.5+.5;
  float sun=0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){
    vec2 sampleUV=pos.xy+vec2(float(x),float(y))/1024.;
    vec2 z=texture2D(shadow,sampleUV).rg;
    sun+=step(pos.z-.00335,z.x+z.y/255.)/9.;
  }
  float direct=sun*max(material.x,0.);
  vec3 shade=vec3(.46,.53,.605)+.13*material.x;
  vec3 base=tint;
  vec2 st=point.xy+vec2(.34,1.23)*point.z;
  float mottling=grain(st*7.)*.6+grain(st*41.)*.4-.5;
  if(material.y<-.1){
    base=mix(tint,vec3(.22,.447,.22),.22);
    base*=.84+.62*mottling+.22*min(point.z/4.,1.);
    direct+=.22*sun;
  }else if(material.y<.5){
    float timber=smoothstep(.19,.29,tint.r-tint.g);
    float wood=grain(vec2(st.x*48.,point.z*1.57+st.y*.66)+mottling*1.8);
    base*=1.+.155*mottling+.23*timber*(wood-.5);
    if(point.z<.005)base*=.84+.49*mottling;
  }
  vec3 result=base*(shade+vec3(.92,.62,.29)*direct);
  float occlusion=1.-.22*exp(-abs(point.z-.594)*8.)*step(.6,point.z);
  result*=occlusion;
  if(material.y>.5 && material.y<1.5){
    float line=fract(point.x*.137+point.z*.42+point.y*.29+view.y*.47);
    vec3 glass=mix(vec3(.07,.167,.194),vec3(.49,.675,.71),line);
    result=mix(glass,vec3(.99,.674,.38),.4*smoothstep(.76,1.,line));
    result*=.77+.23*sun;
  }
  float glow=0.;
  if(dusk>.001){
    float a=length(point-vec3(6.95,-.7,.58));
    float b=length(point-vec3(6.46,2.71,.58));
    float c=length(point-vec3(-3.7,4.63,.58));
    float d=length(point-vec3(-1.12,5.6,.58));
    glow=exp(-1.45*min(min(a,b),min(c,d)));
    glow+=.82*exp(-1.28*length(point-vec3(3.41,-.57,4.14)));
    glow+=.78*exp(-length(point-vec3(-5.55,3.56,2.53)));
    glow+=.46*exp(-1.23*length(vec2(point.y-.24,point.z-1.92)))*step(abs(point.x),4.64);
    glow+=.45*exp(-length(vec2(point.y,point.z-4.3)))*step(abs(point.x+1.5),3.45);
    vec3 night=base*vec3(.193,.268,.376)+vec3(1.,.553,.23)*glow*(.53+base);
    if(material.y==1.) night=mix(vec3(.064,.144,.18),vec3(.95,.54,.24),.33+.3*sin(point.x*5.+point.y));
    night+=vec3(.032,.181,.204)*exp(-abs(point.y-4.02)-abs(point.z-.53))*step(abs(point.x-1.86),3.32);
    result=mix(result,night,dusk);
  }
  if(material.y==2.)result=tint*(1.+.23*dusk);
  if(material.y==3.){
    vec2 n=waves(point.xy*1.8+point.z*vec2(.1,2.));
    vec2 q=vec2(dot(point.xy,vec2(view.x,-view.y)),.91*point.z-.42*dot(point.xy,view.yx));
    vec2 r=vec2(q.x/22.,(q.y-1.065)/16.)+.5;
    vec4 reflected=texture2D(reflection,r+n*vec2(.009,.018));
    vec3 caustic=mix(vec3(.012,.33,.372),vec3(.239,.799,.753),sun*.65+.26*material.x+.21*n.y);
    caustic+=smoothstep(.315,.471,abs(n.x))*.145;
    caustic*=mix(vec3(1.),vec3(.33,.82,1.06),dusk);
    result=mix(caustic,reflected.rgb,.30*reflected.a);
    result+=vec3(.23,.235,.2)*smoothstep(.42,.63,n.y+.46*n.x);
  }
  vec2 deltaXY=point.xy-rootPose.xy;
  float contact=length(deltaXY/vec2(.33,.24));
  if(abs(point.z-rootPose.z)<.075){
    result*=.44+.56*smoothstep(.05,1.2,contact);
    float trail=length(vec2(deltaXY.x+.44,deltaXY.y+deltaXY.x*.44)/vec2(.89,.19));
    result*=1.-.31*(1.-smoothstep(.6,1.2,trail))*(1.-dusk);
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
  const {mesh,portraitStart}=estateMesh();
  const count=mesh.length/8;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
  for(const [name,n,offset] of [['position',3,0],['color',3,12],['surface',2,24]]){
    const id=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,n,gl.FLOAT,false,32,offset);
  }
  const dusk=gl.getUniformLocation(program,'dusk');
  const root=gl.getUniformLocation(program,'rootPose');
  const gait=gl.getUniformLocation(program,'gait');
  const gesture=gl.getUniformLocation(program,'gesture');
  const swing=gl.getUniformLocation(program,'swing');
  const solo=gl.getUniformLocation(program,'portrait');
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
  gl.drawArrays(gl.TRIANGLES,0,portraitStart);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(target);
  gl.deleteRenderbuffer(depth);
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.uniform1f(pass,0);
  gl.clearColor(0,0,0,0);
  if(gl.getError()!==gl.NO_ERROR) return null;
  // Reuse the reflected geometry while the camera is still. The surface
  // normals continue to move every frame without a second full-scene draw.
  const mirror=gl.createTexture(), mirrorTarget=gl.createFramebuffer();
  const mirrorDepth=gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,mirror);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,768,512,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const name of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,name,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorTarget);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,768,512);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return null;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.uniform1i(gl.getUniformLocation(program,'reflection'),1);
  const reflected=gl.getUniformLocation(program,'reflectionPass');
  const clock=gl.getUniformLocation(program,'clockTime');
  const climate=gl.getUniformLocation(program,'climate');
  let oldAngle=-10, oldLight=-1;
  return (w,h,x,y,s,a,portrait=false,pose=estatePose())=>{
    const ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1450000/(w*h)));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(layer.width!==width || layer.height!==height){
      layer.width=width;
      layer.height=height;
    }
    const light=Number(pose.dusk||0);
    gl.uniform1f(dusk,light);
    gl.uniform1f(clock,pose.time||0);
    gl.uniform4f(climate,width,height,w<=800?.443:.571,.865);
    gl.uniform2f(view,Math.cos(a),Math.sin(a));
    if(!portrait && (Math.abs(a-oldAngle)>.035 || Math.abs(light-oldLight)>.125)){
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorTarget);
      gl.uniform1f(reflected,1);
      gl.viewport(0,0,768,512);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,portraitStart);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindTexture(gl.TEXTURE_2D,mirror);
      gl.uniform1f(reflected,0);
      oldAngle=a;oldLight=light;
    }
    gl.viewport(0,0,width,height);
    gl.uniform4fv(root,pose.root);
    gl.uniform4fv(gait,pose.gait);
    gl.uniform4fv(gesture,pose.gesture);
    gl.uniform1f(swing,pose.swing);
    gl.uniform1f(solo,portrait?1:0);
    gl.uniform4f(camera,x*2/w-1,1-y*2/h,2*s/w,2*s/h);
    gl.uniform2f(view,Math.cos(a),Math.sin(a));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const start=portrait?portraitStart:0;
    gl.drawArrays(gl.TRIANGLES,start,count-start-(portrait?3:0));
    return !gl.isContextLost();
  };
}

// Tailored figure. Local cross sections are in centimetres, z up.
// Each row is [height, centre x, centre y, half width, half depth].
function buildDhawal(emit) {
  const coat=0x24252c, trouser=0x1d1e25, satin=0x33343a, shirt=0x16181d;
  const leather=0x17171a, silver=0xc6c1b6, skin=0xbf896d, hair=0x241d1d;
  const rad=Math.PI/180;
  let head=false,part=4;
  function world([x,y,z]){
    const a=head?-.14:0;
    return [1.02+.01*(x*Math.cos(a)+y*Math.sin(a)),
      1.96+.01*(y*Math.cos(a)-x*Math.sin(a)),.607+.01*z];
  }
  function face(c,...pts){
    const p=pts.map(world);
    for(let i=2;i<p.length;i++){
      const [a,b,d]=[p[0],p[i-1],p[i]];
      emit(a,b,d,c,part);
    }
  }
  function join(a,b,c){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face(c,a[i],a[j],b[j],b[i]);
    }
  }
  function loft(c,rows,n=12,power=1){
    const shape=t=>Math.sign(t)*Math.pow(Math.abs(t),power);
    const rings=rows.map(([z,x,y,w,d])=>Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*i/n;
      return [x+w*shape(Math.cos(a)),y+d*shape(Math.sin(a)),z];
    }));
    face(c,...rings[0].slice().reverse());
    for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i],c);
    face(c,...rings[rings.length-1]);
  }
  function oval(c,x,y,z,w,d,h,n=8){
    loft(c,[-.97,-.65,0,.65,.97].map(t=>[z+h*t,x,y,w*Math.sqrt(1-t*t),d*Math.sqrt(1-t*t)]),n);
  }
  // Small inlays on the front plane: watch dial, buckle, buttons and eyes.
  function disc(c,x,y,z,w,h,n=12){
    face(c,...Array.from({length:n},(_,i)=>{
      const a=-i*2*Math.PI/n;
      return [x+w*Math.cos(a),y,z+h*Math.sin(a)];
    }));
  }
  for(const s of [-1,1]){
    part=s<0?5:6;
    const foot=s*12,step=s*2.6;
    loft(0x101017,[[0,foot,step+4,5.6,13],[1.8,foot,step+4,5.7,13.2]],12,.66);
    loft(leather,[[1.8,foot,step+4,5.45,13],[4,foot,step+4,5.45,12.6],
      [5.7,foot,step+2,5.1,10],[9,foot,step-1,4.9,6.5]],12,.77);
    loft(trouser,[[6,foot,step,6.9,7.3],[9,foot,step,7,7.4],
      [12,foot,step-.6,6.6,6.5],[30,s*11.3,step-1,7,7.2],
      [46,s*10.8,step+.5,7.6,7.9],[49,s*10.6,step+.2,7.4,8],
      [53,s*10.3,step+.5,8,8.6],[71,s*9.5,step*.6,9.15,10.5],
      [83,s*9,0,9.4,11],[95,s*8.3,0,8.45,10.7]],12,.82);
    face(0x2c2b32,[foot,step+7.44,9],[s*10.76,step+8.59,46],
      [s*10.76+.44,step+8.53,46],[foot+.26,step+7.46,9]);
  }
  part=4;
  loft(trouser,[[80,0,0,17.7,10.5],[87,0,0,18.4,11.9],[96,0,0,16.9,11.3]],16,.78);
  loft(0x392b27,[[93,0,0,17.65,11.95],[97,0,0,17.2,11.8]],16,.78);
  for(const [w,h,y,c] of [[3.45,2,12.15,silver],[2.93,1.52,12.21,leather]]){
    face(c,[-w,y,95-h],[-w,y,95+h],[w,y,95+h],[w,y,95-h]);
  }
  loft(shirt,[[96.8,0,.6,16.7,11.1],[102,0,.7,17.25,11.45],
    [122,0,1,19.7,12.5],[136,0,.4,21.4,12.6],[143,0,0,21,10],
    [149,0,-1.6,7.9,6.4]],16,.84);
  for(const z of [101,110,119,128])disc(0x47454a,0,12.5+(z-101)*.06,z,.41,.41);
  // Jacket panels wrap around the back, leaving the black shirt open at centre.
  const cuts=[[82,20.8,13,7.6],[86,20.5,13.3,5.8],[100,18.3,12.6,5],
    [111,18.8,13.1,5],[132,23,14.2,6.6],[142,24.5,12.4,7.3],[146,22.2,10,7.4],[149,9,8,6.2]];
  for(const s of [-1,1]){
    const strips=cuts.map(([z,w,d,g])=>[[g,d],[w*.69,d*.9],[w*.92,d*.57],
      [w,0],[w*.93,-d*.57],[w*.67,-d*.9],[0,-d],[0,-d+1],
      [w*.6,-d*.8],[w*.91,-d*.4],[w*.93,0],[w*.87,d*.49],[g,d-1.24]]
      .map(([x,y])=>[s*x,y,z]));
    if(s>0)strips.forEach(r=>r.reverse());
    for(let i=1;i<strips.length;i++)join(strips[i-1],strips[i],coat);
    face(coat,...strips[0].slice().reverse());
    face(coat,...strips[strips.length-1]);
    const flap=(color,...rows)=>face(color,...rows.map(([x,y,z])=>[s*x,y,z]));
    flap(satin,[4.9,13.5,108],[7.01,15,138],[15,13.5,136]);
    flap(satin,[7.01,15,138],[11.7,13.7,139],[15,13.5,136]);
    flap(0x393941,[6.7,9,149],[13.1,12.4,140],[10.8,13.85,140.3],[7.01,15,138]);
    flap(0x17171c,[9,13.05,102],[9,13.15,103.3],[16.8,10.2,102.1],[16.8,10.1,100.9]);
    flap(0x303036,[6.2,8.8,149],[7.1,14.7,135.4],[2.8,13.8,139.5]);
  }
  face(0x141419,[10,14,125],[10,14.1,126],[17,12.7,127],[17,12.6,126]);
  for(const z of [105,113])disc(0x111013,-6.32,13.55,z,.7,.7);
  part=7;
  // Bent right sleeve disappears into the pocket. Left arm shows the watch.
  loft(coat,[[91,-19,10,4.3,4],[95,-21,9.6,4.6,4.6],
    [109,-26,3.2,5.8,6],[112,-26,2,6,6.4],[115,-25.7,1.8,5.9,6],
    [131,-24,0,6.45,7.6],[141,-23,0,6.45,8.3],[145,-22,0,5.8,7],[146,-21,0,3.5,5]]);
  loft(skin,[[85.8,-15,10,2.7,2.55],[89,-17,10.5,3.6,3],[92,-19.2,10,3.7,3.7]]);
  part=8;
  loft(coat,[[89,24,8,4.35,4.7],[92,24.25,7.45,4.5,4.9],
    [109,25.2,.5,5.5,6],[111,25.2,0,5.8,6.32],[114,25,0,5.7,6],
    [135,23,0,6.55,7.8],[142,22.8,0,6.4,8.3],[145,22,0,5.3,7],[146,21,0,3.5,5]]);
  loft(skin,[[72,23.1,9,1.88,2.88],[74,23.8,8.75,2.55,3.9],
    [81,24,8.5,2.85,4.2],[85,24,8.4,2.7,3.4],[90,24,8,3,3.5]]);
  oval(skin,22.4,11.74,79,1.35,1.5,3.4);
  for(let j=0;j<3;j++)disc(silver,25.1,12.88-j*.14,91+j*1.65,.44,.48);
  loft(0x999995,[[85,24,8.4,3.13,3.85],[87.6,24,8.4,3.13,3.85]]);
  loft(leather,[[83.7,24,8.4,2.89,3.64],[84.15,24,8.4,2.89,3.64]]);
  disc(silver,24.5,12.39,86.3,2.21,2.21,20);
  disc(0xf6f1df,24.5,12.45,86.3,1.85,1.85,20);
  face(0x15151a,[24.4,12.51,86.2],[23.4,12.51,87.1],[24.5,12.51,86.5],[25.3,12.51,87.6]);
  for(const s of [-1,1]){
    part=s<0?10:11;
    const x=s<0?-18:24, y=s<0?10:8;
    oval(0xbe3723,x,y,81.2,8,9,12,12);
    loft(0x301d1b,[[87,x,y,6.6,7.3],[93,x,y,6.1,6.5]]);
    oval(0xa1301e,x-s*5,y+4,83,4.4,4.7,6);
  }
  part=4;
  loft(0xb37558,[[138,0,1.1,6,7],[146,0,0,6.2,6.65],[158,0,0,5.5,5.7]]);
  loft(0xb47758,[[133.7,0,12.8,.12,1.14],[139,0,9.4,3.3,4.46],
    [143,0,6.5,4.13,6.12],[147,0,3.22,4.96,6.85],[150.36,0,0,5.71,6.51]]);
  for(const s of [-1,1]){
    face(0x282831,[s*6.2,7,148.93],[s*6.98,14.58,137.76],[s*3.24,13.9,141],[s*4.68,10.27,146.8]);
  }
  head=true;
  // Squared jaw, cheekbones and close-trimmed beard.
  loft(skin,[[155,0,3,4.6,5.8],[157.6,0,1.43,6.75,7.5],[159.6,0,.66,7.24,9.05],
    [162,0,.12,7.72,9.32],[164.2,0,.18,8.18,9.5],
    [166.32,0,0,8,9.37],[168.1,0,.04,8,9.85],
    [172,0,-.15,8.37,9.57],[175,0,-.3,7.6,8.35],[177.8,0,-1,5.9,6.8]],20,.87);
  loft(0x2a2020,[[153.55,0,4.15,3.34,4.6],[154.7,0,3,5.58,6.33],
    [157.2,0,2.18,7.17,7.38],[158.6,0,2.46,7.45,7.18]],20,.85);
  for(const s of [-1,1]){
    oval(skin,s*8.12,.37,163.69,1.57,1.42,2.51);
    oval(0x9d5e4b,s*8.58,1.35,163.77,.71,.57,1.37);
    function detail(c,...rows){
      const pts=rows.map(([x,y,z])=>[x*s,y,z]);
      face(c,...(s===1?pts:pts.reverse()));
    }
    const line=[[2.4,9.66,158.6],[4.2,8.8,159.3],[6.46,6.68,160.55],[7.9,3.44,163.4],[8.17,2.32,166.4]];
    const jaw=[[2.4,9.18,155.7],[4.2,8.33,155.85],[6.46,6.21,156.9],[7.62,3.23,158.1],[7.82,1.9,159.7]];
    for(let j=0;j<4;j++)detail(j%2?0x352524:0x2a2020,jaw[j],line[j],line[j+1],jaw[j+1]);
    detail(hair,[7.76,3.64,162.6],[8.05,3.57,170.1],[8.39,1.37,170.45],[8.18,1.61,163.8]);
    // Almond-shaped eyes, dark iris and thick swept brows.
    part=9;
    const eye=(x,z,offset=0)=>[x,9.87-.144*x-.037*x*x+offset,z];
    detail(0x3a2724,eye(1.2,165.75),eye(2.81,166.52),eye(4.29,166.47),eye(5.43,165.93),eye(3.18,165.38));
    detail(0xf5d9bf,eye(1.34,165.77,.065),eye(2.85,166.27,.11),eye(4.16,166.26,.07),eye(5.12,165.96,.04),eye(3.28,165.4,.08));
    oval(0x362521,s*3.14,9.16,165.91,.61,.31,.566,10);
    disc(0x141419,s*3.12,9.47,165.92,.325,.365);
    disc(0xffe7cb,s*3.12+.115,9.50,166.1,.094,.092,6);
    part=4;
    detail(hair,eye(1.14,167.52,.46),eye(1.34,168.2,.48),eye(4.1,168.61,.51),
      eye(5.12,168.35,.44),eye(6.19,167.58,.21),eye(4.61,167.84,.55));
    detail(0x9f614f,[.01,12.74,162.22],[2,10.45,161.84],[.32,10.3,161.35]);
    detail(0x312223,[0,9.79,160.91],[1.55,9.92,160.58],[3.46,9.28,159.15],[.24,10.28,159.99]);
    detail(hair,[2.51,9.88,159.93],[3.62,9.17,159.28],[3.96,9.09,157.68],[3.18,9.55,158.27]);
  }
  loft(0xc78b68,[[161.49,0,10.32,.81,.91],[162.1,0,10.96,1.6,1.51],
    [162.72,0,10.87,1.25,1.65],[166.84,0,9.47,.82,.53],[167.74,0,9.29,1.12,.53]],10);
  for(const s of [-1,1])oval(0xb17b60,s*1.28,10.04,162.09,.84,.84,.59);
  oval(0x975a47,0,9.69,159.32,2.84,.39,.57,12);
  disc(0x512f29,0,10.11,159.37,2.67,.11,8);
  oval(0xd39073,0,9.85,159.02,2.05,.36,.33);
  oval(0xb27961,0,9.56,157.94,1.89,.25,.56);
  // Tapered sides and irregular swept fringe, built as curved locks.
  loft(hair,[[163.3,0,-5.52,5,3.92],[166.52,0,-4.12,7.96,6.89],
    [170.81,0,-.66,8.82,10.48],[175.2,0,-.22,9.02,10.33],
    [178.71,0,-.46,7.24,8.63],[180.16,0,-.84,4.84,5.41]],16);
  function lock(color,points){
    let last;
    points.forEach(([x,y,z,r],i)=>{
      const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
      const a=Math.atan2(next[2]-prev[2],next[0]-prev[0]);
      const ring=Array.from({length:8},(_,j)=>{
        const t=rad*45*j;
        return [x-r*Math.sin(a)*Math.cos(t),y-r*Math.sin(t),z+r*Math.cos(a)*Math.cos(t)];
      });
      if(last)join(last,ring,color);
      last=ring;
    });
  }
  for(let j=0;j<5;j++){
    const y=8.85-j*2.79,z=173.42+j*.99;
    lock([0x241e1d,0x302828,0x251f1e,0x1b191a,0x302829][j],
      [[6,y-2,z-1,1],[3,y,z+1.85,2.49],[-1,y+1,z+1.91,2.86],
       [-4.6,y+.73,z+.4,2.23],[-7.16,y-.21,z-1.3,1.52],[-8.84,y-1.1,z-.7,.86],[-9.15,y-1.61,z+.45,.06]]);
  }
  lock(0x1b1819,[[7.6,4,171,.36],[5.3,7,173.5,2.2],[1.3,9.14,172.1,1.64],[-1.58,9.95,171.13,.83],[-3.9,10.2,172.1,.065]]);
  lock(0x302725,[[2.2,8,176.5,.24],[5.8,7.15,175,2.53],[7.99,4.55,173.78,1.95],[9.03,1.1,172.5,.53],[8.77,-1.03,171.3,.08]]);
  lock(0x201b1b,[[-2,9,175,1.4],[-4.94,9.8,172.4,1.6],[-7.5,9,171.36,1.1],[-9,8.3,171.92,.55],[-9.26,8.1,172.94,.06]]);
}

// Seconds are measured locally per destination, independent of display refresh.
function estatePose(stop=-1, seconds=0, walk=null, reduced=false, action=false) {
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const pulse=(age,span)=>Math.max(0,1-Math.abs(age)/span);
  const t=reduced?3:seconds;
  let root=[1.02,1.96,.607,0],phase=0,weight=0,sit=0,guard=0;
  let jab=0,cross=0,swing=0;
  const breath=reduced?0:.008*Math.sin(t*1.91);
  const blink=reduced?0:smooth(pulse((t+1.65)%4.17-3.52,.092));
  if(walk){
    root=[walk.x,1.96,.607,walk.heading];
    phase=walk.phase;
    weight=walk.weight;
  }else if(stop>=0){
    // Each door starts a short approach on that level.
    const routes=[
      [1.05,.56,-.89,.45,3.07,Math.PI],
      [-.75,.91,1.97,.88,3.07,.64],
      [-3.31,3.77,-4.025,3.55,.17,-Math.PI/2],
      [6.05,2.22,6.32,.08,.085,1.24]
    ];
    const [ax,ay,bx,by,z,heading]=routes[stop];
    const distance=Math.hypot(bx-ax,by-ay);
    const duration=distance/1.44;
    const progress=Math.min(1,t/duration);
    const u=progress-.056*Math.sin(2*Math.PI*progress);
    const turn=smooth((t-duration+.09)/.46);
    const initial=Math.atan2(bx-ax,by-ay);
    const delta=heading-initial;
    root=[ax+(bx-ax)*u,ay+(by-ay)*u,z,initial+turn*Math.atan2(Math.sin(delta),Math.cos(delta))];
    phase=distance*u*5.29;
    weight=smooth(t/.15)*(1-smooth((u-.81)/.19));
    if(stop===0){
      sit=action?0:smooth((t-duration-.34)/.62);
      root[0]-=.53*sit;
      root[1]-=.065*sit;
      if(sit===1&&!reduced)phase=t*.69;
    }
    if(stop===1 && action)root[3]+=turn*1.56;
    if(stop===2){
      guard=smooth((t-duration-.28)/.52);
      const local=t-duration-1.18;
      if(local>=0 && !reduced){
        const beat=local%3.45;
        jab=smooth(pulse(beat-.32,.235));
        cross=smooth(pulse(beat-.81,.262));
        root[0]-=.044*(jab+cross);
        for(const impact of [.29,.78]){
          const age=beat-impact;
          if(age>0)swing-=.185*Math.sin(age*5.14)*Math.exp(-1.64*age);
        }
      }
    }
  }
  return {root,gait:[phase,weight,sit,guard],gesture:[breath,blink,jab,cross],swing,dusk:stop===3 && action};
}
