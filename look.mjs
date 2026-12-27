// The interface's look: one blocky font, flat square shapes, muted colors, and only what you need on screen.
// Style only. Goes on last; without it the game keeps the site's own look.
// Font: Departure Mono by Helena Zhang (SIL Open Font License, fonts/departure-mono-LICENSE.txt).
import fs from "node:fs";

export const palette = { page: "#c8cac3", block: "#b7bab1", rule: "#a5a99f", ink: "#24292b", quiet: "#434a48", moss: "#5d705a", brick: "#7d3d30", slate: "#4f6272", chart: "saturate(.42) contrast(.95)" };

export function addLook(js) {
  const at = js.lastIndexOf("export{");
  if (at < 0) throw new Error("look: no end of file found");
  if (!js.includes('"Rethink Sans"')) throw new Error("look: the site's font was not found");
  const font = "data:font/woff2;base64," + fs.readFileSync(new URL("fonts/departure-mono.woff2", import.meta.url)).toString("base64");
  const css = `@font-face{font-family:"Departure Mono";src:url(${font}) format("woff2");font-weight:100 900;font-display:block}` + CSS.replace(/\$(\w+)/g, (_, k) => palette[k]);
  const swap = (s) => s.replaceAll('"Rethink Sans"', '"Departure Mono"');
  // Labels drawn on the field get square corners too.
  const code = `if(typeof document!=="undefined"&&document.head){const s=document.createElement("style");s.textContent=${JSON.stringify(css)};(document.body||document.head).append(s);document.fonts?.load('14px "Departure Mono"');`
    + `if(typeof CanvasRenderingContext2D!=="undefined")CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};`
    // The motion message sits right under the odds, however tall they are.
    + `let q=0;new MutationObserver(()=>{q||(q=requestAnimationFrame(()=>{q=0;const m=document.querySelector(".mo-card"),c=m&&document.querySelector(".game .side .card"),g=c&&c.closest(".game");if(g)g.style.setProperty("--mo-top",Math.round(c.getBoundingClientRect().bottom-g.getBoundingClientRect().top+18)+"px")}))}).observe(document.documentElement,{childList:true,subtree:true,characterData:true})}`;
  return `${swap(js.slice(0, at))}\n${code}\n${js.slice(at)}`;
}

