// The game's name, everywhere a player sees it: the logo, both end zones, the boards in the stands, menus, help, share texts and the tab.
// Goes on last. Saved games keep their old storage names, so nobody loses anything. Written up in BRAND.md.
export const brand = { name: "Quick Read", daily: "Daily Five", best: "Strike", file: "quick-read" };

const N = "[\\w$]+";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Letters 7 wide (I is 3) and 9 high, two blocks thick, so they stay sharp on the slanted field.
const ART = {
  A: ["..###..", ".#####.", "##...##", "##...##", "##...##", "#######", "#######", "##...##", "##...##"],
  C: [".#####.", "#######", "##...##", "##.....", "##.....", "##.....", "##...##", "#######", ".#####."],
  D: ["#####..", "######.", "##..###", "##...##", "##...##", "##...##", "##..###", "######.", "#####.."],
  E: ["#######", "#######", "##.....", "##.....", "######.", "######.", "##.....", "#######", "#######"],
  H: ["##...##", "##...##", "##...##", "##...##", "#######", "#######", "##...##", "##...##", "##...##"],
  I: ["###", "###", "###", "###", "###", "###", "###", "###", "###"],
  K: ["##...##", "##..###", "##.###.", "#####..", "####...", "#####..", "##.###.", "##..###", "##...##"],
  O: [".#####.", "#######", "##...##", "##...##", "##...##", "##...##", "##...##", "#######", ".#####."],
  Q: [".#####.", "#######", "##...##", "##...##", "##...##", "##.#.##", "##..###", "#######", ".####.#"],
  R: ["######.", "#######", "##...##", "##...##", "#######", "######.", "##.##..", "##..##.", "##...##"],
  T: ["#######", "#######", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "..###.."],
  U: ["##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "#######", ".#####."],
};
// Rows of blocks as [x, y, width], x from the left.
export function lettering(text) {
  const words = text.toUpperCase().split(" "), out = []; let x = 0;
  words.forEach((w, i) => {
    if (i) x += 4;
    for (const c of w) {
      if (!ART[c]) throw new Error(`brand: draw the letter ${c} first`);
      ART[c].forEach((row, y) => { for (const m of row.matchAll(/#+/g)) out.push([x + m.index, y, m[0].length]); });
      x += ART[c][0].length + 1;
    }
    x -= 1;
  });
  return { w: x, h: 9, runs: out };
}
const path = (runs) => runs.map(([x, y, w]) => `M${x} ${y}h${w}v1h-${w}z`).join("");

// The tab: the first letter.
const icon = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -2 13 13" shape-rendering="crispEdges"><path fill="#24292b" d="M-3-2h13v13h-13z"/><path fill="#f4ecd6" d="${path(lettering(brand.name[0]).runs)}"/></svg>`;
const iconUrl = () => "data:image/svg+xml," + encodeURIComponent(icon());

export function addBrand(js) {
  const { name, daily, best, file } = brand, low = best.toLowerCase();
  const edit = (what, src, fn, count = 1) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== count) throw new Error(`brand: expected ${count} match for "${what}", found ${hits.length}`);
    for (const m of hits.reverse()) js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };
  // Plain words: [old, new, how many times].
  const say = (list) => list.forEach(([a, b, n = 1]) => edit(a.slice(0, 40), esc(a), () => b, n));

  // ---- the field and the stands
  const proj = [...js.matchAll(new RegExp(`function ${N}\\(e,t\\)\\{const n=(${N})\\(e,t\\),s=\\1\\(e\\+1,t\\),(${N})=\\1\\(e,t\\+1\\);return (${N})\\.setTransform\\((${N})\\*`, "g"))];
  if (proj.length !== 1) throw new Error(`brand: expected one ground transform, found ${proj.length}`);
  const [, P, , C] = proj[0];
  edit("end zones", `(${N})\\+(${N})>100&&\\1\\+${N}<110&&${N}\\((${N}),(${N})\\.g\\+5,"dimes",4\\.4,"#d8b25a","800","rgba\\(10,30,20,\\.45\\)"\\)`,
    (m) => `__brZone(${m[3]},${m[4]}.g,${m[1]}+${m[2]})`);
  edit("boards", `(\\?"TOUCHDOWN":)"dimes"`, (m) => `${m[1]}"${name.toUpperCase()}"`);

  // ---- the logo
  edit("logo", `"aria-label":"Dimes",children:(${N})\\.jsxs\\("span",\\{"aria-hidden":"true",children:\\["d",\\1\\.jsxs\\("span",\\{className:"wi",children:\\["ı",\\1\\.jsx\\(${N},\\{\\}\\)\\]\\}\\),"mes"\\]\\}\\)`,
    (m) => `"aria-label":"${name}",children:__brLogo(${m[1]})`);

  // ---- the daily game's name
  edit("daily card and menus", `(\\.jsx\\("(?:h3|b)",\\{children:)"Dimes"`, (m) => `${m[1]}"${daily}"`, 2);
  edit("daily link", `(\\{to:"dimes",children:)"Dimes"`, (m) => `${m[1]}"${daily}"`);
  edit("daily lock", `"Opens when you finish Dimes"`, () => `"Opens when you finish the ${daily}"`, 3);
  say([[" five more under the lights. Opens when you finish Dimes.", ` five more under the lights. Opens when you finish the ${daily}.`],
    ["How to play Dimes", "How to play"], ["`Dimes No. ${", `\`${name} No. \${`], ["`Dimes Keys No. ${", `\`${name} Keys No. \${`], [" on Dimes No. ${", ` on ${name} No. \${`, 2], ["(Dimes No. ${", `(${name} No. \${`],
    ["Dimes feedback: ", `${name} feedback: `], ["Dimes Gold", `${name} Gold`], ["Dimes 1v1", `${name} 1v1`], ["\"The Dimes Daily\"", `"The ${name} Daily"`], ["By the Dimes Daily staff", `By the ${name} Daily staff`],
    ["A new Saturday Drive every week at qbdimes.io", "A new Saturday Drive every week"], ["QB Dimes Saturday Drive", `${name} Saturday Drive`], ["`dimes-drive-$", `\`${file}-drive-$`, 2], ["Dimes coin", `${name} coin`]]);
  edit("coin edge", `"DIMES":\`DIMES NO\\. `, () => `"${name.toUpperCase()}":\`${name.toUpperCase()} NO. `);
  edit("newspaper address", `fillText\\("qbdimes\\.io"`, () => `fillText("${name.toUpperCase()}"`);

  // ---- a perfect deep throw, and how the day is ranked
  edit("throw names", `((?:\\?|P:))"Dime"`, (m) => `${m[1]}"${best}"`, 3);
  edit("stat", `\\.jsx\\("dt",\\{children:"Dimes"`, () => `.jsx("dt",{children:"${best}s"`, 3);
  edit("your stats", `\\["Dimes",(?=${N}\\.dimes\\])`, () => `["${best}s",`);
  edit("one", `===1\\?"1 dime":\`(\\$\\{${N}\\.dimes\\}) dimes\``, (m) => `===1?"1 ${low}":\`${m[1]} ${low}s\``, 2);
  edit("coin count", `(\\$\\{${N}\\}) DIME(\\$\\{${N}===1\\?"":"S"\\})`, (m) => `${m[1]} ${best.toUpperCase()}${m[2]}`);
  edit("share count", `(passer rating, \\$\\{${N}\\(e\\)\\}) dime(\\$\\{)`, (m) => `${m[1]} ${low}${m[2]}`);
  say([["That’s a dime.\"", `That’s a ${low}."`, 2], ["Dime. Put it where", `${best}. Put it where`], ["Dime. Clip it", `${best}. Clip it`], ["Too short to call it a dime.", `Too short to call it a ${low}.`],
    ["a perfect throw here is not a dime.", `a perfect throw here is not a ${low}.`], ["Got a dime or two in there.", `Got a ${low} or two in there.`], ["Got first downs, no dimes.", `Got first downs, no ${low}s.`],
    ["on every dime.", `on every ${low}.`, 4], ["Dime / Laser", `${best} / Laser`], ["A dime goes 12+ yards", `A ${low} goes 12+ yards`], ["dimes, picks, coins", `${low}s, picks, rating`],
    ["Your day ends as a dime, a nickel or a penny.", "Your day ends as gold, silver or bronze."], ["Dime, a great day", "Gold, a great day"], ["\"Nickel\"", "\"Silver\""], ["\"Penny\"", "\"Bronze\""],
    ["\"ONE DIME\"", "\"GOLD DAY\""], ["\"FIVE CENTS\"", "\"SILVER DAY\""], ["\"ONE CENT\"", "\"BRONZE DAY\""], ["children:\"dime\"", `children:"${low}"`]]);
  if (js.includes('"Dime! "')) say([["\"Dime! \"", `"${best}! "`], ["dime ? \"Dime\" :", `dime ? "${best}" :`], ["\"That’s a dime\" :", `"That’s a ${low}" :`]]);   // the finer grades
  edit("the day in words", `children:\\["A ",(${N})," for the day\\. ",`, (m) => `children:["A ",{dime:"gold",nickel:"silver",penny:"bronze"}[${m[1]}]," day. ",`);

  // ---- no emojis: shared results are written in words
  const kinds = (p, l) => `{P:"${p}",L:"${l}",G:"Good",M:"Miss",X:"Pick",S:"Sack"}`;
  edit("shared day", `\\{L:"🟡",P:"🪙",G:"🟢",M:"⚪",X:"🔴",S:"⚫"\\}`, () => kinds(best, "Laser"));
  edit("shared drive", `\\{P:"🟩",L:"🟩",G:"🟨",M:"⬜",X:"🟥",S:"🟥"\\}`, () => kinds("Great", "Great"));
  edit("shared day line", `(\\.map\\(r=>${N}\\[r\\]\\)\\.join\\()""`, (m) => `${m[1]}", "`);
  edit("shared drive line", `(\\.map\\(x=>${N}\\[x\\]\\?\\?)"⬜"\\)\\.join\\(""\\)`, (m) => `${m[1]}"Miss").join(", ")`);
  edit("shared night", ` 🌙(\\$\\{"PLG"\\.includes\\(e\\.tags\\[4\\]\\?\\?"-"\\)\\?)" 💰"`, (m) => `${m[1]}", good last throw"`);
  edit("shared keys", `\\?"🟨":"🟩":"🟧"`, () => `?"Close":"Right":"Wrong"`);
  edit("shared keys line", `(\\n\\$\\{${N}\\.res\\.map\\(${N}\\)\\.join\\()""`, (m) => `${m[1]}", "`);
  edit("shared moment", `"✅":"❌"`, () => `"good":"missed"`);
  edit("right in the table", `" ✓":""`, () => `" (right)":""`);

  // ---- shared links point at wherever the game is running
  edit("address", `\\\`https://\\$\\{(${N})\\}\\\``, () => "__brUrl()", 3);
  const yo = [...js.matchAll(new RegExp(`(${N})="qbdimes\\.io"`, "g"))]; if (yo.length !== 1) throw new Error("brand: address not found");
  js = js.replaceAll(`https://\${${yo[0][1]}}`, "${__brUrl()}").replaceAll(`\n\${${yo[0][1]}}\``, "\n${__brUrl()}`").replaceAll(`\\n\${${yo[0][1]}}\``, "\\n${__brUrl()}`");

  // ---- help, the foot of the page and the fine print. The other pages of the first site are not part of this game.
  edit("foot", `"© 2026 QB Dimes\\. All rights reserved\\. (Coverage, route and pressure models[^"]*?via nflverse\\. )Dimes isn’t affiliated[^"]*"," ",(${N})\\.jsx\\("a",\\{className:"lnk",href:"/how-to-play/",children:"How to play"\\}\\)," ",\\2\\.jsx\\("a",\\{className:"lnk",href:"/faq/",[^}]*\\}\\)," ",\\2\\.jsx\\("a",\\{className:"lnk",href:"/about/",[^}]*\\}\\)," ",\\2\\.jsx\\("button",\\{className:"lnk",onClick:\\(\\)=>e\\("feedback"\\),[^}]*\\}\\)," ",\\2\\.jsx\\("a",\\{className:"lnk",href:"/privacy\\.html",[^}]*\\}\\)," ",`,
    (m) => `"${name}. ${m[1]}Not affiliated with the NFL or its teams. Built from QB Dimes, copyright 2026 QB Dimes."," ",${m[2]}.jsx("button",{className:"lnk",onClick:()=>e("help"),children:"How to play"})," ",`);
  edit("menu", `(${N})\\.jsx\\("li",\\{children:\\1\\.jsx\\("a",\\{href:"/how-to-play/",children:\\1\\.jsx\\("b",\\{children:"How to play"\\}\\)\\}\\)\\}\\),\\1\\.jsx\\("li",\\{children:\\1\\.jsx\\("a",\\{href:"/faq/",[^}]*\\}\\)\\}\\)\\}\\),\\1\\.jsx\\("li",\\{children:\\1\\.jsx\\("a",\\{href:"/about/",[^}]*\\}\\)\\}\\)\\}\\)`,
    (m) => `${m[1]}.jsx("li",{children:${m[1]}.jsx("button",{onClick:()=>t("help"),children:${m[1]}.jsx("b",{children:"How to play"})})})`);
  edit("menu feedback", `,(${N})\\.jsx\\("li",\\{children:\\1\\.jsx\\("button",\\{onClick:\\(\\)=>t\\("feedback"\\),children:\\1\\.jsx\\("b",\\{children:"Send feedback"\\}\\)\\}\\)\\}\\)`, () => "");
  edit("top links", `(${N})\\.jsx\\("a",\\{href:"/how-to-play/",children:"How to play"\\}\\),\\1\\.jsx\\("a",\\{href:"/faq/",children:"FAQ"\\}\\),\\1\\.jsx\\("a",\\{href:"/about/",children:"About"\\}\\),\\1\\.jsx\\("button",\\{onClick:\\(\\)=>e\\("feedback"\\),children:"Feedback"\\}\\)`,
    (m) => `${m[1]}.jsx("button",{onClick:()=>e("help"),children:"How to play"})`);
  // Ads, visit counts and uploads are off in this copy, so the fine print says what is true here.
  edit("what it keeps", `"What Dimes keeps"\\}\\),(${N})\\.jsxs\\("p",\\{children:\\["No accounts\\. Ads, run by Mediavine[^"]*"," ",\\1\\.jsx\\("a",\\{href:"/privacy\\.html",children:"privacy policy"\\}\\),"[^"]*"\\]\\}\\)`,
    (m) => `"What ${name} keeps"}),${m[1]}.jsx("p",{children:"No accounts, no ads, no tracking. Nothing you do here is sent anywhere."})`);
  edit("the split", `(${N})\\.jsxs\\(\\1\\.Fragment,\\{children:\\[\\1\\.jsxs\\("p",\\{children:\\[\\1\\.jsx\\("b",\\{children:"The daily split\\."\\}\\).*?(\\1\\.jsx\\("button",\\{className:"btn ghost",onClick:${N},children:${N}\\?"Tap again to erase":"Reset this device"\\}\\)).*?\\1\\.jsx\\("p",\\{className:"fine","aria-live":"polite",children:${N}\\}\\)\\]\\}\\),\\1\\.jsxs\\("p",\\{children:\\["Questions or deletion requests: ".{0,80}?,"\\."\\]\\}\\)`,
    (m) => `${m[1]}.jsx("div",{className:"lrow",children:${m[2]}})`);
  say([[", along with a random ID for the daily split.", "."], ["streak and looks, not the random ID. It", "streak and looks. It"], ["\"Dimes is free and just for fun.", `"${name} is free and just for fun. It is built from QB Dimes, copyright 2026 QB Dimes.`], ["so treat them as estimates. Dimes isn’t", `so treat them as estimates. ${name} isn’t`],
    ["Type: Rethink Sans and Bodoni Moda, both under the SIL Open Font License 1.1.", "Type: Departure Mono, Rethink Sans and Bodoni Moda, all under the SIL Open Font License 1.1."]]);

  const at = js.lastIndexOf("export{");
  if (at < 0) throw new Error("brand: no end of file found");
  const code = RUNTIME.replaceAll("$proj", () => P).replaceAll("$ctx", () => C).replace("$text", () => JSON.stringify(lettering(name)))
    .replaceAll("$name", () => JSON.stringify(name)).replace("$icon", () => JSON.stringify(iconUrl()));
  return `${js.slice(0, at)}\n${code}\n${js.slice(at)}`;
}

const RUNTIME = String.raw`
const __brText = $text;
// Painted on the grass block by block, so it follows the slant of the field and never blurs.
function __brZone(mid, goal, top) {
  const C = $ctx, cw = .54, ch = .7, T = __brText, x0 = mid - T.w * cw / 2;
  const paint = (runs, y0, col) => {
    C.beginPath();
    for (const [x, y, w] of runs) {
      const l = x0 + x * cw, r = l + w * cw, t = y0 - y * ch, b = t - ch - .02;
      const q = [$proj(l, t), $proj(r, t), $proj(r, b), $proj(l, b)]; if (q.some((k) => k[3] < 1)) continue;
      C.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) C.lineTo(q[i][0], q[i][1]); C.closePath();
    }
    C.fillStyle = col; C.fill();
  };
  // The far end zone, then the one behind you.
  for (const c of [goal + 5, goal - 105]) {
    if (c > 0 ? top <= 100 : goal < 78) continue;
    paint(T.runs, c + 9 * ch / 2, "#eee8d6");
  }
}
// The logo at the top of the page: the same letters.
function __brLogo(J) {
  const d = __brText.runs.map(([x, y, w]) => "M" + x + " " + y + "h" + w + "v1h-" + w + "z").join(""), w = __brText.w;
  return J.jsx("svg", { viewBox: "0 0 " + w + " 9", width: w * 2, height: 18, shapeRendering: "crispEdges", "aria-hidden": "true", className: "br-logo", children: J.jsx("path", { d, style: { fill: "currentColor" } }) });
}
function __brUrl() { return typeof location < "u" && /^http/.test(location.protocol) ? location.origin : ""; }
if (typeof document !== "undefined" && document.head) {
  document.title = $name;
  document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"],link[rel="manifest"]').forEach((l) => l.remove());
  const l = document.createElement("link"); l.rel = "icon"; l.type = "image/svg+xml"; l.href = $icon; document.head.append(l);
  const css = document.createElement("style"); css.textContent = "#root .top .brand h1 .br-logo{display:block;height:18px;width:auto}"; document.head.append(css);
}
`;

// The page around the game, before it has loaded. For serve.mjs.
export function brandPage(html) {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${brand.name}</title>`)
    .replace(/<link rel="(?:icon|apple-touch-icon|manifest|canonical)"[^>]*>\s*/g, (m) => (m.includes('"icon"') ? `<link rel="icon" type="image/svg+xml" href="${iconUrl()}">` : ""))
    .replace(/<meta\s+(?:name|property)="(?:og:|twitter:|claude:|description|copyright)[^>]*>\s*/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "")
    .replace(/(<div id="root">)[\s\S]*?(<\/main>)\s*(<\/div>)/, `$1$3`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript><p>${brand.name} needs JavaScript to run.</p></noscript>`);
}
