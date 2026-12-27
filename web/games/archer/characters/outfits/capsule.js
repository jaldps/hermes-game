// Shared archive patterns. Coordinates in metres from the hip joint.
import { tint } from '../parts.js';
import { METAL, GOLD } from './kit.js';
import { noise, SILVER } from './dresses.js';

const black = 0x17151c, violet = 0x562f86, white = 0xfaf7f2;
const vinyl = { rough: .18, metal: .13 }, knit = { rough: .77 };
const accent = { coverAt: 9, surfaceOnly: true, relax: 12 };
const strip = (fn, r) => [i => r - fn(i), i => r + fn(i)];
function bound(t, edges, c, trim, look = knit, width = .006) {
  t.cloth(edges, .014, c, look);
  t.cloth([...edges, i => width - Math.min(...edges.map(f => f(i)))], .017, trim, { ...look, ...accent });
}

function jeans(ctx, t, ripped = false) {
  const { H, y, z, ab, low } = t, ankle = ctx.real.J.footL[1] - H;
  const top = .027, col = ripped ? 0x25658c : 0x354671, thread = ripped ? 0x83aabb : 0xd2a46d;
  const leg = [low, i => top - y(i), i => y(i) - ankle - .025];
  const tears = [-.24, -.355].map(v => i => z(i) < .025 ? .1 :
    Math.hypot((ab(i)-.122)*.25, y(i)-v+.08*ab(i)) - .021 + .004*Math.sin(237*ab(i)));
  if (ripped) leg.push(...tears);
  t.cloth(leg, .012, (X,Y,Z) => tint(col, .84 + .32*noise(X,Y,Z)), { ...knit, dome: undefined, relax: 14 });
  if (ripped) for (const tear of tears) {
    t.line([...leg, i => .009-tear(i)], thread, .015);
    t.line([low, i => -tear(i), ...strip(i => ab(i)-.13,.003)], thread, .012);
  }
  t.waistband(top, col);
  for (const v of [top-.003,top-.027]) t.waistband(v, thread, .003, .019);
  t.line([low, i => top-y(i), i => y(i)+.011, ...strip(i=>ab(i)-.097,.008)], col, .021);
  t.line([low,z,...strip(i => y(i)+.018+.64*(ab(i)-.107),.002), i=>ab(i)-.084,i=>.18-ab(i)], thread,.015);
  t.button(.012, GOLD, .009);
}

function tank(ctx,t,c,lace=false) {
  const { y, ab, z, arm, yn, d, H } = t;
  const hem = i => y(i) - (lace ? .075+.051*Math.cos(20*ab(i)) : ctx.hem(ab(i),z(i),.174 + d*.35 + .139*(ctx.crop ?? 0)*t.f(i)));
  const neck = i => (z(i)>0 ? .421+d*.25 : .462) + 11*ab(i)**2 - y(i);
  const side = i => .145 + .108*Math.exp(-(((y(i)-.338-d*.35)/.111)**2)) - t.round(i);
  const edge = [hem,neck,side,arm,i=>yn+.025-y(i)];
  if (lace) {
    for (const [v,w,h] of [[.345,.052,.061],[.239,.047,.033],[.163,.032,.028]])
      edge.push(i => z(i)<0 ? .1 : .05*(Math.hypot(ab(i)/w,(y(i)-v)/h)-1));
    const weave = (X,Y,Z) => tint(c,.84+.16*Math.cos(235*X+22*Z)*Math.cos(242*Y));
    bound(t,edge,weave,white,{ ...knit, sub: 2 });
    for (const v of [.411,.277,.2,.127]) for (const s of [-1,1]) {
      const pt = (u,h) => [s*u,H+v+h,t.front(u,v+h)+.024];
      t.cord(v>.25?'chest':'spine',[pt(0,0),pt(.028,.014),pt(.034,.004),pt(0,0),pt(.016,-.023)],white,.0025);
    }
    t.collar(black, vinyl,.024);
    for (const a of [.29,.44,.59]) t.sleeves(black,a,a+.037);
    for (const a of [.34,.68,.86]) ctx.limbShell('foreArm',a,a+.074,white,.01,{outline:0});
    t.waistband(.069,SILVER,.006,.015,METAL);
    ctx.navelRing?.(SILVER,white);
  } else {
    bound(t,edge,c,violet);
    t.cloth([...edge,i=>.018-hem(i)],.018,violet,accent);
  }
  jeans(ctx,t,lace);
}

function harness(ctx,t,c) {
  const {y,z,yn,ab,low,arm,d}=t;
  const hem=i=>y(i)-ctx.hem(ab(i),z(i),.293+d*.45-.071*(ab(i)/.2)**2+.048*(ctx.crop ?? 0)*t.f(i));
  // Bind this top on its own surface, so the trim cannot separate at the armholes.
  const edges = [arm,hem,i=>.446+10*ab(i)**2-y(i),i=>yn+.02-y(i),
    i=>.157+Math.max(0,.49-y(i))*.65-ab(i)];
  const top = t.cloth(edges,.014,c,{ ...knit, sub:2 });
  if (top?.userData.src) {
    const rgb = top.attributes.color;
    top.userData.src.forEach((refs,v)=>{
      if (edges.some(edge=>refs.reduce((sum,[i,w])=>sum+w*edge(i),0)<.005))
        rgb.setXYZ(v,.006,.005,.008);
    });
  }
  const track=i=>ab(i)-(.108+.056*y(i)+.042*(ctx.crop ?? 0)*Math.max(0,Math.min(1,(y(i)-.08)/.14)));
  for(const side of [z,i=>-z(i)]) {
    const straps=[arm,side,i=>y(i)+.03,i=>.31+.018*(ctx.crop ?? 0)*t.f(i)-y(i)];
    t.line([...straps,...strip(track,.013)],black,.019);
    for(const v of [.137,.168]) t.line([...straps,...strip(track,.021),...strip(i=>y(i)-v,.005)],0x858590,.023);
  }
  const a=i=>-.097+.78*ab(i)-y(i), b=i=>y(i)+.148-.82*ab(i);
  bound(t,[low,i=>.029-y(i),i=>y(i)+.15,i=>Math.min(a(i)+.023,b(i))],c,black,{rough:.53,dome:undefined});
  t.waistband(.004,black,.022);
  t.waistband(.0005,c,.015,.019);
}