const CSS = `
:root,:root[data-theme]{color-scheme:light!important;--sans:"Departure Mono",ui-monospace,Menlo,monospace;--bg:$page;--card:$page;--ink:$ink;--mute:$quiet;--line:$rule;--soft:$block;--green:$ink;--on-green:$page;--hot:$ink;--gold:$ink;--silver:$quiet;--def:$slate;--P:$ink;--G:$moss;--M:$quiet;--X:$brick;--S:$quiet;--vP:$ink;--vG:$moss;--vX:$brick}
#root *,#root *:before,#root *:after{border-radius:0!important;box-shadow:none!important;text-shadow:none!important;font-family:var(--sans)!important;letter-spacing:0!important;font-weight:400!important;font-style:normal!important}
body{background:$page!important;color:$ink;font-family:var(--sans)}
::selection{background:$ink;color:$page}
#root :focus-visible{outline:2px solid $ink!important;outline-offset:2px}

/* buttons and switches */
#root .btn,#root .tg-go,#root .play,#root .fin-more,#root .exit,#root .lockbtn{background:$block!important;color:$ink!important;border:0!important;min-height:44px;font-size:15px!important;text-transform:none;transition:none}
#root .btn.hot,#root .tg-go,#root .play{background:$ink!important;color:$page!important}
@media (hover:hover){#root .btn:hover:not(:disabled),#root .tg-go:hover{background:$quiet!important;color:$page!important}}
#root .tg-go:focus-visible{outline:0!important;border:0!important}
#root button:disabled{opacity:.4}
#root kbd{display:inline-block;background:none;border:1px solid currentColor;color:inherit;font-size:11px;line-height:1;padding:3px 5px;min-width:0;margin-left:5px;opacity:.7;vertical-align:1px}
@media (hover:none) and (pointer:coarse){#root kbd{display:none}}

/* top of the page */
#root .top{padding-top:14px;padding-bottom:10px;max-width:1240px}
#root .top .coin,#root .top .nv,#root .top .brand p,#root .top .help.stat,#root .top .score small{display:none!important}
#root .top .brand h1{font-size:22px;color:$ink}#root .top .brand h1 svg,#root .top .brand h1 *{color:$ink;fill:currentColor}
#root .top .help,#root .top .exit{background:none!important;border:0!important;min-height:36px;color:$ink!important}
#root .pip{width:12px;height:12px;background:none!important;border:2px solid $rule!important;color:transparent!important}
#root .pip.now{border-color:$ink!important}#root .pip.P,#root .pip.G{background:$moss!important;border-color:$moss!important}#root .pip.M,#root .pip.S{background:$quiet!important;border-color:$quiet!important}#root .pip.X{background:$brick!important;border-color:$brick!important}
#root .foot{color:$quiet;font-size:12px;opacity:1}#root .foot .lnk{color:inherit}

/* home */
#root .today{max-width:460px;margin-inline:auto}
#root .today .tg-h,#root .today .qbx,#root .today .tg-more,#root .gm .tg-ic,#root .gm.dimes .tg-learn,#root .gm.vs>p,#root .gm:before,#root .gm:after{display:none!important}
#root .gm{background:none!important;color:$ink!important;padding:22px 0!important;margin:0!important;border-top:2px solid $ink!important;overflow:visible}
#root .gm h3{font-size:22px!important;line-height:1.1;color:$ink!important}#root .gm small,#root .gm p{color:$quiet!important;opacity:1;font-size:14px!important;line-height:1.5}
#root .gm .pip{width:10px;height:10px}
#root .gm .tg-go{width:100%;min-height:48px}
#root .vs-seg{gap:8px;font-size:13px;color:$quiet}#root .vs-seg div{gap:0;background:$block;flex-wrap:nowrap}
#root .vs-seg button,#root .vs-wx{background:none!important;color:$ink!important;border:0!important;font-size:13px;padding:0 6px;flex:1 1 auto;min-height:38px}
#root .vs-seg button[aria-pressed=true]{background:$ink!important;color:$page!important}
#root .gm.vs .vs-wx{flex:none;padding:0;color:$quiet!important}
#root .gm.vs .vs-go .btn{flex:1 1 140px;min-height:48px}
/* the start button stays in view while you go through the choices above it */
@media (min-height:481px){#root .gm.vs>.vs-go{position:sticky;bottom:0;z-index:2;background:$page;padding:8px 0;margin:-8px 0}}

/* game */
#root .game{gap:32px;padding-top:4px;max-width:1360px}#root div:has(>.game)>.top{max-width:1360px}#root div:has(>.game)>.foot,#root .game~.foot{display:none}
@media (min-width:961px){#root .game{grid-template-columns:minmax(0,1fr) 290px}}
@media (min-width:641px){#root .game .screen{width:100%;max-height:calc(100vh - 236px);min-height:280px}#root .game .stage:has(.vs-opts,.ctrl .coach,.vs-panel .vs-go) .screen{max-height:calc(100vh - 344px);min-height:240px}html.qfs #root .game .stage .screen{max-height:none;min-height:0}}

#root .screen .banner>div{background:$page!important;color:$ink!important;border:0!important}#root .screen .banner *{color:$ink!important}#root .screen .clock i{background:$quiet!important}#root .screen .clock{background:$rule}
html.vs #root .ctlrow{display:none!important}
#root .screen .sit,#root .screen .chip,#root .screen .wxchip,#root .screen .frz{background:$page!important;color:$ink!important;border:0;font-size:13px;backdrop-filter:none}#root .screen .sit *,#root .screen .frz *{color:$ink!important;border-color:$rule}
#root .qfs-b{background:$page!important;color:$ink!important}
#root .keys,#root .stage>.hint,#root .throws.preview,#root .howthrow{display:none!important}
#root .ctrl{display:flex;flex-wrap:wrap;gap:10px 24px;align-items:center;margin-top:12px}#root .ctrl>*{margin:0}
#root .ctrl .pre,#root .ctrl .whistle,#root .ctrl .throws,#root .ctrl .touch,#root .ctrl .mo-card,#root .ctrl .coach{flex:1 1 100%}
#root .ctrl .pre{order:-2;display:flex;gap:8px}#root .ctrl .pre .btn{flex:1 1 0;min-height:52px}#root .ctrl .pre .btn.hot{flex-grow:2}
#root .ctrl .mo-card{order:-1}#root .ctrl .pnote,#root .ctrl:has(.pre) .sl-help{display:none!important}
#root .ctlrow,#root .prot{display:flex;gap:0;align-items:center;flex:1 1 auto!important}
#root .ctlrow span,#root .prot>span{display:none!important}
#root .ctlrow button,#root .prot button{background:$block!important;color:$ink!important;border:0!important;font-size:13px!important;min-height:36px;padding:0 10px!important;white-space:nowrap}
#root .ctlrow button.on,#root .prot button.on{background:$ink!important;color:$page!important}#root .prot small{display:none}#root .prot b{font-size:13px;color:inherit}
#root .throws button,#root .touch button{background:$block!important;color:$ink!important;border:0!important}#root .throws button *,#root .touch button *{color:inherit}
#root .touch svg,#root .touch svg *{color:$ink!important;stroke:currentColor}#root .touch>:not(button),#root .throws i{filter:saturate(.45)}#root .touch>:not(button) *{font-size:14px!important}#root .touch button.hot,#root .touch .bul{background:$ink!important;color:$page!important}
#root .sl-help{color:$quiet;opacity:1;font-size:14px;margin:0;text-align:left;flex:1 1 100%}
html.qfs #root .stage .coach{background:$page!important;padding:10px 12px!important}
html:not(.qfs) #root .coach,#root .side .coach{padding:0!important}
#root .coach{background:none!important;border:0!important;color:$ink!important;font-size:15px}#root .coach *{border:0!important;padding-left:0!important;color:inherit}#root .ctrl:has(.coach) .sl-help{display:none}
#root .mo-card{background:none;border:0;padding:0;margin:4px 0 0}#root .mo-card b{font-size:16px}#root .mo-card p{font-size:14px;color:$quiet}#root .mo-card .do{color:$ink}#root .mo-card.mo-hot b{color:$brick}

/* score line and messages against the computer */
#root .vs-bar{background:none;color:$ink;padding:4px 0 10px;margin:0;gap:8px 22px}
#root .vs-bar .tm{padding-left:14px;opacity:1}#root .vs-bar .tm.on:before{background:$ink;width:8px;height:8px;margin-top:-4px}#root .vs-bar .tm b{font-size:22px}#root .vs-bar .st,#root .vs-bar .st b{font-size:14px}
#root .vs-bar .ac button{background:none!important;color:$quiet!important;border:0!important;padding:0 6px;min-height:32px}#root .vs-bar .lv,#root .vs-bar .lv.mac{color:$quiet;opacity:1;font-size:13px}
html.vs #root .top .exit,html.vs #root .top .tally{display:none!important}
#root .vs-panel>div{background:none;color:$ink;padding:10px 0;margin:0}#root .vs-panel h3{color:$ink}#root .vs-panel ol{color:$quiet}#root .vs-panel p b{color:inherit}
#root .vs-opts{gap:8px}#root .vs-opts button{background:$block!important;color:$ink!important;border:0!important;font-size:15px}@media (hover:hover){#root .vs-opts button:hover:not(:disabled){background:$ink!important;color:$page!important}#root .vs-opts button:hover:not(:disabled) small{color:inherit}}#root .vs-opts small{color:$quiet;font-size:13px}#root .vs-panel .vs-skip{color:$quiet}

/* beside the field */
#root .side{gap:0}#root .side .card{background:none;border:0;padding:0;font-size:14px}
#root .side .card h2{font-size:22px!important;margin:0 0 6px;line-height:1.2}#root .side .dd,#root .side .stake{display:none!important}
#root .side .situ,#root .side .call,#root .side .call *{font-size:14px!important;color:$quiet}#root .side .call{gap:0 8px;margin-bottom:26px}#root .side .call b{color:$ink}#root .side .call span:last-child{display:none}
#root .split{margin-bottom:22px}#root .split p{font-size:14px;color:$quiet;margin:0 0 8px}#root .split>i{height:12px;gap:2px}
#root .split{--k:saturate(.4)}#root .split>i,#root .split li:before{filter:var(--k)}
#root .split ul{display:grid;gap:4px;margin-top:8px}#root .split li{font-size:14px;display:flex;align-items:center;gap:8px}#root .split li b{margin-left:auto}
#root .res .tag{background:none!important;color:$quiet!important;padding:0;font-size:14px;border:0}
#root .res .big{font-size:44px!important;line-height:1.1;color:$ink}#root .res .big small{font-size:14px;color:$quiet}
#root .res .meters li{font-size:14px}#root .res .meters .mb{height:10px;background:$block}#root .res .meters .mb b{background:$ink!important}#root .res .meters .full .mb b{background:$moss!important}#root .res .meters .mc{font-size:13px;color:$quiet}#root .res .meters *{font-size:14px}
#root .gr-q{margin:10px 0 0;font-size:14px;color:$quiet}#root .p200{background:none!important;border:0!important;padding:14px 0!important}#root .p200 *{color:$ink;font-size:14px}#root .p200 *{opacity:1}#root .p200 span,#root .p200 small{color:$quiet}
#root .fold svg,#root .fold canvas{filter:$chart}#root .opt{border:0!important;background:none!important;padding:10px 0}#root .opt em,#root .opt .rt u{border:0!important;padding:0!important;background:none!important;color:$quiet!important}#root .opt .bd{gap:4px 14px}#root .opt i{filter:saturate(.45)}#root .opt>b.long{font-size:14px!important}#root .fold{border-color:$rule;background:none}#root .fold summary{font-size:15px}#root .fold summary span{display:none}
#root .side .res>.row{display:none}
#root .whistle .wtag{background:none!important;color:$quiet!important;padding:0}#root .whistle .wsum b{font-size:22px}
@media (min-width:961px){html:not(.qfs) #root .game{position:relative}html:not(.qfs) #root .ctrl .mo-card{position:absolute;right:max(3vw,18px);top:var(--mo-top,424px);width:290px;margin:0}}
@media (min-width:961px){#root .whistle .wsum,#root .whistle .wcoach{display:none}}
#root .tbeat{background:none;border:0;padding:4px 0;min-height:84px}#root .tbeat .tk,#root .tbeat .tk *{color:$quiet!important}#root .tape button:not(.tbeat){border:0!important}#root .tproof{background:none;border:0;padding:8px 0}#root .tproof *{font-size:13px!important}

/* windows */
#root .modal{background:rgba(36,41,43,.55)}#root .modal>*{background:$page!important;border:0}#root .modal h2,#root .modal h3{color:$ink}
#root .h-steps li:before{background:$ink!important;color:$page!important}

#root .modal svg,#root .modal [style*=background]{filter:saturate(.4)}

/* end of the day */
#root .fin-w:has(>.nx),#root .fin-w:has(>.tnudge),#root .fin-all:empty{display:none!important}#root .fin{gap:0}#root .fin svg{filter:$chart}#root .fin-hero,#root .fin-in{height:auto!important;min-height:0!important}#root .fin-w{margin-top:26px!important;margin-bottom:0!important}#root .sc *{border-color:$rule}#root .sc svg{clip-path:inset(4px)}#root .sc [class*=tag],#root .sc em{background:none!important;color:$quiet!important;padding:0!important}
#root .fin-hero{background:none!important;color:$ink!important;min-height:0;padding:20px 0 10px}#root .fin-hero:before,#root .fin-hero:after,#root .fin-coin,#root .fin-w .nx,#root .tnudge,#root .played-like,#root .fin-hero .fin-verdict{display:none!important}
#root .fin-hero *{color:$ink!important}#root .fin-in{display:block;padding-block:0!important}#root .fin-rank{font-size:33px!important}#root .fin-rating b{font-size:44px!important}#root .fin-hero .pip{color:transparent!important}
#root .fin-card,#root .sc{background:none!important;border:0!important;border-top:2px solid $rule!important;padding:14px 0!important}
#root .share{background:$block!important;border:0!important}

@media (max-width:640px){
#root .throws b{font-size:17px!important}#root .throws b sup{margin-left:1px}
#root .screen .frz{right:54px!important;top:8px!important}#root .top{padding:10px 14px 6px}#root .top .brand h1{font-size:20px}
#root .today{padding-inline:14px}#root .vs-seg div{flex-wrap:nowrap}#root .vs-seg button{font-size:12px;padding:0 3px}#root .vs-seg button.mac{white-space:normal;line-height:1.1}
#root .vs-bar{padding:4px 0 8px;gap:6px 12px}#root .vs-bar .tm{display:grid;grid-template-columns:auto auto;gap:0 5px}#root .vs-bar .tm small{grid-column:1/-1;font-size:11px;line-height:1}#root .vs-bar .ac button{font-size:13px;padding:0 4px}#root .vs-bar .vs-wx{display:none}#root .vs-bar .tm{padding-left:12px}#root .vs-bar .st span{font-size:12px}
#root .ctlrow button{font-size:12px!important;padding:0 4px!important;flex:1 1 auto!important}#root .prot button{flex:1 1 0}#root .ctrl{gap:8px}
#root .side{margin-top:12px}}
@media (max-width:374px){#root .vs-bar{gap:4px 6px}#root .vs-bar .tm{padding-left:9px;gap:0 3px}#root .vs-bar .st span{font-size:11px}#root .vs-bar .ac button{font-size:12px;padding:0}}
`;
