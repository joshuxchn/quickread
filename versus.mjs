// Player vs Computer, the weather switch and the Mike Macdonald defense for QB Dimes.
// Needs hitch.mjs applied first (it uses the wind-up); goes on after retro.mjs.
import { macdonald } from "./macdonald.mjs";
import { fronts, frontsCode } from "./fronts.mjs";
import { versus, versusCss } from "./versus-game.mjs";
import { adaptCode, adaptCss } from "./adapt.mjs";

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

// Like the other add-ons: match the shape of the code, read the names from it, and stop if anything is not exactly as expected.
export function addVersus(js) {
  if (!js.includes("function __hitchTime(")) throw new Error("versus: add the wind-up first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`versus: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const name = (what, src) => find(what, src)[1];
  const edit = (what, src, fn) => {
    const m = find(what, src);
    js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };

  const H = name("state", `const (${N})=\\{screen:"home",mode:"daily"`), h = esc(H);
  const vr = find("plays", `const (${N})=Object\\.keys\\((${N})\\)\\.filter\\(e=>!(${N})\\.includes\\(e\\)&&!(${N})\\.includes\\(e\\)\\),(${N})=\\[\\.\\.\\.\\1,\\.\\.\\.\\3\\]\\.filter\\([^;]*?\\),(${N})=e=>\\2\\[e\\]\\?\\.b\\?\\?e`);
  const fm = find("personnel", `(${N})=\\["eleven","empty","heavy"\\];function (${N})\\(e\\)`);
  const G = {
    h: H,
    render: name("render", `function (${N})\\(\\)\\{${N}\\+\\+,${N}\\.forEach\\(e=>e\\(\\)\\)\\}`),
    watch: name("subscribe", `function (${N})\\(e\\)\\{return ${N}\\.add\\(e\\),\\(\\)=>\\{${N}\\.delete\\(e\\)\\}\\}`),
    ticks: name("tick", `:${N}\\(\\),(${N})\\.tick\\?\\.\\(\\)`),
    setup: name("set up snap", `function (${N})\\(\\)\\{${h}\\.prev=null,${h}\\.prevB=null,${h}\\.prot="base"`),
    home: name("home", `function (${N})\\(\\)\\{${h}\\.mode="daily",${h}\\.tut=null`),
    hike: name("hike", `function (${N})\\(\\)\\{if\\(${h}\\.phase==="pre"\\)\\{if\\(${h}\\.mode==="tutorial"`),
    prot: name("protection", `function (${N})\\(e\\)\\{if\\(${h}\\.phase!=="pre"\\|\\|${h}\\.prot===e\\|\\|`),
    pass: name("throw", `function (${N})\\(e,t,n=!1\\)\\{if\\(${h}\\.phase!=="live"\\)return;`),
    dump: name("checkdown", `(?:${N})==="5"\\|\\|(?:${N})==="c"\\?(${N})\\(\\)`),
    build: name("build play", `function (${N})\\(e,t="base"\\)\\{const n=e\\.fm\\?\\?"eleven"`),
    check: name("play check", `function (${N})\\(e\\)\\{const t=${N}\\(e\\),n=t\\.recs\\.findIndex\\([\\w$]+=>[\\w$]+\\.g==="B"\\);if\\(n<0\\)return\\["no read"\\]`),
    sackAt: name("sack time", `(${N})=e=>\\{const t=!!e\\.sn\\.sq&&`),
    today: name("date effects", `const (${N})=${N}\\(${N}\\),${N}=1\\.1,${N}=\\["","①"`),
    skies: name("styles", `(${N})=\\[\\{id:"rookie"`),
    covOdds: name("coverage odds", `function (${N})\\(e,t\\)\\{const n=${N}\\(e\\),s=${N}\\.cv\\.b\\.map`),
    pzOdds: name("pressure odds", `function (${N})\\(e,t,n\\)\\{const s=${N}\\(e\\)\\.concat\\(${N}\\.map\\(f=>\\+\\(f===t\\)\\)\\)`),
    pmOdds: name("rush bars", `function (${N})\\(e,t,n\\)\\{const s=\\[0,0,0,0\\];return ${N}\\.forEach`),
    fms: fm[1], fmOdds: fm[2],
    plays: vr[1], book: vr[2], redPlays: vr[5], baseOf: vr[6],
    fits: name("plays by personnel", `(${N})=\\{empty:\\["mesh","sluggo"`),
    works: name("play v coverage", `(${N})=\\{smash:\\{c0:\\.15,c1:\\.63`),
    flags: name("rule flags", `(${N})=\\(e,t\\)=>\\{if\\(Number\\.isFinite\\(t\\)&&t>=${N}\\)for\\(const n of e\\)n\\.bt&&\\(n\\.tr=1\\)`),
  };
  const [, hook, whistle] = find("whistle", `(${N})\\.whistle=(${N});function`);

  // ---- the defense
  const mid = name("midfield", `\\[-6\\.4,-2\\.2,2\\.2,6\\.4\\]\\.forEach\\(\\(${N},${N}\\)=>${N}\\("D"\\+${N},"DL",\\[(${N})\\+`);
  const T = {
    press: name("pressure names", `(${N})=\\{cat:\\{n:"a corner blitz"`),
    rot: name("rotation names", `(${N})=\\{buzz:\\{n:"Buzz"`),
    vari: name("variant names", `(${N})=\\{t2:\\{fam:"c2"`),
    beat: name("answers", `(${N})=\\{t2:\\{_:"Tampa 2 sends`),
    tip: name("coverage tips", `(${N})=\\{c0:"Man on everyone and nobody deep`),
    open: name("variant openness", `(${N})=\\{t2:\\{seam:${N}\\(`),
    level: name("levels", `(${N})=\\{1:\\{n:"Easy",band:`),
  };
  const [, forms, , formOf] = find("formations", `c=(${N})\\[a==="eleven"\\?(${N})\\[e\\.ck\\]\\.f:(${N})\\[a\\]\\];return\\{look:"mug",rush:\\["NB","M"\\]`);
  edit("pressure", `function ${N}\\((${N})\\)\\{(?=const ${N}=${N}\\.pz\\.clock,)`, (m) => `${m[0]}if(${m[1]}.dc)return __dcPack(${m[1]});`);
  const slot = name("slot side", `(${N})=Math\\.sign\\(${N}\\.H\\.x-${esc(mid)}\\)\\|\\|-1`);
  const [, pack, maxp, clamp] = find("defenders", `function ${N}\\(${N},${N},${N},${N},${N},(${N}),(${N})=!1,${N},${N},${N}\\)\\{const ${N}=${N}\\+8\\.6,(${N})=`);
  edit("jobs", `return Object\\.values\\((${N})\\)\\}(?=const ${N}=\\{cat:\\.45)`, (m) => `return __dcJobs(${pack},${m[1]},${slot},${clamp},${maxp}),Object.values(${m[1]})}`);
  edit("lateness", `hold:(${N}),pk:(${N}),sn:(${N}),`, (m) => `hold:${m[3]}.lr&&${m[1]}?${m[3]}.lr:${m[1]},pk:${m[2]},sn:${m[3]},`);
  edit("eyes", `(${N})\\.reads=(${N})\\.cov==="c1"&&`, (m) => `${m[1]}.reads=!!${m[2]}.dc&&!!${m[1]}.eyes||${m[2]}.cov==="c1"&&`);

  // ---- what they do about your last calls (adapt.mjs)
  edit("men on the field", `=(${N})\\((e\\.cov,(${N}),(${N}),Object\\.fromEntries\\(.{20,90}?\\),(${N}),(${N}),(${N}),e\\.cv,e\\.rt,e\\.hv\\))`, (m) => `=__adMen(${m[1]},e,${m[2]}`);
  edit("note place", `className:"chip",children:(${N}\\.chip)\\}`, (m) => `className:"chip"+(__adShow(${m[1]})?" adn":""),children:__adShow(${m[1]})||${m[1]}}`);
  edit("note width", `measureText\\((${N}\\.chip)\\)`, (m) => `measureText(__adWide(${m[1]}))`);
  // ---- blitz times, stunts and looks (fronts.mjs)
  edit("rush time", `,w=(\\(e\\.v&&e\\.v>=4&&!s\\?(${N})\\.fam==="blitz"[^;]{10,60}?\\+\\(e\\.xt\\?\\?0\\)),M=`, (m) => `,w=__blClock(e,${m[2]},${m[1]},s),M=`);
  const posAt = name("a man on his route", `e\\.rb\\.p=e\\.ck\\?(${N})\\(e\\.ck,t-e\\.ck\\.t0\\)`);
  const pk = name("pressure pack", `hold:[^;]{3,80}?,pk:(${N}),sn:`);
  edit("front", `rec:(${N}),defs:(${N}),`, (m) => `${m[0]}fr:__blPlan(e,${pk},${m[2]},${m[1]},s),`);
  edit("rush path", `if\\(s\\.r&&n\\.sn\\.sh\\)\\{`, (m) => `${m[0]}const q=__blAt(e,t,n);if(q){e.p=q;return}`);
  js = js.replaceAll("e.ol.forEach(s=>s.p=[s.x0,", "e.ol.forEach(s=>s.p=[s.x0+__blOl(s,t,e),");
  edit("label", `${h}\\.chip=(\`\\$\\{${N}\\[(${N})\\.sk\\]\\}\\$\\{[^\`]*\`)`, (m) => `${H}.chip=${m[2]}.fr?__blSeen(${m[2]}):${m[1]}`);
  edit("sack words", `if\\(n\\.kind==="sack"&&t\\.pk\\.fam==="blitz"\\)\\{const a=t\\.recs\\.find\\([^;]*?\\);return a\\?\`The blitz got home\\. \\$\\{(${N}\\(a\\.id,t\\.lab\\))\\}`, (m) => `if(n.kind==="sack"&&t.fr){const a=t.recs.find(c=>/^hot/.test(c.route)&&!c.blk),b=__blSack(t,a&&${m[1]});if(b)return b}${m[0]}`);

  // ---- weather and the game
  edit("weather", `function ${esc(G.build)}\\(e,t="base"\\)\\{`, (m) => `${m[0]}if(e.wx&&__wxOff)e={...e,wx:0};`);
  // Runs after the catch are shorter in a full game than in the daily five.
  edit("run after catch", `(function ${N}\\(e,t,n,s=\\{\\}\\)\\{const r=)s\\.speed\\?\\?6\\.4,`, (m) => `${m[1]}(s.speed??6.4)*(${H}.mode==="vs"?(__vs.v?.level==="mac"&&__vs.v.poss==="you"?.4:.6):1),`);
  edit("next", `function (${N})\\(\\)\\{if\\(${h}\\.phase==="dead"\\)\\{`, (m) => `${m[0]}if(${H}.mode==="vs")return __vs.next();`);
  edit("next label", `return e\\.mode==="tutorial"\\?t\\?"Finish"`, (m) => `return e.mode==="vs"?__vs.nextLabel():${m[0].slice(7)}`);
  edit("hint", `if\\(${h}\\.phase!=="pre"\\|\\|${h}\\.hint\\|\\|`, (m) => `${m[0]}${H}.mode==="vs"||`);
  edit("hint button", `(${N})\\.jsxs\\("button",\\{className:"btn ghost",onClick:${N},disabled:!!e\\.hint`, (m) => `e.mode!=="vs"&&${m[0]}`);
  edit("key list", `\\[\\[\\["M"\\],"Motion"\\],(\\[\\["H"\\],"Hint"\\])\\]`, (m) => `[[["M"],"Motion"],...${H}.mode==="vs"?[]:[${m[1]}]]`);
  // Everything on the field takes the same steps, they only come slower. The two-player modes share a clock, so they keep the old speed.
  edit("game speed", `for\\((${N})\\.on&&\\1\\.snapAt\\?[^;]{20,120}?\\.slo\\.k\\?\\?\\.3:1\\)\\*${N}\\(\\)(?=;)`, (m) => `${m[0]}*(${m[1]}.on?1:__vs.pace())`);
  edit("home card", `(${N})\\.jsxs\\("article",\\{className:"gm mesh"`, (m) => `__vs.card(${m[1]}),${m[0]}`);
  edit("scoreboard", `e\\.mode==="drive"&&(${N})\\.jsx\\(${N},\\{\\}\\),(\\1\\.jsx\\(${N},\\{\\}\\),\\1\\.jsx\\(${N},\\{\\}\\),\\1\\.jsx\\(${N},\\{\\}\\),e\\.phase==="replay")`,
    (m) => `e.mode==="vs"&&__vs.bar(${m[1]}),${m[0]}`);
  edit("panel", `(${N})\\.jsx\\(${N},\\{where:"inline"\\}\\)`, (m) => `e.mode==="vs"&&__vs.panel(${m[1]}),${m[0]}`);

  const code = `
var __wxOff;
const __fr=(${fronts.toString()})(),__dc=(${macdonald.toString()})(__fr.calls);__dc.fronts=__fr;
${frontsCode(H, G.sackAt, posAt)}
${adaptCode(H, G.render)}for(const [k,c] of Object.entries(__dc.calls)){if(c.press)${T.press}[k]=c.press;if(c.rot)${T.rot}[k]={sk:c.shell,press:c.tight??0,...c.rot}}
${T.level}[6]={n:"Mike Macdonald",band:[.06,.24],dis:.75,trap:.8,wm:.75,ck:-.35};
${T.vari}.c4m={fam:"c4",n:"Quarters Match",t:"Quarters that turns into man on anyone who runs deep."};
${T.tip}.c4m="Four deep, and anyone who runs deep gets followed.";
${T.beat}.c4m={_:"Quarters Match follows anyone deep, so beat it with routes that cross or stay short"};
${T.open}.c4m={seam:[.05,.3],post:[.2,.5],corner:[.2,.5],shallow:[.55,.95],shallow6:[.55,.95],xcross:[.5,.9],deepover:[.45,.85],stick:[.4,.8],out:[.5,.9],dig:[.4,.75]};
${T.vari}.t2n={fam:"c2",n:"Tampa 2",t:"Two deep halves with a safety in the deep middle, so the seams are taken away."};
${T.tip}.t2n="Two deep halves, and a safety in the deep middle too.";
${T.beat}.t2n={_:"A safety holds the deep middle and the seams are gone: attack the sideline and the curls"};
${T.open}.t2n=${T.open}.t2;
function __dcSide(v){return id=>v>0?id:({CL:"CR",CR:"CL",FS:"SS",SS:"FS",D0:"D3",D3:"D0",D1:"D2",D2:"D1"}[id]??id)}
function __dcPack(sn){
  const c=__dc.calls[sn.dc],fm=sn.fm??"eleven",S=c.fixed?i=>i:__dcSide(${forms}[fm==="eleven"||__scgForm(${G.book}[sn.ck].f).big?${G.book}[sn.ck].f:${formOf}[fm]].H[0]>${mid}?1:-1);
  return{look:c.look??"base",mac:sn.diff===6||!c.g,rush:(c.rush??[]).map(S),drop:Object.keys(c.drop??{}).map(S),hot:c.hot==="C"?{CL:"X",CR:"Z"}[S(c.rush[0])]:c.hot??null,k:c.k??1,fam:c.fam??"base",name:c.name,dc:sn.dc}
}
function __dcJobs(pk,x,v,m,max){
  const c=pk&&pk.dc&&__dc.calls[pk.dc];if(!c)return;
  const S=c.fixed?i=>i:__dcSide(v);
  if(pk.mac)x.NB.lab="S",x.NB.pre=[x.NB.pre[0]-v*.6,m(Math.max(x.NB.pre[1],5))];   // a third safety in the slot
  if(c.look!=="mug")for(const q of [x.W,x.M])if(Math.hypot(q.pre[0]-x.NB.pre[0],q.pre[1]-x.NB.pre[1])<1.6)x.NB.pre[0]=q.pre[0]+v*1.6;
  if(c.cov==="c2"&&pk.mac)x.CL.pre[1]=x.CR.pre[1]=m(6.5);                       // same corner depth as his other calls, so it gives nothing away
  for(const id of c.reads??[])x[S(id)].eyes=1;
  for(const [id,q] of Object.entries({...c.role,...c.drop})){
    const d=x[S(id)];
    if(q==="C")d.role={m:{CL:"X",CR:"Z"}[S(c.rush[0])]};
    else if(typeof q!=="string")d.role={z:[${mid}+v*q[0],m(q[1])],zl:q[2]};
    else if(!(max&&q==="Y"))d.role=q==="rush"?{r:1}:{m:q};
  }
  for(const [id,q] of Object.entries(c.pre??{}))x[S(id)].pre=[${mid}+v*q[0],m(q[1])];
  if(max&&pk.dc==="man2")x.W.role={z:[${mid}-v*7,m(8)],zl:"Hook"};
}
const __vs=(${versus.toString()})({${Object.entries(G).map(([k, v]) => `${k}:${v}`).join(",")},windup:__hitchTime,defense:__dc,setWeather:o=>{__wxOff=o},css:${JSON.stringify(versusCss + adaptCss)}});
${hook}.whistle=()=>{if(typeof __rrHold==="function"&&__rrHold())return;${whistle}();if(${H}.mode==="vs")__vs.dead()};
`;
  const end = js.lastIndexOf("export{");
  if (end < 0) throw new Error("versus: end of script not found");
  return js.slice(0, end) + code + js.slice(end);
}