function star(ctx,t,c) {
  const {y,z,yn,H,ab,arm,low}=t, blush=0xce8888;
  const starEdge=(u,v,r)=>Math.hypot(u,v)-r*(.71+.29*Math.cos(5*Math.atan2(u,v)));
  const knee=i=>starEdge(ab(i)-Math.abs(ctx.real.J.shinL[0]),y(i)-ctx.real.J.shinL[1]+H,.077);
  t.cloth([low,i=>.123-y(i),i=>y(i)-ctx.real.J.footL[1]+H-.048],.012,c,{...knit,dome:undefined,relax:14});
  t.cloth([z,low,i=>-knee(i)],.017,blush,{...accent,dome:undefined});
  t.cloth([arm,i=>y(i)-.095,i=>yn+.037-y(i)],.015,c,knit);
  t.sleeves(c,-.025,1.99,knit,.014);
  const wedge=i=>.018+.36*Math.abs(y(i)-.31)-ab(i);
  t.cloth([arm,wedge,i=>y(i)+.05,i=>yn-.008-y(i)],.022,blush,accent);
  for (const v of [.061,.346]) {
    const u=i=>(ab(i)-(v>.2?.118:0))/.042, h=i=>(y(i)-v)/.041;
    t.cloth([z,arm,i=>.041*(1-u(i)**2-(h(i)-.65*Math.sqrt(Math.abs(u(i))))**2)],.026,black,{...vinyl,...accent});
  }
}

export const capsule = {
  lilactank:{name:'Lilac Edge',top:white,trim:violet,wear:tank},
  petalstrap:{name:'Petal Harness',top:0xf195cc,trim:black,wear:harness},
  frostlace:{name:'Frost Lace',top:white,trim:SILVER,wear:(ctx,t,c)=>tank(ctx,t,c,true)},
  starheart:{name:'Star & Heart',top:0xf4edef,trim:0xce8888,wear:star},
  midnightband:{name:'Midnight Bandeau',top:black,trim:black,wear(ctx,t,c){
    const {y,z,arm,ab,d}=t;
    t.cloth([arm,i=>.438+d*.35-y(i),i=>y(i)-ctx.hem(ab(i),z(i),.278+d*.5+.047*(ctx.crop ?? 0)*t.f(i)-.023*Math.cos(ab(i)*19)*Math.sign(z(i)))],.014,c,vinyl);
    t.hot(.05,c,{look:vinyl,hem:0x353039});t.waistband(.05,black,.027,.017,vinyl);
  }},
};

// Sample the print into the skinned cloth's vertex colours. It follows pose and dye changes.
function print(t, c, text, ink) {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=180;
  const g=canvas.getContext('2d'), lines=text.split('|');
  g.textAlign='center';g.textBaseline='middle';
  g.font='900 '+(lines.length>1?82:128)+'px '+(text==='baka'?'Georgia':'Arial');
  lines.forEach((line,i)=>g.fillText(line,256,lines.length===1?90:46+i*85,475));
  const data=g.getImageData(0,0,512,180).data;
  return (X,Y,Z)=>{
    const u=Math.floor(256+X*1470),v=Math.floor(90-(Y-t.H-.429-t.d*.22)*1470);
    return Z>.04 && u>=0 && u<512 && v>=0 && v<180 && data[(v*512+u)*4+3]>100 ? ink : c;
  };
}
for(const [id, title, text, top, ink] of [
  ['bubble','Bubblegum','baka',0xf084b3,black],
  ['advisory','Advisory','PARENTAL|ADVISORY',0x34353a,white],
  ['gameover','Game Over','GAME|OVER',0xd23529,white],
  ['blushx','Blush','XXXXXXX',0xe8c9c8,black],
  ['nine','Triple Nine','999',white,black],
  ['gothic','Graphite','666',0x303136,0xb8b8bf],
]) capsule['tee'+id]={name:'Twist · '+title,top,trim:ink,wear(ctx,t,c){
  const {y,ab,z,yn,d,arm}=t;
  // Keep the existing length at her own size. Compensate for the extra
  // cloth pulled down the front by the bust morph, fading out at each side.
  const rise = .055 * (ctx.crop ?? 0);
  const hem = i => y(i)-ctx.hem(ab(i),z(i),.317+d*.4-.34*ab(i)+rise*t.f(i));
  const edges=[arm,hem,i=>yn+.027-y(i),i=>yn-.059+8*ab(i)**2-y(i)];
  t.cloth(edges,.015,print(t,c,text,ink),{...knit,sub:2});
  t.cloth([...edges,i=>.017-hem(i)],.018,tint(c,.87),accent);
  t.line([...edges,z,...strip(t.x,.003)],tint(c,.65),.018);
  t.sleeves(c,-.024,.43,knit,.015);
  t.hot(.047,0x21232d,{hem:0x424552});
  t.waistband(.047,0x171821);
  t.button(.03,SILVER);
}};
