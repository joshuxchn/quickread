// Adds a wind-up ("hitch") before the ball leaves the quarterback's hand.
// Longer and harder throws take longer. The play keeps running during the wind-up:
// receivers and defenders move, the rush closes in, and timing is judged at the release.
//
// The plays are designed around it too. Each receiver's wind-up is worked out when the play is drawn (r.hw), and it
// goes into how long he stays open, the pocket clock, full marks for timing, the best read and the coaching text.
// Zone defenders near the target start moving when the wind-up starts.
//
// Tuning:
export const HITCH = {
  free: 10,        // yards the ball travels with no added wait
  full: 45,        // yards at which the wait is longest
  bullet: 0.5,     // longest wait for a bullet, in seconds (thrown harder)
  lob: 0.35,       // longest wait for a lob, in seconds
  step: 1.3,       // yards the quarterback steps up on the longest wind-up
  react: 0.15,     // seconds before zone defenders react to the wind-up
  cost: 0.35,      // Player vs Computer: how much a second of wind-up counts against a read when picking the best one
};

const N = "[\\w$]+";

// The site renames its code on every update, so this matches the shape of the code and reads the names from it.
export function addHitch(js, cfg = HITCH) {
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`hitch: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => {
    const m = find(what, src);
    const out = fn(m);
    js = js.slice(0, m.index) + out + js.slice(m.index + m[0].length);
  };

  // Wording only: if the site rewrites a sentence, keep the rest working.
  const text = (what, src, fn) => { try { edit(what, src, fn); } catch (e) { console.warn(`${e.message} (wording only, skipped)`); } };

  const [, throwFn, H, dn, land] = find("throw",
    `function (${N})\\(${N},${N},${N}=!1\\)\\{if\\((${N})\\.phase!=="live"\\)return;const s=\\2\\.P,r=\\2\\.t,o=s\\.recs\\[e\\],a=(${N})\\(s\\.qb\\.p\\);t=t\\|\\|o\\.tch;const c=t==="lob",\\[d,f,u,${N}\\]=(${N})\\(`);
  const h = H.replace(/\$/g, "\\$");
  const [, , safety, duel] = find("step",
    `const t=${h}\\.t\\+=(${N});if\\((${N})&&\\(${N}\\(\\),${h}\\.phase==="live"\\)\\)\\{[^}]*\\}if\\((${N})\\)\\{`);
  const [, draw] = find("render", `function (${N})\\(\\)\\{${N}\\+\\+,${N}\\.forEach\\(e=>e\\(\\)\\)\\}`);
  const [, say] = find("chip", `(${N})\\("Checkdown"\\)`);
  const [, line, , ring] = find("aim line",
    `if\\(${h}\\.aim!=null&&${h}\\.phase==="live"\\)\\{const f=e\\.recs\\[${h}\\.aim\\];(${N})\\(\\[[^;]*?,2\\.4,(${N})\\(f\\),\\[7,7\\]\\),(${N})\\(`);

  edit("throw start", `function ${throwFn.replace(/\$/g, "\\$")}\\(e,t,n=!1\\)\\{if\\(${h}\\.phase!=="live"\\)return;`,
    (m) => `${m[0]}if(__hitchStart(e,t,n))return;`);
  edit("clock", `const t=${h}\\.t\\+=${N};`, (m) => `${m[0]}__hitchTick(t);`);
  edit("move", `if\\((${N}\\(e,t,${h}\\.qbDown\\)),s&&r&&o\\)`, (m) => `if(${m[1]},__hitchStep(e),s&&r&&o)`);
  edit("aim", `(function ${N}\\(e\\)\\{if\\(${h}\\.phase!=="live"\\|\\|!${h}\\.P\\.recs\\[e\\]\\|\\|${h}\\.P\\.recs\\[e\\]\\.blk)(\\)return;const t=${h}\\.P;\\(!t\\.eye)`,
    (m) => `${m[1]}||${H}.P.hitch||${H}.P.tk${m[2]}`);
  edit("checkdown", `=\\(\\)=>${h}\\.phase==="live"&&!!${h}\\.P\\?\\.ck`, (m) => `${m[0]}&&!${H}.P.hitch&&!${H}.P.tk`);
  edit("sack", `${h}\\.ev=\\{kind:"sack"\\}`, () => `${H}.ev={kind:"sack",...(${H}.P.hitch?{hitch:1}:{})},${H}.P.hitch=null`);
  edit("sack text", `"Sacked\\. You held it past the clock\\."`,
    () => `(t.hitch?"Sacked mid-throw. A long throw needs a longer wind-up.":"Sacked. You held it past the clock.")`);
  edit("draw", `if\\(${h}\\.aim!=null&&${h}\\.phase==="live"\\)\\{const f=e\\.recs`, (m) => `__hitchDraw(e);${m[0]}`);
  edit("arm", `\\(${h}\\.t-${h}\\.ball\\.t0\\)/\\.42:-1`, (m) => m[0].replace(/-1$/, `e.k==="qb"&&${H}.phase==="live"&&${H}.P.hitch?0:-1`));
  edit("bullet label", `children:"Fast and flat"`, () => `children:__hitchLabel("bullet")??"Fast and flat"`);
  edit("lob label", `children:"Air under it"`, () => `children:__hitchLabel("lob")??"Air under it"`);

  // The wind-up in the design of the play.
  edit("design", `(${N})\\.tch=${N}\\(\\1\\.route\\)\\?"bullet":${N}\\(\\1\\.key,(${N})\\.cov,!!\\2\\.fc\\)`, (m) => `${m[0]},__hwDesign(${m[1]},${m[2]})`);
  edit("pocket", `recs:(${N}),([^{}]*?rbS:${N},clockT:${N}),`, (m) => `recs:${m[1]},${m[2]}+__hwClock(${m[1]}),`);
  const [, moFn] = find("sack time", `(${N})=e=>\\{const t=!!e\\.sn\\.sq&&`);
  edit("sack floor", `(\\?(${N})\\.ideal\\+\\.2):`, (m) => `${m[1]}+(${m[2]}.hw||0):`);
  edit("full marks", `(function ${N}\\(e,t\\)\\{const n=${N}\\(t\\),s=t\\.ideal\\+${N});`, (m) => `${m[1]}+(t.hl||0);`);
  edit("on time", `(t<=e\\.ideal\\+${N})\\?"on time"`, (m) => `${m[1]}+(e.hl||0)?"on time"`);
  edit("staring", `=(${N})\\.eye&&\\1\\.eye\\.i===e\\?(${N})-`, (m) => m[0].slice(0, -m[2].length - 1) + `(${m[1]}.hw0??${m[2]})-`);
  edit("staring lock", `&&(${N})-(${N})\\.eye\\.t0>`, (m) => `&&(${m[2]}.hw0??${m[1]})-${m[2]}.eye.t0>`);
  edit("press time", `tRel:(${N}),to:${N},tc:${N},right:`, (m) => `hw:${H}.P.hw0!=null?${m[1]}-${H}.P.hw0:0,${m[0]}`);
  // Plays made for Player vs Computer (sn.hz) choose the best read with the wind-up counted.
  edit("blitz", `(${N})\\.ideal>(${N})-\\.25`, (m) => `${m[1]}.ideal+(e.hz?${m[1]}.hw:0)>${m[2]}-.25`);
  edit("value", `(${N})\\.g="C",(${N})\\(\\1\\)\\}\\);let`, (m) => `${m[1]}.g="C",${m[2]}(${m[1]}),e.hz&&(${m[1]}.V-=__hitchCfg.cost*${m[1]}.hw)});let`);
  const [, go, off] = find("zone move", `(${N})\\(e,(${N})\\(n,t,${N}\\),6\\.3,n\\)\\}`);
  edit("zone reaction", `function ${N}\\(e,t,n\\)\\{const s=e\\.p,r=e\\.lp;`, (m) => `${m[0]}if(__hwDrive(n,e,t))return void(e.lp=s);`);
  // Drawn after the players so the quarterback does not cover it.
  const [, place, pen, restore] = find("ring", `function ${N}\\(e\\)\\{const t=${h}\\.P;if\\(${h}\\.phase!=="live"\\)return;const n=${N}\\(1-e/${N}\\(t\\),0,1\\)[^{}]*?if\\(!(${N})\\(t\\.qb\\.p\\[0\\],t\\.qb\\.p\\[1\\]\\)\\)return ${N}\\(\\);(${N})\\.beginPath[^{}]*?\\.stroke\\(\\),(${N})\\(\\)\\}`);
  edit("tick", `function ${N}\\(e\\)\\{(?=const t=${h}\\.call;if\\(!t\\|\\|e<t\\.t0)`, (m) => `${m[0]}if(${H}.phase==="live"&&${H}.P){if(${place}(${H}.P.qb.p[0],${H}.P.qb.p[1]))__hwRing(${H}.P,${pen});${restore}()}`);

  text("late text", `"Right read, but late\\. Throw it on the break\\."`, () => `(n.hw>.15?"Right read, but late. Long throws need a wind-up, so start it sooner.":"Right read, but late. Throw it on the break.")`);
  text("sack coach text", `if\\(n\\.kind==="sack"\\)return o\\?`, (m) => `if(n.kind==="sack"&&n.hitch)return"You started the throw too late. The rush got there first.";${m[0]}`);
  text("scorecard text", '\\$\\{(' + N + ')\\.tch\\} on his break`', (m) => '${R.tch}${R.hw>.05?", ":" "}${__hwWhen(R)}`'.replace(/\bR\b/g, m[1]));
  text("brief text", '"bullet"\\}, on his break`,you', () => '"bullet"}, ${__hwWhen(n)}`,you');
  text("title text", '\\$\\{n\\.tch\\}, on his break`,detail:`Let it go as he breaks, or a beat before on anticipation, while',
    () => '${n.tch}, ${__hwWhen(n)}`,detail:`${n.hw>.05?`The wind-up takes ${n.hw.toFixed(2)}s, so start it ${__hwStart(n)}. Then the ball leaves on time, while`:"Let it go as he breaks, or a beat before on anticipation, while"}');
  text("tape text", `(A \\$\\{(${N})\\.tch\\} on time is the perfect 200\\.)`, (m) => m[1] + '${R.hw>.05?` Start the throw ${__hwStart(R)}: the wind-up takes ${R.hw.toFixed(2)}s.`:""}'.replace(/\bR\b/g, m[2]));
  text("sacked tape", `t:(${N})\\((${N})\\.clockT-\\.02\\),title:"Sacked",text:\`You held it and the rush got home\\.`,
    (m) => `t:${m[1]}(${moFn}(${m[2]})-.02),title:"Sacked",text:\`` + '${t.hitch?"The rush got there during your wind-up.":"You held it and the rush got home."}');
  text("help text", `Tap him as he breaks, or a beat before\\.`, (m) => `${m[0]} Long throws need a wind-up, so start those sooner.`);

  const code = `
var __hwOn;
const __hitchCfg=${JSON.stringify(cfg)};
function __hitchOff(){return ${safety}||${duel}||${H}.mode==="tutorial"||${H}.mode==="mesh"}
function __hitchTime(P,i,type){
  const c=__hitchCfg,r=P.recs[i],q=P.qb.p,lob=type==="lob";let w=0;
  for(let k=0;k<3;k++){
    const to=${land}(q,r,${H}.t+w,lob,P.g,!!P.sn.fc,P.sn.wx,!!P.sn.rz)[0];
    const far=Math.hypot(to[0]-q[0],to[1]-q[1]);
    w=c[lob?"lob":"bullet"]*Math.min(1,Math.max(0,(far-c.free)/(c.full-c.free)));
  }
  return w;
}
function __hitchStart(i,type,auto){
  const c0=(k)=>__hitchCfg[k==="lob"?"lob":"bullet"];
  const P=${H}.P;
  if(P.hitchGo)return false;if(P.tk)return true;   // he has tucked it (tuck.mjs)
  if(P.hitch)return true;
  if(__hitchOff())return false;
  type=type||P.recs[i].tch;
  if(typeof __pkTap==="function"&&__pkTap(P,i,type))return true;   // on the run: no wind-up, weaker throw (pocket.mjs)
  if(typeof __orCpu==="function")__orCpu(P,i,type,__hitchTime(P,i,type));
  const w=__hitchTime(P,i,type);
  if(w<.02)return false;
  if(P.pkS)P.pkS.w=w;
  P.hitch={i,type,auto,t0:${H}.t,t1:${H}.t+w,w,k:w/c0(type)};P.hop=[${H}.t,${H}.t+w];
  ${H}.aim=null;
  ${say}(type==="lob"?"Loading up the lob":"Loading up the bullet");
  return true;
}
function __hitchTick(t){
  const P=${H}.P,x=P&&P.hitch;
  if(${H}.aim!=null&&${H}.phase==="live"&&P){const l=Math.round(20*__hitchTime(P,${H}.aim,"bullet"))+(t+__hitchTime(P,${H}.aim,"bullet")>=${moFn}(P)?99:0);if(l!==P.hwShown){P.hwShown=l;${draw}()}}
  if(!x||x.sl||${H}.phase!=="live"||t<x.t1)return;
  __hitchStep(P);P.hw0=x.t0;P.hitch=null;P.hitchGo=1;
  try{${throwFn}(x.i,x.type,x.auto)}finally{P.hitchGo=0}
}
function __hitchStep(P){
  const x=P.hitch,c=__hitchCfg;
  // The hitch: a small hop back to gather himself, then a step into the throw.
  if(x&&x.k&&${H}.mode!=="vs"){const u=Math.min(1,Math.max(0,(${H}.t-x.t0)/x.w)),f=Math.max(0,(u-.35)/.65);P.hitchY=.9*x.k*(u<.35?-.35*Math.sin(Math.PI*u/.35):f*f*(3-2*f))}   // the daily keeps its first version, so scores stay the same
  else if(x&&x.k){const u=Math.min(1,Math.max(0,(${H}.t-x.t0)/x.w)),f=Math.max(0,(u-.45)/.55);P.hitchY=c.step*(x.s??1)*(.4+.6*x.k)*(x.less??1)*(u<.45?.25*u/.45:.25+.75*f*f*(3-2*f))}
  if(P.hitchY)P.qb.p=[P.qb.p[0],-5-1.6*(1-(1-Math.min(1,${H}.t/.45))**3)+P.hitchY];
}
function __hitchDraw(P){
  const x=P.hitch;
  if(!x||x.sl||${H}.phase!=="live")return;
  const u=Math.min(1,(${H}.t-x.t0)/x.w),r=P.recs[x.i];
  ${line}([[P.qb.p[0],P.qb.p[1]+.6],r.p],2.4,"rgba(255,216,77,.75)",[7,7]);
  ${ring}(P.qb.p[0],P.qb.p[1],2.1-1.1*u,"#ffd84d",.24,10);
}
function __hitchLabel(type){
  const P=${H}.P;
  if(__hitchOff()||${H}.aim==null||!P)return null;
  const w=__hitchTime(P,${H}.aim,type);if(w<.02)return null;
  return w.toFixed(2)+(${H}.phase==="live"&&${H}.t+w>=${moFn}(P)?"s wind-up: too late":"s wind-up");
}
// Wind-up of a receiver's designed throw, released when it should be.
function __hwDesign(r,sn){
  r.hw=0;
  if(!__hwOn||r.blk||__hitchOff())return;
  const c=__hitchCfg,lob=r.tch==="lob";let w=0;
  for(let k=0;k<3;k++){
    const t=r.ideal+w,q=[26.65,-5-1.6*(1-(1-Math.min(1,t/.45))**3)],to=${land}(q,r,t,lob,sn.sit.g,!!sn.fc,sn.wx,!!sn.rz)[0];
    w=c[lob?"lob":"bullet"]*Math.min(1,Math.max(0,(Math.hypot(to[0]-q[0],to[1]-q[1])-c.free)/(c.full-c.free)));
  }
  if(w<.02)return;
  r.hw=w;r.hl=w*(sn.hk??1);r.w+=r.hl;
}
function __hwClock(recs){return recs.find(r=>r.g==="B")?.hw||0}
function __hwDrive(P,d,t){
  const x=P.hitch;
  if(!x||t<x.t0+(P.sn.hr??__hitchCfg.react)||d.role.r||d.role.m||d.shad||d.pl||d.brk||d.hold&&t<P.hold)return 0;
  const to=x.to??=${land}(P.qb.p,P.recs[x.i],x.t1,x.type==="lob",P.g,!!P.sn.fc,P.sn.wx,!!P.sn.rz)[0];
  if(Math.hypot(d.p[0]-to[0],d.p[1]-to[1])>12)return 0;
  ${go}(d,${off}(P,t,to),7,P);return 1;
}
// White tick on the sack clock: the last moment to start throwing to the man you are looking at.
function __hwRing(P,z){
  const i=${H}.aim??P.eye?.i;if(i==null||P.hitch||!P.recs[i]||P.recs[i].blk||__hitchOff())return;
  const w=__hitchTime(P,i,P.recs[i].tch);if(w<.02)return;
  const a=-Math.PI/2+Math.min(1,w/${moFn}(P))*Math.PI*2;
  z.beginPath();z.arc(0,0,2.2,a-.07,a+.07);z.lineWidth=.5;z.strokeStyle="#fff";z.stroke();
}
function __hwStart(r){const d=r.ideal-r.hw-r.o;return Math.abs(d)<.05?"right as he breaks":Math.abs(d).toFixed(1)+"s "+(d<0?"before":"after")+" he breaks"}
function __hwWhen(r){return r.hw>.05?"started "+__hwStart(r):"on his break"}
__hwOn=1;
`;
  const end = js.lastIndexOf("export{");
  if (end < 0) throw new Error("hitch: end of script not found");
  return js.slice(0, end) + code + js.slice(end);
}
