// A full screen button on the field, and the F key. Where the browser refuses real full screen (iPhones, embedded pages) the game fills the page instead.
const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addFullScreen(js) {
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`full screen: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => {
    const m = find(what, src);
    js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);
  const render = find("render name", `function (${N})\\(\\)\\{${N}\\+\\+,${N}\\.forEach\\(e=>e\\(\\)\\)`)[1];
  edit("render", `(function ${N}\\(\\)\\{${N}\\+\\+,${N}\\.forEach\\(e=>e\\(\\)\\))\\}`, (m) => `${m[1]};__fsSync()}`);
  edit("button", `(${N})\\.chip&&!\\((${N})&&!${N}\\.on\\)&&(${N})\\.jsx\\("div",\\{className:"chip"`, (m) => `!${m[2]}&&__fsButton(${m[3]}),${m[0]}`);
  // "See the grade" sits below the field, so it leaves full screen first.
  edit("grade link", `className:"lnk",onClick:(${N}),children:"See the grade"`, (m) => `className:"lnk",onClick:()=>{if(!__fsOn)return ${m[1]}();__fsSet(false);setTimeout(${m[1]},120)},children:__sg.game.ev?.run&&!__sg.game.P?.rg?.out?"See the play":"See the grade"`);
  // On a wide, low field the end of the play could scroll the view far past the spot. Never let it pass the spot.
  edit("view after the play", `camT=(${N})\\?(${N})\\(\\1\\[1\\],3,80,Math\\.max\\(0,(${N})\\.P\\.g-12\\)\\)`, (m) => `camT=${m[1]}?${m[2]}(${m[1]}[1],3,80,Math.max(0,Math.min(${m[3]}.P.g-12,${m[1]}[1]-3)))`);
  // Against the computer the words over a player ("Corner swatted it") stay inside the picture on a narrow screen.
  const W = find("picture width", `\\+${N}/2<(${N})-4&&\\(${N}=${N},${N}=${N}\\[1\\]\\+12`)[1];
  edit("words over a player", `\\.translate\\((${N}),(${N})\\)(?=,.{0,160}?roundRect\\(-(${N})/2,-30,\\3,28,14\\))`, (m) => `.translate(${H}.mode==="vs"?Math.max(${m[3]}/2+4,Math.min(${W}-${m[3]}/2-4,${m[1]})):${m[1]},${m[2]})`);
  // The daily had no way out until all five throws were done.
  edit("leave button", `(${N})\\.mode!=="daily"&&\\1\\.screen==="game"&&\\(\\1\\.phase!=="done"\\|\\|\\1\\.mode==="mesh"\\)`, (m) => m[0].slice(m[0].indexOf("&&") + 2));
  edit("leave label", `("Leave the drive":(${N})\\.mode===)"mesh"\\?"Leave"`, (m) => `${m[1]}"mesh"||${m[2]}.mode==="daily"?"Leave"`);
  const at = js.lastIndexOf("export{");
  if (at < 0) throw new Error("full screen: no end of file found");
  return `${js.slice(0, at)}\n${RUNTIME.replaceAll("$game", () => H).replaceAll("$say", () => render).replace("$css", () => JSON.stringify(CSS))}\n${js.slice(at)}`;
}

const CSS = `
.qfs-b{position:absolute;left:8px;bottom:8px;z-index:6;min-width:32px;height:32px;padding:0 8px;border:0;border-radius:9px;background:rgba(10,20,15,.72);color:#fff;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer}.qfs-b svg{flex:none;width:16px;height:16px}#root .qfs-b kbd{margin:0}@media (hover:none) and (pointer:coarse){.qfs-b{width:40px;height:40px;padding:0}.qfs-b svg{width:20px;height:20px}}
.qfs-b:hover{background:rgba(10,20,15,.95)}.qfs-b:focus-visible{outline:2px solid #ffd84d;outline-offset:2px}
html.qfs,html.qfs body{overflow:hidden}
html.qfs #root .game{position:fixed;inset:0;z-index:45;max-width:none;margin:0;padding:0;display:block;background:var(--bg)}
html.qfs #root .stage{position:absolute;inset:0;display:flex;flex-direction:column;--strip:76px}
html.qfs #root .stage>.vs-bar{flex:none;border-radius:0;margin:0;padding:6px 14px}
html.qfs #root .stage>.screen{flex:1 1 0;min-height:0;aspect-ratio:auto;width:auto;margin:0 0 var(--strip);border-radius:0;box-shadow:none}
html.qfs #root .stage>.ctrl{position:absolute;left:0;right:0;bottom:0;z-index:7;min-height:var(--strip);max-height:70%;overflow:auto;margin:0;padding:8px 14px;box-sizing:border-box;background:var(--bg);display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;color:var(--ink)}
html.qfs #root .stage>.ctrl>*{margin:0}
html.qfs #root .stage>.ctrl .pre{flex:1 1 300px;max-width:560px}html.qfs #root .stage>.ctrl .prot{flex:0 1 360px}
html.qfs[data-ph=replay] #root .stage>.screen{margin-bottom:0}html.qfs[data-ph=replay] #root .stage{padding-bottom:10px}html.qfs[data-ph=replay] #root .stage>:not(.screen):not(.vs-bar){flex:none;width:min(900px,calc(100% - 20px));margin:8px auto 0}
html.qfs[data-ph=dead]:not(.vs-cpu) #root .stage>.vs-panel{bottom:140px}
html.qfs #root .ctrl .throws.preview,html.qfs #root .ctrl .ctlrow,html.qfs[data-ph=pre] #root .ctrl .sl-help,html.qfs #root .ctrl .pnote,html.qfs #root .stage>.hint,html.qfs #root .keys{display:none!important}
html.qfs #root .ctrl .throws{flex:1 1 100%;max-width:900px}
html.qfs #root .stage>.vs-panel>div{background:var(--bg);color:var(--ink);padding:12px 14px;margin:0}
html.qfs #root .stage>.vs-panel{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--strip) + 8px);z-index:8;width:min(620px,calc(100% - 20px))}
html.qfs #root .ctrl .mo-card{position:fixed;left:10px;top:64px;width:min(300px,56vw);z-index:7;box-sizing:border-box;background:var(--bg);padding:10px 12px}
html.qfs #root .stage .coach{background:var(--bg);padding:10px 12px;position:absolute;left:10px;top:52px;z-index:7;max-width:min(320px,60vw)}
html.qfs #root .stage>.vs-panel{max-height:calc(100% - var(--strip) - 64px);overflow:auto}html.qfs.vs-cpu #root .stage>.vs-panel{bottom:6px;max-height:calc(100% - 64px)}
html.qfs #root .side{display:none}
html.qfs[data-ph=dead] #root .side{display:grid;position:absolute;z-index:6;right:10px;top:62px;width:340px;max-height:calc(100% - 62px - 100px);overflow:auto;background:var(--bg);padding:14px 16px;box-sizing:border-box}
@media (max-width:760px){
.qfs-b{left:auto;bottom:auto;right:8px;top:8px}
html.qfs[data-ph=dead]:not(.vs-cpu) #root .stage>.vs-panel:not(:has(.vs-opts,.vs-go)){bottom:auto;top:104px}
html.qfs #root .stage{--strip:112px}html.qfs #root .stage>.ctrl{padding:6px 10px;gap:6px}html.qfs #root .stage>.ctrl .prot,html.qfs #root .stage>.ctrl .pre{flex:1 1 100%}
html.qfs[data-ph=dead] #root .side{display:none}
html.qfs #root .ctrl .mo-card{font-size:13px}html.qfs #root .ctrl .mo-card .do{display:none}}
@media (max-width:760px){html.qfs #root .vs-opts small{display:none}}
@media (max-width:760px) and (min-height:481px){html.qfs.vs-cpu #root .stage:has(.vs-opts){--strip:216px}html.qfs[data-ph=dead]:not(.vs-cpu) #root .stage{--strip:164px}}
@media (max-height:480px) and (max-width:760px){#root .whistle .wbtn{flex-basis:206px!important}#root .whistle .wbtn .btn{font-size:13px!important}#root .whistle .wsum,#root .whistle .wsum .lnk{font-size:12px}}
@media (max-height:480px){html.qfs[data-ph=dead] #root .side,html.qfs[data-ph=dead]:not(.vs-cpu) #root .stage>.vs-panel:not(:has(.vs-opts,.vs-go)){display:none}.qfs-b{left:auto;bottom:auto;right:8px;top:8px}#root .screen .chip{right:54px!important}
#root .whistle{display:flex!important;flex-flow:row nowrap;align-items:center;gap:4px 14px;margin:0;padding:0;width:100%}#root .whistle>*{margin:0!important}#root .whistle .wsum{flex:none;display:flex;flex-wrap:nowrap;align-items:center;gap:8px;white-space:nowrap}#root .whistle .wcoach{flex:1 1 0;min-width:0;font-size:12px;line-height:1.2;max-height:44px;overflow:hidden}#root .whistle .wbtn{flex:0 0 270px;display:flex;gap:6px}#root .whistle .wbtn .btn{flex:1 1 0;min-width:0;padding:0 6px;white-space:nowrap}
html.qfs #root .ctrl .mo-card{left:10px;top:48px;width:calc(100% - 400px);padding:5px 10px;font-size:12px;line-height:1.25}html.qfs #root .ctrl .mo-card *{font-size:12px;line-height:1.25;margin:0}html.qfs #root .ctrl .mo-card .do{display:none}html.qfs #root .stage .coach{left:10px;right:10px;top:46px;max-width:none;padding:5px 10px!important;font-size:12px;line-height:1.25}html.qfs #root .stage .coach *{font-size:12px;line-height:1.25;margin:0}#root .vs-opts small{display:none}#root .vs-opts{grid-template-columns:repeat(auto-fit,minmax(90px,1fr))}#root .stage>.vs-panel>div:has(.vs-opts){padding:6px 12px;gap:6px;grid-template-columns:1fr auto;align-items:center}#root .stage>.vs-panel .vs-opts{grid-column:1/-1;grid-row:2}#root .stage>.vs-panel .vs-opts button{padding:10px 12px}#root .stage>.vs-panel .vs-skip{min-height:30px}
html.qfs #root .stage{--strip:56px}html.qfs.vs-cpu #root .stage:has(.vs-opts){--strip:120px}html.qfs #root .stage>.ctrl{padding:4px 10px;flex-wrap:nowrap}html.qfs #root .stage>.ctrl .prot>span,html.qfs #root .stage>.ctrl .prot small{display:none}html.qfs #root .stage>.ctrl .prot{flex:1 1 200px}html.qfs #root .stage>.ctrl .pre{flex:1 1 200px}html.qfs #root .stage>.vs-bar{padding-top:3px;padding-bottom:3px}}
html.qfs #root .game .stage .screen{min-height:0!important;max-height:none!important}
@media (min-width:641px){#root .stage>.vs-panel>div:has(.vs-opts){grid-template-columns:1fr auto;align-items:center}#root .stage>.vs-panel .vs-opts{grid-column:1/-1;grid-row:2}}
@media (min-width:761px) and (min-height:481px){html.qfs.vs-cpu #root .stage:has(.vs-opts){--strip:206px}}
@media (max-width:374px) and (min-height:481px){html.qfs.vs-cpu #root .game .stage:has(.vs-opts){--strip:236px}}
@media (max-height:480px) and (min-width:641px){#root div:has(>.game)>.top{padding-top:0;padding-bottom:0}html:not(.qfs) #root .game .stage .screen,html:not(.qfs) #root .game .stage:has(.vs-opts,.ctrl .coach,.vs-panel .vs-go) .screen{max-height:calc(100vh - 156px);min-height:170px}html:not(.qfs) #root .game .stage:has(.vs-opts,.ctrl .ru-menu,.vs-panel .vs-go) .screen{max-height:calc(100vh - 200px);min-height:150px}html:not(.qfs) #root .stage>.vs-panel>div:has(.vs-opts){padding:0;margin-bottom:0}html:not(.qfs) #root .ctrl{margin-top:6px}html:not(.qfs) #root .vs-bar{padding-top:0;padding-bottom:4px}}
@media (max-height:480px) and (max-width:760px){#root .vs-bar .lv,#root .vs-bar .vs-wx{display:none}html.qfs.vs-cpu #root .game .stage:has(.vs-opts){--strip:136px}}
html.qfs.vs #root .stage>.ctrl .pre{max-width:900px}
@media (min-width:1101px) and (min-height:481px){html.qfs.vs:not(.vs-cpu) #root .stage:not(:has(.ru-menu)){--strip:92px}}
@media (max-width:1100px) and (min-height:481px){html.qfs.vs:not(.vs-cpu):is([data-ph=pre],[data-ph=live]) #root .stage:not(:has(.ru-menu)){--strip:136px}}
@media (max-width:374px) and (min-height:481px){html.qfs.vs:not(.vs-cpu):is([data-ph=pre],[data-ph=live]) #root .stage:not(:has(.ru-menu)){--strip:152px}}
@media (max-width:760px) and (min-height:481px){html.qfs.vs[data-ph=dead]:not(.vs-cpu) #root .stage:has(.whistle){--strip:204px}html.qfs[data-ph=dead]:not(.vs-cpu) #root .stage>.vs-panel:not(:has(.vs-opts,.vs-go)){top:60px;left:8px;width:calc(100% - 64px);transform:none}html.qfs[data-ph=dead]:not(.vs-cpu) #root .stage>.vs-panel:not(:has(.vs-opts,.vs-go))>div{padding:6px 10px;font-size:12px;line-height:1.3}}
@media (max-height:480px){html.vs #root .whistle .wtag{display:none}html.vs #root .whistle .wbtn{flex-basis:250px}#root .stage>.vs-panel>div:has(>.vs-msg):has(>.btn){display:flex;align-items:center;gap:8px 16px}#root .stage>.vs-panel>div:has(>.btn)>.vs-msg{flex:1 1 0}}
@media (max-height:480px) and (min-width:641px){html:not(.qfs) #root .game .stage:has(.whistle):has(.vs-panel) .screen{max-height:calc(100vh - 188px);min-height:160px}html:not(.qfs) #root .stage:has(.whistle)>.vs-panel>div{padding:6px 0 0;font-size:12px;line-height:1.25}}
`;

const RUNTIME = String.raw`
let __fsOn = false, __fsReal = false, __fsPre = false, __fsNew = -1e9;
function __fsSync() {
  if (typeof __rrOn !== "undefined" && __rrOn || typeof document === "undefined" || !document.documentElement?.classList) return;
  const G = $game, r = document.documentElement, on = __fsOn && G.screen === "game";
  if (__fsOn && !on) return __fsSet(false);
  const before = ["intro", "motion", "pre"].includes(G.phase); if (before && !__fsPre) __fsNew = performance.now(); __fsPre = before;
  r.classList.toggle("qfs", on);
  if (on) r.dataset.ph = ["intro", "motion", "pre"].includes(G.phase) ? "pre" : ["live", "flight", "after"].includes(G.phase) ? "live" : G.phase === "replay" ? "replay" : "dead"; else delete r.dataset.ph;
}
function __fsSet(on) {
  if (on === __fsOn) return;
  __fsOn = on;
  const r = document.documentElement;
  if (on && r.requestFullscreen) r.requestFullscreen({ navigationUI: "hide" }).then(() => { __fsReal = true; if (!__fsOn) document.exitFullscreen(); }, () => {});
  if (!on) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); __fsReal = false; }
  if (on) scrollTo(0, 0);
  __fsSync(); $say();
}
function __fsButton(J) {
  const name = __fsOn ? "Leave full screen" : "Full screen";
  return J.jsx("button", { type: "button", className: "qfs-b", "aria-keyshortcuts": "F", "aria-label": name, title: name + " (F)", onClick: (e) => { e.currentTarget.blur(); __fsSet(!__fsOn); }, children: [J.jsx("svg", { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 2.4, "aria-hidden": "true", children: J.jsx("path", { d: __fsOn ? "M7 2v5H2M13 2v5h5M7 18v-5H2M13 18v-5h5" : "M2 7V2h5M18 7V2h-5M2 13v5h5M18 13v5h-5" }) }, "i"), J.jsx("kbd", { "aria-hidden": "true", children: "F" }, "k")] }, "qfs");
}
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style"); css.textContent = $css; document.head.append(css);
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && __fsReal) __fsSet(false); });
  // The second half of a double click on "Next snap" must not snap the new play. A clicked Max protect button must not keep Space and Enter to itself.
  const twice = (e) => __fsPre && performance.now() - __fsNew < 400 && ["vs", "daily"].includes($game.mode) && (e.preventDefault(), e.stopImmediatePropagation(), true);
  window.addEventListener("click", (e) => { const b = e.target.closest?.(".game .ctrl button"); if (b && !twice(e) && e.detail && b.closest(".prot")) setTimeout(() => b.blur()); }, true);
  window.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") twice(e); }, true);
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !["vs", "daily"].includes($game.mode) || $game.screen !== "game" || document.querySelector("[role=dialog]") || e.target.closest?.("input,textarea,select")) return;
    if (e.key.toLowerCase() === "f") { e.preventDefault(); e.stopImmediatePropagation(); __fsSet(!__fsOn); }
    else if (e.key === "Escape" && __fsOn && !__fsReal && $game.phase !== "live") __fsSet(false);
  }, true);
}
`;
