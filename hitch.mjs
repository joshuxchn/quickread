// Adds a wind-up ("hitch") before the ball leaves the quarterback's hand.
// Longer and harder throws take longer. The play keeps running during the wind-up:
// receivers and defenders move, the rush closes in, and timing is judged at the release.
//
// Tuning:
export const HITCH = {
  free: 10,        // yards the ball travels with no added wait
  full: 45,        // yards at which the wait is longest
  bullet: 0.5,     // longest wait for a bullet, in seconds (thrown harder)
  lob: 0.35,       // longest wait for a lob, in seconds
  step: 0.9,       // yards the quarterback steps up on the longest wind-up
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

  const [, throwFn, H, dn, land] = find("throw",
    `function (${N})\\(${N},${N},${N}=!1\\)\\{if\\((${N})\\.phase!=="live"\\)return;const s=\\2\\.P,r=\\2\\.t,o=s\\.recs\\[e\\],a=(${N})\\(s\\.qb\\.p\\);t=t\\|\\|o\\.tch;const c=t==="lob",\\[d,f,u,${N}\\]=(${N})\\(`);
  const h = H.replace(/\$/g, "\\$");
  const [, , safety, duel] = find("step",
    `const t=${h}\\.t\\+=(${N});if\\((${N})&&\\(${N}\\(\\),${h}\\.phase==="live"\\)\\)\\{[^}]*\\}if\\((${N})\\)\\{`);
  const [, say] = find("chip", `(${N})\\("Checkdown"\\)`);
  const [, line, , ring] = find("aim line",
    `if\\(${h}\\.aim!=null&&${h}\\.phase==="live"\\)\\{const f=e\\.recs\\[${h}\\.aim\\];(${N})\\(\\[[^;]*?,2\\.4,(${N})\\(f\\),\\[7,7\\]\\),(${N})\\(`);

  edit("throw start", `function ${throwFn.replace(/\$/g, "\\$")}\\(e,t,n=!1\\)\\{if\\(${h}\\.phase!=="live"\\)return;`,
    (m) => `${m[0]}if(__hitchStart(e,t,n))return;`);
  edit("clock", `const t=${h}\\.t\\+=${N};`, (m) => `${m[0]}__hitchTick(t);`);
  edit("move", `if\\((${N}\\(e,t,${h}\\.qbDown\\)),s&&r&&o\\)`, (m) => `if(${m[1]},__hitchStep(e),s&&r&&o)`);
  edit("aim", `(function ${N}\\(e\\)\\{if\\(${h}\\.phase!=="live"\\|\\|!${h}\\.P\\.recs\\[e\\]\\|\\|${h}\\.P\\.recs\\[e\\]\\.blk)(\\)return;const t=${h}\\.P;\\(!t\\.eye)`,
    (m) => `${m[1]}||${H}.P.hitch${m[2]}`);
  edit("checkdown", `=\\(\\)=>${h}\\.phase==="live"&&!!${h}\\.P\\?\\.ck`, (m) => `${m[0]}&&!${H}.P.hitch`);
  edit("sack", `${h}\\.ev=\\{kind:"sack"\\}`, () => `${H}.ev={kind:"sack",...(${H}.P.hitch?{hitch:1}:{})},${H}.P.hitch=null`);
  edit("sack text", `"Sacked\\. You held it past the clock\\."`,
    () => `(t.hitch?"Sacked mid-throw. A long throw needs a longer wind-up.":"Sacked. You held it past the clock.")`);
  edit("draw", `if\\(${h}\\.aim!=null&&${h}\\.phase==="live"\\)\\{const f=e\\.recs`, (m) => `__hitchDraw(e);${m[0]}`);
  edit("arm", `\\(${h}\\.t-${h}\\.ball\\.t0\\)/\\.42:-1`, (m) => m[0].replace(/-1$/, `e.k==="qb"&&${H}.phase==="live"&&${H}.P.hitch?0:-1`));
  edit("bullet label", `children:"Fast and flat"`, () => `children:__hitchLabel("bullet")??"Fast and flat"`);
  edit("lob label", `children:"Air under it"`, () => `children:__hitchLabel("lob")??"Air under it"`);

  const code = `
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
  const P=${H}.P;
  if(P.hitchGo)return false;
  if(P.hitch)return true;
  if(__hitchOff())return false;
  type=type||P.recs[i].tch;
  const w=__hitchTime(P,i,type);
  if(w<.02)return false;
  P.hitch={i,type,auto,t0:${H}.t,t1:${H}.t+w,w};
  ${H}.aim=null;
  ${say}(type==="lob"?"Loading up the lob":"Loading up the bullet");
  return true;
}
function __hitchTick(t){
  const P=${H}.P,x=P&&P.hitch;
  if(!x||${H}.phase!=="live"||t<x.t1)return;
  __hitchStep(P);P.hitch=null;P.hitchGo=1;
  try{${throwFn}(x.i,x.type,x.auto)}finally{P.hitchGo=0}
}
function __hitchStep(P){
  const x=P.hitch,c=__hitchCfg;
  if(x){const u=Math.min(1,Math.max(0,(${H}.t-x.t0)/x.w));P.hitchY=c.step*(x.w/c.bullet)*u*u*(3-2*u)}
  if(P.hitchY)P.qb.p=[P.qb.p[0],-5-1.6*(1-(1-Math.min(1,${H}.t/.45))**3)+P.hitchY];
}
function __hitchDraw(P){
  const x=P.hitch;
  if(!x||${H}.phase!=="live")return;
  const u=Math.min(1,(${H}.t-x.t0)/x.w),r=P.recs[x.i];
  ${line}([[P.qb.p[0],P.qb.p[1]+.6],r.p],2.4,"rgba(255,216,77,.75)",[7,7]);
  ${ring}(P.qb.p[0],P.qb.p[1],2.1-1.1*u,"#ffd84d",.24,10);
}
function __hitchLabel(type){
  const P=${H}.P;
  if(__hitchOff()||${H}.aim==null||!P)return null;
  return __hitchTime(P,${H}.aim,type).toFixed(2)+"s wind-up";
}
`;
  const end = js.lastIndexOf("export{");
  if (end < 0) throw new Error("hitch: end of script not found");
  return js.slice(0, end) + code + js.slice(end);
}
