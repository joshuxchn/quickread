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
  const at = js.lastIndexOf("export{");
  if (at < 0) throw new Error("full screen: no end of file found");
  return `${js.slice(0, at)}\n${RUNTIME.replaceAll("$game", () => H).replaceAll("$say", () => render).replace("$css", () => JSON.stringify(CSS))}\n${js.slice(at)}`;
}

const CSS = `
.qfs-b{position:absolute;left:8px;bottom:8px;z-index:6;width:38px;height:38px;padding:0;border:0;border-radius:9px;background:rgba(10,20,15,.72);color:#fff;display:grid;place-items:center;cursor:pointer}
.qfs-b:hover{background:rgba(10,20,15,.95)}.qfs-b:focus-visible{outline:2px solid #ffd84d;outline-offset:2px}
html.qfs,html.qfs body{overflow:hidden}
html.qfs .game{position:fixed;inset:0;z-index:45;max-width:none;margin:0;padding:0;display:block;background:#0a1a14}
html.qfs .stage{position:absolute;inset:0;display:flex;flex-direction:column;--strip:76px}
html.qfs .stage>.vs-bar{flex:none;border-radius:0;margin:0}
html.qfs .stage>.screen{flex:1 1 0;min-height:0;aspect-ratio:auto;width:auto;margin:0 0 var(--strip);border-radius:0;box-shadow:none}
html.qfs .stage>.ctrl{position:absolute;left:0;right:0;bottom:0;z-index:7;min-height:var(--strip);max-height:70%;overflow:auto;margin:0;padding:8px 14px;box-sizing:border-box;background:#0a1a14;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;color:#e8efe9}
html.qfs .stage>.ctrl>*{margin:0}
html.qfs .stage>.ctrl .pre{flex:1 1 300px;max-width:560px}html.qfs .stage>.ctrl .prot{flex:0 1 360px}
html.qfs .stage>.ctrl .prot>span,html.qfs .stage>.ctrl .ctlrow>span{color:#c3d1c8}
html.qfs .stage>:not(.screen):not(.vs-bar):not(.vs-panel) .btn.ghost,html.qfs .stage>.btn.ghost,html.qfs .ctrl .prot button{background:#f4f7f4;color:#14231b;border-color:#f4f7f4}
html.qfs .ctrl .prot button.on{background:#2a7a5a;color:#fff;border-color:#2a7a5a}html.qfs .ctrl .prot button.on small{color:#dcefe5}html.qfs .ctrl .prot button:not(.on) small{color:#4a5a51}
html.qfs[data-ph=replay] .stage>.screen{margin-bottom:0}html.qfs[data-ph=replay] .stage{padding-bottom:10px}html.qfs[data-ph=replay] .stage>:not(.screen):not(.vs-bar){flex:none;width:min(900px,calc(100% - 20px));margin:8px auto 0}
html.qfs[data-ph=dead]:not(.vs-cpu) .stage>.vs-panel{bottom:140px}
html.qfs .ctrl .throws.preview,html.qfs .ctrl .ctlrow,html.qfs[data-ph=pre] .ctrl .sl-help,html.qfs .ctrl .pnote,html.qfs .stage>.hint,html.qfs .keys{display:none!important}
html.qfs .ctrl .throws{flex:1 1 100%;max-width:900px}
html.qfs .stage>.vs-panel{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--strip) + 8px);z-index:8;width:min(620px,calc(100% - 20px))}
html.qfs .ctrl .mo-card{position:fixed;left:10px;top:64px;width:min(300px,56vw);z-index:7;box-sizing:border-box;background:rgba(10,20,15,.86);color:#fff;border-color:transparent;border-left-color:#1aa3c9}
html.qfs .stage .coach{position:absolute;left:10px;top:52px;z-index:7;max-width:min(320px,60vw)}
html.qfs .side{display:none}
html.qfs[data-ph=dead] .side{display:grid;position:absolute;z-index:6;right:10px;top:62px;width:340px;max-height:calc(100% - 62px - 100px);overflow:auto;border-radius:14px}
@media (max-width:760px){
.qfs-b{left:auto;bottom:auto;right:8px;top:8px}
html.qfs[data-ph=dead]:not(.vs-cpu) .stage>.vs-panel{bottom:184px}
html.qfs .stage{--strip:112px}html.qfs .stage>.ctrl{padding:6px 10px;gap:6px}html.qfs .stage>.ctrl .prot,html.qfs .stage>.ctrl .pre{flex:1 1 100%}
html.qfs[data-ph=dead] .side{left:8px;right:8px;width:auto;top:auto;bottom:calc(var(--strip) + 8px);max-height:44%}
html.qfs.vs[data-ph=dead] .side{display:none}
html.qfs .ctrl .mo-card{font-size:13px}html.qfs .ctrl .mo-card .do{display:none}}
@media (max-height:480px){html.qfs .stage{--strip:56px}html.qfs .stage>.ctrl{padding:4px 10px;flex-wrap:nowrap}html.qfs .stage>.ctrl .prot>span,html.qfs .stage>.ctrl .prot small{display:none}html.qfs .stage>.ctrl .prot{flex:1 1 200px}html.qfs .stage>.ctrl .pre{flex:1 1 200px}html.qfs .stage>.vs-bar{padding-top:3px;padding-bottom:3px}}
`;

const RUNTIME = String.raw`
let __fsOn = false, __fsReal = false;
function __fsSync() {
  if (typeof document === "undefined" || !document.documentElement?.classList) return;
  const G = $game, r = document.documentElement, on = __fsOn && G.screen === "game";
  if (__fsOn && !on) return __fsSet(false);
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
  return J.jsx("button", { type: "button", className: "qfs-b", "aria-label": name, title: name + " (F)", onClick: (e) => { e.currentTarget.blur(); __fsSet(!__fsOn); }, children: J.jsx("svg", { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 2.4, "aria-hidden": "true", children: J.jsx("path", { d: __fsOn ? "M7 2v5H2M13 2v5h5M7 18v-5H2M13 18v-5h5" : "M2 7V2h5M18 7V2h-5M2 13v5h5M18 13v5h-5" }) }) }, "qfs");
}
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style"); css.textContent = $css; document.head.append(css);
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && __fsReal) __fsSet(false); });
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !["vs", "daily"].includes($game.mode) || $game.screen !== "game" || document.querySelector("[role=dialog]") || e.target.closest?.("input,textarea,select")) return;
    if (e.key.toLowerCase() === "f") { e.preventDefault(); e.stopImmediatePropagation(); __fsSet(!__fsOn); }
    else if (e.key === "Escape" && __fsOn && !__fsReal && $game.phase !== "live") __fsSet(false);
  }, true);
}
`;
