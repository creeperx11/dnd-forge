// ---- Item art: the forge draws each item itself (no outside service) ----
// itemArt(o) returns an animated SVG. Options:
//   forge: 'Weapon' | 'Ranged' | 'Armor' | 'Arcane' (forge title)   text: name, weapon type, material words
//   key: forge|type|material. Picks the item's shape, so it looks the same while forged and once done
//   mat: material name (its metal colours)   ess: essence ids, strongest first   cols: their colours, same order
//   frac: 0..1 how grand (rarity)   seed: number for small details   shat: shattered
//   prog: 0..1 how much is forged (TV), prev: the previous prog   fx: the forging step being done (TV)
//   res: how the last roll went (nat20, legendary, great, basic, fail, nat1): a one-time burst
//   reveal: play the finished-item reveal   over: let effects spill past the frame   w: css width
var IART_N = 0;
function iartRand(seed) { var s = (Math.abs(Math.floor(+seed || 1)) % 2147483646) + 1; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
function iartHash(t) { t = String(t || ''); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483646 + 1; }
// every weapon, ranged weapon and armor type: [drawing, variant, size, sword shape]
var IART_WT = {
  club: ['club', 0], greatclub: ['club', 1], dagger: ['dagger', 0], handaxe: ['axe', 2, .8], javelin: ['javelin', 0], lighthammer: ['hammer', 0, .78], mace: ['mace', 1], quarterstaff: ['qstaff', 0], sickle: ['sickle', 0], spear: ['spear', 0],
  battleaxe: ['axe', 0], flail: ['flail', 0], glaive: ['spear', 3], greataxe: ['axe', 1], greatsword: ['sword', 0, 1, [4, 15, 44, 1, 1]], halberd: ['spear', 2], lance: ['lance', 0], longsword: ['sword', 0, 1, [14, 11, 32, 0]], maul: ['hammer', 2], morningstar: ['mace', 0], pike: ['pike', 0],
  rapier: ['sword', 0, 1, [6, 4.6, 22, 3, 0, 1]], scimitar: ['sword', 2, 1, [22, 11, 26, 0]], shortsword: ['sword', 1, 1, [58, 10, 20, 2]], trident: ['spear', 1], warhammer: ['hammer', 1], warpick: ['pick', 0], whip: ['whip', 0],
  longbow: ['bow', 0], shortbow: ['bow', 1, .84], lightcrossbow: ['crossbow', 0], handcrossbow: ['crossbow', 0, .7], heavycrossbow: ['crossbow', 1], sling: ['sling', 0], dart: ['dart', 0], blowgun: ['blowgun', 0], musket: ['gun', 0], pistol: ['gun', 1]
};
function iartWt(t) { var w = String(t || '').toLowerCase().split(/\s+/)[0]; return IART_WT[w] ? w : ''; }
function iartKind(forge, t, h) {
  t = String(t || '').toLowerCase(); var f = String(forge || '').toLowerCase();
  var wt = iartWt(t); if (wt && !/arcane|focus|armor|armour/.test(f)) return IART_WT[wt][0];
  if (/jewel/.test(f)) return /amulet|pendant|locket|charm|pearl|bell/.test(t) ? 'amulet' : /ring|band|signet|torc|wire|coil|setting/.test(t) ? 'ring' : (h % 2 ? 'amulet' : 'ring');
  if (/instrument/.test(f)) return /drum|gong|skin|rattle|snare/.test(t) ? 'drum' : /horn|conch|flute|pipe|reed|bell|harmonica/.test(t) ? 'horn' : /string|fret|neck|body|top|wood|oak|pine|willow/.test(t) ? 'lute' : ['lute', 'drum', 'horn'][h % 3];
  if (/tattoo/.test(f)) return 'sigil';
  if (/vehicle/.test(f)) return 'ship';
  if (/ parts$/.test(f)) return 'arm';
  if (/golem/.test(f)) return 'heart';
  if (/still|potion/.test(f)) return 'flask';
  if (/banner/.test(f)) return 'banner';
  if (/arcane|focus/.test(f)) return /wand|feather/.test(t) ? 'wand' : /amulet|pendant|holy|symbol|locket|talisman|medallion|reliquary/.test(t) ? 'amulet' : /totem|idol|mask|skull|antler/.test(t) ? 'totem' : /\brod\b|sceptre|scepter|mace/.test(t) ? 'rod' : /shard|prism|quartz|crystal(?! ball)|geode/.test(t) ? 'crystal' : /\borb\b|sphere|crystal ball|pearl|\beye\b|heart|core|diamond|mana|vial|phylactery/.test(t) ? 'orb' : /tome|book|grimoire|codex|dust|sand/.test(t) ? 'tome' : /\bring\b|\bband\b|signet|charm|rope/.test(t) ? 'ring' : /staff|stave|root|willow|bone/.test(t) || !h ? 'staff' : ['staff', 'wand', 'orb', 'tome', 'ring', 'amulet', 'crystal', 'rod', 'totem'][h % 9];
  if (/armor|armour/.test(f)) return /shield|buckler|aegis/.test(t) ? 'shield' : 'plate';
  if (/ranged/.test(f) || /\bbow\b|longbow|shortbow|crossbow|sling/.test(t)) return /crossbow/.test(t) ? 'crossbow' : 'bow';
  if (/axe/.test(t)) return 'axe';
  if (/hammer|maul|pick/.test(t)) return 'hammer';
  if (/mace|morningstar|flail|club|cudgel/.test(t)) return 'mace';
  if (/spear|lance|pike|halberd|glaive|trident|javelin/.test(t)) return 'spear';
  if (/dagger|knife|dirk|sickle/.test(t)) return 'dagger';
  return 'sword';
}
function iartMetal(t) {
  t = String(t || '').toLowerCase();
  if (/gold|aurum|sun/.test(t)) return ['#fef3c7', '#f59e0b', '#78350f'];
  if (/adamant/.test(t)) return ['#ddd6fe', '#5b21b6', '#1e1b4b'];
  if (/mithral|mithril|silver|moon/.test(t)) return ['#f8fafc', '#cbd5e1', '#475569'];
  if (/bone|ivory|tooth|horn/.test(t)) return ['#fffbeb', '#e7e5d0', '#78716c'];
  if (/crystal|glass|ice|frost|diamond/.test(t)) return ['#ecfeff', '#67e8f9', '#0e7490'];
  if (/obsidian|onyx|shadow|night|black|void/.test(t)) return ['#a1a1aa', '#3f3f46', '#09090b'];
  if (/copper|bronze|brass/.test(t)) return ['#fed7aa', '#c2410c', '#431407'];
  if (/dragon|scale|blood|ruby/.test(t)) return ['#fecaca', '#b91c1c', '#450a0a'];
  if (/wood|oak|yew|ash|root|bark|branch/.test(t)) return ['#e7c9a0', '#92603a', '#3f2a1a'];
  if (/jade|verdant|emerald/.test(t)) return ['#d1fae5', '#10b981', '#064e3b'];
  if (/star|meteor|sky/.test(t)) return ['#e0e7ff', '#818cf8', '#1e1b4b'];
  if (/lava|magma|ember|cinder/.test(t)) return ['#fed7aa', '#ea580c', '#431407'];
  if (/coral|pearl|shell/.test(t)) return ['#fff1f2', '#fda4af', '#9f1239'];
  if (/chitin|carapace|insect|beetle/.test(t)) return ['#d9f99d', '#4d7c0f', '#1a2e05'];
  if (/platinum/.test(t)) return ['#f8fafc', '#e2e8f0', '#64748b'];
  if (/living|flesh|sinew/.test(t)) return ['#fecdd3', '#e11d48', '#4c0519'];
  if (/aether|ether|cloud/.test(t)) return ['#f0f9ff', '#bae6fd', '#0c4a6e'];
  return ['#f4f4f5', '#a1a1aa', '#3f3f46'];
}
var IART_RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
function iartF(n) { return Math.round(n * 10) / 10; }
// a group placed at x,y whose children are drawn around 0,0
function iartAt(x, y, inner, extra) { return '<g transform="translate(' + iartF(x) + ',' + iartF(y) + ')' + (extra || '') + '"><g>' + inner + '</g></g>'; }
function iartAnim(attr, values, dur, begin, once) { return '<animate attributeName="' + attr + '" values="' + values + '" dur="' + iartF(dur) + 's"' + (begin ? ' begin="' + iartF(begin) + 's"' : '') + (once === 0 ? ' fill="freeze"' : ' repeatCount="indefinite"') + '/>'; }
function iartSpin(cx, cy, dur, rev) { return '<animateTransform attributeName="transform" type="rotate" from="' + (rev ? 360 : 0) + ' ' + iartF(cx) + ' ' + iartF(cy) + '" to="' + (rev ? 0 : 360) + ' ' + iartF(cx) + ' ' + iartF(cy) + '" dur="' + dur + 's" repeatCount="indefinite"/>'; }
function iartMove(dx, dy, dur, begin, once) { return '<animateTransform attributeName="transform" type="translate" values="0,0;' + iartF(dx) + ',' + iartF(dy) + '" dur="' + iartF(dur) + 's"' + (begin ? ' begin="' + iartF(begin) + 's"' : '') + (once === 0 ? ' fill="freeze"' : ' repeatCount="indefinite"') + '/>'; }
function iartBob(dy, dur) { return '<animateTransform attributeName="transform" type="translate" values="0,0;0,' + dy + ';0,0" dur="' + dur + 's" repeatCount="indefinite"/>'; }
// evenly spaced points along a polyline
function iartAlong(pts, n) {
  var L = [0], i, tot; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); tot = L[L.length - 1] || 1;
  var out = []; for (var k = 0; k < n; k++) { var d = tot * (n === 1 ? .5 : k / (n - 1)), j = 1; while (j < L.length - 1 && L[j] < d) j++; var t = (d - L[j - 1]) / ((L[j] - L[j - 1]) || 1); out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]); } return out;
}
function iartFlame(s, c1, c2, dur) { var F = iartF; return '<path d="M0,0 C' + F(-s * .7) + ',' + F(-s * .5) + ' ' + F(-s * .4) + ',' + F(-s * 1.4) + ' 0,' + F(-s * 2.2) + ' C' + F(s * .4) + ',' + F(-s * 1.4) + ' ' + F(s * .7) + ',' + F(-s * .5) + ' 0,0 Z" fill="' + c1 + '" opacity=".85"/><path d="M0,0 C' + F(-s * .35) + ',' + F(-s * .3) + ' ' + F(-s * .2) + ',' + F(-s * .8) + ' 0,' + F(-s * 1.3) + ' C' + F(s * .2) + ',' + F(-s * .8) + ' ' + F(s * .35) + ',' + F(-s * .3) + ' 0,0 Z" fill="' + c2 + '"/><animateTransform attributeName="transform" type="scale" values="1 1;.85 1.25;1.1 .9;.95 1.15;1 1" dur="' + F(dur) + 's" repeatCount="indefinite"/>'; }
function iartBolt(a, b, R) { var p = [a], n = 5; for (var i = 1; i < n; i++) { var t = i / n; p.push([a[0] + (b[0] - a[0]) * t + (R() - .5) * 22, a[1] + (b[1] - a[1]) * t + (R() - .5) * 22]); } p.push(b); return p.map(function (q) { return iartF(q[0]) + ',' + iartF(q[1]); }).join(' '); }
function iartStar(s, col) { var F = iartF; return '<path d="M0,' + F(-s) + ' L' + F(s * .22) + ',' + F(-s * .22) + ' L' + F(s) + ',0 L' + F(s * .22) + ',' + F(s * .22) + ' L0,' + F(s) + ' L' + F(-s * .22) + ',' + F(s * .22) + ' L' + F(-s) + ',0 L' + F(-s * .22) + ',' + F(-s * .22) + ' Z" fill="' + col + '"/>'; }

// ---- painted parts. Items are drawn upright around x=100, then tilted ----
function iartParts(P) {
  var id = P.id, M = P.M, F = iartF, RS = P.RS;
  var U = function (n) { return 'url(#' + id + n + ')'; };
  var o = { n: 0 }, T = P.T || {}, TR = iartRand(iartHash(id + '#t'));
  // surface marks from how the item was made and what it is made of, drawn inside a part's outline
  o.tex = function (d, ridge) {
    var t = '', k;
    if (T.crystal) { t += '<path d="' + d + '" fill="#bae6fd" opacity=".22"/>'; for (k = 0; k < 7; k++) t += '<path d="M' + F(70 + TR() * 60) + ',' + F(TR() * 200) + ' l' + F((TR() - .5) * 40) + ',' + F(20 + TR() * 40) + '" stroke="#fff" stroke-width=".6" opacity=".5"/>'; }
    if (T.fold) t += '<path d="' + d + '" fill="' + U('dm') + '" opacity=".5"/>';
    if (T.hammer) t += '<path d="' + d + '" fill="' + U('hm') + '" opacity=".55"/>';
    if (T.scales) t += '<path d="' + d + '" fill="' + U('sc') + '" opacity=".6"/>';
    if (T.bone) t += '<path d="' + d + '" fill="' + U('bn') + '" opacity=".5"/>';
    if (T.grain) t += '<path d="' + d + '" fill="#6b4a2b" opacity=".35" filter="' + U('wg') + '"/>';
    if (T.speck) for (k = 0; k < 26; k++) t += '<circle cx="' + F(60 + TR() * 80) + '" cy="' + F(TR() * 230) + '" r="' + F(.4 + TR() * .9) + '" fill="#fff" opacity="' + F(.4 + TR() * .5) + '"/>';
    if (T.quench) t += '<path d="' + d + '" fill="none" stroke="' + T.quench + '" stroke-width="5.5" opacity=".42" filter="' + U('hw') + '"/>';
    if (T.inlay && ridge) t += '<path d="' + ridge + '" fill="none" stroke="' + P.accent + '" stroke-width="1.1" transform="translate(-3.2,0)"/><path d="' + ridge + '" fill="none" stroke="' + P.accent + '" stroke-width="1.1" transform="translate(3.2,0)"/>';
    if (T.engrave && ridge) t += '<path d="' + ridge + '" fill="none" stroke="#120d09" stroke-width="2.2" stroke-dasharray="3 2 1 2" opacity=".55"/>';
    if (T.rust) t += '<path d="' + d + '" fill="#9a3412" opacity=".8" filter="' + U('ru') + '"/>';
    if (T.serrate) t += '<path d="' + d + '" fill="none" stroke="#0c0a09" stroke-width="2.6" stroke-dasharray="2.4 2.6"/>';
    if (T.nicks) t += '<path d="' + d + '" fill="none" stroke="#0c0a09" stroke-width="3.2" stroke-dasharray="1.6 ' + F(40 / T.nicks) + '" stroke-dashoffset="' + F(TR() * 30) + '"/>';
    return t;
  };
  // the same marks, clipped to any outline (armour, shields, covers, shafts)
  o.texIn = function (d, ridge) { var t = o.tex(d, ridge); if (!t) return ''; var n = ++o.n; return '<clipPath id="' + id + 'tx' + n + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + 'tx' + n + ')">' + t + '</g>'; };
  // a pattern laid over an outline
  o.fillIn = function (d, pat, op) { return '<path d="' + d + '" fill="' + U(pat) + '" opacity="' + (op || 1) + '"/>'; };
  // stitches running just inside an outline
  o.stitches = function (d, cx, cy, sc) { sc = sc || .93; return '<path d="' + d + '" fill="none" stroke="#e7dcc0" stroke-width="1.1" stroke-dasharray="3 2.4" opacity=".75" transform="translate(' + F(cx * (1 - sc)) + ',' + F(cy * (1 - sc)) + ') scale(' + sc + ')"/>'; };
  // a row of rivet heads
  o.rivets = function (pts, r) { return pts.map(function (p) { return o.sphere(p[0], p[1], r || 2, U('As')); }).join(''); };
  // chain links hanging in a fringe or wound along a line
  o.chainLine = function (x0, y0, x1, y1, n) { var t = ''; for (var k = 0; k <= n; k++) { var x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, a = Math.atan2(y1 - y0, x1 - x0) * 57.3; t += '<ellipse cx="' + F(x) + '" cy="' + F(y) + '" rx="' + (k % 2 ? 2 : 4) + '" ry="' + (k % 2 ? 4 : 2.2) + '" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2.6" transform="rotate(' + F(a) + ' ' + F(x) + ' ' + F(y) + ')"/><ellipse cx="' + F(x) + '" cy="' + F(y) + '" rx="' + (k % 2 ? 2 : 4) + '" ry="' + (k % 2 ? 4 : 2.2) + '" fill="none" stroke="' + U('A') + '" stroke-width="1.6" transform="rotate(' + F(a) + ' ' + F(x) + ' ' + F(y) + ')"/>'; } return t; };
  // a hanging feather
  o.feather = function (x, y, ang, len, col) { return '<g transform="rotate(' + F(ang) + ' ' + F(x) + ' ' + F(y) + ')"><path d="M' + F(x) + ',' + F(y) + ' q' + F(-len * .32) + ',' + F(len * .45) + ' 0,' + F(len) + ' q' + F(len * .32) + ',' + F(-len * .55) + ' 0,' + F(-len) + ' Z" fill="' + col + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".5"/><path d="M' + F(x) + ',' + F(y) + ' v' + F(len) + '" stroke="#f5f5f4" stroke-width=".6" opacity=".7"/>' + [.3, .5, .7].map(function (q) { return '<path d="M' + F(x) + ',' + F(y + len * q) + ' l' + F(-len * .18) + ',' + F(len * .08) + ' M' + F(x) + ',' + F(y + len * q) + ' l' + F(len * .18) + ',' + F(len * .08) + '" stroke="#0c0a09" stroke-opacity=".3" stroke-width=".5"/>'; }).join('') + '</g>'; };
  // a curling horn
  o.horn = function (x, y, flip) { var f = flip ? -1 : 1; return '<path d="M' + F(x) + ',' + F(y) + ' q' + F(-14 * f) + ',-6 ' + F(-20 * f) + ',-24 q' + F(-2 * f) + ',-10 ' + F(6 * f) + ',-14 q' + F(-4 * f) + ',10 ' + F(2 * f) + ',16 q' + F(6 * f) + ',10 ' + F(18 * f) + ',14 Z" fill="' + U('bo') + '" stroke="#0c0a09" stroke-opacity=".45" stroke-width=".7"/><path d="M' + F(x - 6 * f) + ',' + F(y - 2) + ' l' + F(-3 * f) + ',-4 M' + F(x - 12 * f) + ',' + F(y - 7) + ' l' + F(-3 * f) + ',-4 M' + F(x - 17 * f) + ',' + F(y - 14) + ' l' + F(-3 * f) + ',-3" stroke="#4f4636" stroke-width=".8" opacity=".6"/>'; };
  // a glowing heart-stone that beats slowly
  o.heartGlow = function (x, y, r) { return '<circle cx="' + F(x) + '" cy="' + F(y) + '" r="' + F(r * 2.2) + '" fill="url(#' + id + 'a)"><animate attributeName="r" values="' + F(r * 1.8) + ';' + F(r * 2.6) + ';' + F(r * 1.8) + '" dur="1.6s" repeatCount="indefinite"/></circle>' + o.gem(x, y, r); };
  // little gears
  o.gear = function (x, y, r) { var t = ''; for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; t += '<rect x="' + F(x - 1.6) + '" y="' + F(y - r - 2.4) + '" width="3.2" height="3.4" fill="' + U('A') + '" transform="rotate(' + F(a * 57.3) + ' ' + F(x) + ' ' + F(y) + ')"/>'; } return '<g>' + t + '<circle cx="' + F(x) + '" cy="' + F(y) + '" r="' + F(r) + '" fill="' + U('A') + '" stroke="#0c0a09" stroke-opacity=".5" stroke-width=".6"/><circle cx="' + F(x) + '" cy="' + F(y) + '" r="' + F(r * .35) + '" fill="#1c1917"/><animateTransform attributeName="transform" type="rotate" from="0 ' + F(x) + ' ' + F(y) + '" to="360 ' + F(x) + ' ' + F(y) + '" dur="12s" repeatCount="indefinite"/></g>'; };
  // copper wire wound round a shaft
  o.wire = function (x, w, y0, y1, col) { var t = ''; for (var k = y0; k < y1; k += 3.2) t += '<path d="M' + F(x - .5) + ',' + F(k + 2) + ' Q' + F(x + w / 2) + ',' + F(k - 1) + ' ' + F(x + w + .5) + ',' + F(k + .6) + '" fill="none" stroke="' + (col || '#c27c3e') + '" stroke-width="1.4"/>'; return t; };
  // a vine with leaves growing along a line
  o.vine = function (x, y0, y1, amp) { var p = 'M' + F(x) + ',' + F(y0), lv = '', k = 0; for (var y = y0; y < y1; y += 12, k++) { p += ' Q' + F(x + (k % 2 ? amp : -amp)) + ',' + F(y + 6) + ' ' + F(x) + ',' + F(y + 12); if (k % 2 === 0) lv += '<path d="M' + F(x + (k % 4 ? 6 : -6)) + ',' + F(y + 6) + ' q' + (k % 4 ? 7 : -7) + ',-6 ' + (k % 4 ? 12 : -12) + ',1 q' + (k % 4 ? -6 : 6) + ',5 ' + (k % 4 ? -12 : 12) + ',-1 Z" fill="#4d7c0f" stroke="#1a2e05" stroke-width=".5"/>'; } return '<path d="' + p + '" fill="none" stroke="#365314" stroke-width="2"/>' + lv; };
  // a small skull
  o.skull = function (x, y, s) { s = s || 1; return '<g transform="translate(' + F(x) + ',' + F(y) + ') scale(' + s + ')"><path d="M-9,0 Q-10,-12 0,-12 Q10,-12 9,0 Q9,5 5,6 L5,10 L-5,10 L-5,6 Q-9,5 -9,0 Z" fill="' + U('bo') + '" stroke="#0c0a09" stroke-opacity=".5" stroke-width=".7"/><ellipse cx="-3.6" cy="-1" rx="2.6" ry="3" fill="#1c1917"/><ellipse cx="3.6" cy="-1" rx="2.6" ry="3" fill="#1c1917"/><circle cx="-3.6" cy="-1" r=".9" fill="' + P.c1 + '"/><circle cx="3.6" cy="-1" r=".9" fill="' + P.c1 + '"/><path d="M-3,10 v-3 M0,10 v-3 M3,10 v-3" stroke="#1c1917" stroke-width=".8"/></g>'; };
  // a round bar (haft, grip core) shaded across its width
  o.cyl = function (x, y, w, h, fill) { return '<rect' + (fill === U('w') ? ' filter="' + U('wg') + '"' : '') + ' x="' + F(x) + '" y="' + F(y) + '" width="' + F(w) + '" height="' + F(h) + '" rx="' + F(w * .35) + '" fill="' + (fill || U('h')) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><line x1="' + F(x + w * .3) + '" y1="' + F(y + 2) + '" x2="' + F(x + w * .3) + '" y2="' + F(y + h - 2) + '" stroke="#fff" stroke-width="' + F(Math.max(.6, w * .12)) + '" opacity=".35" stroke-linecap="round"/>'; };
  // a metal ring around a bar
  o.band = function (x, y, w, h) { return '<rect x="' + F(x) + '" y="' + F(y) + '" width="' + F(w) + '" height="' + F(h) + '" rx="' + F(Math.min(2, h / 2)) + '" fill="' + U('A') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><line x1="' + F(x + 1) + '" y1="' + F(y + .9) + '" x2="' + F(x + w - 1) + '" y2="' + F(y + .9) + '" stroke="#fff" stroke-width=".7" opacity=".55"/>'; };
  // a flared collar (where a head meets the haft)
  o.collar = function (cx, y, w1, w2, h) { return '<path d="M' + F(cx - w1 / 2) + ',' + F(y + h) + ' Q' + F(cx - w2 / 2 - 2) + ',' + F(y + h * .5) + ' ' + F(cx - w2 / 2) + ',' + F(y) + ' L' + F(cx + w2 / 2) + ',' + F(y) + ' Q' + F(cx + w2 / 2 + 2) + ',' + F(y + h * .5) + ' ' + F(cx + w1 / 2) + ',' + F(y + h) + ' Z" fill="' + U('A') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><path d="M' + F(cx - w2 / 2 + 2) + ',' + F(y + h * .3) + ' Q' + F(cx) + ',' + F(y + h * .9) + ' ' + F(cx + w2 / 2 - 2) + ',' + F(y + h * .3) + '" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6" opacity=".6"/>'; };
  // leather wrapped in overlapping strips, with ribbon tails
  o.wrap = function (x, y, w, h, tails) {
    var s = '<rect x="' + F(x) + '" y="' + F(y) + '" width="' + F(w) + '" height="' + F(h) + '" rx="2" fill="' + P.leather[2] + '"/>';
    for (var k = y; k < y + h - 2; k += 4.6) s += '<path d="M' + F(x - .6) + ',' + F(k + 3) + ' L' + F(x + w + .6) + ',' + F(k) + ' L' + F(x + w + .6) + ',' + F(k + 4.4) + ' L' + F(x - .6) + ',' + F(k + 7.4) + ' Z" fill="' + U('L') + '" stroke="' + P.leather[2] + '" stroke-width=".5"/>';
    if (tails) { var bx = x + w * .2, by = y + h - 3; s += '<path d="M' + F(bx) + ',' + F(by) + ' q-5,10 -3,22 l4,-3 l2,5 q-2,-12 3,-23 Z" fill="' + P.leather[1] + '" stroke="' + P.leather[2] + '" stroke-width=".5"><animateTransform attributeName="transform" type="rotate" values="0 ' + F(bx) + ' ' + F(by) + ';7 ' + F(bx) + ' ' + F(by) + ';0 ' + F(bx) + ' ' + F(by) + '" dur="' + F(2.6 + RS()) + 's" repeatCount="indefinite"/></path><path d="M' + F(bx + 3) + ',' + F(by) + ' q2,9 -1,16 l3,-1 l1,4 q3,-9 0,-19 Z" fill="' + P.leather[0] + '" stroke="' + P.leather[2] + '" stroke-width=".5"><animateTransform attributeName="transform" type="rotate" values="0 ' + F(bx) + ' ' + F(by) + ';-6 ' + F(bx) + ' ' + F(by) + ';0 ' + F(bx) + ' ' + F(by) + '" dur="' + F(2.2 + RS()) + 's" repeatCount="indefinite"/></path>'; }
    return s;
  };
  // a shaded metal ball
  o.sphere = function (cx, cy, r, fill) { var cd = 'M' + F(cx - r) + ',' + F(cy) + ' a' + F(r) + ',' + F(r) + ' 0 1,0 ' + F(r * 2) + ',0 a' + F(r) + ',' + F(r) + ' 0 1,0 ' + F(-r * 2) + ',0 Z'; return '<circle cx="' + F(cx) + '" cy="' + F(cy) + '" r="' + F(r) + '" fill="' + (fill || U('S')) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>' + (r > 9 ? '<g clip-path="url(#' + id + 'sp' + (++o.n) + ')"><clipPath id="' + id + 'sp' + o.n + '"><path d="' + cd + '"/></clipPath>' + o.tex(cd) + '</g>' : '') + (r > 9 ? '<path d="M' + F(cx - r * .97) + ',' + F(cy + r * .12) + ' Q' + F(cx) + ',' + F(cy - r * .08) + ' ' + F(cx + r * .97) + ',' + F(cy + r * .12) + ' A' + F(r) + ',' + F(r) + ' 0 0,1 ' + F(cx - r * .97) + ',' + F(cy + r * .12) + ' Z" fill="#000" opacity=".3"/><ellipse cx="' + F(cx - r * .38) + '" cy="' + F(cy - r * .42) + '" rx="' + F(r * .16) + '" ry="' + F(r * .1) + '" transform="rotate(-35 ' + F(cx - r * .38) + ' ' + F(cy - r * .42) + ')" fill="#fff" opacity=".9"/>' : '') + '<path d="M' + F(cx + r * .2) + ',' + F(cy + r * .95) + ' A' + F(r * .95) + ',' + F(r * .95) + ' 0 0,0 ' + F(cx + r * .95) + ',' + F(cy + r * .2) + '" fill="none" stroke="' + M[0] + '" stroke-width="' + F(r * .08) + '" opacity=".35"/><ellipse cx="' + F(cx - r * .38) + '" cy="' + F(cy - r * .4) + '" rx="' + F(r * .28) + '" ry="' + F(r * .18) + '" fill="#fff" opacity=".55" transform="rotate(-35 ' + F(cx - r * .38) + ' ' + F(cy - r * .4) + ')"/>'; };
  // a cone spike out of a ball: lit half and shadow half
  o.spike = function (cx, cy, r, a, len, bw) {
    var dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, bx = cx + dx * (r - 2), by = cy + dy * (r - 2), tx = cx + dx * (r + len), ty = cy + dy * (r + len);
    var lit = (px * -1 + py * -1) > 0 ? 1 : -1;
    return '<path d="M' + F(bx + px * bw) + ',' + F(by + py * bw) + ' L' + F(tx) + ',' + F(ty) + ' L' + F(bx) + ',' + F(by) + ' Z" fill="' + (lit > 0 ? M[0] : M[2]) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".5"/><path d="M' + F(bx - px * bw) + ',' + F(by - py * bw) + ' L' + F(tx) + ',' + F(ty) + ' L' + F(bx) + ',' + F(by) + ' Z" fill="' + (lit > 0 ? M[2] : M[1]) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".5"/>';
  };
  // a blade: shadowed right half, lit left half, a ridge and bright edges
  o.blade = function (d, ridge, axisX) { axisX = axisX || 100; var sc = ''; for (var k = 0; k < 7; k++) { var y = 30 + RS() * 120, x = 92 + RS() * 16, l = 3 + RS() * 7, a = (RS() - .5) * 1.2; sc += '<line x1="' + F(x) + '" y1="' + F(y) + '" x2="' + F(x + Math.sin(a) * l) + '" y2="' + F(y + Math.cos(a) * l) + '" stroke="' + (k % 2 ? '#fff' : '#000') + '" stroke-width=".35" opacity=".35"/>'; } return '<path d="' + d + '" fill="' + U('env') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".9"/><path d="' + d + '" fill="' + U('mL') + '" opacity=".45" clip-path="url(#' + id + 'cl)"/><g clip-path="url(#' + id + 'bl' + (++o.n) + ')"><clipPath id="' + id + 'bl' + o.n + '"><path d="' + d + '"/></clipPath><rect x="' + F(axisX) + '" y="0" width="120" height="240" fill="#000" opacity=".28"/><path d="' + d + '" fill="none" stroke="#000" stroke-width="7" opacity=".22"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="4.2" opacity=".32"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="1.2" opacity=".55"/>' + o.tex(d, ridge) + sc + '</g>' + (ridge ? '<path d="' + ridge + '" fill="none" stroke="#fff" stroke-width=".9" opacity=".6"/>' : '') + '<path d="' + d + '" fill="none" stroke="' + M[0] + '" stroke-width=".7" opacity=".55" transform="translate(.6,0)"/>'; };
  // a faceted gem
  o.gem = function (x, y, r) {
    var s = '<circle cx="' + F(x) + '" cy="' + F(y) + '" r="' + F(r + 1.2) + '" fill="' + U('A') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/><circle cx="' + F(x) + '" cy="' + F(y) + '" r="' + F(r) + '" fill="' + U('e') + '"/>';
    for (var k = 0; k < 8; k++) { var a1 = k * Math.PI / 4, a2 = a1 + Math.PI / 4; s += '<path d="M' + F(x) + ',' + F(y) + ' L' + F(x + Math.cos(a1) * r) + ',' + F(y + Math.sin(a1) * r) + ' L' + F(x + Math.cos(a2) * r) + ',' + F(y + Math.sin(a2) * r) + ' Z" fill="' + (k % 2 ? '#fff' : '#000') + '" opacity="' + (k % 2 ? .1 : .14) + '"/>'; }
    return s + '<circle cx="' + F(x - r * .35) + '" cy="' + F(y - r * .35) + '" r="' + F(r * .28) + '" fill="#fff" opacity=".85"/>';
  };
  // a box shaded as a 3D block (hammer heads)
  o.block = function (x, y, w, h, dep) { return '<path d="M' + F(x) + ',' + F(y) + ' l' + F(dep) + ',' + F(-dep) + ' h' + F(w) + ' l' + F(-dep) + ',' + F(dep) + ' Z" fill="' + M[0] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><path d="M' + F(x + w) + ',' + F(y) + ' l' + F(dep) + ',' + F(-dep) + ' v' + F(h) + ' l' + F(-dep) + ',' + F(dep) + ' Z" fill="' + M[2] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><rect x="' + F(x) + '" y="' + F(y) + '" width="' + F(w) + '" height="' + F(h) + '" fill="' + U('m') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>'; };
  // little filigree curls in the accent colour
  o.curl = function (x, y, s, flip) { var f = flip ? -1 : 1; return '<path d="M' + F(x) + ',' + F(y) + ' q' + F(8 * s * f) + ',' + F(-2 * s) + ' ' + F(9 * s * f) + ',' + F(-9 * s) + ' q' + F(-1 * s * f) + ',' + F(-5 * s) + ' ' + F(-5 * s * f) + ',' + F(-4 * s) + ' q' + F(-3 * s * f) + ',' + F(2 * s) + ' ' + F(-1 * s * f) + ',' + F(4 * s) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + F(1.3 * s) + '" stroke-linecap="round"/>'; };
  return o;
}

function iartShape(kind, P) {
  var RS = P.RS, M = P.M, accent = P.accent, c1 = P.c1, c2 = P.c2, fr = P.fr, F = iartF, Q = iartParts(P), g = '', spots = [], axis, core, strike, v;
  var U = function (n) { return 'url(#' + P.id + n + ')'; };
  var V = function (n) { var r = Math.floor(RS() * n); return P.wv != null ? P.wv : r; };
  var metalHaft = RS() > .45, haft = metalHaft ? U('h') : U('w');
  var pommel = function (cx, y) { var pv = Math.floor(RS() * 4); if (pv === 1) return Q.band(cx - 5, y, 10, 3) + '<path d="M' + (cx - 5) + ',' + (y + 3) + ' L' + cx + ',' + (y + 14) + ' L' + (cx + 5) + ',' + (y + 3) + ' Z" fill="' + U('A') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>'; if (pv === 2) return Q.band(cx - 5, y, 10, 3) + Q.sphere(cx, y + 9, 6.5, U('As')); if (pv === 3) return Q.collar(cx, y, 9, 13, 6) + Q.gem(cx, y + 11, 4.5); return Q.band(cx - 5, y, 10, 3) + Q.band(cx - 6, y + 4, 12, 3) + '<path d="M' + (cx - 5) + ',' + (y + 7) + ' Q' + cx + ',' + (y + 18) + ' ' + (cx + 5) + ',' + (y + 7) + ' Z" fill="' + U('A') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>'; };
  var stroke = '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"';
  if (kind === 'club') {
    v = V(2);
    var cd2 = v ? 'M93,222 L86,152 Q68,74 74,32 Q100,4 126,32 Q132,74 114,152 L107,222 Z' : 'M95,220 L91,156 Q82,86 85,44 Q100,22 115,44 Q118,86 109,156 L105,220 Z';
    g += '<path d="' + cd2 + '" fill="' + U('w') + stroke + '/>' + Q.texIn(cd2, 'M100,40 L100,200');
    for (var kn2 = 0; kn2 < 4; kn2++) g += '<ellipse cx="' + F(92 + RS() * 16) + '" cy="' + F(50 + kn2 * 30 + RS() * 10) + '" rx="3" ry="4.5" fill="#3f2a1a" opacity=".75"/>';
    if (v) { g += Q.band(76, 46, 48, 6) + Q.band(80, 96, 40, 6); for (var st2 = 0; st2 < 9; st2++) g += Q.spike(100, 70, 20, -Math.PI / 2 + (st2 - 4) * .62, 9, 3.6); }
    else g += Q.band(88, 132, 24, 4);
    g += Q.wrap(93, 176, 14, 36, 1) + (fr >= .45 ? Q.gem(100, 70, 5) : '');
    axis = [[100, 30], [100, 200]]; core = [100, 70]; strike = [100, 40]; spots.push([100, 100], [100, 130]);
  } else if (kind === 'qstaff') {
    g += Q.cyl(95, 10, 10, 220, haft === U('h') ? U('w') : haft) + Q.texIn('M95,10 h10 v220 h-10 Z', 'M100,20 L100,220');
    g += Q.collar(100, 4, 9, 13, 10) + Q.band(93, 16, 14, 4) + Q.collar(100, 222, 13, 9, 10) + Q.band(93, 214, 14, 4) + Q.wrap(94, 94, 12, 52, 1) + Q.band(93, 90, 14, 4) + Q.band(93, 146, 14, 4);
    if (fr >= .3) g += Q.gem(100, 120, fr >= .45 ? 5 : 3.6);
    axis = [[100, 8], [100, 232]]; core = [100, 120]; strike = [100, 20]; spots.push([100, 50], [100, 190]);
  } else if (kind === 'sickle') {
    var sk2 = 'M96,128 Q92,46 146,28 Q184,24 182,62 Q166,40 142,48 Q112,62 108,128 Z';
    g += Q.blade(sk2, '') + '<path d="M150,30 Q180,30 180,58" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/>';
    g += Q.collar(102, 124, 12, 16, 8) + Q.wrap(95, 132, 14, 60, 1) + pommel(102, 194);
    if (fr >= .45) g += Q.gem(102, 128, 4);
    axis = [[102, 126], [118, 60], [160, 30], [180, 58]]; core = [102, 130]; strike = [150, 34]; spots.push([110, 90], [130, 50]);
  } else if (kind === 'whip') {
    var lash = 'M100,140 C100,92 164,104 154,62 C144,22 58,36 66,80 C72,112 134,112 124,146 C116,170 60,160 38,124';
    g += '<g><animateTransform attributeName="transform" type="rotate" values="0 100 142;3 100 142;0 100 142" dur="2.4s" repeatCount="indefinite"/><path d="' + lash + '" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/><path d="' + lash + '" fill="none" stroke="' + P.leather[1] + '" stroke-width="5" stroke-linecap="round"/><path d="' + lash + '" fill="none" stroke="' + P.leather[0] + '" stroke-width="1.6" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M38,124 l-12,-8 l6,12 Z" fill="' + P.leather[2] + '"/></g>';
    g += Q.band(93, 138, 14, 6) + Q.wrap(94, 146, 12, 58, 1) + pommel(100, 206);
    if (fr >= .45) g += Q.gem(100, 141, 4);
    axis = [[100, 140], [154, 62], [66, 80], [124, 146], [38, 124]]; core = [100, 142]; strike = [38, 124]; spots.push([100, 170], [100, 190]);
  } else if (kind === 'flail') {
    g += Q.cyl(95, 104, 10, 92, haft) + Q.wrap(94, 146, 12, 40, 1) + pommel(100, 188) + Q.collar(100, 92, 8, 14, 12);
    g += '<g><animateTransform attributeName="transform" type="rotate" values="0 100 96;-7 100 96;0 100 96" dur="2.2s" repeatCount="indefinite"/>' + Q.chainLine(100, 94, 132, 56, 6);
    var fsp = []; for (var fa2 = 0; fa2 < 10; fa2++) fsp.push(fa2 * Math.PI / 5);
    fsp.forEach(function (an) { if (Math.sin(an) < 0) g += Q.spike(138, 40, 19, an, 12, 3.6); });
    g += Q.sphere(138, 40, 19); fsp.forEach(function (an) { if (Math.sin(an) >= 0) g += Q.spike(138, 40, 19, an, 12, 3.6); });
    g += '</g>' + (fr >= .45 ? Q.gem(100, 100, 4) : '');
    axis = [[100, 96], [138, 40]]; core = [138, 40]; strike = [138, 40]; spots.push([100, 130], [100, 160]);
  } else if (kind === 'pick') {
    g += Q.cyl(95, 44, 10, 150, haft) + Q.band(94, 110, 12, 3) + Q.wrap(94, 150, 12, 40, 1) + pommel(100, 192);
    g += Q.blade('M108,46 Q150,44 182,80 Q150,62 108,66 Z', '');
    g += '<path d="M150,50 Q170,58 180,76" fill="none" stroke="#fff" stroke-width="1.3" opacity=".55"/>' + Q.block(72, 48, 20, 16, 3);
    g += '<rect x="90" y="38" width="20" height="38" rx="3" fill="' + U('Av') + stroke + '/>' + Q.band(89, 36, 22, 4) + Q.band(89, 74, 22, 4) + (fr >= .45 ? Q.gem(100, 56, 4.5) : Q.sphere(100, 56, 3, U('As')));
    axis = [[100, 56], [180, 78]]; core = [100, 56]; strike = [176, 76]; spots.push([140, 58], [100, 120]);
  } else if (kind === 'javelin') {
    g += Q.cyl(97, 54, 6, 170, haft) + Q.wrap(96, 118, 8, 26, 0) + '<path d="M97,224 L100,234 L103,224 Z" fill="' + M[1] + '"/>';
    g += Q.blade('M100,6 Q107,30 103,58 L97,58 Q93,30 100,6 Z', 'M100,12 L100,52') + Q.collar(100, 54, 6, 10, 8);
    g += '<path d="M97,200 l-10,14 l10,-4 Z M103,200 l10,14 l-10,-4 Z" fill="' + c1 + '" opacity=".85"/>' + (fr >= .45 ? Q.gem(100, 62, 3) : '');
    axis = [[100, 8], [100, 56]]; core = [100, 62]; strike = [100, 30]; spots.push([100, 130], [100, 170]);
  } else if (kind === 'pike') {
    g += Q.cyl(96, 40, 8, 188, haft) + Q.band(95, 130, 10, 3) + Q.wrap(95, 150, 10, 40, 0) + '<path d="M96,228 L100,238 L104,228 Z" fill="' + M[1] + '"/>';
    g += Q.blade('M100,2 L108,24 L100,44 L92,24 Z', 'M100,6 L100,40') + Q.collar(100, 40, 6, 10, 10) + '<path d="M97,48 V84 M103,48 V84" stroke="' + U('Av') + '" stroke-width="2"/>' + (fr >= .45 ? Q.gem(100, 46, 3) : '');
    axis = [[100, 4], [100, 42]]; core = [100, 48]; strike = [100, 20]; spots.push([100, 100], [100, 170]);
  } else if (kind === 'lance') {
    var ln = 'M100,4 L116,150 L84,150 Z';
    g += '<path d="' + ln + '" fill="' + U('m') + stroke + '/><clipPath id="' + P.id + 'lnc"><path d="' + ln + '"/></clipPath><g clip-path="url(#' + P.id + 'lnc)">';
    for (var lz = 0; lz < 9; lz++) g += '<path d="M70,' + (lz * 18 + 10) + ' L130,' + (lz * 18 - 8) + ' L130,' + (lz * 18 + 1) + ' L70,' + (lz * 18 + 19) + ' Z" fill="' + c1 + '" opacity=".55"/>';
    g += '</g><path d="M100,6 L100,148" stroke="#fff" stroke-width="1.2" opacity=".4"/>';
    g += '<path d="M66,150 Q100,134 134,150 L120,172 Q100,164 80,172 Z" fill="' + U('Av') + stroke + '/>' + Q.wrap(94, 172, 12, 40, 1) + Q.band(93, 212, 14, 6);
    if (fr >= .45) g += Q.gem(100, 152, 5);
    axis = [[100, 8], [100, 148]]; core = [100, 154]; strike = [100, 40]; spots.push([100, 100], [100, 190]);
  } else if (kind === 'sling') {
    g += '<g><animateTransform attributeName="transform" type="rotate" values="0 100 24;4 100 24;0 100 24;-4 100 24;0 100 24" dur="3s" repeatCount="indefinite"/>';
    g += '<path d="M94,30 Q68,100 80,166 M106,30 Q132,100 120,166" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="4"/><path d="M94,30 Q68,100 80,166 M106,30 Q132,100 120,166" fill="none" stroke="' + P.leather[0] + '" stroke-width="2.4"/>';
    g += '<path d="M74,164 Q100,196 126,164 Q100,176 74,164 Z" fill="' + P.leather[1] + stroke + '/>' + Q.sphere(100, 164, 10, U('mD')) + '<path d="M74,164 Q100,196 126,164" fill="none" stroke="' + P.leather[2] + '" stroke-width="2"/></g>';
    g += '<circle cx="100" cy="22" r="9" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="5"/><circle cx="100" cy="22" r="9" fill="none" stroke="' + P.leather[1] + '" stroke-width="3"/>' + (fr >= .45 ? Q.gem(100, 164, 4) : '');
    axis = [[100, 24], [100, 166]]; core = [100, 164]; strike = [100, 164]; spots.push([82, 100], [118, 100]);
  } else if (kind === 'dart') {
    [[76, 150, -16], [124, 150, 16], [100, 138, 0]].forEach(function (dp) {
      g += iartAt(dp[0], dp[1], Q.cyl(-2.5, -42, 5, 64, haft) + '<path d="M0,-78 L4,-44 L-4,-44 Z" fill="' + U('m') + stroke + '/>' + Q.band(-4, -46, 8, 4) + '<path d="M-2,14 L-12,34 L-2,28 Z M2,14 L12,34 L2,28 Z" fill="' + c1 + stroke + '/><path d="M0,12 L0,34" stroke="' + c2 + '" stroke-width="2"/>', ' rotate(' + dp[2] + ')');
    });
    if (fr >= .45) g += Q.gem(100, 96, 3.4);
    axis = [[100, 60], [100, 172]]; core = [100, 96]; strike = [100, 62]; spots.push([76, 140], [124, 140]);
  } else if (kind === 'blowgun') {
    g += '<g transform="rotate(-28 100 120)">' + Q.cyl(95, 6, 10, 228, haft) + Q.collar(100, 0, 10, 14, 10) + Q.band(93, 60, 14, 5) + Q.band(93, 170, 14, 5) + Q.wrap(94, 120, 12, 36, 1) + '<rect x="93" y="226" width="14" height="10" rx="4" fill="' + U('Av') + stroke + '/></g>';
    g += iartAt(150, 170, Q.cyl(-1.2, -30, 2.4, 40, U('w')) + '<path d="M0,-38 L2,-30 L-2,-30 Z" fill="' + M[1] + '"/><circle cy="12" r="5" fill="' + c1 + '" opacity=".85"/>', ' rotate(12)');
    if (fr >= .45) g += Q.gem(100, 120, 3.6);
    axis = [[47, 21], [156, 222]]; core = [100, 120]; strike = [48, 22]; spots.push([72, 70], [128, 170]);
  } else if (kind === 'gun') {
    v = V(2);
    if (v === 1) {
      g += '<path d="M118,72 L168,72 Q176,88 162,104 Q168,150 178,192 Q162,212 140,200 Q136,152 120,106 Z" fill="' + U('w') + stroke + '/>';
      g += '<rect x="30" y="78" width="96" height="16" rx="3" fill="' + U('m') + stroke + '/>' + Q.band(28, 76, 8, 20) + Q.band(78, 77, 6, 18) + Q.band(116, 74, 10, 24);
      g += '<path d="M126,72 Q122,54 134,52 L138,58 Q130,60 132,72 Z" fill="' + U('mD') + stroke + '/><path d="M130,104 Q132,130 150,124" fill="none" stroke="' + U('Av') + '" stroke-width="3"/><path d="M138,104 L140,118" stroke="' + M[2] + '" stroke-width="2.4"/>' + Q.sphere(160, 196, 6, U('As'));
      if (fr >= .45) g += Q.gem(150, 150, 4);
      axis = [[32, 86], [124, 86]]; core = [140, 90]; strike = [34, 86]; spots.push([150, 150], [80, 86]);
    } else {
      g += Q.cyl(96, 6, 8, 140, U('m')) + Q.band(94, 6, 12, 6) + Q.band(95, 60, 10, 4) + Q.band(95, 100, 10, 4);
      g += '<path d="M92,112 L108,112 L112,164 Q128,196 132,228 L96,228 Q98,196 90,166 Z" fill="' + U('w') + stroke + '/>';
      g += '<rect x="104" y="128" width="14" height="22" rx="2" fill="' + U('mD') + stroke + '/><path d="M114,128 Q126,118 122,108 L116,112 Q118,120 110,128 Z" fill="' + U('mD') + stroke + '/><path d="M92,160 Q78,166 86,180" fill="none" stroke="' + U('Av') + '" stroke-width="3"/>' + Q.band(94, 220, 38, 7);
      if (fr >= .45) g += Q.gem(110, 196, 4);
      axis = [[100, 8], [100, 140]]; core = [110, 140]; strike = [100, 10]; spots.push([110, 190], [100, 60]);
    }
  } else if (kind === 'amulet') {
    g += Q.chainLine(48, 6, 100, 100, 14) + Q.chainLine(152, 6, 100, 100, 14) + Q.band(94, 98, 12, 8);
    var am = Math.floor(RS() * 3);
    if (am === 1) { for (var ar = 0; ar < 8; ar++) g += Q.spike(100, 150, 36, ar * Math.PI / 4, 14, 8); }
    else if (am === 2) g += '<path d="M100,104 L140,150 L100,204 L60,150 Z" fill="' + U('Av') + stroke + '/>';
    g += '<circle cx="100" cy="150" r="40" fill="' + U('Av') + stroke + '/><circle cx="100" cy="150" r="32" fill="' + U('mD') + '" opacity=".6"/>';
    for (var ae = 0; ae < 8; ae++) { var aa = ae * Math.PI / 4; g += '<text x="' + F(100 + Math.cos(aa) * 26) + '" y="' + F(153 + Math.sin(aa) * 26) + '" font-size="7" text-anchor="middle" fill="#fde68a" opacity=".85">' + IART_RUNES[(ae * 5) % IART_RUNES.length] + '</text>'; }
    g += Q.gem(100, 150, 16);
    axis = [[60, 150], [100, 110], [140, 150], [100, 190], [60, 150]]; core = [100, 150]; strike = core; spots.push([74, 60], [126, 60]);
  } else if (kind === 'crystal') {
    g += '<ellipse cx="100" cy="214" rx="60" ry="14" fill="#44403c" stroke="#0c0a09" stroke-opacity=".6"/>';
    [[60, 214, 10, 48], [82, 214, 9, 34], [128, 214, 10, 52], [146, 214, 8, 30]].forEach(function (c) { g += '<path d="M' + (c[0] - c[2]) + ',' + c[1] + ' L' + c[0] + ',' + (c[1] - c[3]) + ' L' + (c[0] + c[2]) + ',' + c[1] + ' Z" fill="' + U('e') + stroke + '/><path d="M' + c[0] + ',' + (c[1] - c[3]) + ' L' + (c[0] + c[2]) + ',' + c[1] + '" stroke="#fff" opacity=".5"/>'; });
    g += '<g>' + iartBob(-6, 3) + '<path d="M100,16 L128,84 L100,164 L72,84 Z" fill="' + U('e') + stroke + '/><path d="M100,16 L100,164 M72,84 L128,84" stroke="#fff" stroke-width="1" opacity=".45"/><path d="M100,16 L86,84 L100,164" fill="#fff" opacity=".18"/></g>';
    axis = [[100, 16], [128, 84], [100, 164], [72, 84], [100, 16]]; core = [100, 84]; strike = core; spots.push([60, 190], [128, 186]);
  } else if (kind === 'rod') {
    g += Q.cyl(96, 84, 8, 132, U('h')) + Q.band(94, 120, 12, 4) + Q.wrap(95, 160, 10, 40, 0) + pommel(100, 214);
    for (var rf = 0; rf < 7; rf++) { var xo2 = -24 + rf * 8; g += '<path d="M' + (100 + xo2 * .4) + ',28 L' + (100 + xo2) + ',44 L' + (100 + xo2) + ',70 L' + (100 + xo2 * .4) + ',86 Z" fill="' + (xo2 < 0 ? M[0] : xo2 > 0 ? M[2] : M[1]) + stroke + '/>'; }
    g += '<path d="M82,30 L88,12 L94,26 L100,6 L106,26 L112,12 L118,30 Z" fill="' + U('Av') + stroke + '/>' + Q.gem(100, 56, fr >= .45 ? 9 : 7) + Q.collar(100, 84, 8, 16, 8);
    axis = [[100, 8], [100, 90]]; core = [100, 56]; strike = core; spots.push([100, 130], [100, 180]);
  } else if (kind === 'totem') {
    var tb = 'M72,40 H128 V224 H72 Z';
    g += Q.feather(64, 40, -40, 40, c1) + Q.feather(136, 40, 40, 40, c2);
    g += '<path d="' + tb + '" fill="' + U('w') + stroke + '/>' + Q.texIn(tb, 'M100,50 L100,214') + '<path d="M66,40 Q100,14 134,40 Z" fill="' + U('w') + stroke + '/>';
    for (var tf = 0; tf < 2; tf++) { var ty = 70 + tf * 86; g += '<path d="M72,' + (ty + 46) + ' H128" stroke="#3f2a1a" stroke-width="2"/><path d="M80,' + ty + ' q10,-8 18,0 M102,' + ty + ' q10,-8 18,0" fill="none" stroke="#3f2a1a" stroke-width="3"/><ellipse cx="89" cy="' + (ty + 8) + '" rx="5" ry="4" fill="' + c1 + '"><animate attributeName="opacity" values=".5;1;.5" dur="2.4s" repeatCount="indefinite"/></ellipse><ellipse cx="111" cy="' + (ty + 8) + '" rx="5" ry="4" fill="' + c1 + '"><animate attributeName="opacity" values=".5;1;.5" dur="2.4s" repeatCount="indefinite"/></ellipse><path d="M86,' + (ty + 26) + ' Q100,' + (ty + 36) + ' 114,' + (ty + 26) + '" fill="#1c1917" stroke="#3f2a1a"/><path d="M72,' + (ty + 18) + ' h8 M120,' + (ty + 18) + ' h8" stroke="' + c2 + '" stroke-width="3"/>'; }
    axis = [[72, 40], [128, 40], [128, 224], [72, 224], [72, 40]]; core = [100, 78]; strike = core; spots.push([100, 120], [100, 200]);
  } else if (kind === 'sword' || kind === 'dagger') {
    var SW = P.sw, dag = kind === 'dagger', top = F(dag ? 70 : 10 + RS() * 10), bw = F((dag ? 11 : 10) + RS() * 4), gy = SW && SW[4] ? 146 : dag ? 160 : 156, mid, d, tipx = 100, i;
    if (SW) { top = SW[0]; bw = SW[1]; } mid = F((top + gy) / 2);
    v = V(6);
    if (v === 1) d = 'M100,' + top + ' Q' + F(100 + bw * 1.9) + ',' + mid + ' ' + F(100 + bw * .7) + ',' + gy + ' L' + F(100 - bw * .7) + ',' + gy + ' Q' + F(100 - bw * 1.9) + ',' + mid + ' 100,' + top + ' Z';
    else if (v === 2) { tipx = 124; d = 'M' + F(100 - bw) + ',' + gy + ' C' + F(100 - bw) + ',' + mid + ' 104,' + F(top + 34) + ' 126,' + top + ' C' + F(122 + bw * .5) + ',' + F(top + 46) + ' ' + F(100 + bw * 1.5) + ',' + mid + ' ' + F(100 + bw) + ',' + gy + ' Z'; }
    else if (v === 3) { var Ls = [], Rr = [], n = 9; for (i = 0; i <= n; i++) { var y = F(top + 24 + (gy - top - 24) * i / n), w = bw * (.75 + .3 * Math.sin(i * 1.9)); Ls.push(F(100 - w) + ',' + y); Rr.unshift(F(100 + w) + ',' + y); } d = 'M100,' + top + ' L' + Ls.join(' L') + ' L' + Rr.join(' L') + ' Z'; }
    else if (v === 4) d = 'M' + F(100 - bw * 1.2) + ',' + gy + ' L' + F(100 - bw * 1.2) + ',' + F(top + 26) + ' Q' + F(100) + ',' + F(top + 6) + ' ' + F(100 + bw * 1.2) + ',' + top + ' L' + F(100 + bw * 1.2) + ',' + gy + ' Z';
    else if (v === 5) { var T = []; for (i = 0; i < 7; i++) { var yy = F(top + 30 + i * (gy - top - 40) / 7); T.push(F(100 + bw) + ',' + yy, F(100 + bw + 4) + ',' + F(yy + 5)); } d = 'M100,' + top + ' L' + F(100 + bw * .6) + ',' + F(top + 22) + ' L' + T.join(' L') + ' L' + F(100 + bw) + ',' + gy + ' L' + F(100 - bw) + ',' + gy + ' L' + F(100 - bw * .6) + ',' + F(top + 22) + ' Z'; }
    else d = 'M100,' + top + ' L' + F(100 + bw * .5) + ',' + F(top + 20) + ' L' + F(100 + bw * .9) + ',' + gy + ' L' + F(100 - bw * .9) + ',' + gy + ' L' + F(100 - bw * .5) + ',' + F(top + 20) + ' Z';
    g += Q.blade(d, v === 2 || v === 4 ? '' : 'M100,' + F(top + 8) + ' L100,' + (gy - 6));
    if (v !== 2 && v !== 4 && bw > 6) g += '<path d="M' + F(100 - 1.6) + ',' + F(top + 30) + ' L' + F(100 - 1.6) + ',' + (gy - 14) + ' Q100,' + (gy - 10) + ' ' + F(101.6) + ',' + (gy - 14) + ' L' + F(101.6) + ',' + F(top + 30) + ' Q100,' + F(top + 26) + ' ' + F(98.4) + ',' + F(top + 30) + ' Z" fill="' + M[2] + '" opacity=".55"/>'; // fuller
    g += Q.band(100 - bw - 1, gy - 6, bw * 2 + 2, 6); // ricasso
    var gl = F(24 + RS() * 18), gv = Math.floor(RS() * 4); if (SW) { gl = SW[2]; gv = SW[3]; }
    if (SW && SW[5]) g += '<path d="M' + F(100 - gl) + ',' + (gy + 10) + ' Q' + F(100 - gl - 4) + ',' + (gy + 40) + ' 100,' + (gy + 50) + '" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="5"/><path d="M' + F(100 - gl) + ',' + (gy + 10) + ' Q' + F(100 - gl - 4) + ',' + (gy + 40) + ' 100,' + (gy + 50) + '" fill="none" stroke="' + U('Av') + '" stroke-width="3"/><ellipse cx="100" cy="' + (gy + 2) + '" rx="14" ry="5" fill="none" stroke="' + U('Av') + '" stroke-width="2.4"/>';
    if (gv === 1) g += '<path d="M' + F(100 - gl) + ',' + (gy - 12) + ' Q' + F(100 - gl * .5) + ',' + (gy + 6) + ' 100,' + gy + ' Q' + F(100 + gl * .5) + ',' + (gy + 6) + ' ' + F(100 + gl) + ',' + (gy - 12) + ' L' + F(100 + gl - 4) + ',' + (gy - 4) + ' Q100,' + (gy + 14) + ' ' + F(100 - gl + 4) + ',' + (gy - 4) + ' Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    else if (gv === 2) g += '<rect x="' + F(100 - gl) + '" y="' + gy + '" width="' + F(gl * 2) + '" height="7" rx="3.5" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>' + Q.sphere(100 - gl, gy + 3.5, 4.4, U('As')) + Q.sphere(100 + gl, gy + 3.5, 4.4, U('As'));
    else if (gv === 3) g += '<path d="M' + F(100 - gl) + ',' + (gy + 14) + ' Q' + F(100 - gl * .7) + ',' + (gy - 2) + ' 100,' + gy + ' Q' + F(100 + gl * .7) + ',' + (gy - 2) + ' ' + F(100 + gl) + ',' + (gy + 14) + ' L' + F(100 + gl - 4) + ',' + (gy + 14) + ' Q100,' + (gy + 8) + ' ' + F(100 - gl + 4) + ',' + (gy + 14) + ' Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    else g += '<path d="M' + F(100 - gl) + ',' + (gy + 2) + ' Q100,' + (gy - 6) + ' ' + F(100 + gl) + ',' + (gy + 2) + ' L' + F(100 + gl - 2) + ',' + (gy + 8) + ' Q100,' + (gy + 2) + ' ' + F(100 - gl + 2) + ',' + (gy + 8) + ' Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    if (fr >= .45) g += Q.curl(100 - 8, gy + 4, .9, 1) + Q.curl(100 + 8, gy + 4, .9, 0);
    g += Q.gem(100, gy + 4, fr >= .45 ? 4.6 : 3.4);
    var gripL = dag ? 24 : SW && SW[4] ? 52 : 34; g += Q.wrap(93.5, gy + 10, 13, gripL, RS() > .5) + pommel(100, gy + gripL + 10);
    axis = [[tipx, top + 6], [100, gy - 4]]; core = [100, gy + 4]; strike = [(tipx + 100) / 2, mid];
    for (var r = 0; r < 4; r++) spots.push([100 + (tipx - 100) * (1 - (r + .5) / 4) * .7, top + 46 + r * (gy - top - 60) / 4]);
  } else if (kind === 'axe') {
    v = V(3);
    g += Q.cyl(95, 36, 10, 160, haft) + Q.band(94, 120, 12, 3) + Q.wrap(94, 160, 12, 34, 1) + pommel(100, 196);
    var hd;
    if (v === 1) hd = 'M104,44 Q150,30 162,80 Q150,128 104,122 Q118,84 104,44 Z M96,44 Q50,30 38,80 Q50,128 96,122 Q82,84 96,44 Z';
    else if (v === 2) hd = 'M104,48 L150,42 Q164,96 138,152 Q120,124 104,116 Z';
    else hd = 'M104,46 Q150,30 164,84 Q150,136 104,122 Q120,86 104,46 Z';
    g += Q.blade(hd, '', 300);
    g += '<path d="' + (v === 2 ? 'M150,46 Q162,96 140,148' : 'M152,46 Q166,84 152,124') + '" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>'; // honed edge
    if (v !== 1 && RS() > .4) g += '<path d="M96,62 L68,74 L96,90 Z" fill="' + M[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><path d="M96,62 L68,74 L96,74 Z" fill="' + M[0] + '" opacity=".6"/>';
    g += '<rect x="92" y="56" width="16" height="54" rx="3" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>' + Q.band(91, 54, 18, 4) + Q.band(91, 108, 18, 4);
    if (fr >= .45) g += Q.gem(100, 83, 5); else g += Q.sphere(100, 83, 3, U('As'));
    axis = [[150, 50], [158, 84], [146, 118]]; core = [100, 83]; strike = [140, 84]; spots.push([132, 72], [136, 94], [126, 110]);
  } else if (kind === 'hammer' || kind === 'mace') {
    v = V(2);
    g += Q.cyl(95, 58, 10, 140, haft) + Q.band(94, 110, 12, 3) + Q.band(94, 140, 12, 3) + Q.wrap(94, 150, 12, 40, 1) + pommel(100, 190);
    if (kind === 'hammer') {
      if (v === 2) { g += Q.block(44, 20, 112, 60, 9) + Q.band(44, 32, 112, 6) + Q.band(44, 64, 112, 6) + '<path d="M58,28 v48 M142,28 v48" stroke="#0c0a09" stroke-opacity=".35" stroke-width="1.4"/>'; }
      else if (v === 1) g += Q.block(70, 38, 42, 34, 5) + '<path d="M112,42 L166,56 L112,68 Z" fill="' + M[2] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/><path d="M112,42 L166,56 L112,54 Z" fill="' + M[0] + '"/>' + Q.band(70, 50, 42, 5);
      else g += Q.block(58, 36, 82, 40, 6) + Q.band(58, 44, 82, 5) + Q.band(58, 62, 82, 5) + (fr >= .3 ? '<path d="M70,56 h20 M110,56 h20" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1" opacity=".4"/>' : '');
      g += Q.collar(100, 76, 7, 16, 10);
      if (fr >= .45) g += Q.gem(100 + (v === 1 ? -9 : 0), 56, 6);
      axis = [[60, 56], [140, 56]]; core = [100, 56]; strike = [100, 38]; spots.push([80, 60], [120, 60]);
    } else {
      if (v === 1) { for (var a2 = 0; a2 < 7; a2++) { var xo = -30 + a2 * 10; g += '<path d="M' + (100 + xo * .45) + ',30 L' + (100 + xo) + ',44 L' + (100 + xo) + ',78 L' + (100 + xo * .45) + ',92 Z" fill="' + (xo < 0 ? M[0] : xo > 0 ? M[2] : M[1]) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/>'; } g += '<rect x="86" y="34" width="28" height="56" rx="8" fill="' + U('m') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>'; }
      else {
        var sp = [], ns = 11 + Math.floor(RS() * 4); for (var a = 0; a < ns; a++) sp.push(-Math.PI / 2 + (a - (ns - 1) / 2) * (2 * Math.PI / ns));
        sp.sort(function (x, y) { return Math.sin(x) - Math.sin(y); });
        sp.forEach(function (an) { if (Math.sin(an) < -.2) g += Q.spike(100, 60, 26, an, 18 + RS() * 10, 4.4); });
        g += Q.sphere(100, 60, 26);
        sp.forEach(function (an) { if (Math.sin(an) >= -.2) g += Q.spike(100, 60, 26, an, 16 + RS() * 10, 4.4); });
      }
      g += Q.collar(100, 84, 7, 22, 12) + (fr >= .3 ? Q.curl(92, 96, .8, 1) + Q.curl(108, 96, .8, 0) : '');
      if (fr >= .45) g += Q.gem(100, 90, 4);
      axis = [[100, 28], [100, 92]]; core = [100, 60]; strike = [100, 38]; spots.push([100, 106]);
    }
  } else if (kind === 'spear') {
    v = V(4);
    g += Q.cyl(96, 66, 8, 150, haft) + Q.band(95, 140, 10, 3) + Q.wrap(95, 150, 10, 30, 1) + pommel(100, 214);
    var hp;
    if (v === 1) hp = 'M100,4 L106,70 L94,70 Z M76,18 Q78,56 94,70 L94,62 Q86,48 84,22 Z M124,18 Q122,56 106,70 L106,62 Q114,48 116,22 Z';
    else if (v === 2) hp = 'M100,4 Q108,30 104,72 L96,72 Q92,30 100,4 Z M104,38 Q140,32 148,62 Q140,88 104,80 Z';
    else if (v === 3) hp = 'M98,74 Q88,40 114,4 Q132,40 106,74 Z';
    else hp = 'M100,4 Q120,40 105,72 L95,72 Q80,40 100,4 Z';
    g += Q.blade(hp, v === 0 ? 'M100,10 L100,66' : '');
    g += Q.collar(100, 68, 7, 14, 10) + Q.band(96, 78, 8, 3) + '<path d="M95,82 q-6,14 -3,30 M105,82 q6,14 3,30 M100,82 q0,16 0,28" stroke="' + c1 + '" stroke-width="2" fill="none" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 100 82;5 100 82;0 100 82" dur="2.6s" repeatCount="indefinite"/></path>' + (fr >= .45 ? Q.gem(100, 74, 3.6) : '');
    axis = [[100, 8], [100, 70]]; core = [100, 74]; strike = [100, 40]; spots.push([100, 120], [100, 132]);
  } else if (kind === 'bow') {
    v = V(2);
    var bp = v === 1 ? 'M70,14 Q96,24 106,60 Q120,120 106,180 Q96,216 70,226' : 'M84,14 Q176,120 84,226', sx = v === 1 ? 70 : 84, gx = v === 1 ? 106 : 122;
    g += '<path d="' + bp + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="10" fill="none" stroke-linecap="round"/><path d="' + bp + '" stroke="' + U('w') + '" stroke-width="8" fill="none" stroke-linecap="round"/><path d="' + bp + '" stroke="#fff" stroke-width="1" fill="none" opacity=".3" transform="translate(-2,0)"/>';
    g += '<path d="' + bp + '" stroke="' + accent + '" stroke-width="2.4" fill="none" stroke-dasharray="3 26" stroke-linecap="round"/>';
    g += '<line x1="' + sx + '" y1="14" x2="' + sx + '" y2="226" stroke="#e7e5e4" stroke-width="1"/>' + Q.wrap(gx - 1, 100, 12, 40, 1) + (fr >= .45 ? Q.gem(gx + 5, 96, 4) : '');
    g += '<line x1="' + (sx - 20) + '" y1="120" x2="166" y2="120" stroke="#78350f" stroke-width="2.4"/><path d="M168,120 l-12,-5 l2,5 l-2,5 Z" fill="' + M[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/><path d="M' + (sx - 20) + ',120 l10,-6 l4,0 l-8,6 l8,6 l-4,0 Z" fill="' + c1 + '"/>';
    axis = v === 1 ? [[70, 14], [104, 60], [112, 120], [104, 180], [70, 226]] : [[84, 14], [118, 62], [130, 120], [118, 178], [84, 226]]; core = [gx + 5, 120]; strike = core; spots.push([gx - 14, 70], [gx - 14, 170]);
  } else if (kind === 'crossbow') {
    v = V(1);
    if (v === 1) g += '<path d="M10,96 Q100,30 190,96" stroke="#0c0a09" stroke-opacity=".6" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M10,96 Q100,30 190,96" stroke="' + U('mD') + '" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M88,10 Q100,-2 112,10 L108,24 H92 Z" fill="none" stroke="' + U('Av') + '" stroke-width="4"/>' + Q.sphere(100, 186, 13, U('mD')) + '<path d="M100,186 L130,206 M70,166 L100,186" stroke="' + U('Av') + '" stroke-width="4" stroke-linecap="round"/>' + Q.sphere(130, 206, 4, U('As')) + Q.sphere(70, 166, 4, U('As'));
    g += '<rect x="91" y="58" width="18" height="150" rx="5" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>' + Q.band(90, 96, 20, 4) + Q.wrap(93, 150, 14, 36, 0) + pommel(100, 206);
    var arc = 'M28,86 Q100,' + F(36 + RS() * 12) + ' 172,86';
    g += '<path d="' + arc + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="9" fill="none" stroke-linecap="round"/><path d="' + arc + '" stroke="' + U('m') + '" stroke-width="7" fill="none" stroke-linecap="round"/><line x1="30" y1="86" x2="100" y2="106" stroke="#e7e5e4"/><line x1="170" y1="86" x2="100" y2="106" stroke="#e7e5e4"/>';
    g += Q.cyl(96, 26, 8, 80, U('m')) + '<path d="M100,16 l-7,14 h14 Z" fill="' + M[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>' + Q.gem(100, 70, fr >= .45 ? 5 : 3.5);
    axis = [[30, 86], [100, 56], [170, 86]]; core = [100, 90]; strike = [100, 70]; spots.push([100, 124]);
  } else if (kind === 'shield') {
    v = Math.floor(RS() * 3);
    var sh, bx, by;
    if (v === 1) { sh = 'M100,36 A84,84 0 1,1 99.9,36 Z'; bx = 100; by = 120; }
    else if (v === 2) { sh = 'M100,14 Q160,30 156,90 Q146,170 100,232 Q54,170 44,90 Q40,30 100,14 Z'; bx = 100; by = 86; }
    else { sh = 'M38,28 H162 V108 Q162,190 100,228 Q38,190 38,108 Z'; bx = 100; by = 104; }
    var TS = P.T || {}, sWood = TS.grain || /wood|root|oak/.test(P.text || ''), sHide = TS.hide;
    g += '<path d="' + sh + '" fill="' + (sWood ? U('w') : sHide ? U('L') : U('m')) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1.2"/>';
    if (sWood) { g += '<clipPath id="' + P.id + 'shc"><path d="' + sh + '"/></clipPath><g clip-path="url(#' + P.id + 'shc)">'; for (var pk = 30; pk < 180; pk += 18) g += '<rect x="' + pk + '" y="0" width="18" height="240" fill="' + U('w') + '" filter="' + U('wg') + '" stroke="#2c1d10" stroke-width="1"/>'; g += '</g>'; }
    if (TS.scales) g += Q.fillIn(sh, 'sm', .9);
    g += '<path d="' + sh + '" fill="url(#' + P.id + 'gl)"/>' + Q.texIn(sh, 'M' + bx + ',' + (by - 60) + ' L' + bx + ',' + (by + 90));
    if (sHide) g += Q.stitches(sh, bx, by, .9);
    g += '<path d="' + sh + '" fill="none" stroke="' + U('Av') + '" stroke-width="7" transform="translate(' + F(bx * .06) + ',' + F(by * .06) + ') scale(.94)"/>';
    // the emblem follows the strongest essence
    var em = (P.ess || [])[0], ec = c1, EM = { flame: 'M0,-26 C10,-12 16,-2 10,10 C8,16 2,20 0,20 C-2,20 -8,16 -10,10 C-16,-2 -10,-12 -4,-18 C-4,-8 0,-6 2,-4 C4,-12 2,-20 0,-26 Z', frost: 'M0,-26 V26 M-22,-13 L22,13 M-22,13 L22,-13 M-5,-20 L0,-15 L5,-20 M-5,20 L0,15 L5,20', radiant: 'M0,-28 L5,-8 L24,-14 L10,0 L24,14 L5,8 L0,28 L-5,8 L-24,14 L-10,0 L-24,-14 L-5,-8 Z', shadow: 'M6,-24 A24,24 0 1,0 6,24 A18,18 0 1,1 6,-24 Z', storm: 'M6,-28 L-12,4 L0,4 L-6,28 L14,-6 L2,-6 Z', life: 'M0,24 C-22,8 -18,-18 0,-26 C18,-18 22,8 0,24 Z M0,24 V-18', void: 'M0,-22 A22,22 0 1,1 -0.1,-22 Z M0,-10 A10,10 0 1,0 0.1,-10 Z', beast: 'M-14,-22 Q-6,0 -16,22 M0,-26 Q8,0 -2,26 M14,-22 Q22,0 12,22', order: 'M0,-24 L21,12 L-21,12 Z M0,22 L-21,-12 L21,-12 Z', crown: 'M-20,12 L-20,-8 L-10,2 L0,-16 L10,2 L20,-8 L20,12 Z', death: 'M-14,-4 Q-14,-22 0,-22 Q14,-22 14,-4 Q14,6 6,8 L6,16 L-6,16 L-6,8 Q-14,6 -14,-4 Z' };
    if (em && EM[em]) { var stroked = /frost|beast/.test(em); g += '<g transform="translate(' + bx + ',' + (by + (v === 1 ? 0 : 34)) + ')"><path d="' + EM[em] + '" fill="' + (stroked ? 'none' : ec) + '" stroke="' + (stroked ? ec : '#0c0a09') + '" stroke-opacity="' + (stroked ? 1 : .5) + '" stroke-width="' + (stroked ? 4 : .8) + '" stroke-linecap="round" opacity=".9"/></g>'; }
    else if (RS() > .45) g += '<path d="M' + bx + ',' + (by - 60) + ' V' + (by + 100) + ' M' + (bx - 52) + ',' + by + ' H' + (bx + 52) + '" stroke="' + c1 + '" stroke-width="9" opacity=".8"/>';
    else g += '<path d="M' + (bx - 16) + ',' + (by + 30) + ' l16,-12 l16,12 l-16,32 Z" fill="' + c1 + '" opacity=".85" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>';
    if (TS.links) g += Q.chainLine(bx - 50, by - 50, bx + 50, by - 50, 16);
    if (TS.horn) g += Q.horn(bx - 46, by - 50, 0) + Q.horn(bx + 46, by - 50, 1);
    if (TS.feather) g += Q.feather(bx - 40, by + 70, 14, 34, c2) + Q.feather(bx + 40, by + 70, -14, 34, c2);
    if (TS.skull) g += Q.skull(bx, by - 40, .9);
    for (var q = 0; q < 10; q++) { var qa = q * Math.PI / 5; g += Q.sphere(bx + Math.cos(qa) * 64, by + Math.sin(qa) * 64 * (v === 1 ? 1 : .9), 2.2, U('As')); }
    g += Q.sphere(bx, by, 16, U('As')) + ((P.T || {}).heart ? Q.heartGlow(bx, by, fr >= .45 ? 8 : 6) : Q.gem(bx, by, fr >= .45 ? 7 : 4.5)) + ((P.T || {}).gears ? Q.gear(bx - 30, by, 6) + Q.gear(bx + 30, by, 6) : '') + ((P.T || {}).rivet ? Q.rivets([[bx - 20, by - 20], [bx + 20, by - 20], [bx - 20, by + 20], [bx + 20, by + 20]], 2.6) : '');
    core = [bx, by]; strike = core; axis = v === 1 ? [[40, 60], [160, 60], [160, 180], [40, 180], [40, 60]] : v === 2 ? [[100, 16], [154, 90], [100, 228], [46, 90], [100, 16]] : [[40, 30], [160, 30], [160, 110], [100, 224], [40, 110], [40, 30]]; spots.push([bx - 30, by - 34], [bx + 30, by - 34], [bx, by + 60]);
  } else if (kind === 'plate') {
    v = Math.floor(RS() * 3);
    var tt = P.text || '', TT = P.T || {};
    var sty = /pad|quilt/.test(tt) ? 'pad' : /stud/.test(tt) ? 'stud' : /leather/.test(tt) ? 'lea' : /hide/.test(tt) ? 'hide' : /chain ?shirt/.test(tt) ? 'cshirt' : /ring ?mail/.test(tt) ? 'ringm' : /chain/.test(tt) ? 'chain' : /scale/.test(tt) ? 'scale' : /splint/.test(tt) ? 'splint' : /half/.test(tt) ? 'half' : /breast/.test(tt) ? 'breast' : /plate/.test(tt) ? 'full' : TT.cloth ? 'pad' : TT.hide ? 'hide' : TT.scales ? 'scale' : ['breast', 'half', 'full'][v];
    var cshirt = sty === 'cshirt', ringm = sty === 'ringm'; if (cshirt) sty = 'chain';
    var soft = ringm || sty === 'pad' || sty === 'stud' || sty === 'lea' || sty === 'hide', metalB = !soft;
    var cu = cshirt ? 'M62,40 Q100,30 138,40 L146,74 Q146,130 142,172 L58,172 Q54,130 54,74 Z' : sty === 'chain' ? 'M60,40 Q100,28 140,40 L148,80 Q150,150 146,206 L54,206 Q50,150 52,80 Z' : soft ? 'M62,40 Q100,30 138,40 L146,80 Q142,150 134,200 H66 Q58,150 54,80 Z' : 'M60,40 Q100,26 140,40 L150,78 Q146,150 132,196 H68 Q54,150 50,78 Z';
    var bodyFill = soft ? (sty === 'pad' ? P.leather[0] : U('L')) : U('m');
    // shoulders first so the body sits over them
    if (sty === 'chain' && cshirt) g += '<path d="M62,40 Q46,44 40,64 L56,70 L54,62 Z M138,40 Q154,44 160,64 L144,70 L146,62 Z" fill="' + U('cm') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    else if (sty === 'chain') g += '<path d="M60,40 Q36,48 26,96 L50,104 L52,80 Z M140,40 Q164,48 174,96 L150,104 L148,80 Z" fill="' + M[1] + '"/><path d="M60,40 Q36,48 26,96 L50,104 L52,80 Z M140,40 Q164,48 174,96 L150,104 L148,80 Z" fill="' + U('cm') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    else if (soft) g += '<path d="M62,40 Q44,46 38,74 L56,80 L54,72 Z M138,40 Q156,46 162,74 L144,80 L146,72 Z" fill="' + bodyFill + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    g += '<path d="' + cu + '" fill="' + bodyFill + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1.2"/>';
    if (sty === 'pad') g += Q.fillIn(cu, 'qt', .9) + Q.stitches(cu, 100, 120, .95);
    else if (sty === 'stud') g += Q.fillIn(cu, 'sd', 1) + Q.stitches(cu, 100, 120, .94);
    else if (sty === 'lea') g += '<path d="M70,60 Q100,74 130,60 M68,112 Q100,124 132,112" fill="none" stroke="' + P.leather[2] + '" stroke-width="1.6" opacity=".6"/>' + Q.stitches(cu, 100, 120, .94);
    else if (sty === 'hide') { g += Q.fillIn(cu, 'fu', .55) + Q.stitches(cu, 100, 120, .94); var fur = 'M58,42'; for (var fz = 0; fz <= 16; fz++) fur += ' L' + F(58 + fz * 5.25) + ',' + F(38 + (fz % 2 ? -7 : 2) + (fz > 4 && fz < 12 ? 6 : 0)); g += '<path d="' + fur + ' L142,50 Q100,58 58,50 Z" fill="#d6cfc2" stroke="#57534e" stroke-width=".6"/><path d="' + fur + '" fill="none" stroke="#fff" stroke-width=".6" opacity=".6"/>'; }
    else if (sty === 'chain') g += Q.fillIn(cu, 'cm', 1);
    else if (ringm) { g += '<clipPath id="' + P.id + 'rgc"><path d="' + cu + '"/></clipPath><g clip-path="url(#' + P.id + 'rgc)">'; for (var ry2 = 44; ry2 < 204; ry2 += 11) for (var rx3 = 56 + (ry2 % 22 ? 5 : 0); rx3 < 148; rx3 += 10) g += '<circle cx="' + rx3 + '" cy="' + ry2 + '" r="3.8" fill="none" stroke="' + M[1] + '" stroke-width="1.8"/><circle cx="' + rx3 + '" cy="' + (ry2 - .6) + '" r="3.8" fill="none" stroke="' + M[0] + '" stroke-width=".6"/>'; g += '</g>' + Q.stitches(cu, 100, 120, .94); }
    else if (sty === 'scale') g += '<path d="' + cu + '" fill="' + M[1] + '" opacity=".6"/>' + Q.fillIn(cu, 'sm', 1);
    else if (sty === 'splint') { g += '<clipPath id="' + P.id + 'spc"><path d="' + cu + '"/></clipPath><g clip-path="url(#' + P.id + 'spc)">'; for (var sx2 = 50; sx2 < 152; sx2 += 11) g += '<rect x="' + sx2 + '" y="34" width="9" height="170" rx="2" fill="' + U('mL') + '" stroke="#0c0a09" stroke-opacity=".5" stroke-width=".8"/>' + Q.sphere(sx2 + 4.5, 62, 1.4, U('As')) + Q.sphere(sx2 + 4.5, 150, 1.4, U('As')); g += '</g>'; }
    g += '<path d="' + cu + '" fill="url(#' + P.id + 'gl)"/>';
    // marks from the techniques, inside the body
    g += Q.texIn(cu, 'M100,52 L100,158');
    if (metalB && sty !== 'chain' && sty !== 'scale' && sty !== 'splint') for (var ri = 0; ri < 3; ri++) g += '<path d="M' + (58 + ri * 2) + ',' + (112 + ri * 18) + ' Q100,' + (124 + ri * 18) + ' ' + (142 - ri * 2) + ',' + (112 + ri * 18) + '" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1.2" opacity=".55"/><path d="M' + (58 + ri * 2) + ',' + (114 + ri * 18) + ' Q100,' + (126 + ri * 18) + ' ' + (142 - ri * 2) + ',' + (114 + ri * 18) + '" fill="none" stroke="#fff" stroke-width=".8" opacity=".35"/>';
    if (metalB && sty !== 'chain') g += '<line x1="100" y1="46" x2="100" y2="164" stroke="#fff" opacity=".35" stroke-width="1.6"/>';
    // plate shoulders, a gorget and faulds for the heavier suits
    if (sty === 'half' || sty === 'full' || (sty === 'scale' && v)) {
      g += '<path d="M60,40 Q34,46 28,82 L52,92 L50,78 Z M140,40 Q166,46 172,82 L148,92 L150,78 Z" fill="' + U('mD') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".9"/><path d="M60,40 Q40,46 34,70 L50,74 Z M140,40 Q160,46 166,70 L150,74 Z" fill="' + M[0] + '" opacity=".35"/>';
      g += '<path d="M34,72 Q30,86 30,96 L52,102 L52,92 Z M166,72 Q170,86 170,96 L148,102 L148,92 Z" fill="' + U('mD') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>';
    }
    if (sty === 'full') { g += '<path d="M76,40 Q100,22 124,40 L120,48 Q100,34 80,48 Z" fill="' + U('mL') + '" stroke="#0c0a09" stroke-opacity=".45" stroke-width=".8"/>'; for (var fa = 0; fa < 3; fa++) g += '<path d="M' + (68 + fa * 2) + ',' + (188 + fa * 10) + ' L' + (132 - fa * 2) + ',' + (188 + fa * 10) + ' L' + (130 - fa * 3) + ',' + (200 + fa * 10) + ' L' + (70 + fa * 3) + ',' + (200 + fa * 10) + ' Z" fill="' + U('mD') + '" stroke="#0c0a09" stroke-opacity=".45" stroke-width=".8"/>' + Q.sphere(73 + fa * 3, 194 + fa * 10, 1.4, U('As')) + Q.sphere(127 - fa * 3, 194 + fa * 10, 1.4, U('As')); }
    if (sty === 'breast') g += '<path d="M66,40 L60,26 L72,26 L78,38 Z M134,40 L140,26 L128,26 L122,38 Z" fill="' + P.leather[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>' + Q.band(62, 26, 12, 3) + Q.band(126, 26, 12, 3);
    if (metalB && v === 1 && (sty === 'half' || sty === 'full')) g += '<path d="M34,62 L20,38 L42,56 Z M44,52 L40,26 L54,48 Z M166,62 L180,38 L158,56 Z M156,52 L160,26 L146,48 Z" fill="' + M[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>';
    if (v === 2 && sty !== 'chain') g += '<path d="M82,178 L118,178 L114,234 L100,226 L86,234 Z" fill="' + c1 + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/><path d="M82,178 L118,178 L117,186 L83,186 Z" fill="#000" opacity=".25"/>';
    if (sty === 'chain') { var hem = '', hy2 = cshirt ? 172 : 207; for (var hz = 0; hz < 15; hz++) hem += Q.sphere(57 + hz * 6.2, hy2 + (hz % 2) * 2, 1.6, U('As')); g += hem; }
    g += '<path d="M84,32 Q100,48 116,32" fill="none" stroke="' + (soft ? P.leather[2] : U('Av')) + '" stroke-width="4"/>';
    g += '<rect x="62" y="164" width="76" height="12" rx="3" fill="' + P.leather[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/>' + Q.band(93, 162, 14, 16);
    if (metalB) for (var rv = 0; rv < 6; rv++) g += Q.sphere([64, 136, 60, 140, 70, 130][rv], [52, 52, 90, 90, 150, 150][rv], 2.2, U('As'));
    // how it was joined
    if (TT.rivet) g += Q.rivets([[58, 70], [56, 100], [58, 130], [62, 156], [142, 70], [144, 100], [142, 130], [138, 156], [76, 170], [124, 170]], 2.4);
    if (TT.stitch && metalB) g += '<path d="M60,58 Q56,120 66,186 M140,58 Q144,120 134,186" fill="none" stroke="' + P.leather[0] + '" stroke-width="2.2" stroke-dasharray="4 3"/>';
    if (TT.links && sty !== 'chain') g += Q.chainLine(66, 196, 134, 196, 14);
    // what sits at its heart
    if (TT.heart) g += Q.heartGlow(100, 92, fr >= .45 ? 9 : 7); else g += Q.gem(100, 92, fr >= .45 ? 8 : 5);
    if (TT.gems) g += Q.gem(78, 170, 3.2) + Q.gem(122, 170, 3.2);
    if (TT.gears) g += Q.gear(82, 92, 6) + Q.gear(118, 92, 6);
    if (TT.horn) g += Q.horn(40, 50, 0) + Q.horn(160, 50, 1);
    if (TT.feather) g += Q.feather(30, 92, 18, 30, c1) + Q.feather(170, 92, -18, 30, c1);
    if (TT.skull) g += Q.skull(100, 140, .9);
    core = [100, 92]; axis = [[56, 46], [100, 34], [144, 46], [138, 190], [62, 190], [56, 46]]; strike = [100, 120]; spots.push([80, 120], [120, 120], [100, 140]);
  } else if (kind === 'orb') {
    v = Math.floor(RS() * 2);
    if (v === 1) g += '<path d="M64,224 L82,170 M136,224 L118,170 M100,224 L100,172 M60,224 H140" stroke="#0c0a09" stroke-opacity=".6" stroke-width="8" stroke-linecap="round"/><path d="M64,224 L82,170 M136,224 L118,170 M100,224 L100,172 M60,224 H140" stroke="' + U('Av') + '" stroke-width="6" stroke-linecap="round"/><path d="M68,150 Q58,170 82,172 M132,150 Q142,170 118,172" stroke="' + U('Av') + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    else g += '<path d="M70,190 Q100,160 130,190 L140,222 H60 Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>' + Q.band(62, 216, 76, 6);
    g += '<circle cx="100" cy="110" r="58" fill="' + U('e') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1"/><circle cx="100" cy="110" r="58" fill="url(#' + P.id + 'gl)"/>';
    g += '<path d="M60,110 Q100,70 140,110 Q100,150 60,110" fill="none" stroke="' + P.c2 + '" stroke-width="2" opacity=".7">' + iartSpin(100, 110, 14) + '</path><ellipse cx="78" cy="84" rx="16" ry="9" fill="#fff" opacity=".45" transform="rotate(-35 78 84)"/>';
    var TO = P.T || {};
    if (TO.crystal) for (var fc = 0; fc < 6; fc++) { var fa1 = fc * 1.05 + RS(); g += '<path d="M100,110 L' + F(100 + Math.cos(fa1) * 56) + ',' + F(110 + Math.sin(fa1) * 56) + '" stroke="#fff" stroke-width=".8" opacity=".35"/>'; }
    if (TO.speck) for (var sk = 0; sk < 22; sk++) g += '<circle cx="' + F(100 + (RS() - .5) * 90) + '" cy="' + F(110 + (RS() - .5) * 90) + '" r="' + F(.5 + RS()) + '" fill="#fff" opacity=".8"><animate attributeName="opacity" values=".2;1;.2" dur="' + F(2 + RS() * 3) + 's" repeatCount="indefinite"/></circle>';
    if (TO.wire || TO.inlay) { var wc = TO.inlay ? U('A') : '#c27c3e'; g += '<ellipse cx="100" cy="110" rx="60" ry="22" fill="none" stroke="' + wc + '" stroke-width="2.4"/><ellipse cx="100" cy="110" rx="22" ry="60" fill="none" stroke="' + wc + '" stroke-width="2.4"/><ellipse cx="100" cy="110" rx="44" ry="60" fill="none" stroke="' + wc + '" stroke-width="1.4" opacity=".8"/>'; }
    if (TO.links) g += Q.chainLine(44, 90, 156, 130, 22);
    if (TO.vine) g += '<path d="M62,190 Q40,150 52,120 Q60,90 80,70 M138,190 Q160,150 148,120 Q140,90 120,70" fill="none" stroke="#365314" stroke-width="2.4"/>' + [[50, 140], [58, 104], [150, 140], [142, 104]].map(function (p, j) { return '<path d="M' + p[0] + ',' + p[1] + ' q' + (j < 2 ? -8 : 8) + ',-6 ' + (j < 2 ? -13 : 13) + ',1 q' + (j < 2 ? 6 : -6) + ',5 ' + (j < 2 ? 13 : -13) + ',-1 Z" fill="#4d7c0f"/>'; }).join('');
    if (TO.gears) g += Q.gear(64, 184, 8) + Q.gear(136, 184, 8);
    if (TO.skull) g += Q.skull(100, 196, 1.1);
    if (TO.feather) g += Q.feather(56, 176, 30, 34, c2) + Q.feather(144, 176, -30, 34, c2);
    if (TO.engrave) for (var oe = 0; oe < 10; oe++) { var oa = oe * Math.PI / 5; g += '<text x="' + F(100 + Math.cos(oa) * 50) + '" y="' + F(113 + Math.sin(oa) * 50) + '" font-size="8" text-anchor="middle" fill="' + P.c2 + '" opacity=".8">' + IART_RUNES[Math.floor(RS() * IART_RUNES.length)] + '</text>'; }
    core = [100, 110]; axis = [[50, 110], [100, 54], [150, 110], [100, 166], [50, 110]]; strike = core; spots.push([100, 206]);
  } else if (kind === 'tome') {
    v = Math.floor(RS() * 2);
    g += '<rect x="46" y="30" width="112" height="170" rx="6" fill="' + P.leather[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1"/><rect x="46" y="30" width="112" height="170" rx="6" fill="url(#' + P.id + 'gl)"/><rect x="152" y="36" width="14" height="158" fill="#f5f5f4" stroke="#a8a29e" stroke-width=".6"/>';
    for (var pl = 0; pl < 6; pl++) g += '<line x1="153" y1="' + (40 + pl * 26) + '" x2="165" y2="' + (40 + pl * 26) + '" stroke="#d6d3d1" stroke-width=".6"/>';
    var cov = 'M52,30 H158 V200 H52 Z', TB = P.T || {};
    if (TB.scales) g += Q.fillIn(cov, 'sm', .8); if (TB.bone) g += '<path d="' + cov + '" fill="' + U('bo') + '" opacity=".7"/>' + Q.fillIn(cov, 'bn', .6);
    if (TB.hide || TB.feather) g += Q.fillIn(cov, 'fu', .35);
    g += Q.texIn(cov, 'M102,50 L102,180') + Q.stitches(cov, 104, 115, .94);
    g += '<rect x="58" y="44" width="88" height="142" rx="4" fill="none" stroke="' + U('Av') + '" stroke-width="2"/>';
    if (TB.links) g += Q.chainLine(46, 76, 168, 150, 22) + Q.chainLine(46, 150, 168, 76, 22);
    if (TB.skull) g += Q.skull(102, 168, .9);
    if (TB.gears) g += Q.gear(70, 60, 6) + Q.gear(134, 168, 6);
    if (TB.feather) g += Q.feather(120, 196, -8, 30, c1);
    if (TB.wire) g += '<path d="M46,100 Q100,92 166,104" fill="none" stroke="#c27c3e" stroke-width="2"/>';
    if (v === 1) g += '<path d="M72,114 Q102,84 132,114 Q102,144 72,114 Z" fill="#f5f5f4" stroke="' + accent + '" stroke-width="2"/><circle cx="102" cy="114" r="11" fill="' + U('e') + '"><animate attributeName="r" values="11;11;1;11;11" keyTimes="0;.9;.95;.97;1" dur="5s" repeatCount="indefinite"/></circle>';
    else g += '<circle cx="102" cy="114" r="26" fill="none" stroke="' + U('Av') + '" stroke-width="3"/>' + Q.gem(102, 114, 9);
    for (var cc = 0; cc < 4; cc++) g += '<path d="M' + [46, 158, 46, 158][cc] + ',' + [30, 30, 200, 200][cc] + ' l' + [16, -16, 16, -16][cc] + ',0 l' + [-16, 16, -16, 16][cc] + ',' + [16, 16, -16, -16][cc] + ' Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>';
    g += '<rect x="148" y="102" width="26" height="24" rx="3" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/>' + Q.sphere(161, 114, 3.4, U('As'));
    core = [102, 114]; axis = [[48, 32], [156, 32], [156, 198], [48, 198], [48, 32]]; strike = core; spots.push([78, 66], [126, 66], [78, 164], [126, 164]);
  } else if (kind === 'ring') {
    v = Math.floor(RS() * 2);
    g += '<ellipse cx="100" cy="136" rx="62" ry="48" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="18"/><ellipse cx="100" cy="136" rx="62" ry="48" fill="none" stroke="' + U('Av') + '" stroke-width="15"/><ellipse cx="100" cy="132" rx="62" ry="46" fill="none" stroke="#fff" stroke-width="1.4" opacity=".45"/>';
    if (v === 1) g += '<path d="M44,124 Q30,100 52,94 Q66,92 70,104" stroke="' + U('Av') + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="54" cy="100" r="2" fill="' + c1 + '"/>' + Q.gem(100, 86, 13);
    else g += '<path d="M76,94 L100,70 L124,94 L100,106 Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/>' + Q.gem(100, 82, 14);
    var TR2 = P.T || {};
    if (TR2.engrave || TR2.inlay) for (var re = 0; re < 9; re++) { var ra = Math.PI * (.15 + re * .085); g += '<text x="' + F(100 + Math.cos(ra) * 62) + '" y="' + F(139 + Math.sin(ra) * 48) + '" font-size="8" text-anchor="middle" fill="' + (TR2.inlay ? '#fde68a' : '#1c1917') + '" opacity=".8">' + IART_RUNES[Math.floor(RS() * IART_RUNES.length)] + '</text>'; }
    if (TR2.vine) g += '<path d="M40,140 Q60,190 100,186 Q140,190 160,140" fill="none" stroke="#365314" stroke-width="2.2"/><path d="M70,178 q-6,-8 2,-12 q4,6 -2,12 Z M130,178 q6,-8 -2,-12 q-4,6 2,12 Z" fill="#4d7c0f"/>';
    if (TR2.links) g += Q.chainLine(40, 140, 100, 190, 10) + Q.chainLine(100, 190, 160, 140, 10);
    if (TR2.skull) g += Q.skull(100, 186, .8);
    if (TR2.gems) g += Q.gem(62, 106, 4) + Q.gem(138, 106, 4);
    core = [100, 82]; axis = [[38, 136], [100, 88], [162, 136], [100, 184], [38, 136]]; strike = core; spots.push([46, 138], [154, 138], [100, 186]);
  } else if (kind === 'lute') {
    g += '<path d="M93,30 L107,30 L109,104 L91,104 Z" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6"/><path d="M88,12 L112,12 L110,32 L90,32 Z" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6"/>';
    for (var pg = 0; pg < 3; pg++) g += '<circle cx="86" cy="' + (16 + pg * 6) + '" r="2.5" fill="' + U('Av') + '"/><circle cx="114" cy="' + (16 + pg * 6) + '" r="2.5" fill="' + U('Av') + '"/>';
    g += '<ellipse cx="100" cy="150" rx="50" ry="54" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><ellipse cx="100" cy="150" rx="42" ry="46" fill="none" stroke="' + U('Av') + '" stroke-width="2"/><circle cx="100" cy="138" r="14" fill="#1c1917"/><circle cx="100" cy="138" r="16" fill="none" stroke="' + c1 + '" stroke-width="2"/><rect x="84" y="176" width="32" height="6" rx="2" fill="' + U('Av') + '"/>';
    for (var sl = 0; sl < 4; sl++) g += '<line x1="' + (95 + sl * 3.3) + '" y1="14" x2="' + (95 + sl * 3.3) + '" y2="179" stroke="#e7e5e4" stroke-width=".8" opacity=".85"/>';
    core = [100, 138]; axis = [[100, 14], [100, 104], [100, 200]]; strike = [100, 60]; spots.push([62, 160], [138, 160], [100, 196]);
  } else if (kind === 'drum') {
    g += '<rect x="42" y="96" width="116" height="74" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><ellipse cx="100" cy="170" rx="58" ry="18" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><rect x="42" y="96" width="116" height="74" fill="' + U('w') + '"/>';
    for (var zz = 0; zz < 6; zz++) g += '<path d="M' + (46 + zz * 19) + ',104 L' + (56 + zz * 19) + ',162 L' + (65 + zz * 19) + ',104" fill="none" stroke="' + U('Av') + '" stroke-width="2.4"/>';
    g += '<rect x="40" y="96" width="120" height="8" fill="' + U('Av') + '"/><rect x="40" y="160" width="120" height="8" fill="' + U('Av') + '"/><ellipse cx="100" cy="96" rx="60" ry="18" fill="#f5f0e1" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><circle cx="100" cy="96" r="9" fill="' + c1 + '" opacity=".7"/>';
    g += '<line x1="58" y1="40" x2="92" y2="88" stroke="' + U('w') + '" stroke-width="6" stroke-linecap="round"/><line x1="142" y1="40" x2="108" y2="88" stroke="' + U('w') + '" stroke-width="6" stroke-linecap="round"/><circle cx="58" cy="40" r="6" fill="#f5f0e1"/><circle cx="142" cy="40" r="6" fill="#f5f0e1"/>';
    core = [100, 96]; axis = [[42, 130], [100, 96], [158, 130], [100, 170]]; strike = [100, 96]; spots.push([48, 168], [152, 168], [100, 188]);
  } else if (kind === 'horn') {
    var hm = /bone|horn|ivory|bull|drake/.test(P.text || '') ? U('bo') : U('Av');
    g += '<path d="M40,60 Q40,150 110,160 Q150,166 168,140" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="30" stroke-linecap="round"/><path d="M40,60 Q40,150 110,160 Q150,166 168,140" fill="none" stroke="' + hm + '" stroke-width="18" stroke-linecap="butt"/><path d="M40,60 Q40,150 110,160" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="4"/>';
    g += '<ellipse cx="170" cy="132" rx="18" ry="30" transform="rotate(35 170 132)" fill="' + hm + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><ellipse cx="172" cy="130" rx="10" ry="20" transform="rotate(35 172 130)" fill="#1c1917"/><rect x="34" y="40" width="12" height="20" rx="3" fill="' + U('Av') + '"/>';
    for (var hb = 0; hb < 3; hb++) g += '<circle cx="' + [44, 70, 118][hb] + '" cy="' + [104, 146, 160][hb] + '" r="5" fill="' + c1 + '"/>';
    core = [118, 160]; axis = [[40, 50], [40, 120], [110, 160], [170, 132]]; strike = [170, 132]; spots.push([44, 104], [80, 154], [150, 166]);
  } else if (kind === 'ship') {
    var air = RS() > .4;
    if (air) g += '<ellipse cx="100" cy="56" rx="70" ry="30" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><path d="M34,56 Q100,40 166,56" fill="none" stroke="#0c0a09" stroke-opacity=".35" stroke-width="2"/><path d="M40,64 Q100,80 160,64" fill="none" stroke="#0c0a09" stroke-opacity=".3" stroke-width="2"/>' + '<line x1="58" y1="80" x2="64" y2="120" stroke="#3f2a1a" stroke-width="2"/><line x1="142" y1="80" x2="136" y2="120" stroke="#3f2a1a" stroke-width="2"/><line x1="100" y1="86" x2="100" y2="120" stroke="#3f2a1a" stroke-width="2"/>';
    else g += '<line x1="100" y1="30" x2="100" y2="124" stroke="#3f2a1a" stroke-width="5"/><path d="M104,36 L160,104 L104,104 Z" fill="#f5f0e1" stroke="#0c0a09" stroke-opacity=".5" stroke-width="2"/><path d="M96,44 L52,104 L96,104 Z" fill="#e7e0cc" stroke="#0c0a09" stroke-opacity=".5" stroke-width="2"/><path d="M100,30 l14,6 l-14,6 Z" fill="' + c1 + '"/>';
    g += '<path d="M28,124 L172,124 L152,170 Q100,184 48,170 Z" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><path d="M34,138 L166,138" stroke="#0c0a09" stroke-opacity=".3" stroke-width="2"/><path d="M40,152 L160,152" stroke="#0c0a09" stroke-opacity=".3" stroke-width="2"/>';
    for (var pw = 0; pw < 5; pw++) g += '<circle cx="' + (56 + pw * 22) + '" cy="131" r="4" fill="#1c1917" stroke="' + U('Av') + '" stroke-width="1.5"/>';
    g += '<path d="M172,124 L190,112 L184,128 Z" fill="' + U('Av') + '"/>' + (air ? '' : '<path d="M20,188 Q60,178 100,188 T180,188" fill="none" stroke="' + c1 + '" stroke-width="3" opacity=".7"/>');
    core = [100, 146]; axis = [[28, 124], [100, 124], [172, 124], [100, 170]]; strike = [100, 146]; spots.push([60, 160], [140, 160], [100, 40]);
  } else if (kind === 'arm') {
    g += '<path d="M78,18 L122,18 L128,96 L72,96 Z" fill="' + U('h') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><path d="M84,30 L116,30 M82,50 L118,50 M80,70 L120,70" stroke="#0c0a09" stroke-opacity=".35" stroke-width="2"/>';
    g += '<circle cx="100" cy="104" r="14" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><circle cx="100" cy="104" r="6" fill="' + c1 + '"/>';
    g += '<path d="M74,114 L126,114 L122,170 L78,170 Z" fill="' + U('w') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><path d="M86,120 Q100,140 114,120" fill="none" stroke="' + c1 + '" stroke-width="2.4" opacity=".8"/><path d="M80,132 Q100,152 120,132" fill="none" stroke="#3f2a1a" stroke-width="1.5" opacity=".7"/>';
    g += '<rect x="76" y="170" width="48" height="22" rx="6" fill="' + U('h') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/>';
    for (var fg = 0; fg < 4; fg++) g += '<rect x="' + (77 + fg * 12) + '" y="190" width="9" height="' + (20 + (fg === 1 || fg === 2 ? 4 : 0)) + '" rx="4" fill="' + U('h') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1.5"/>';
    g += '<rect x="64" y="176" width="12" height="20" rx="5" fill="' + U('h') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1.5"/>';
    core = [100, 104]; axis = [[100, 18], [100, 104], [100, 210]]; strike = [100, 140]; spots.push([90, 40], [110, 150], [100, 196]);
  } else if (kind === 'heart') {
    g += '<path d="M100,186 C40,140 30,96 52,70 C72,48 96,58 100,78 C104,58 128,48 148,70 C170,96 160,140 100,186 Z" fill="' + U('h') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="3"/>';
    g += '<path d="M100,170 C54,134 48,100 64,82 C78,66 96,74 100,92 C104,74 122,66 136,82 C152,100 146,134 100,170 Z" fill="' + c1 + '" opacity=".35"/>';
    g += '<g>' + iartBob(-2, 1.6) + '<circle cx="100" cy="116" r="18" fill="' + c1 + '" opacity=".9"/><circle cx="100" cy="116" r="28" fill="none" stroke="' + c1 + '" stroke-width="2" opacity=".5"/></g>';
    for (var rv = 0; rv < 8; rv++) { var ha = Math.PI * 2 * rv / 8; g += '<circle cx="' + F(100 + Math.cos(ha) * 44) + '" cy="' + F(116 + Math.sin(ha) * 40) + '" r="3" fill="' + U('Av') + '"/>'; }
    g += '<path d="M88,62 L88,40 M112,62 L112,36 M100,70 L100,30" stroke="' + U('h') + '" stroke-width="7" stroke-linecap="round"/><path d="M88,40 L80,34 M112,36 L122,30" stroke="' + U('Av') + '" stroke-width="4" stroke-linecap="round"/>';
    core = [100, 116]; axis = [[100, 30], [100, 116], [100, 186]]; strike = [100, 116]; spots.push([64, 96], [136, 96], [100, 170]);
  } else if (kind === 'flask') {
    g += '<rect x="88" y="20" width="24" height="16" rx="4" fill="#7c5a3a" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><path d="M90,36 L110,36 L110,74 L154,150 Q164,196 100,200 Q36,196 46,150 L90,74 Z" fill="#e7f0f5" fill-opacity=".35" stroke="#0c0a09" stroke-opacity=".6" stroke-width="3"/>';
    g += '<path d="M64,126 L136,126 L154,154 Q162,192 100,194 Q38,192 46,154 Z" fill="' + c1 + '" opacity=".85"/><path d="M64,126 Q100,118 136,126" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="2"/>';
    g += '<g>' + iartBob(-6, 2.2) + '<circle cx="84" cy="160" r="5" fill="#ffffff" opacity=".6"/><circle cx="110" cy="146" r="3.5" fill="#ffffff" opacity=".55"/><circle cx="120" cy="170" r="4" fill="#ffffff" opacity=".5"/></g>';
    g += '<path d="M96,44 L96,74 L60,140" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><rect x="86" y="80" width="28" height="18" rx="3" fill="#f5f0e1" stroke="#0c0a09" stroke-opacity=".5"/><path d="M92,89 L108,89" stroke="' + U('Av') + '" stroke-width="2"/>';
    core = [100, 160]; axis = [[100, 20], [100, 74], [100, 196]]; strike = [100, 126]; spots.push([60, 170], [140, 170], [100, 28]);
  } else if (kind === 'banner') {
    g += '<line x1="56" y1="14" x2="56" y2="222" stroke="#3f2a1a" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="12" r="7" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="1.5"/><line x1="56" y1="30" x2="164" y2="30" stroke="#3f2a1a" stroke-width="4"/>';
    g += '<path d="M60,32 L162,32 Q168,96 160,150 L136,132 L112,154 L88,132 L60,152 Z" fill="' + c1 + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="2"/><path d="M60,32 L162,32 Q168,96 160,150" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="3"/>';
    g += '<path d="M66,40 L156,40" stroke="' + U('Av') + '" stroke-width="3"/>';
    v = Math.floor(RS() * 3);
    if (v === 0) g += '<path d="M110,56 L122,84 L152,84 L128,102 L136,130 L110,112 L84,130 L92,102 L68,84 L98,84 Z" fill="' + U('Av') + '" stroke="#0c0a09" stroke-opacity=".4"/>';
    else if (v === 1) g += '<path d="M110,54 L134,74 L134,104 Q134,122 110,132 Q86,122 86,104 L86,74 Z" fill="' + c2 + '" stroke="' + U('Av') + '" stroke-width="3"/><path d="M110,70 L110,116 M94,90 L126,90" stroke="' + U('Av') + '" stroke-width="4"/>';
    else g += '<circle cx="110" cy="92" r="28" fill="none" stroke="' + U('Av') + '" stroke-width="4"/><path d="M96,104 Q110,64 124,104" fill="none" stroke="' + U('Av') + '" stroke-width="4"/><circle cx="110" cy="92" r="6" fill="' + U('Av') + '"/>';
    for (var ts = 0; ts < 4; ts++) g += '<line x1="' + (84 + ts * 24) + '" y1="' + (ts % 2 ? 150 : 136) + '" x2="' + (84 + ts * 24) + '" y2="' + (ts % 2 ? 162 : 148) + '" stroke="' + U('Av') + '" stroke-width="2"/>';
    core = [110, 92]; axis = [[56, 14], [56, 120], [56, 222]]; strike = [110, 92]; spots.push([140, 50], [80, 140], [56, 200]);
  } else if (kind === 'sigil') {
    g += '<rect x="26" y="26" width="148" height="160" rx="40" fill="#e7c9a9" stroke="#0c0a09" stroke-opacity=".4" stroke-width="2"/><rect x="26" y="26" width="148" height="160" rx="40" fill="' + c1 + '" opacity=".08"/>';
    v = Math.floor(RS() * 3);
    if (v === 0) g += '<circle cx="100" cy="106" r="52" fill="none" stroke="#1e1b2e" stroke-width="5"/><circle cx="100" cy="106" r="38" fill="none" stroke="' + c1 + '" stroke-width="3"/><path d="M100,58 L140,130 L60,130 Z" fill="none" stroke="#1e1b2e" stroke-width="4"/>';
    else if (v === 1) g += '<path d="M100,40 Q150,70 128,110 Q110,140 140,170 M100,40 Q50,70 72,110 Q90,140 60,170" fill="none" stroke="#1e1b2e" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="106" r="12" fill="' + c1 + '"/>';
    else g += '<path d="M60,60 L140,152 M140,60 L60,152" stroke="#1e1b2e" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="106" r="30" fill="none" stroke="' + c1 + '" stroke-width="4"/><path d="M100,46 L100,166 M40,106 L160,106" stroke="#1e1b2e" stroke-width="2"/>';
    for (var rn = 0; rn < 8; rn++) { var ra2 = Math.PI * 2 * rn / 8; g += '<circle cx="' + F(100 + Math.cos(ra2) * 64) + '" cy="' + F(106 + Math.sin(ra2) * 64) + '" r="3" fill="#1e1b2e"/>'; }
    core = [100, 106]; axis = [[100, 40], [160, 106], [100, 172], [40, 106], [100, 40]]; strike = core; spots.push([60, 60], [140, 60], [100, 172]);
  } else { // staff, wand
    var wand = kind === 'wand', t0 = wand ? 92 : 64, hy = t0 - 26; v = Math.floor(RS() * 4); if (wand && v === 3) v = 0;
    var TW = P.T || {}, shf = TW.bone || TW.skull && /bone|skull/.test(P.text || '') ? U('bo') : TW.crystal ? U('e') : TW.metalM ? U('h') : U('w');
    g += Q.cyl(95, t0, 10, 222 - t0, shf) + Q.texIn('M95,' + t0 + ' h10 v' + (222 - t0) + ' h-10 Z', 'M100,' + (t0 + 10) + ' L100,210');
    for (var kn = 0; kn < 3; kn++) g += '<ellipse cx="' + (kn % 2 ? 103 : 97) + '" cy="' + (t0 + 40 + kn * 34) + '" rx="2" ry="3" fill="#3f2a1a"/>';
    g += Q.wrap(94, wand ? 168 : 146, 12, 34, 1) + Q.band(94, t0 + 2, 12, 4) + Q.band(94, 214, 12, 4);
    if (v === 1) g += '<circle cx="100" cy="' + hy + '" r="' + (wand ? 15 : 26) + '" fill="none" stroke="#0c0a09" stroke-opacity=".6" stroke-width="6"/><circle cx="100" cy="' + hy + '" r="' + (wand ? 15 : 26) + '" fill="none" stroke="' + U('Av') + '" stroke-width="4"/><g>' + iartBob(-4, 2.4) + '<circle cx="100" cy="' + hy + '" r="' + (wand ? 8 : 13) + '" fill="' + U('e') + '"/><ellipse cx="' + (wand ? 97 : 95) + '" cy="' + (hy - (wand ? 3 : 5)) + '" rx="' + (wand ? 3 : 5) + '" ry="' + (wand ? 2 : 3) + '" fill="#fff" opacity=".6"/></g>';
    else if (v === 2) g += '<path d="M100,' + (t0 + 2) + ' L88,' + (hy + 2) + ' L94,' + (hy - 28) + ' L100,' + (hy - 8) + ' L106,' + (hy - 34) + ' L112,' + (hy + 4) + ' Z" fill="' + U('e') + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".8"/><path d="M94,' + (hy - 28) + ' L100,' + (hy - 8) + ' L100,' + (t0 + 2) + ' L88,' + (hy + 2) + ' Z" fill="#fff" opacity=".25"/><path d="M90,' + (t0 + 2) + ' L80,' + (hy + 10) + ' L92,' + (hy + 6) + ' Z M110,' + (t0 + 2) + ' L120,' + (hy + 10) + ' L108,' + (hy + 6) + ' Z" fill="' + U('e') + '" opacity=".85" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".6"/>';
    else if (v === 3) g += '<path d="M100,' + (t0 + 2) + ' Q100,' + (hy - 30) + ' 124,' + (hy - 26) + ' Q140,' + (hy - 12) + ' 124,' + (hy + 4) + ' Q112,' + (hy + 8) + ' 114,' + (hy - 6) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M100,' + (t0 + 2) + ' Q100,' + (hy - 30) + ' 124,' + (hy - 26) + ' Q140,' + (hy - 12) + ' 124,' + (hy + 4) + ' Q112,' + (hy + 8) + ' 114,' + (hy - 6) + '" stroke="' + U('w') + '" stroke-width="8" fill="none" stroke-linecap="round"/>' + Q.gem(120, hy - 8, 7);
    else g += '<path d="M100,' + (t0 + 2) + ' Q74,' + (t0 - 10) + ' 82,' + (t0 - 36) + ' M100,' + (t0 + 2) + ' Q126,' + (t0 - 10) + ' 118,' + (t0 - 36) + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M100,' + (t0 + 2) + ' Q74,' + (t0 - 10) + ' 82,' + (t0 - 36) + ' M100,' + (t0 + 2) + ' Q126,' + (t0 - 10) + ' 118,' + (t0 - 36) + '" stroke="' + U('Av') + '" stroke-width="4" fill="none" stroke-linecap="round"/>' + Q.gem(100, hy, wand ? 10 : 17);
    if (TW.vine) g += Q.vine(100, t0 + 6, wand ? 160 : 140, 7); else if (RS() > .5) for (var lv = 0; lv < 2; lv++) g += '<path d="M104,' + (t0 + 24 + lv * 22) + ' q10,-6 14,2 q-8,6 -14,-2 Z" fill="' + c1 + '" opacity=".85" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".4"/>';
    if (TW.wire) g += Q.wire(95, 10, t0 + 10, t0 + 46);
    if (TW.links) g += Q.chainLine(100, t0 + 8, 100, t0 + 70, 9);
    if (TW.gems) g += Q.gem(100, t0 + 60, 3.4) + Q.gem(100, t0 + 80, 3);
    if (TW.feather) g += '<path d="M106,' + (t0 + 6) + ' q8,6 10,18" stroke="#78716c" stroke-width=".7" fill="none"/>' + Q.feather(116, t0 + 24, -10, 26, c1) + Q.feather(110, t0 + 22, 8, 22, c2);
    if (TW.skull) g += Q.skull(100, hy + (wand ? 18 : 34), wand ? .7 : 1);
    if (TW.gears) g += Q.gear(100, t0 + 40, 6);
    if (TW.heart) g += Q.heartGlow(100, hy, wand ? 5 : 7);
    core = [100, hy]; axis = [[100, hy - 20], [100, 218]]; strike = core; spots.push([100, t0 + 30], [100, t0 + 52], [100, t0 + 74]);
  }
  strike = strike || core;
  if (P.sc && P.sc !== 1) { var k2 = P.sc, mp = function (p) { return [F(100 + (p[0] - 100) * k2), F(120 + (p[1] - 120) * k2)]; }; g = '<g transform="translate(100 120) scale(' + k2 + ') translate(-100 -120)">' + g + '</g>'; spots = spots.map(mp); axis = axis.map(mp); core = mp(core); strike = mp(strike); }
  return { g: g, spots: spots, axis: axis, core: core, strike: strike };
}
var IART_TILT = {};


// ---- shared animated effects ----
// embers drifting up from the forge, forever
function iartEmbers(R, n, cols, y0) { var F = iartF, s = ''; for (var i = 0; i < n; i++) { var x = 20 + R() * 160, d = 2.4 + R() * 2.6, b = R() * d, sw = (R() - .5) * 40, r = .8 + R() * 1.6, c = cols[i % cols.length]; s += '<circle cx="' + F(x) + '" cy="' + (y0 || 236) + '" r="' + F(r) + '" fill="' + c + '" opacity="0"><animate attributeName="cy" values="' + (y0 || 236) + ';' + F(20 + R() * 60) + '" dur="' + F(d) + 's" begin="' + F(b) + 's" repeatCount="indefinite"/><animate attributeName="cx" values="' + F(x) + ';' + F(x + sw) + ';' + F(x - sw * .4) + '" dur="' + F(d) + 's" begin="' + F(b) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;.8;0" dur="' + F(d) + 's" begin="' + F(b) + 's" repeatCount="indefinite"/></circle>'; } return s; }
// an expanding ring, once or every `per` seconds at moment `at`
function iartRing(x, y, r1, col, w, dur, begin, per, at, filt) { var F = iartF; if (per) { var kt = '0;' + at + ';' + Math.min(.99, at + dur / per) + ';1'; return '<circle cx="' + F(x) + '" cy="' + F(y) + '" r="2" fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (filt ? ' filter="' + filt + '"' : '') + ' opacity="0"><animate attributeName="r" values="2;2;' + r1 + ';' + r1 + '" keyTimes="' + kt + '" dur="' + per + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="' + kt + '" dur="' + per + 's" repeatCount="indefinite"/><animate attributeName="stroke-width" values="' + w + ';' + w + ';.3;.3" keyTimes="' + kt + '" dur="' + per + 's" repeatCount="indefinite"/></circle>'; }
  return '<circle cx="' + F(x) + '" cy="' + F(y) + '" r="2" fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (filt ? ' filter="' + filt + '"' : '') + ' opacity="0"><animate attributeName="r" values="2;' + r1 + '" dur="' + dur + 's" begin="' + begin + 's" fill="freeze"/><animate attributeName="opacity" values="0;1;0" dur="' + dur + 's" begin="' + begin + 's" fill="freeze"/><animate attributeName="stroke-width" values="' + w + ';.3" dur="' + dur + 's" begin="' + begin + 's" fill="freeze"/></circle>'; }
// a magic circle of runes that draws itself and turns
function iartRuneCircle(R, cx, cy, r, col, sq, spin, begin, filt) { var F = iartF, t = '', n = Math.round(r / 4.2); for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; t += '<text x="' + F(cx + Math.cos(a) * (r - 7)) + '" y="' + F(cy + Math.sin(a) * (r - 7) + 2.5) + '" font-size="7" text-anchor="middle" fill="' + col + '" transform="rotate(' + F(a * 57.3 + 90) + ' ' + F(cx + Math.cos(a) * (r - 7)) + ' ' + F(cy + Math.sin(a) * (r - 7)) + ')">' + IART_RUNES[Math.floor(R() * IART_RUNES.length)] + '</text>'; }
  var circ = F(2 * Math.PI * r), b = begin || 0, star = ''; for (var k = 0; k < 6; k++) { var a1 = k * Math.PI / 3, a2 = (k + 2) * Math.PI / 3; star += 'M' + F(cx + Math.cos(a1) * (r - 14)) + ',' + F(cy + Math.sin(a1) * (r - 14)) + ' L' + F(cx + Math.cos(a2) * (r - 14)) + ',' + F(cy + Math.sin(a2) * (r - 14)) + ' '; }
  return '<g transform="translate(' + F(cx) + ',' + F(cy) + ') scale(1,' + (sq || 1) + ') translate(' + F(-cx) + ',' + F(-cy) + ')"' + (filt ? ' filter="' + filt + '"' : '') + '><g><circle cx="' + F(cx) + '" cy="' + F(cy) + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '"><animate attributeName="stroke-dashoffset" values="' + circ + ';0" dur="1.2s" begin="' + b + 's" fill="freeze"/></circle><circle cx="' + F(cx) + '" cy="' + F(cy) + '" r="' + (r - 14) + '" fill="none" stroke="' + col + '" stroke-width="1" opacity=".8"/><path d="' + star + '" fill="none" stroke="' + col + '" stroke-width=".9" opacity="0"><animate attributeName="opacity" values="0;.8" dur=".8s" begin="' + (b + .6) + 's" fill="freeze"/></path><g opacity="0"><animate attributeName="opacity" values="0;1" dur=".8s" begin="' + (b + .4) + 's" fill="freeze"/>' + t + '</g>' + (spin ? '<animateTransform attributeName="transform" type="rotate" from="0 ' + F(cx) + ' ' + F(cy) + '" to="' + (spin > 0 ? 360 : -360) + ' ' + F(cx) + ' ' + F(cy) + '" dur="' + Math.abs(spin) + 's" repeatCount="indefinite"/>' : '') + '</g></g>'; }
// motes spiralling into a point (once at `begin`, or forever)
function iartConverge(R, cx, cy, n, cols, dur, begin, rep, filt) { var F = iartF, s = ''; for (var i = 0; i < n; i++) { var a = R() * 6.28, r = 80 + R() * 50, a2 = a + 1.6 + R(), d = dur * (.7 + R() * .5), b = begin + (rep ? R() * dur : R() * .4), path = 'M' + F(cx + Math.cos(a) * r) + ',' + F(cy + Math.sin(a) * r) + ' Q' + F(cx + Math.cos(a2) * r * .6) + ',' + F(cy + Math.sin(a2) * r * .6) + ' ' + F(cx) + ',' + F(cy); s += '<circle r="' + F(1.4 + R() * 1.8) + '" fill="' + cols[i % cols.length] + '"' + (filt ? ' filter="' + filt + '"' : '') + ' opacity="0"><animateMotion path="' + path + '" dur="' + F(d) + 's" begin="' + F(b) + 's"' + (rep ? ' repeatCount="indefinite"' : ' fill="freeze"') + '/><animate attributeName="opacity" values="0;1;1;0" dur="' + F(d) + 's" begin="' + F(b) + 's"' + (rep ? ' repeatCount="indefinite"' : ' fill="freeze"') + '/></circle>'; } return s; }
// light rays from a point
function iartRays(cx, cy, n, len, col, op, spin) { var F = iartF, b = ''; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n, w = .035 + (i % 3) * .02, L = len * (i % 2 ? .7 : 1); b += '<path d="M' + F(cx) + ',' + F(cy) + ' L' + F(cx + Math.cos(a - w) * L) + ',' + F(cy + Math.sin(a - w) * L) + ' L' + F(cx + Math.cos(a + w) * L) + ',' + F(cy + Math.sin(a + w) * L) + ' Z" fill="' + col + '"/>'; } return '<g opacity="' + op + '"><g>' + b + (spin ? '<animateTransform attributeName="transform" type="rotate" from="0 ' + F(cx) + ' ' + F(cy) + '" to="360 ' + F(cx) + ' ' + F(cy) + '" dur="' + spin + 's" repeatCount="indefinite"/>' : '') + '</g></g>'; }
// shards of the item flying off
function iartShards(R, x, y, n, col, begin) { var F = iartF, s = ''; for (var i = 0; i < n; i++) { var a = R() * 6.28, L = 50 + R() * 70, d = 1 + R() * .6, sz = 3 + R() * 4; s += '<g transform="translate(' + F(x) + ',' + F(y) + ')"><path d="M0,' + F(-sz) + ' L' + F(sz * .7) + ',' + F(sz * .4) + ' L' + F(-sz * .5) + ',' + F(sz * .6) + ' Z" fill="' + col + '" stroke="#0c0a09" stroke-width=".4" opacity="0"><animateMotion path="M0,0 Q' + F(Math.cos(a) * L * .6) + ',' + F(Math.sin(a) * L * .6 - 30) + ' ' + F(Math.cos(a) * L) + ',' + F(Math.sin(a) * L + 40) + '" dur="' + F(d) + 's" begin="' + begin + 's" fill="freeze"/><animateTransform attributeName="transform" type="rotate" from="0" to="' + F(360 + R() * 360) + '" dur="' + F(d) + 's" begin="' + begin + 's" fill="freeze"/><animate attributeName="opacity" values="1;1;0" dur="' + F(d) + 's" begin="' + begin + 's" fill="freeze"/></path></g>'; } return s; }

// ---- how a roll went: a one-time burst on top of the step ----
var IART_RES = { nat20: ['⭐ NATURAL 20!', '#fbbf24'], legendary: ['💜 Legendary success!', '#c4b5fd'], great: ['✅ Great success', '#34d399'], basic: ['✔ Success', '#86efac'], fail: ['✖ Failure', '#f87171'], nat1: ['💀 NATURAL 1', '#ef4444'] };
function iartResFx(oc, X) {
  var R = X.R, id = X.id, F = iartF, cx = X.core[0], cy = X.core[1], st = X.strike, f = '', b = '', i, gl = 'url(#' + id + 'g)', shake = '';
  var tint = function (col, vals, dur) { return '<rect x="-40" y="-40" width="280" height="320" fill="' + col + '" mask="url(#' + id + 'k)" opacity="0">' + iartAnim('opacity', vals, dur, 0, 0) + '</rect>'; };
  var burst = function (n, cols, dist, dur, shape) { var s = ''; for (var j = 0; j < n; j++) { var a = R() * 6.28, L = dist * (.5 + R() * .7), sz = 2 + R() * 3; s += iartAt(st[0], st[1], (shape === 'star' ? iartStar(sz + 1.5, cols[j % cols.length]) : '<circle r="' + F(sz * .6) + '" fill="' + cols[j % cols.length] + '"/>') + iartMove(Math.cos(a) * L, Math.sin(a) * L, dur * (.7 + R() * .5), R() * .15, 0) + iartAnim('opacity', '1;1;0', dur, 0, 0)); } return s; };
  var wave = function (col, r1, dur, w) { return '<circle cx="' + F(st[0]) + '" cy="' + F(st[1]) + '" r="4" fill="none" stroke="' + col + '" stroke-width="' + (w || 3) + '" filter="' + gl + '">' + iartAnim('r', '4;' + r1, dur, 0, 0) + iartAnim('opacity', '1;0', dur, 0, 0) + '</circle>'; };
  var smoke = function (n, col) { var s = ''; for (var j = 0; j < n; j++) { var d = 1.4 + R(); s += iartAt(st[0] + (R() - .5) * 40, st[1] + (R() - .5) * 30, '<circle r="6" fill="' + col + '" filter="url(#' + id + 'd)">' + iartAnim('r', '5;18', d, 0, 0) + iartAnim('opacity', '.7;0', d, 0, 0) + '</circle>' + iartMove((R() - .5) * 20, -40, d, 0, 0)); } return s; };
  if (oc === 'nat20') {
    for (i = 0; i < 16; i++) b += '<path d="M' + F(cx) + ',' + F(cy) + ' L' + F(cx + Math.cos(i * Math.PI / 8 - .05) * 170) + ',' + F(cy + Math.sin(i * Math.PI / 8 - .05) * 170) + ' L' + F(cx + Math.cos(i * Math.PI / 8 + .05) * 170) + ',' + F(cy + Math.sin(i * Math.PI / 8 + .05) * 170) + ' Z" fill="#fde68a"/>';
    b = '<g opacity="0">' + iartAnim('opacity', '0;.4;.25;0', 2.6, 0, 0) + '<g>' + b + iartSpin(cx, cy, 6) + '</g></g>';
    f += tint('#fff3c4', '0;.6;0', 1.2) + wave('#fde68a', 140, 1, 4) + wave('#fff', 100, .8, 2) + burst(26, ['#fde047', '#fff', '#f59e0b'], 120, 1.6, 'star') + iartBurst(R, st[0], st[1], 30, ['#fff7d6', '#fde047', '#f59e0b'], 0, 1.8) + iartRing(st[0], st[1], 170, '#fde68a', 5, 1.4, .25, 0, 0, gl) + iartRing(st[0], st[1], 120, '#fff', 2, 1.1, .5);
    b += '<g opacity="0">' + iartAnim('opacity', '0;1;.6;0', 3.4, 0, 0) + iartRays(cx, cy, 24, 190, '#fde68a', .55, 8) + '</g><g opacity="0">' + iartAnim('opacity', '0;1;1;0', 3.4, .2, 0) + iartRuneCircle(R, cx, cy, 96, '#fde047', 1, 10, .2, gl) + '</g>';
    shake = '<animateTransform attributeName="transform" type="translate" values="0,0;0,-10;0,0" dur=".9s" fill="freeze"/>';
  } else if (oc === 'legendary') {
    f += tint('#e9e3ff', '0;.5;0', 1.1) + wave('#a855f7', 120, 1, 3) + wave('#fde68a', 80, .8, 2) + burst(20, ['#c4b5fd', '#fde68a', '#fff'], 100, 1.4, 'star') + iartConverge(R, cx, cy, 16, ['#c4b5fd', '#a855f7', '#fff'], .9, 0, 0, gl) + iartRing(cx, cy, 140, '#c4b5fd', 3, 1.2, .3, 0, 0, gl);
    b += '<g opacity="0">' + iartAnim('opacity', '0;1;1;0', 3, 0, 0) + iartRuneCircle(R, cx, cy, 88, '#a855f7', 1, -12, 0, gl) + '</g>';
    shake = '<animateTransform attributeName="transform" type="translate" values="0,0;0,-7;0,0" dur=".8s" fill="freeze"/>';
  } else if (oc === 'great') {
    f += tint('#f3f7ee', '0;.4;0', .9) + wave('#34d399', 90, .8, 2.5) + burst(16, ['#fde68a', '#fb923c', '#fff'], 80, 1.1) + iartBurst(R, st[0], st[1], 16, ['#bbf7d0', '#34d399', '#fde68a'], .05, 1.3) + iartRing(st[0], st[1], 70, '#86efac', 1.6, .9, .2);
  } else if (oc === 'basic') {
    f += tint('#fff7ed', '0;.35;0', .7) + burst(8, ['#fde68a', '#fb923c'], 50, .9) + iartRing(st[0], st[1], 44, '#fde68a', 1.6, .7, 0) + iartBurst(R, st[0], st[1], 8, ['#fde68a', '#fb923c'], 0, 1);
  } else if (oc === 'fail') {
    f += tint('#000', '0;.55;0', 1.6) + smoke(9, '#52525b') + burst(4, ['#78716c'], 30, .8) + iartShards(R, st[0], st[1], 4, '#57534e', .1) + iartRing(st[0], st[1], 50, '#78716c', 2, .8, 0);
    shake = '<animateTransform attributeName="transform" type="rotate" values="0 ' + F(cx) + ' ' + F(cy) + ';3 ' + F(cx) + ' ' + F(cy) + ';-2 ' + F(cx) + ' ' + F(cy) + ';0 ' + F(cx) + ' ' + F(cy) + '" dur=".7s" fill="freeze"/>';
  } else if (oc === 'nat1') {
    var cr = ''; for (i = 0; i < 3; i++) { var p0 = X.axis[0], p1 = X.axis[X.axis.length - 1], a0 = [p0[0] + (p1[0] - p0[0]) * (.2 + i * .25), p0[1] + (p1[1] - p0[1]) * (.2 + i * .25)]; cr += '<polyline points="' + iartBolt(a0, [a0[0] + (R() - .5) * 50, a0[1] + 20 + R() * 30], R) + '" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="120" stroke-dashoffset="120" filter="' + gl + '">' + iartAnim('stroke-dashoffset', '120;0', .5, i * .12, 0) + iartAnim('opacity', '1;1;0', 2.6, 0, 0) + '</polyline>'; }
    b += '<circle cx="' + F(cx) + '" cy="' + F(cy) + '" r="120" fill="url(#' + id + 'Q)" opacity="0">' + iartAnim('opacity', '0;1;0', 1.4, 0, 0) + '</circle>';
    f += tint('#7f1d1d', '0;.75;.2;0', 1.8) + cr + smoke(10, '#1c1917') + burst(10, ['#ef4444', '#f97316'], 70, 1.3) + iartShards(R, cx, cy, 12, '#a8a29e', .15) + iartRing(cx, cy, 130, '#ef4444', 4, 1, .1, 0, 0, gl);
    b += '<g opacity="0">' + iartAnim('opacity', '0;.9;0', 1.6, 0, 0) + iartRays(cx, cy, 14, 160, '#7f1d1d', .6, 0) + '</g>';
    shake = '<animateTransform attributeName="transform" type="translate" values="0,0;-6,2;5,-3;-4,3;6,0;-3,-2;0,0" dur=".7s" fill="freeze"/>';
  }
  return { b: b, f: f, shake: shake };
}

// ---- what each essence does to the picture: [behind the item, in front of it] ----
function iartEssFx(e, k, X) {
  var R = X.R, c = X.col, cx = X.core[0], cy = X.core[1], A = X.axis, F = iartF, b = '', f = '', i, n = Math.max(1, Math.round(k * 6)), P = iartAlong(A, Math.max(3, n + 1)), op = (.45 + k * .55).toFixed(2), gl = 'url(#' + X.id + 'g)';
  var pick = function () { return P[Math.floor(R() * P.length)]; };
  var rise = function (x, y, inner, dy, dur, beg) { return iartAt(x, y, inner + iartAnim('opacity', '0;1;0', dur, beg) + iartMove((R() - .5) * 14, dy, dur, beg)); };
  switch (e) {
    case 'flame': P.forEach(function (p) { f += iartAt(p[0] + (R() - .5) * 8, p[1] + 4, iartFlame(5 + k * 5 + R() * 3, c, '#fde68a', .6 + R() * .6)); }); for (i = 0; i < n + 2; i++) { var q = pick(); f += rise(q[0], q[1], '<circle r="1.6" fill="#fbbf24"/>', -50, 1.6 + R(), R() * 2); } break;
    case 'frost': P.forEach(function (p) { f += '<path d="M' + F(p[0] - 6) + ',' + F(p[1]) + ' l-9,-4 l7,8 Z M' + F(p[0] + 6) + ',' + F(p[1]) + ' l9,-4 l-7,8 Z" fill="#e0f2fe" opacity=".8"/>'; }); for (i = 0; i < n + 3; i++) { var d = 4 + R() * 3; f += iartAt(40 + R() * 120, 10, (function(z){return '<g stroke="#e6f4fb" stroke-width=".7" stroke-linecap="round" opacity=".75"><path d="M0,-'+z+' V'+z+' M-'+F(z*.87)+',-'+F(z/2)+' L'+F(z*.87)+','+F(z/2)+' M-'+F(z*.87)+','+F(z/2)+' L'+F(z*.87)+',-'+F(z/2)+'"/></g>'})(2+R()*2.5) + iartMove((R() - .5) * 30, 210, d, R() * d) + iartAnim('opacity', '0;1;1;0', d, 0)); } break;
    case 'radiant': for (i = 0; i < 12; i++) b += '<path d="M' + cx + ',' + cy + ' L' + F(cx + Math.cos(i * Math.PI / 6 - .05) * 130) + ',' + F(cy + Math.sin(i * Math.PI / 6 - .05) * 130) + ' L' + F(cx + Math.cos(i * Math.PI / 6 + .05) * 130) + ',' + F(cy + Math.sin(i * Math.PI / 6 + .05) * 130) + ' Z" fill="' + c + '" opacity=".22"/>'; b = '<g opacity="' + op + '">' + b + iartSpin(cx, cy, 40) + '</g><circle cx="' + cx + '" cy="' + cy + '" r="22" fill="#fff" opacity=".35" filter="' + gl + '">' + iartAnim('r', '18;26;18', 3) + '</circle>'; break;
    case 'shadow': for (i = 0; i < n + 3; i++) { var s = pick(), dd = 3 + R() * 2; b += rise(s[0] + (R() - .5) * 30, s[1] + 20, '<ellipse rx="' + F(8 + R() * 10) + '" ry="' + F(6 + R() * 6) + '" fill="#0a0a0a" filter="url(#' + X.id + 'd)"/>', -60, dd, R() * dd); } f += '<g opacity=".6">' + P.map(function (p) { return '<circle cx="' + F(p[0]) + '" cy="' + F(p[1]) + '" r="3" fill="' + c + '" filter="' + gl + '">' + iartAnim('opacity', '.2;1;.2', 2 + R() * 2) + '</circle>'; }).join('') + '</g>'; break;
    case 'life': var vp = iartAlong(A, 14).map(function (p, j) { return [p[0] + Math.sin(j * 1.3) * 12, p[1]]; }); f += '<polyline points="' + vp.map(function (p) { return F(p[0]) + ',' + F(p[1]); }).join(' ') + '" fill="none" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="400" stroke-dashoffset="400" stroke-linecap="round">' + iartAnim('stroke-dashoffset', '400;0', 3, 0, 0) + '</polyline>'; vp.forEach(function (p, j) { if (j % 2) f += iartAt(p[0], p[1], '<path d="M0,0 q7,-6 12,0 q-6,6 -12,0 Z" fill="' + (j % 4 === 1 ? c : '#4ade80') + '" opacity="0">' + iartAnim('opacity', '0;1', .4, .2 * j, 0) + '</path>', ' rotate(' + (j * 47 % 360) + ')'); }); break;
    case 'void': for (i = 0; i < 3; i++) b += '<path d="M' + cx + ',' + cy + ' q' + (30 + i * 12) + ',-10 ' + (40 + i * 16) + ',' + (30 + i * 8) + '" stroke="#4c1d95" stroke-width="' + (6 - i) + '" fill="none" opacity=".55" transform="rotate(' + i * 120 + ' ' + cx + ' ' + cy + ')"/>'; b = '<g opacity="' + op + '"><g>' + b + iartSpin(cx, cy, 6, 1) + '</g></g><circle cx="' + cx + '" cy="' + cy + '" r="14" fill="#000" stroke="' + c + '" stroke-width="2" opacity=".85"/>'; for (i = 0; i < n + 3; i++) { var an = R() * 6.28, dv = 2 + R() * 2; f += iartAt(cx + Math.cos(an) * 80, cy + Math.sin(an) * 80, '<circle r="1.8" fill="' + c + '">' + iartAnim('opacity', '0;1;0', dv, R() * dv) + '</circle>' + iartMove(-Math.cos(an) * 80, -Math.sin(an) * 80, dv, R() * dv)); } break;
    case 'storm': for (i = 0; i < 2 + Math.round(k * 2); i++) { var a1 = pick(), a2 = [a1[0] + (R() - .5) * 90, a1[1] + (R() - .5) * 90], du = 1.3 + R() * 1.6; f += '<polyline points="' + iartBolt(a1, a2, R) + '" fill="none" stroke="' + c + '" stroke-width="2" filter="' + gl + '" opacity="0"><animate attributeName="opacity" values="0;1;0;1;0;0" keyTimes="0;.05;.1;.15;.25;1" dur="' + F(du) + 's" begin="' + F(R() * 2) + 's" repeatCount="indefinite"/></polyline>'; } break;
    case 'stone': for (i = 0; i < n + 1; i++) { var an2 = i * 6.28 / (n + 1) + R(), rx = 70 + R() * 10, sz = F(5 + R() * 5), rock = iartAt(cx + Math.cos(an2) * rx, cy + Math.sin(an2) * rx * .6, '<path d="M' + -sz + ',0 L' + F(-sz * .3) + ',' + -sz + ' L' + sz + ',' + F(-sz * .4) + ' L' + F(sz * .6) + ',' + F(sz * .8) + ' L' + F(-sz * .6) + ',' + sz + ' Z" fill="#78716c" stroke="#292524"/>' + iartBob(-6, F(2 + R() * 2))); if (Math.sin(an2) < 0) b += rock; else f += rock; } break;
    case 'aether': for (i = 0; i < n + 6; i++) b += iartAt(20 + R() * 160, 20 + R() * 200, iartStar(3 + R() * 2, i % 3 ? '#e0e7ff' : c) + iartAnim('opacity', '.1;1;.1', 1.5 + R() * 3, R() * 2)); b += '<polyline points="' + [0, 1, 2, 3].map(function () { return F(30 + R() * 140) + ',' + F(30 + R() * 160); }).join(' ') + '" fill="none" stroke="#c7d2fe" stroke-width=".6" opacity=".5"/>'; break;
    case 'iron': var gr = ''; for (i = 0; i < 16; i++) { var ga = i * Math.PI / 8, gx = F(cx + Math.cos(ga) * 92), gy = F(cy + Math.sin(ga) * 92); gr += '<rect x="' + F(gx - 4) + '" y="' + F(gy - 4) + '" width="8" height="8" fill="#71717a" transform="rotate(' + F(ga * 57.3) + ' ' + gx + ' ' + gy + ')"/>'; } b += '<g opacity="' + (k * .6).toFixed(2) + '"><g><circle cx="' + cx + '" cy="' + cy + '" r="88" fill="none" stroke="#71717a" stroke-width="6"/>' + gr + iartSpin(cx, cy, 30) + '</g></g>'; break;
    case 'mind': for (i = 0; i < 3; i++) b += '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="none" stroke="' + c + '" stroke-width="2" opacity="0">' + iartAnim('r', '10;90', 3, i) + iartAnim('opacity', '.9;0', 3, i) + '</circle>'; f += iartAt(cx, cy - 34, '<path d="M-10,0 Q0,-8 10,0 Q0,8 -10,0 Z" fill="#fff" stroke="' + c + '"/><circle r="3" fill="' + c + '"/>' + iartBob(-3, 2)); break;
    case 'beast': for (i = 0; i < 3; i++) b += '<path d="M' + (cx - 40 + i * 18) + ',' + (cy - 70) + ' q14,60 -6,130" stroke="' + c + '" stroke-width="' + (5 - i) + '" fill="none" stroke-linecap="round" stroke-dasharray="200" stroke-dashoffset="200" opacity=".55">' + iartAnim('stroke-dashoffset', '200;0;0;200', 4, i * .15) + '</path>'; break;
    case 'order': var hx = ''; for (i = 0; i < 6; i++) { var h1 = i * Math.PI / 3, h2 = (i + 2) * Math.PI / 3; hx += '<line x1="' + F(cx + Math.cos(h1) * 80) + '" y1="' + F(cy + Math.sin(h1) * 80) + '" x2="' + F(cx + Math.cos(h2) * 80) + '" y2="' + F(cy + Math.sin(h2) * 80) + '"/>'; } b += '<g stroke="' + c + '" stroke-width="1.4" fill="none" opacity="' + (k * .7).toFixed(2) + '"><g><circle cx="' + cx + '" cy="' + cy + '" r="80"/><circle cx="' + cx + '" cy="' + cy + '" r="40"/>' + hx + iartSpin(cx, cy, 50) + '</g></g>'; break;
    case 'chaos': var hues = ['#f43f5e', '#a855f7', '#22d3ee', '#facc15', '#4ade80']; for (i = 0; i < n + 3; i++) { var ch = pick(); f += iartAt(ch[0] + (R() - .5) * 40, ch[1] + (R() - .5) * 30, '<path d="M0,-6 L4,3 L-4,4 Z" fill="' + hues[i % 5] + '"><animate attributeName="fill" values="' + hues.join(';') + '" dur="' + F(1 + R()) + 's" repeatCount="indefinite"/></path><animateTransform attributeName="transform" type="rotate" values="0;120;-60;0" dur="' + F(1.2 + R()) + 's" repeatCount="indefinite"/>'); } break;
    case 'song': for (i = 0; i < n + 2; i++) { var sn = pick(), ds = 3 + R() * 2; f += rise(sn[0] + (R() - .5) * 30, sn[1], '<text font-size="' + F(10 + R() * 6) + '" fill="' + c + '" text-anchor="middle">' + '♪♫♩♬'[i % 4] + '</text>', -60, ds, R() * ds); } break;
    case 'silence': for (i = 0; i < 3; i++) b += '<circle cx="' + cx + '" cy="' + cy + '" r="90" fill="none" stroke="#cbd5e1" stroke-width="1.5" opacity="0">' + iartAnim('r', '90;6', 4, i * 1.33) + iartAnim('opacity', '0;.7;0', 4, i * 1.33) + '</circle>'; break;
    case 'luck': for (i = 0; i < n + 3; i++) f += iartAt(30 + R() * 140, 30 + R() * 180, iartStar(6, '#fde047') + iartAnim('opacity', '0;1;0', 1.4 + R() * 2, R() * 2)); if (k >= .6) f += iartAt(cx + 30, cy - 30, '<text font-size="16" text-anchor="middle">🍀</text><animateTransform attributeName="transform" type="rotate" values="-10;10;-10" dur="3s" repeatCount="indefinite"/>'); break;
    case 'doom': for (i = 0; i < n + 3; i++) { var dd2 = 2.5 + R() * 2; f += iartAt(30 + R() * 140, 0, '<circle r="' + F(1.2 + R() * 1.5) + '" fill="#dc2626"/>' + iartMove(0, 230, dd2, R() * dd2) + iartAnim('opacity', '0;1;0', dd2, 0)); } b += '<circle cx="' + cx + '" cy="' + cy + '" r="88" fill="url(#' + X.id + 'v)" opacity="' + op + '"/>'; break;
    case 'spirit': for (i = 0; i < Math.max(2, n - 1); i++) { var sr = 60 + i * 12; f += '<g>' + iartAt(cx + sr, cy, '<path d="M0,-6 Q6,-6 6,0 Q6,8 0,12 Q2,6 -4,8 Q0,2 -6,0 Q-6,-6 0,-6 Z" fill="#e0f2fe" opacity=".75"/><circle cx="-2" cy="-1" r="1" fill="#0c4a6e"/><circle cx="2" cy="-1" r="1" fill="#0c4a6e"/>') + iartSpin(cx, cy, 5 + i * 1.5, i % 2) + '</g>'; } break;
    case 'flesh': P.forEach(function (p, j) { var s2 = j % 2 ? 1 : -1; f += '<path d="M' + F(p[0]) + ',' + F(p[1]) + ' q' + 10 * s2 + ',6 ' + 16 * s2 + ',18 M' + F(p[0]) + ',' + F(p[1]) + ' q' + -6 * s2 + ',8 ' + -4 * s2 + ',20" stroke="#b91c1c" fill="none" stroke-width="1.6">' + iartAnim('stroke-width', '1;2.6;1', 1.1) + '</path>'; }); break;
    case 'time': var tk = ''; for (i = 0; i < 12; i++) tk += '<line x1="' + F(cx + Math.cos(i * Math.PI / 6) * 80) + '" y1="' + F(cy + Math.sin(i * Math.PI / 6) * 80) + '" x2="' + F(cx + Math.cos(i * Math.PI / 6) * 88) + '" y2="' + F(cy + Math.sin(i * Math.PI / 6) * 88) + '"/>'; b += '<g stroke="' + c + '" stroke-width="2" fill="none" opacity="' + (k * .7).toFixed(2) + '"><circle cx="' + cx + '" cy="' + cy + '" r="88"/>' + tk + '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - 70) + '">' + iartSpin(cx, cy, 8) + '</line><line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 44) + '" y2="' + cy + '">' + iartSpin(cx, cy, 60) + '</line></g>'; break;
    case 'rot': for (i = 0; i < n + 3; i++) { var rb = pick(), dr = 2 + R() * 2; f += rise(rb[0] + (R() - .5) * 20, rb[1], '<circle r="' + F(2 + R() * 3) + '" fill="none" stroke="#84cc16" stroke-width="1.2"/>', -30, dr, R() * dr); } break;
    case 'dream': for (i = 0; i < n + 3; i++) { var dm = 6 + R() * 4; b += iartAt(20 + R() * 160, 30 + R() * 180, (i % 2 ? '<path d="M0,-6 A6,6 0 1,0 0,6 A4,4 0 1,1 0,-6 Z" fill="#c4b5fd"/>' : '<circle r="2" fill="#fbcfe8"/>') + iartAnim('opacity', '.2;.9;.2', dm) + iartMove((R() - .5) * 30, -20, dm)); } break;
    case 'truth': b += iartAt(cx, 20, '<path d="M-18,0 Q0,-14 18,0 Q0,14 -18,0 Z" fill="#fffbeb" stroke="' + c + '" stroke-width="1.5"/><circle r="5" fill="' + c + '"><animate attributeName="cx" values="-4;4;-4" dur="4s" repeatCount="indefinite"/></circle>'); for (i = 0; i < 8; i++) b += '<line x1="' + cx + '" y1="20" x2="' + F(cx + Math.cos(i * Math.PI / 8 + .2) * 60) + '" y2="' + F(20 + Math.sin(i * Math.PI / 8 + .2) * 60) + '" stroke="' + c + '" stroke-width="1" opacity=".35"/>'; break;
    case 'tide': for (i = 0; i < 2; i++) f += '<path d="M-40,' + (214 + i * 8) + ' q20,-10 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="' + (i ? '#0ea5e9' : c) + '" stroke-width="3" opacity=".7">' + iartMove(40, 0, 2 + i) + '</path>'; for (i = 0; i < n; i++) { var tp = pick(); f += iartAt(tp[0], tp[1], '<path d="M0,-4 Q3,0 0,3 Q-3,0 0,-4 Z" fill="#7dd3fc"/>' + iartMove(0, 30, 1.6, R() * 2) + iartAnim('opacity', '1;0', 1.6)); } break;
    case 'sand': var sd = '', sd2 = ''; for (i = 0; i < n + 6; i++) { var sy = F(cy + (R() - .5) * 20); sd += '<circle cx="' + F(cx + 70 + R() * 10) + '" cy="' + sy + '" r="1.2" fill="#d6b370"/>'; sd2 += '<circle cx="' + F(cx - 70 - R() * 10) + '" cy="' + sy + '" r="1.2" fill="#d6b370"/>'; } b += '<g opacity="' + op + '"><g>' + sd + iartSpin(cx, cy, 5) + '</g></g><g opacity="' + op + '"><g>' + sd2 + iartSpin(cx, cy, 7) + '</g></g>'; break;
    case 'venom': P.forEach(function (p) { var dv2 = 1.6 + R() * 1.4; f += iartAt(p[0] + (R() - .5) * 6, p[1], '<path d="M0,-3 Q3,2 0,5 Q-3,2 0,-3 Z" fill="#65a30d"/>' + iartMove(0, 40, dv2, R() * 2) + iartAnim('opacity', '1;1;0', dv2)); }); break;
    case 'balm': for (i = 0; i < n + 2; i++) { var bl = pick(), db = 3 + R() * 2; f += rise(bl[0] + (R() - .5) * 24, bl[1], '<path d="M0,3 C-6,-2 -4,-7 0,-4 C4,-7 6,-2 0,3 Z" fill="#f9a8d4"/>', -40, db, R() * db); } b += '<circle cx="' + cx + '" cy="' + cy + '" r="60" fill="' + c + '" opacity=".12">' + iartAnim('r', '50;70;50', 4) + '</circle>'; break;
    case 'crown': var tx = A[0][0], ty = Math.max(14, A[0][1] - 14); f += iartAt(tx, ty, '<path d="M-14,6 L-14,-4 L-7,2 L0,-8 L7,2 L14,-4 L14,6 Z" fill="#fbbf24" stroke="#78350f"/><circle cy="-8" r="2" fill="#f43f5e"/>' + iartBob(-4, 2.4)); b += '<ellipse cx="' + F(tx) + '" cy="' + F(ty) + '" rx="22" ry="6" fill="none" stroke="#fde68a" stroke-width="2" opacity=".7"/>'; break;
    case 'chain': var ch2 = ''; for (i = 0; i < 18; i++) { var cha = i * Math.PI / 9, lx = F(cx + Math.cos(cha) * 84), ly = F(cy + Math.sin(cha) * 84); ch2 += '<ellipse cx="' + lx + '" cy="' + ly + '" rx="7" ry="4" fill="none" stroke="#a1a1aa" stroke-width="2" transform="rotate(' + F(cha * 57.3 + (i % 2) * 90) + ' ' + lx + ' ' + ly + ')"/>'; } b += '<g opacity="' + op + '"><g>' + ch2 + iartSpin(cx, cy, 24, 1) + '</g></g>'; break;
    default: for (i = 0; i < n + 2; i++) { var dp = pick(), dq = 3 + R() * 3; f += rise(dp[0] + (R() - .5) * 30, dp[1], '<circle r="1.8" fill="' + c + '"/>', -40, dq, R() * dq); }
  }
  return [b, f];
}

// ---- what each forging step looks like on the TV ----
var IART_STEPS = [
  [/awaken/i, 'awaken', '✨ Awakening'], [/chaos/i, 'chaos', '🌀 Chaos'], [/event|mishap|accident|flaw|reject/i, 'event', '⚡ Something happens'],
  [/material/i, 'pour', '🔥 Pouring the material'], [/heat/i, 'heat', '🔥 Heating'], [/fold|shap/i, 'hammer', '🔨 Hammering'],
  [/quench|temper/i, 'quench', '💨 Quenching'], [/join/i, 'join', '🔩 Joining'], [/fletch/i, 'fletch', '🪶 Fletching'],
  [/engrav|rune/i, 'engrave', '✒ Engraving runes'], [/soul|core|infuse|lattice/i, 'infuse', '🌀 Infusing essence'], [/stabil/i, 'stable', '🔮 Stabilising'],
  [/polish|finish/i, 'polish', '✨ Polishing']];
function iartStep(stage) { stage = String(stage || ''); for (var i = 0; i < IART_STEPS.length; i++) if (IART_STEPS[i][0].test(stage)) return { k: IART_STEPS[i][1], label: IART_STEPS[i][2] }; return { k: 'hammer', label: '🔨 ' + stage }; }
function iartStepFx(k, X) {
  var TH = X.th || {}, H0 = TH.h0 || '#f97316', H1 = TH.h1 || '#fb923c', H2 = TH.h2 || '#fde047', W0 = TH.w0 || '#38bdf8', W1 = TH.w1 || '#e0f2fe';
  var R = X.R, id = X.id, F = iartF, cx = X.core[0], cy = X.core[1], st = X.strike, A = iartAlong(X.axis, 8), cols = X.cols, b = '', f = '', shake = '', i, gl = 'url(#' + id + 'g)';
  var tint = function (col, vals, dur, once) { return '<rect width="200" height="240" fill="' + col + '" mask="url(#' + id + 'k)" opacity="0">' + iartAnim('opacity', vals, dur, 0, once) + '</rect>'; };
  // sparks that fly once per period, at the moment `at` (0..1) of the period
  var sparks = function (x, y, n, per, at, beg) { var s = '', kt = '0;' + at + ';' + Math.min(.99, at + .4) + ';1'; for (var j = 0; j < n; j++) { var a = R() * 6.28, L = 14 + R() * 24, ex = F(x + Math.cos(a) * L), ey = F(y + Math.sin(a) * L), rep = ' dur="' + per + 's" begin="' + (beg || 0) + 's" keyTimes="' + kt + '" repeatCount="indefinite"'; s += '<line x1="' + F(x) + '" y1="' + F(y) + '" x2="' + F(x) + '" y2="' + F(y) + '" stroke="' + (j % 3 ? '#fde68a' : H1) + '" stroke-width="1.6" stroke-linecap="round" opacity="0"><animate attributeName="x2" values="' + F(x) + ';' + F(x) + ';' + ex + ';' + ex + '"' + rep + '/><animate attributeName="y2" values="' + F(y) + ';' + F(y) + ';' + ey + ';' + ey + '"' + rep + '/><animate attributeName="opacity" values="0;1;0;0"' + rep + '/></line>'; } return s; };
  if (k === 'pour') {
    f += '<rect x="' + (cx - 3) + '" y="0" width="6" height="0" fill="' + H1 + '" filter="' + gl + '">' + iartAnim('height', '0;' + cy + ';' + cy + ';0', 2.2) + '</rect>' + tint(H0, '0;.8;.4', 2.2, 0) + sparks(cx, cy, 10, 2.2, .45);
  } else if (k === 'heat') {
    for (i = 0; i < 5; i++) b += iartAt(60 + i * 20, 236, iartFlame(10 + R() * 8, H0, H2, .5 + R() * .4));
    f += tint('#ef4444', '.15;.65;.15', 2);
  } else if (k === 'hammer') {
    f += tint(H0, '.35;.55;.35', .9) + iartBurst(R, st[0], st[1], 16, ['#fff7d6', H2, H1, H0], .42, .6, .9) +
      '<circle cx="' + F(st[0]) + '" cy="' + F(st[1]) + '" r="10" fill="url(#' + id + 'hot)" opacity="0"><animate attributeName="opacity" values="0;0;1;.3;0" keyTimes="0;.42;.48;.7;1" dur=".9s" repeatCount="indefinite"/><animate attributeName="r" values="6;6;16;12;6" keyTimes="0;.42;.48;.7;1" dur=".9s" repeatCount="indefinite"/></circle>';
    f += '<g transform="translate(' + F(st[0] + 18) + ',' + F(st[1] - 52) + ')"><g><rect x="-4" y="0" width="8" height="46" rx="2" fill="#78350f"/><rect x="-16" y="-10" width="32" height="16" rx="3" fill="#71717a" stroke="#27272a"/><animateTransform attributeName="transform" type="rotate" values="-40 0 46;12 0 46;-40 0 46" keyTimes="0;.45;1" dur=".9s" repeatCount="indefinite"/></g></g>';
    shake = '<animateTransform attributeName="transform" type="translate" values="0,0;0,0;0,2.5;0,0" keyTimes="0;.44;.5;1" dur=".9s" repeatCount="indefinite"/>';
  } else if (k === 'quench') {
    f += tint(H0, '.8;0', 2.4, 0);
    for (i = 0; i < 9; i++) { var sp = A[Math.floor(R() * A.length)], d = 1.6 + R() * 1.4, bg = R() * 1.2; f += iartAt(sp[0] + (R() - .5) * 20, sp[1], '<circle r="5" fill="#e5e7eb" opacity="0" filter="url(#' + id + 'd)">' + iartAnim('r', '4;16', d, bg) + iartAnim('opacity', '.8;0', d, bg) + '</circle>' + iartMove((R() - .5) * 20, -50, d, bg)); }
    b += '<path d="M-40,228 q20,-6 40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="' + W0 + '" stroke-width="3" opacity=".6">' + iartMove(40, 0, 1.6) + '</path>';
  } else if (k === 'join') {
    A.forEach(function (p, j) { f += '<circle cx="' + F(p[0]) + '" cy="' + F(p[1]) + '" r="0" fill="#fbbf24" stroke="#78350f">' + iartAnim('r', '0;5;3.5', .35, j * .25, 0) + '</circle>' + sparks(p[0], p[1], 4, 2, Math.min(.9, j * .25 / 2)); });
  } else if (k === 'fletch') {
    for (i = 0; i < 7; i++) { var dfl = 2.4 + R() * 1.5; f += iartAt(40 + R() * 120, -10, '<g><path d="M0,0 Q6,-10 0,-22 Q-6,-10 0,0 Z M0,0 L0,6" fill="' + (cols[i % cols.length] || '#e5e7eb') + '" stroke="#57534e" stroke-width=".6"/><animateTransform attributeName="transform" type="rotate" values="-30;30;-30" dur="1.2s" repeatCount="indefinite"/></g>' + iartMove((R() - .5) * 40, 200, dfl, R() * 2)); }
  } else if (k === 'engrave') {
    var path = 'M' + A.map(function (p) { return F(p[0]) + ',' + F(p[1]); }).join(' L');
    f += '<path d="' + path + '" fill="none" stroke="' + (cols[0] || '#fbbf24') + '" stroke-width="2" stroke-dasharray="600" stroke-dashoffset="600" filter="' + gl + '">' + iartAnim('stroke-dashoffset', '600;0', 3.2) + '</path>';
    f += '<circle r="3.5" fill="#fff" filter="' + gl + '"><animateMotion dur="3.2s" repeatCount="indefinite" path="' + path + '"/></circle>';
    A.forEach(function (p, j) { var t0 = (j / A.length).toFixed(2), t1 = Math.min(.99, (j + 1) / A.length).toFixed(2); f += '<text x="' + F(p[0] + 12) + '" y="' + F(p[1] + 3) + '" font-size="9" fill="' + (cols[0] || '#fbbf24') + '" filter="' + gl + '" opacity="0">' + IART_RUNES[Math.floor(R() * IART_RUNES.length)] + '<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;' + t0 + ';' + t1 + ';1" dur="3.2s" repeatCount="indefinite"/></text>'; });
  } else if (k === 'infuse') {
    for (i = 0; i < 16; i++) { var an = R() * 6.28, rr = 90 + R() * 20, dd = 1.6 + R() * 1.2, col = cols[i % cols.length] || '#a855f7', bgn = R() * 2; f += '<circle r="' + F(2 + R() * 2) + '" fill="' + col + '" filter="' + gl + '" opacity="0"><animateMotion dur="' + F(dd) + 's" begin="' + F(bgn) + 's" repeatCount="indefinite" path="M' + F(cx + Math.cos(an) * rr) + ',' + F(cy + Math.sin(an) * rr) + ' Q' + F(cx + Math.cos(an + 1.4) * rr * .6) + ',' + F(cy + Math.sin(an + 1.4) * rr * .6) + ' ' + cx + ',' + cy + '"/>' + iartAnim('opacity', '0;1;1;0', dd, bgn) + '</circle>'; }
    f += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="' + (cols[0] || '#a855f7') + '" filter="' + gl + '">' + iartAnim('r', '6;14;6', 1.2) + '</circle>' + tint(cols[0] || '#a855f7', '.1;.45;.1', 1.6);
  } else if (k === 'stable') {
    for (i = 0; i < 3; i++) b += '<ellipse cx="100" cy="222" rx="' + (40 + i * 22) + '" ry="' + (8 + i * 4) + '" fill="none" stroke="' + (cols[0] || '#a855f7') + '" stroke-width="1.5" stroke-dasharray="6 5" opacity=".8">' + iartAnim('stroke-dashoffset', i % 2 ? '0;44' : '44;0', 2) + iartAnim('opacity', '.3;.9;.3', 2, i * .4) + '</ellipse>';
    shake = iartBob(-6, 2.4);
  } else if (k === 'polish') {
    f += '<rect x="-60" y="0" width="40" height="240" fill="url(#' + id + 's)" mask="url(#' + id + 'k)" transform="skewX(-18)"><animate attributeName="x" values="-60;260" dur="1.4s" repeatCount="indefinite"/></rect>';
    for (i = 0; i < 6; i++) { var pp = A[Math.floor(R() * A.length)]; f += iartAt(pp[0] + (R() - .5) * 16, pp[1], iartStar(7, '#fff') + iartAnim('opacity', '0;1;0', 1 + R(), R() * 1.5)); }
  } else if (k === 'event' || k === 'chaos') {
    var flash = k === 'chaos' ? '#a855f7' : '#ef4444';
    b += '<circle cx="' + cx + '" cy="' + cy + '" r="120" fill="url(#' + id + (k === 'chaos' ? 'P' : 'Q') + ')" opacity="0">' + iartAnim('opacity', '0;.9;0;.6;0', 1.2) + '</circle>';
    f += '<path d="M' + F(cx - 10) + ',' + F(cy - 50) + ' L' + F(cx + 4) + ',' + F(cy - 20) + ' L' + F(cx - 6) + ',' + F(cy) + ' L' + F(cx + 8) + ',' + F(cy + 30) + '" stroke="' + flash + '" stroke-width="2.5" fill="none" filter="' + gl + '">' + iartAnim('opacity', '0;1;0;1;0', .8) + '</path>';
    if (k === 'chaos') for (i = 0; i < 10; i++) { var ca = R() * 6.28; f += iartAt(cx, cy, '<path d="M0,-6 L4,3 L-4,4 Z" fill="' + ['#f43f5e', '#a855f7', '#22d3ee', '#facc15', '#4ade80'][i % 5] + '"/>' + iartMove(Math.cos(ca) * 90, Math.sin(ca) * 90, 1.4, R())); }
    shake = '<animateTransform attributeName="transform" type="translate" values="0,0;-4,1;3,-2;-2,2;4,0;0,0" dur=".5s" repeatCount="indefinite"/>';
  } else if (k === 'awaken') {
    for (i = 0; i < 16; i++) b += '<path d="M' + cx + ',' + cy + ' L' + F(cx + Math.cos(i * Math.PI / 8 - .06) * 140) + ',' + F(cy + Math.sin(i * Math.PI / 8 - .06) * 140) + ' L' + F(cx + Math.cos(i * Math.PI / 8 + .06) * 140) + ',' + F(cy + Math.sin(i * Math.PI / 8 + .06) * 140) + ' Z" fill="' + (cols[i % cols.length] || '#fde68a') + '" opacity=".25"/>';
    b = '<g>' + iartAnim('opacity', '.4;1;.4', 2) + '<g>' + b + iartSpin(cx, cy, 10) + '</g></g>';
    f += '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="#fff" filter="' + gl + '">' + iartAnim('r', '6;30;6', 1.6) + iartAnim('opacity', '1;.3;1', 1.6) + '</circle>' + tint('#fff', '0;.45;0', 1.6);
    shake = iartBob(-8, 1.6);
  }
  // ---- richer layers on top of each step ----
  var hotC = ['#fff7d6', H2, H1, H0], ec = cols[0] || '#a855f7';
  if (k !== 'quench' && k !== 'stable' && k !== 'polish') b = iartEmbers(R, 12, [H1, H2, H0]) + '<ellipse cx="100" cy="226" rx="80" ry="12" fill="url(#' + id + 'hot)" opacity=".35">' + iartAnim('opacity', '.2;.45;.2', 2.2) + '</ellipse>' + b;
  if (k === 'pour') { f += iartBurst(R, cx, cy, 14, hotC, 1, .8, 2.2) + iartRing(cx, cy, 40, H2, 2.5, .6, 0, 2.2, .45, gl); b += '<ellipse cx="' + F(cx) + '" cy="' + F(cy + 10) + '" rx="30" ry="8" fill="url(#' + id + 'hot)">' + iartAnim('rx', '0;34;30', 2.2) + '</ellipse>'; }
  else if (k === 'heat') { b += '<circle cx="' + F(cx) + '" cy="' + F(cy) + '" r="90" fill="url(#' + id + 'hot)" opacity=".35">' + iartAnim('opacity', '.15;.5;.15', 1.4) + iartAnim('r', '80;100;80', 1.4) + '</circle>'; f += tint(H2, '0;.35;0', 1.4) + iartEmbers(R, 10, hotC, 200); }
  else if (k === 'hammer') { f += iartRing(st[0], st[1], 48, '#fde68a', 3, .35, 0, .9, .46, gl) + iartRing(st[0], st[1], 28, '#fff', 1.5, .25, 0, .9, .46) + '<rect width="200" height="240" fill="#fff" mask="url(#' + id + 'k)" opacity="0"><animate attributeName="opacity" values="0;0;.55;0;0" keyTimes="0;.44;.47;.58;1" dur=".9s" repeatCount="indefinite"/></rect>'; }
  else if (k === 'quench') { f += iartBurst(R, cx, 224, 18, [W1, W0, W0, '#fff'], .1, .9, 2.4) + iartRing(cx, 226, 70, W1, 2, 1, 0, 2.4, .05); b += '<ellipse cx="100" cy="228" rx="90" ry="14" fill="' + W0 + '" opacity=".25">' + iartAnim('ry', '10;16;10', 1.2) + '</ellipse>'; }
  else if (k === 'join') { var jp = 'M' + A.map(function (p) { return F(p[0]) + ',' + F(p[1]); }).join(' L'); f += '<g filter="' + gl + '"><circle r="5" fill="' + W1 + '"><animateMotion dur="2s" repeatCount="indefinite" path="' + jp + '"/><animate attributeName="r" values="4;7;3;6;4" dur=".25s" repeatCount="indefinite"/></circle><circle r="12" fill="' + W0 + '" opacity=".35"><animateMotion dur="2s" repeatCount="indefinite" path="' + jp + '"/></circle></g>'; }
  else if (k === 'engrave') { A.forEach(function (p, j) { var d = 2.6 + R() * 1.5; f += iartAt(p[0] + 10, p[1], '<text font-size="8" fill="' + ec + '" filter="' + gl + '" text-anchor="middle">' + IART_RUNES[Math.floor(R() * IART_RUNES.length)] + '</text>' + iartAnim('opacity', '0;1;0', d, 1 + j * .3) + iartMove((R() - .5) * 20, -50, d, 1 + j * .3)); }); }
  else if (k === 'infuse') { f += iartConverge(R, cx, cy, 18, cols.concat(['#fff']), 1.6, 0, 1, gl) + iartRing(cx, cy, 60, ec, 2, 1.2, 0, 1.6, .1, gl); b += iartRuneCircle(R, cx, cy, 70, ec, 1, 16, 0, gl); for (i = 0; i < 3; i++) { var ta = R() * 6.28; f += '<polyline points="' + iartBolt([cx + Math.cos(ta) * 80, cy + Math.sin(ta) * 80], [cx, cy], R) + '" fill="none" stroke="' + ec + '" stroke-width="1.6" filter="' + gl + '" opacity="0"><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.06;.15;1" dur="' + F(1.2 + R()) + 's" begin="' + F(R()) + 's" repeatCount="indefinite"/></polyline>'; } }
  else if (k === 'stable') { b += iartRuneCircle(R, 100, 224, 80, ec, .3, 14, 0, gl) + iartRuneCircle(R, 100, 224, 52, '#fde68a', .3, -10, .4); f += iartConverge(R, cx, cy, 10, [ec, '#fff'], 2.4, 0, 1); }
  else if (k === 'polish') { f += iartRing(cx, cy, 90, '#fff', 1.2, 1.4, 0, 1.4, .5); }
  else if (k === 'awaken') { b += iartRuneCircle(R, cx, cy, 92, ec, 1, 20, 0, gl); f += iartConverge(R, cx, cy, 24, cols.concat(['#fff', '#fde68a']), 1.6, 0, 1, gl); }
  else if (k === 'event' || k === 'chaos') { f += iartRing(cx, cy, 90, k === 'chaos' ? '#a855f7' : '#ef4444', 3, .6, 0, 1.2, .02, gl); }
  return { b: b, f: f, shake: shake };
}

// ---- every material and method has its own look while it is worked: colours and an effect ----
var IART_THEMES = [
  [/frost|rime|\bice|snow|hoar|cold|glacier|winter|freez/, 'frost', '#7dd3fc', '#e0f2fe'], [/storm|thunder|lightning|tempest|\bsky/, 'storm', '#60a5fa', '#e0f2fe'],
  [/void|vacuum|abyss|\bnull|unmaking|nebulite/, 'void', '#7c3aed', '#c4b5fd'], [/holy|divine|angel|god-|radiant|dawn|sunlit|aegis|hymn|sunsteel|sunplate/, 'radiant', '#facc15', '#fffbeb'],
  [/phoenix|ember|flame|fire|magma|lava|forgeheart|chainfire|molten|heat weld|dragon blood/, 'flame', '#f97316', '#fde047'], [/doom|demon|infernal|hell/, 'doom', '#dc2626', '#fca5a5'],
  [/blood|flesh|sinew|viscera/, 'flesh', '#b91c1c', '#fca5a5'], [/venom|poison|viper/, 'venom', '#65a30d', '#d9f99d'], [/\brot\b|grave|plague|decay|gallows/, 'rot', '#84cc16', '#d9f99d'],
  [/spirit|ghost|ecto|soul|ancestor|ethereal|phase|lich/, 'spirit', '#a5f3fc', '#ecfeff'], [/shadow|umbral|night|gloom|obsidian|black/, 'shadow', '#a78bfa', '#ede9fe'],
  [/dream|lullaby|nightmare/, 'dream', '#c4b5fd', '#fbcfe8'], [/mind|thought|psion|psychic|beholder/, 'mind', '#f472b6', '#fbcfe8'],
  [/time|chrono|hourglass|clock|slow temper|\bages/, 'time', '#fbbf24', '#fef3c7'], [/sand|dune|desert|dust/, 'sand', '#d6b370', '#fef3c7'],
  [/song|chim|\bbell|sonic|choir|flute|tuning/, 'song', '#38bdf8', '#e0f2fe'], [/silen|hush|quiet|whisper/, 'silence', '#cbd5e1', '#f8fafc'],
  [/star|astral|aether|moon|celest|comet|meteor|mithral|moonsilver/, 'aether', '#a5b4fc', '#e0e7ff'], [/\blaw|order|oath|plumb|ruled/, 'order', '#fde68a', '#fffbeb'],
  [/crown|royal|\bking/, 'crown', '#fbbf24', '#fef3c7'], [/chaos|wild|prism/, 'chaos', '#f43f5e', '#fde047'], [/luck|clover|fortune/, 'luck', '#22c55e', '#fde047'],
  [/truth|witness/, 'truth', '#fef3c7', '#fffbeb'], [/tide|water|\bsea|coral|river|rain|brine|holy water/, 'tide', '#0ea5e9', '#bae6fd'],
  [/balm|heal|angel tears/, 'balm', '#f9a8d4', '#fdf2f8'], [/\blife|vine|living|green|wood|oak|root|yggdrasil|willow|fey|whittl/, 'life', '#4ade80', '#bbf7d0'],
  [/beast|wolf|bear|fang|claw|totem|\bhide|chitin|scale/, 'beast', '#d97706', '#fde68a'], [/chain|\blink/, 'chain', '#a1a1aa', '#f4f4f5'],
  [/stone|rock|earth|geode|granite|giant|titan|bone/, 'stone', '#a8a29e', '#e7e5e4'], [/\boil\b|tallow|amber|slake/, null, '#d4a017', '#fde68a'],
  [/adamant|copper|\biron|steel|anvil|gear|cold forge/, 'iron', '#94a3b8', '#e2e8f0'], [/crystal|glass|diamond|quartz|gem/, 'aether', '#67e8f9', '#ecfeff'],
  [/\bsun|solar|blazing|seraph|hallow|paragon|mercy|dove/, 'radiant', '#facc15', '#fffbeb'], [/gambler|dice|coin|rabbit|four-leaf|fable|spring/, 'luck', '#22c55e', '#fde047'],
  [/gold|gild|regal|sovereign|gavel|judge/, 'crown', '#fbbf24', '#fef3c7'], [/ash|basalt|kiln|coals|heat|forge|blaz|burn/, 'flame', '#ea580c', '#fdba74'],
  [/acid|mire|\bbog|mold|alchem/, 'venom', '#a3e635', '#ecfccb'], [/banshee|wraith|limbo|dead air|shade|lantern|echo/, 'spirit', '#a5f3fc', '#ecfeff'],
  [/hangman|noose|reaper|requiem|necro|cursed|vampire|apocalypse|godslayer|pain/, 'doom', '#dc2626', '#fca5a5'], [/shackle|lock/, 'chain', '#a1a1aa', '#f4f4f5'],
  [/kraken|narwhal|steam|ink/, 'tide', '#0ea5e9', '#bae6fd'], [/serpent|basilisk|wasp|troll|mammoth|griffon|lion|feral|hawk|raven|\bbat\b|owl|eagle|wyrm|talon|tusk|ivory|horn|tooth|gut|leather/, 'beast', '#d97706', '#fde68a'],
  [/chorus|harp|lute|heartstring|score/, 'song', '#38bdf8', '#e0f2fe'], [/sight|scope|\beye|mark|true|memory/, 'truth', '#fef3c7', '#fffbeb'],
  [/rune|glyph|script|sigil|etch|ward|measured|balance|precision|modron|cube|reach|defense/, 'order', '#fde68a', '#fffbeb'],
  [/gravity|warp|compass|limbo/, 'void', '#7c3aed', '#c4b5fd'], [/maelstrom|wind|cloud|feather|quill|fletch|speed/, 'storm', '#93c5fd', '#f0f9ff'],
  [/arcane|flux|elemental|essence|power/, 'chaos', '#e879f9', '#fde047'], [/thorn|briar|maple|spruce|ebony|yew|reed|bough|treant|acorn|sap|tiller|carve|branch|limb|bend|bark|verdant/, 'life', '#4ade80', '#bbf7d0'],
  [/clay|golem|stone|heavy/, 'stone', '#a8a29e', '#e7e5e4'], [/heart/, 'flesh', '#e11d48', '#fecdd3'],
  [/silver|plate|mail|frame|laminat|composite|draw|splint|hammer|rivet|stitch|glue|pad|brigandine|gambeson|disc|cutting|bind|fold|quench|tempering|finish|polish/, 'iron', '#cbd5e1', '#f8fafc']];
function iartTheme(t) { t = String(t || '').toLowerCase(); if (!t) return null; for (var i = 0; i < IART_THEMES.length; i++) if (IART_THEMES[i][0].test(t)) { var q = IART_THEMES[i]; return { e: q[1], c: q[2], l: q[3], h0: q[2], h1: q[2], h2: q[3], w0: q[2], w1: q[3] }; } return null; }

function itemArt(o) {
  o = o || {}; var id = 'ia' + (++IART_N), R = iartRand(o.seed || 7), key = o.key || [o.forge, o.text].join('|'), RS = iartRand(iartHash(key)), F = iartF;
  var kind = iartKind(o.forge, o.text, o.key ? iartHash(o.key + '#k') : 0), M = iartMetal(o.mat || o.text), ess = (o.ess || []).slice(0, 3);
  var cols = (o.cols && o.cols.length ? o.cols : ['#f97316']).slice(0, 3), c1 = cols[0], c2 = cols[1] || c1, c3 = cols[2] || c2, fr = Math.max(0, Math.min(1, +o.frac || 0));
  if (o.shat) M = ['#a8a29e', '#57534e', '#1c1917'];
  var AC = fr >= .6 ? ['#fef3c7', '#fbbf24', '#92400e'] : fr >= .3 ? ['#ffffff', '#d4d4d8', '#52525b'] : ['#d4d4d8', '#8a8a92', '#3f3f46'], accent = AC[1];
  var LEA = [['#f59e0b', '#b45309', '#451a03'], ['#f87171', '#b91c1c', '#450a0a'], ['#a8a29e', '#57534e', '#1c1917'], ['#86efac', '#15803d', '#052e16'], ['#93c5fd', '#1d4ed8', '#172554'], ['#fcd34d', '#a16207', '#422006']], leather = LEA[iartHash(key + '#l') % LEA.length];
  var T = iartTraits(o.tx, o.mat || o.text);
  if (T.wrap) leather = T.wrap;
  if (o.mat2) leather = iartMetal(o.mat2);
  var WT = iartWt(o.text), WTI = WT && !/arcane|focus|armor|armour/.test(String(o.forge || '').toLowerCase()) ? IART_WT[WT] : null;
  var S = iartShape(kind, { wv: WTI ? WTI[1] : null, sc: WTI && WTI[2] || 1, sw: WTI && WTI[3], RS: RS, M: M, accent: accent, leather: leather, c1: c1, c2: c2, fr: fr, id: id, T: T, text: String(o.text || '').toLowerCase() + ' ' + String(o.mat || '').toLowerCase(), ess: ess });
  // tilt long items like a drawing in a sourcebook, and move the effect anchors with them
  var tilt = IART_TILT[kind] || 0, tsc = 1, tca = Math.cos(tilt * Math.PI / 180), tsa = Math.sin(tilt * Math.PI / 180);
  var TP = function (p) { var x = p[0] - 100, y = p[1] - 120; return [100 + tsc * (tca * x - tsa * y), 120 + tsc * (tsa * x + tca * y)]; };
  var tiltT = tilt ? 'translate(100,120) rotate(' + tilt + ') scale(' + tsc + ') translate(-100,-120)' : '';
  S.axis = S.axis.map(TP); S.core = TP(S.core); S.strike = TP(S.strike);
  var calm = !o.fx && !o.res, mt = String(o.mat || o.text || '').toLowerCase();
  // the magic shows in the colour of what the item is made of
  var vcol = /obsidian|onyx|void|shadow|night/.test(mt) ? '#a78bfa' : /dragon|blood|ruby|infernal|flame/.test(mt) ? '#f87171' : /crystal|glass|ice|frost|diamond/.test(mt) ? '#7dd3fc' : /star|meteor|sky|astral/.test(mt) ? '#c4b5fd' : /jade|verdant|emerald|wood|oak|root/.test(mt) ? '#86efac' : /gold|sun|aurum/.test(mt) ? '#fde68a' : /bone|ivory|grave/.test(mt) ? '#bef264' : c1;
  var deco = '';
  if (fr >= .3 && fr < .6) { var nr = fr >= .85 ? S.spots.length : Math.max(1, Math.ceil(S.spots.length * fr)); S.spots.slice(0, nr).forEach(function (p) { deco += '<text x="' + F(p[0]) + '" y="' + F(p[1] + 3) + '" font-size="' + (kind === 'sword' || kind === 'dagger' ? 8 : 11) + '" text-anchor="middle" fill="' + (fr >= .6 ? vcol : '#1a1410') + '" opacity=".8"' + (fr >= .6 ? ' filter="url(#' + id + 'g)"' : '') + '>' + IART_RUNES[Math.floor(R() * IART_RUNES.length)] + '<animate attributeName="opacity" values="' + (fr >= .6 ? '.6;.95;.6' : '.75;.8;.75') + '" dur="' + F(2 + R() * 2) + 's" repeatCount="indefinite"/></text>'; }); }
  var cracks = o.shat ? '<path d="M70,40 L96,90 L84,120 L110,170 L98,214 M140,60 L118,110 L132,140" stroke="#ef4444" stroke-width="2.5" fill="none" filter="url(#' + id + 'g)"><animate attributeName="opacity" values=".4;1;.4" dur="1.6s" repeatCount="indefinite"/></path>' : '';
  var ang = Math.floor(RS() * 40) - 20;
  var defs = '<defs><linearGradient id="' + id + 'm" x1="0" x2="1" gradientTransform="rotate(' + ang + ' .5 .5)"><stop offset="0" stop-color="' + M[2] + '"/><stop offset=".45" stop-color="' + M[0] + '"/><stop offset=".6" stop-color="' + M[1] + '"/><stop offset="1" stop-color="' + M[2] + '"/></linearGradient>' +
    '<linearGradient id="' + id + 'env" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + M[0] + '"/><stop offset=".16" stop-color="' + M[1] + '"/><stop offset=".3" stop-color="#f4f4f2"/><stop offset=".46" stop-color="' + M[2] + '"/><stop offset=".6" stop-color="' + M[0] + '"/><stop offset=".78" stop-color="' + M[1] + '"/><stop offset=".9" stop-color="' + M[2] + '"/><stop offset="1" stop-color="' + M[1] + '"/></linearGradient>' +
    '<filter id="' + id + 'wg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .025" numOctaves="3" seed="' + (iartHash(key) % 53) + '" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 .1 0 0 0 0 .05 0 0 0 0 .02 -1.6 0 0 0 1.05" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="g2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge></filter>' +
    '<pattern id="' + id + 'dm" width="22" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(' + (iartHash(key + '#d') % 30 - 15) + ')"><path d="M0,2 Q5.5,-1 11,2 T22,2" fill="none" stroke="' + M[0] + '" stroke-width=".9"/><path d="M0,5 Q5.5,2 11,5 T22,5" fill="none" stroke="' + M[2] + '" stroke-width=".8"/></pattern>' +
    '<radialGradient id="' + id + 'dp" cx=".35" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
    '<pattern id="' + id + 'hm" width="9" height="8" patternUnits="userSpaceOnUse"><ellipse cx="2.5" cy="2" rx="2.4" ry="1.9" fill="url(#' + id + 'dp)"/><ellipse cx="7" cy="6" rx="2.2" ry="1.8" fill="url(#' + id + 'dp)"/></pattern>' +
    '<pattern id="' + id + 'sc" width="10" height="7" patternUnits="userSpaceOnUse"><path d="M0,7 A5,5 0 0,1 10,7" fill="none" stroke="#1a0806" stroke-width="1"/><path d="M1.5,6 A3.6,3.6 0 0,1 8.5,6" fill="none" stroke="#fff" stroke-width=".5" opacity=".5"/><path d="M-5,3.5 A5,5 0 0,1 5,3.5 M5,3.5 A5,5 0 0,1 15,3.5" fill="none" stroke="#1a0806" stroke-width="1"/></pattern>' +
    '<linearGradient id="' + id + 'bo" x1="0" x2="1"><stop offset="0" stop-color="#8a8170"/><stop offset=".45" stop-color="#efe9da"/><stop offset="1" stop-color="#9c927c"/></linearGradient>' +
    '<pattern id="' + id + 'cm" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="' + M[2] + '"/><circle cx="3" cy="2.5" r="2.1" fill="none" stroke="' + M[0] + '" stroke-width="1"/><circle cx="0" cy="0" r="2.1" fill="none" stroke="' + M[1] + '" stroke-width="1"/><circle cx="6" cy="0" r="2.1" fill="none" stroke="' + M[1] + '" stroke-width="1"/><circle cx="0" cy="5" r="2.1" fill="none" stroke="' + M[1] + '" stroke-width="1"/><circle cx="6" cy="5" r="2.1" fill="none" stroke="' + M[1] + '" stroke-width="1"/></pattern>' +
    '<pattern id="' + id + 'qt" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="' + leather[0] + '"/><rect width="12" height="12" fill="none" stroke="' + leather[2] + '" stroke-width="1.2" opacity=".55"/><circle cx="6" cy="6" r="3.6" fill="#fff" opacity=".12"/></pattern>' +
    '<pattern id="' + id + 'sd" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="1.8" fill="' + M[1] + '" stroke="#0c0a09" stroke-opacity=".5" stroke-width=".5"/><circle cx="4.9" cy="4.9" r=".6" fill="#fff" opacity=".8"/></pattern>' +
    '<pattern id="' + id + 'fu" width="6" height="8" patternUnits="userSpaceOnUse"><path d="M1,8 q1,-5 0,-8 M4,8 q-1,-4 1,-8" stroke="#1c1917" stroke-width=".6" fill="none" opacity=".6"/></pattern>' +
    '<pattern id="' + id + 'sm" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0,0 Q0,7 5,8 Q10,7 10,0 Z" fill="' + M[1] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/><path d="M2,1 Q2,5 5,6" fill="none" stroke="' + M[0] + '" stroke-width=".8" opacity=".8"/><path d="M-5,4 Q-5,11 0,12 Q5,11 5,4 Z M5,4 Q5,11 10,12 Q15,11 15,4 Z" fill="' + M[2] + '" stroke="#0c0a09" stroke-opacity=".6" stroke-width=".7"/></pattern>' +
    '<pattern id="' + id + 'bn" width="200" height="6" patternUnits="userSpaceOnUse"><path d="M0,3 Q50,1.5 100,3 T200,3" fill="none" stroke="#3a3226" stroke-width="1.1"/></pattern>' +
    '<filter id="' + id + 'hw" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="' + (iartHash(key) % 41) + '"/><feDisplacementMap in="SourceGraphic" scale="6"/><feGaussianBlur stdDeviation=".6"/></filter>' +
    '<filter id="' + id + 'ru" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="' + (iartHash(key) % 37) + '" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 .55 0 0 0 0 .2 0 0 0 0 .06 0 0 0 -11 4.9" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>' +
    '<filter id="' + id + 'fs" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".7" result="b"/><feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="b2"/><feMerge><feMergeNode in="b2"/><feMergeNode in="b"/></feMerge></filter>' +
    '<linearGradient id="' + id + 'w" x1="0" x2="1"><stop offset="0" stop-color="#3f2a1a"/><stop offset=".5" stop-color="#92603a"/><stop offset="1" stop-color="#3f2a1a"/></linearGradient>' +
    '<linearGradient id="' + id + 's" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="' + id + 'mL" x1="0" x2="1"><stop offset="0" stop-color="' + M[1] + '"/><stop offset=".55" stop-color="' + M[0] + '"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
    '<linearGradient id="' + id + 'mD" x1="0" x2="1"><stop offset="0" stop-color="' + M[2] + '"/><stop offset=".5" stop-color="' + M[1] + '"/><stop offset="1" stop-color="' + M[2] + '"/></linearGradient>' +
    '<linearGradient id="' + id + 'h" x1="0" x2="1"><stop offset="0" stop-color="#0c0a09"/><stop offset=".3" stop-color="' + M[0] + '"/><stop offset=".55" stop-color="' + M[1] + '"/><stop offset="1" stop-color="' + M[2] + '"/></linearGradient>' +
    '<linearGradient id="' + id + 'A" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + AC[0] + '"/><stop offset=".5" stop-color="' + AC[1] + '"/><stop offset="1" stop-color="' + AC[2] + '"/></linearGradient>' +
    '<linearGradient id="' + id + 'Av" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + AC[0] + '"/><stop offset=".35" stop-color="' + AC[1] + '"/><stop offset="1" stop-color="' + AC[2] + '"/></linearGradient>' +
    '<radialGradient id="' + id + 'As" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="' + AC[0] + '"/><stop offset=".6" stop-color="' + AC[1] + '"/><stop offset="1" stop-color="' + AC[2] + '"/></radialGradient>' +
    '<radialGradient id="' + id + 'S" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".07" stop-color="' + M[0] + '"/><stop offset=".3" stop-color="' + M[1] + '"/><stop offset=".62" stop-color="' + M[2] + '"/><stop offset=".86" stop-color="' + M[1] + '"/><stop offset="1" stop-color="' + M[2] + '"/></radialGradient>' +
    '<linearGradient id="' + id + 'L" x1="0" x2="1"><stop offset="0" stop-color="' + leather[2] + '"/><stop offset=".35" stop-color="' + leather[0] + '"/><stop offset=".6" stop-color="' + leather[1] + '"/><stop offset="1" stop-color="' + leather[2] + '"/></linearGradient>' +
    '<radialGradient id="' + id + 'gl" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' +
    '<clipPath id="' + id + 'cl"><rect x="0" y="0" width="100" height="240"/></clipPath><clipPath id="' + id + 'ct"><rect x="0" y="0" width="200" height="84"/></clipPath>' +
    '<filter id="' + id + 'p" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="2.4" flood-color="#000" flood-opacity=".5"/></filter>' +
    '<radialGradient id="' + id + 'e" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '" stop-opacity=".9"/></radialGradient>' +
    '<radialGradient id="' + id + 'a"><stop offset="0" stop-color="' + c1 + '" stop-opacity=".55"/><stop offset=".6" stop-color="' + c2 + '" stop-opacity=".18"/><stop offset="1" stop-color="' + c2 + '" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + id + 'Q"><stop offset="0" stop-color="#ef4444" stop-opacity=".7"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient><radialGradient id="' + id + 'P"><stop offset="0" stop-color="#a855f7" stop-opacity=".7"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient>' +
    "<radialGradient id=\"" + id + "hot\"><stop offset=\"0\" stop-color=\"#fffbeb\"/><stop offset=\".35\" stop-color=\"#fde047\" stop-opacity=\".9\"/><stop offset=\"1\" stop-color=\"#f97316\" stop-opacity=\"0\"/></radialGradient>" +
    '<linearGradient id="' + id + 'bm" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fffbeb" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="' + id + 'v"><stop offset=".25" stop-color="#7f1d1d" stop-opacity="0"/><stop offset=".7" stop-color="#7f1d1d" stop-opacity=".55"/><stop offset="1" stop-color="#450a0a" stop-opacity="0"/></radialGradient>' +
    '<filter id="' + id + 'g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="' + id + 'd" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
    '<filter id="' + id + 'W"><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>' +
    '<g id="' + id + 'i"><g transform="' + tiltT + '">' + S.g + deco + cracks + '</g></g>' +
    '<mask id="' + id + 'k" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="320"><use href="#' + id + 'i" filter="url(#' + id + 'W)"/></mask>';
  // essence effects, rarity backdrop, shine
  var X = { R: R, id: id, core: S.core, axis: S.axis, strike: S.strike, cols: cols }, back = '', front = '';
  if (!o.shat) ess.forEach(function (e, j) { if (calm && j > 1) return; var k = (j === 0 ? 1 : j === 1 ? .55 : .3) * (.35 + fr * .65) * (calm ? .75 : 1); if (o.prog != null && o.prog < 1) k *= Math.max(.25, o.prog); X.col = cols[j] || c1; var r = iartEssFx(e, k, X); back += r[0]; front += r[1]; });
  var aura = fr >= .6 && !o.shat ? '<ellipse cx="100" cy="120" rx="' + F(70 + fr * 20) + '" ry="' + F(100 + fr * 14) + '" fill="url(#' + id + 'a)"' + (calm ? ' opacity=".5"/>' : '><animate attributeName="opacity" values=".55;1;.55" dur="3.2s" repeatCount="indefinite"/></ellipse>') : '';
  var circle = '';
  if (fr >= .75 && !o.shat) { var cr = '', cxr = S.core[0], cyr = S.core[1]; for (var q = 0; q < 24; q++) { var qa = q * Math.PI / 12, tx = F(cxr + Math.cos(qa) * 96), ty = F(cyr + Math.sin(qa) * 96); cr += '<text x="' + tx + '" y="' + F(ty + 3) + '" font-size="8" fill="' + c2 + '" text-anchor="middle" transform="rotate(' + F(qa * 57.3 + 90) + ' ' + tx + ' ' + ty + ')">' + IART_RUNES[Math.floor(R() * IART_RUNES.length)] + '</text>'; } circle = '<g opacity=".22" filter="url(#' + id + 'g)"><g><circle cx="' + cxr + '" cy="' + cyr + '" r="104" fill="none" stroke="' + c2 + '" stroke-width=".8"/><circle cx="' + cxr + '" cy="' + cyr + '" r="88" fill="none" stroke="' + c2 + '" stroke-width=".8"/>' + cr + iartSpin(cxr, cyr, 60) + '</g></g>'; }
  var veins = '';
  // a line of glowing runes engraved along the blade or haft, in the colour of the material's magic
  if (fr >= .6 && !o.shat) { var a0 = S.axis[0], a1 = S.axis[S.axis.length - 1], va = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) * 57.3, nR = Math.round(5 + fr * 4), vp = '';
    for (var vi = 0; vi < nR; vi++) { var t = .14 + vi * (.6 / nR), vx = F(a0[0] + (a1[0] - a0[0]) * t), vy = F(a0[1] + (a1[1] - a0[1]) * t); vp += '<text x="' + vx + '" y="' + vy + '" font-size="6.5" text-anchor="middle" dominant-baseline="middle" fill="' + vcol + '" transform="rotate(' + F(va - 90) + ' ' + vx + ' ' + vy + ')">' + IART_RUNES[Math.floor(R() * IART_RUNES.length)] + '</text>'; }
    veins = '<g mask="url(#' + id + 'k)" filter="url(#' + id + 'g)" opacity=".85">' + vp + '<animate attributeName="opacity" values=".6;.95;.6" dur="7s" repeatCount="indefinite"/></g>'; }
  var glint = !o.shat && !o.noItem ? iartAt(S.axis[0][0], S.axis[0][1], '<g opacity="0">' + iartStar(9, '#fff') + '<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.86;.9;.95;1" dur="' + F(6 + R() * 3) + 's" repeatCount="indefinite"/><animateTransform attributeName="transform" type="rotate" values="0;90" dur="1.2s" repeatCount="indefinite"/></g>') : '';
  var shine = fr >= .3 && !o.shat ? '<rect x="-60" y="0" width="34" height="240" fill="url(#' + id + 's)" mask="url(#' + id + 'k)" transform="skewX(-18)" opacity=".8"><animate attributeName="x" values="-60;-60;260" keyTimes="0;.7;1" dur="' + F(5 + R() * 3) + 's" begin="' + F(R() * 3) + 's" repeatCount="indefinite"/></rect>' : '';
  var motes = '';
  if (calm) circle = '';
  if (fr >= .85 && !o.shat) for (var mi = 0; mi < 9; mi++) { var mx = F(40 + R() * 120), my = F(60 + R() * 150), d = F(3 + R() * 4); motes += '<circle cx="' + mx + '" cy="' + my + '" r="' + F(1.4 + R() * 1.8) + '" fill="' + [c1, c2, c3][mi % 3] + '"><animate attributeName="cy" values="' + my + ';' + F(my - 40) + '" dur="' + d + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="' + d + 's" repeatCount="indefinite"/></circle>'; }
  // the forging step being done
  var SF = { b: '', f: '', shake: '' };
  if (o.fx) {
    var sk = iartStep(o.fx).k, stg = String(o.fx).toLowerCase().replace(/^event /, ''), meth = '';
    (o.tx || []).forEach(function (t) { t = String(t); if (t.indexOf(stg + ' ') === 0) meth = t.slice(stg.length + 1).split('~')[0]; });
    var mT = iartTheme(meth), aT = iartTheme(o.mat || o.text), hT = sk === 'pour' || sk === 'heat' ? aT || mT : mT || aT;
    var XS = { R: iartRand(iartHash((meth || stg) + '|' + (o.mat || '')) + (o.seed || 7)), id: id, core: S.core, axis: S.axis, strike: S.strike, cols: mT ? [mT.c, mT.l].concat(cols) : cols, th: hT ? { h0: hT.h0, h1: hT.h1, h2: hT.h2, w0: (mT || {}).w0, w1: (mT || {}).w1 } : null };
    SF = iartStepFx(sk, XS);
    // the method's own effect, strong, and the material's, softer
    var gT = mT || aT;
    if (gT) { defs += '<radialGradient id="' + id + 'th"><stop offset="0" stop-color="' + gT.l + '" stop-opacity=".7"/><stop offset=".4" stop-color="' + gT.c + '" stop-opacity=".35"/><stop offset="1" stop-color="' + gT.c + '" stop-opacity="0"/></radialGradient>';
      SF.b = '<ellipse cx="' + F(S.core[0]) + '" cy="' + F(S.core[1]) + '" rx="105" ry="120" fill="url(#' + id + 'th)"><animate attributeName="opacity" values=".55;1;.55" dur="' + F(1.6 + XS.R() * 1.4) + 's" repeatCount="indefinite"/></ellipse>' + SF.b;
      SF.f += '<rect x="-40" y="-40" width="280" height="320" fill="' + gT.c + '" mask="url(#' + id + 'k)" opacity="0" style="mix-blend-mode:color"><animate attributeName="opacity" values=".15;.4;.15" dur="2s" repeatCount="indefinite"/></rect>'; }
    if (mT && mT.e) { XS.col = mT.c; var mf = iartEssFx(mT.e, .9, XS); SF.b += mf[0]; SF.f += mf[1]; }
    if (aT && aT.e && (!mT || aT.e !== mT.e)) { XS.col = aT.c; var af = iartEssFx(aT.e, sk === 'pour' || sk === 'heat' ? .8 : .4, XS); SF.b += af[0]; SF.f += af[1]; }
  }
  var RF = o.res && IART_RES[o.res] ? iartResFx(o.res, X) : { b: '', f: '', shake: '' };
  SF = { b: SF.b + RF.b, f: SF.f + RF.f, shake: SF.shake, rs: RF.shake };
  var item = '<g filter="url(#' + id + 'p)"><use href="#' + id + 'i"/></g>', out;
  if (o.noItem) { item = ''; veins = ''; shine = ''; back = ''; circle = ''; aura = ''; motes = ''; }
  var p = o.prog == null ? 1 : Math.max(0, Math.min(1, +o.prog)), pp = o.prev == null ? p : Math.max(0, Math.min(1, +o.prev));
  if (o.reveal) {
    // ---- the Awakening: different for every item ----
    var RV = iartRand(iartHash(key + '#rv' + (o.seed || ''))), cx0 = S.core[0], cy0 = S.core[1], GL = 'url(#' + id + 'g)';
    var mTh = iartTheme(o.mat || o.text), e0 = ess[0] || (mTh && mTh.e) || 'flame', mc = mTh ? mTh.c : c1;
    var grp = /flame|doom/.test(e0) ? 'fire' : e0 === 'frost' ? 'ice' : e0 === 'storm' ? 'storm' : /radiant|crown|truth|order|balm/.test(e0) ? 'light' : /shadow|void|spirit|dream|silence|mind/.test(e0) ? 'dark' : /life|rot|venom|beast|stone|tide|sand/.test(e0) ? 'earth' : 'arcane';
    var ENT = { fire: 'rise', ice: 'form', storm: 'drop', light: 'drop', dark: 'form', earth: 'rise', arcane: 'spin' };
    var entry = RV() < .3 ? ['rise', 'drop', 'form', 'spin', 'split'][Math.floor(RV() * 5)] : ENT[grp];
    var T0 = 1.5, big = fr >= .9 ? 3 : fr >= .6 ? 2 : 1, metalish = !/arcane|focus/i.test(String(o.forge || '')) && !T.grain && !T.cloth && !T.hide;
    var rc = cols.concat(['#fff', mc]);
    // how the item arrives
    var clipA = '', ghost = false, wrapO = '', wrapC = '', scan = '';
    if (entry === 'rise' || entry === 'drop') { ghost = true; var vy = entry === 'rise' ? '240;-40' : '-360;-40', sy = entry === 'rise' ? '240;0' : '-10;230';
      clipA = '<animate attributeName="y" values="' + vy + '" dur="' + T0 + 's" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 0 .3 1"/>';
      defs += '<clipPath id="' + id + 'c"><rect x="-40" y="' + vy.split(';')[0] + '" width="280" height="320">' + clipA + '</rect></clipPath>';
      scan = '<rect x="20" y="0" width="160" height="3" fill="' + mc + '" filter="' + GL + '"><animate attributeName="y" values="' + sy + '" dur="' + T0 + 's" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 0 .3 1"/>' + iartAnim('opacity', '1;1;0', T0 + .1, 0, 0) + '</rect>';
      if (entry === 'drop') { wrapO = '<g><animateTransform attributeName="transform" type="translate" values="0,-40;0,0;0,-6;0,0" keyTimes="0;.6;.8;1" dur="' + (T0 + .3) + 's" fill="freeze"/>'; wrapC = '</g>'; } }
    else if (entry === 'split') { ghost = true; defs += '<clipPath id="' + id + 'c"><rect x="' + F(cx0) + '" y="-40" width="0" height="320"><animate attributeName="x" values="' + F(cx0) + ';-40" dur="' + T0 + 's" fill="freeze"/><animate attributeName="width" values="0;280" dur="' + T0 + 's" fill="freeze"/></rect></clipPath>';
      scan = [-1, 1].map(function (sg) { return '<rect x="' + F(cx0 - 1) + '" y="-20" width="2.5" height="280" fill="' + mc + '" filter="' + GL + '"><animate attributeName="x" values="' + F(cx0 - 1) + ';' + F(cx0 - 1 + sg * 140) + '" dur="' + T0 + 's" fill="freeze"/>' + iartAnim('opacity', '1;1;0', T0, 0, 0) + '</rect>'; }).join(''); }
    else if (entry === 'form') { defs += '<clipPath id="' + id + 'c"><rect x="-40" y="-40" width="280" height="320"/></clipPath>'; wrapO = '<g opacity="0"><animate attributeName="opacity" values="0;.25;.1;.6;.3;1" dur="' + T0 + 's" fill="freeze"/>'; wrapC = '</g>'; }
    else { defs += '<clipPath id="' + id + 'c"><rect x="-40" y="-40" width="280" height="320"/></clipPath>'; var sd = RV() < .5 ? -1 : 1;
      wrapO = '<g transform="translate(' + F(cx0) + ',' + F(cy0) + ')"><g><animateTransform attributeName="transform" type="scale" values="0;1.12;1" keyTimes="0;.8;1" dur="' + T0 + 's" fill="freeze"/><g><animateTransform attributeName="transform" type="rotate" values="' + (sd * 540) + ';0" dur="' + T0 + 's" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 0 .2 1"/><g transform="translate(' + F(-cx0) + ',' + F(-cy0) + ')">'; wrapC = '</g></g></g></g>'; }
    // what happens just before it arrives
    var intro = '';
    if (grp === 'fire') { for (var fi = 0; fi < 9; fi++) intro += iartAt(28 + fi * 18, 234, '<g>' + iartFlame(14 + RV() * 16, c1, '#fde047', .4 + RV() * .4) + '<animateTransform attributeName="transform" type="scale" values="0;1.6;1;0" keyTimes="0;.4;.8;1" dur="' + (T0 + 1) + 's" fill="freeze"/></g>'); intro += '<rect x="-40" y="140" width="280" height="120" fill="url(#' + id + 'hot)" opacity="0">' + iartAnim('opacity', '0;.8;0', T0 + 1, 0, 0) + '</rect>'; }
    else if (grp === 'ice') { for (var ci = 0; ci < 9; ci++) { var ix = 24 + ci * 19, ih = 30 + RV() * 60; intro += '<g transform="translate(' + F(ix) + ',236)"><g transform="scale(1,0)"><animateTransform attributeName="transform" type="scale" values="1,0;1,1;1,1" keyTimes="0;.7;1" dur="' + T0 + 's" fill="freeze"/><path d="M-7,0 L' + F((RV() - .5) * 10) + ',' + F(-ih) + ' L7,0 Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width=".8" opacity=".85">' + iartAnim('opacity', '.85;.85;0', T0 + .2, 0, 0) + '</path></g></g>'; } intro += iartShards(RV, cx0, 200, 16, '#e0f2fe', T0); }
    else if (grp === 'storm') { intro += '<ellipse cx="' + F(cx0) + '" cy="-14" rx="120" ry="34" fill="#1e293b" opacity="0" filter="url(#' + id + 'd)">' + iartAnim('opacity', '0;.9;.9;0', T0 + 1.2, 0, 0) + '</ellipse>'; for (var bi = 0; bi < 3; bi++) intro += '<polyline points="' + iartBolt([cx0 + (RV() - .5) * 80, -10], bi ? [cx0 + (RV() - .5) * 120, 120 + RV() * 80] : [cx0, cy0], RV) + '" fill="none" stroke="' + (bi ? '#93c5fd' : '#fff') + '" stroke-width="' + (bi ? 1.6 : 3.4) + '" filter="' + GL + '" opacity="0"><animate attributeName="opacity" values="0;1;0;1;0" dur=".5s" begin="' + F(bi ? .5 + bi * .35 : T0 - .15) + 's" fill="freeze"/></polyline>'; intro += '<circle cx="' + F(cx0) + '" cy="' + F(cy0) + '" r="130" fill="url(#' + id + 'hot)" style="mix-blend-mode:screen" opacity="0">' + iartAnim('opacity', '0;.9;0', .5, T0 - .1, 0) + '</circle>'; }
    else if (grp === 'light') { intro += '<rect x="' + F(cx0 - 30) + '" y="-40" width="60" height="0" fill="url(#' + id + 'bm)" opacity=".9"><animate attributeName="height" values="0;300;300" keyTimes="0;.6;1" dur="' + T0 + 's" fill="freeze"/>' + iartAnim('opacity', '.9;.9;0', T0 + 1.2, 0, 0) + '</rect>'; for (var li = 0; li < 14; li++) { var lx = cx0 + (RV() - .5) * 60, ld = .8 + RV() * .8; intro += '<circle cx="' + F(lx) + '" cy="-10" r="' + F(1 + RV() * 1.5) + '" fill="#fffbeb" opacity="0"><animate attributeName="cy" values="-10;' + F(cy0) + '" dur="' + F(ld) + 's" begin="' + F(RV() * .8) + 's" fill="freeze"/><animate attributeName="opacity" values="0;1;0" dur="' + F(ld) + 's" begin="' + F(RV() * .8) + 's" fill="freeze"/></circle>'; } }
    else if (grp === 'dark') { intro += '<ellipse cx="' + F(cx0) + '" cy="' + F(cy0) + '" rx="0" ry="0" fill="#05010a" stroke="' + c1 + '" stroke-width="2.5" filter="' + GL + '"><animate attributeName="rx" values="0;70;80;0" keyTimes="0;.5;.8;1" dur="' + (T0 + .6) + 's" fill="freeze"/><animate attributeName="ry" values="0;100;110;0" keyTimes="0;.5;.8;1" dur="' + (T0 + .6) + 's" fill="freeze"/></ellipse>'; for (var di = 0; di < 3; di++) intro += '<g opacity="0">' + iartAnim('opacity', '0;.8;0', T0 + .6, 0, 0) + '<path d="M' + F(cx0) + ',' + F(cy0) + ' q' + (30 + di * 15) + ',-10 ' + (45 + di * 18) + ',' + (30 + di * 8) + '" stroke="' + c1 + '" stroke-width="' + (4 - di) + '" fill="none">' + iartSpin(cx0, cy0, 1.2 + di * .4, di % 2) + '</path></g>'; }
    else { var ef = iartEssFx(e0, 1, { R: RV, id: id, core: S.core, axis: S.axis, strike: S.strike, cols: cols, col: c1 }); intro += '<g opacity="0">' + iartAnim('opacity', '0;1;1;0', T0 + .8, 0, 0) + ef[0] + ef[1] + '</g>'; if (grp === 'earth') intro += iartBurst(RV, cx0, 232, 18, ['#a8a29e', c1, '#78716c'], T0 - .2, 1.2); }
    // the circle beneath it
    var cs = Math.floor(RV() * 3), circ0 = cs === 0 ? iartRuneCircle(RV, 100, 224, 86, mc, .3, (RV() < .5 ? 1 : -1) * (14 + RV() * 10), 0, GL) : cs === 1 ? '<g opacity="0">' + iartAnim('opacity', '0;.8;.8;.25', 4, .2, 0) + iartRuneCircle(RV, cx0, cy0, 98, c1, 1, (RV() < .5 ? 1 : -1) * 30, .2, GL) + '</g>' : iartRuneCircle(RV, 100, 224, 70, mc, .3, 18, 0, GL) + iartRuneCircle(RV, 100, 224, 46, c2, .3, -12, .3);
    // the heat leaving it (metal) or its magic settling (everything else)
    var settle = metalish ? '<rect x="-40" y="-40" width="280" height="320" fill="#fffbeb" mask="url(#' + id + 'k)" opacity="0"><animate attributeName="fill" values="#fffbeb;#fde047;#f97316;#b91c1c" dur="2.4s" begin="' + (T0 - .2) + 's" fill="freeze"/>' + iartAnim('opacity', '0;.95;.75;.3;0', 2.4, T0 - .2, 0) + '</rect>' : '<rect x="-40" y="-40" width="280" height="320" fill="' + c1 + '" mask="url(#' + id + 'k)" opacity="0">' + iartAnim('opacity', '0;.9;.5;0', 2, T0 - .2, 0) + '</rect>';
    var rings = ''; for (var gi = 0; gi < big; gi++) rings += iartRing(cx0, cy0, 120 + gi * 35, gi ? c2 : c1, 4 - gi, 1.1 + gi * .2, T0 + gi * .22, 0, 0, GL);
    out = defs + '</defs>' + circ0 + intro +
      (fr >= .45 ? '<g opacity="0">' + iartAnim('opacity', '0;1;1;.35', 4, T0 - .1, 0) + iartRays(cx0, cy0, 12 + Math.floor(RV() * 4) * 4, 190, c1, .28, (RV() < .5 ? 1 : -1) * (20 + RV() * 20)) + '</g>' : '') +
      '<g opacity="0">' + iartAnim('opacity', '0;1', .8, T0, 0) + circle + aura + back + '</g>' +
      '<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-5;0,0" dur="' + F(3 + RV()) + 's" begin="' + (T0 + .1) + 's" repeatCount="indefinite"/>' + (ghost ? '<g opacity=".15" style="filter:grayscale(1) brightness(.6)">' + item + '</g>' : '') + wrapO + '<g clip-path="url(#' + id + 'c)">' + item + '<g opacity="0">' + iartAnim('opacity', '0;1', 1.2, T0 + 1.9, 0) + veins + '</g></g>' + settle + shine + wrapC + '</g>' +
      rings + iartBurst(RV, cx0, cy0, 14 + Math.round(fr * 24), ['#fff7d6', c1, c2, mc], T0, 1.6) +
      iartConverge(RV, cx0, cy0, 18 + big * 8, rc, 1.1, .2, 0, GL) +
      '<g opacity="0">' + iartAnim('opacity', '0;1', .8, T0 + .2, 0) + '<g style="mix-blend-mode:screen" opacity=".85" filter="url(#' + id + 'fs)">' + front + '</g>' + motes + '</g>' +
      '<circle cx="' + F(cx0) + '" cy="' + F(cy0) + '" r="0" fill="#fff" opacity="0" filter="' + GL + '">' + iartAnim('r', '0;' + (90 + big * 20), .9, T0, 0) + iartAnim('opacity', '0;.9;0', .9, T0, 0) + '</circle>' + scan;
  } else if (p >= 1 && pp >= 1) out = defs + '</defs>' + circle + aura + back + SF.b + '<g>' + SF.rs + '<g>' + SF.shake + item + veins + shine + glint + SF.f + '</g></g>' + '<g style="mix-blend-mode:screen" opacity=".85" filter="url(#' + id + 'fs)">' + front + '</g>' + motes;
  else {
    var y1 = F(240 - 240 * p), y0 = F(240 - 240 * pp);
    out = defs + '<clipPath id="' + id + 'c"><rect x="-40" y="' + y1 + '" width="280" height="320"><animate attributeName="y" from="' + y0 + '" to="' + y1 + '" dur="1.4s" fill="freeze"/></rect></clipPath></defs>' + back + SF.b +
      '<g>' + SF.rs + '<g>' + SF.shake + '<g opacity=".16" style="filter:grayscale(1)">' + item + '</g><g clip-path="url(#' + id + 'c)">' + item + veins + '</g>' + SF.f + '</g></g>' + '<g style="mix-blend-mode:screen" opacity=".85" filter="url(#' + id + 'fs)">' + front + '</g>' +
      '<rect x="20" y="' + y1 + '" width="160" height="3" fill="#fb923c" filter="url(#' + id + 'g)" opacity=".9"><animate attributeName="y" from="' + y0 + '" to="' + y1 + '" dur="1.4s" fill="freeze"/><animate attributeName="opacity" values=".4;1;.4" dur=".8s" repeatCount="indefinite"/></rect>';
  }
  return '<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" style="width:' + (o.w || '100%') + ';max-width:100%;display:block;margin:0 auto;overflow:' + (o.over ? 'visible' : 'hidden') + '" role="img" aria-label="Drawing of the item">' +
    '<ellipse cx="100" cy="232" rx="60" ry="6" fill="#000" opacity=".35" filter="url(#' + id + 'd)"/>' + out + '</svg>';
}
var IART_RAR = { common: .1, uncommon: .35, rare: .6, 'very-rare': .75, 'very rare': .75, legendary: .9, artifact: 1 };
function iartEss(c) { return Object.keys(c || {}).filter(function (e) { return typeof ESS !== 'undefined' && ESS[e] && c[e] > 0; }).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3); }
function iartCols(c) { return iartEss(c).map(function (e) { return ESS[e].c; }); }

// the same key everywhere, so an item looks the same while forged and once done
function iartKey(forge, wt, mat) { return [forge || '', wt || '', mat || ''].join('|'); }

// Every picture is drawn by the forge itself. Clear out anything an older version saved from an online image service.
function itemPic(o) { o = o || {}; var h = itemArt(o), g = iartGlowCls(o.ti), e = o.eng && (o.eng.r || o.eng.t || o.eng.p) ? o.eng : null; if (!g && !e) return h; var col = (o.cols && o.cols[0]) || '#fbbf24', c2 = (o.cols && o.cols[1]) || col; return '<div class="iaw ' + g + '" style="--iag:' + col + ';--iag2:' + c2 + (o.w ? ';width:' + o.w : '') + '">' + h + (e ? iartEngHtml(e) : '') + '</div>'; }
// ---- Batch R1: item glow by tier, engravings, a second material, smith faces, forge skins and holiday decorations (shared by every page) ----
var IART_TIERS = ['Cursed Junk', 'Scrap Metal', 'Common', 'Masterwork', 'Enchanted', "Veteran's", 'Heroic', 'Legendary', 'Artifact', 'Soulbound', 'Avatar', 'World Breaker', 'Divine', 'Godslayer', 'Omniscient'];
function iartTierIdx(n) { var i = IART_TIERS.indexOf(String(n || '')); return i; }
function iartGlowCls(ti) { ti = +ti; if (!(ti >= 3)) return ''; return ti >= 13 ? 'god' : ti >= 10 ? 'storm' : ti >= 7 ? 'halo' : ti >= 5 ? 'pulse' : 'faint'; }
var IART_ENGR = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ', IART_ENGP = { '': ['', ''], vines: ['❦', '❧'], flames: ['༄', '༄'], waves: ['≋', '≋'], stars: ['✦', '✦'], knots: ['⌘', '⌘'], crowns: ['♛', '♛'], skulls: ['☠', '☠'] };
function iartEsc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function iartEngHtml(e) { var r = (Array.isArray(e.r) ? e.r : []).slice(0, 5).map(function (i) { return IART_ENGR.charAt(+i % IART_ENGR.length); }).join(' '), P = IART_ENGP[e.p] || IART_ENGP['']; return '<div class="iaeng">' + (r ? '<b>' + r + '</b>' : '') + (e.t || P[0] ? P[0] + ' ' + iartEsc(String(e.t || '').slice(0, 24)) + ' ' + P[1] : '') + '</div>'; }
// a simple animated face for each smith: skin, hair and beard come from the name; the expression from the mood
function smithFace(name, mood, px) {
  var h = iartHash(String(name || 'smith')), SK = ['#f5d0b0', '#e0ac85', '#c68a5c', '#a0663e', '#7a4a2a', '#5a3620'], HR = ['#1c1917', '#57351f', '#a16207', '#d6d3d1', '#b91c1c', '#78350f'], sk = SK[h % 6], hr = HR[(h >> 3) % 6], beard = (h >> 6) % 3 !== 0, m = String(mood || 'calm'), sz = px || 64;
  var eyes = m === 'panic' ? '<circle cx="24" cy="30" r="4" fill="#fff" stroke="#111"/><circle cx="40" cy="30" r="4" fill="#fff" stroke="#111"/><circle cx="24" cy="30" r="1.6" fill="#111"/><circle cx="40" cy="30" r="1.6" fill="#111"/>' : m === 'focus' ? '<path d="M20 30h8M36 30h8" stroke="#111" stroke-width="2.2" stroke-linecap="round"/>' : m === 'triumph' || m === 'grin' ? '<path d="M20 31q4-4 8 0M36 31q4-4 8 0" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/>' : '<circle cx="24" cy="30" r="2.2" fill="#111"/><circle cx="40" cy="30" r="2.2" fill="#111"/>';
  var brow = m === 'focus' || m === 'sweat' ? '<path d="M19 24l9 2M45 24l-9 2" stroke="' + hr + '" stroke-width="2.4" stroke-linecap="round"/>' : m === 'panic' ? '<path d="M19 22l9-2M45 22l-9-2" stroke="' + hr + '" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M19 24q5-3 9 0M36 24q5-3 9 0" stroke="' + hr + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  var mouth = m === 'panic' ? '<ellipse cx="32" cy="45" rx="4" ry="5" fill="#3f1d1d"/>' : m === 'triumph' ? '<path d="M22 41q10 10 20 0z" fill="#3f1d1d"/><path d="M24 42h16" stroke="#fff" stroke-width="2"/>' : m === 'grin' ? '<path d="M23 42q9 7 18 0" stroke="#3f1d1d" stroke-width="2.6" fill="none" stroke-linecap="round"/>' : m === 'sweat' ? '<path d="M24 45h16" stroke="#3f1d1d" stroke-width="2.4" stroke-linecap="round"/><path d="M26 44v2M30 44v2M34 44v2M38 44v2" stroke="#fff" stroke-width="1.2"/>' : m === 'focus' ? '<path d="M26 45h12" stroke="#3f1d1d" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M25 43q7 4 14 0" stroke="#3f1d1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  var sweat = m === 'sweat' || m === 'panic' ? '<path d="M50 20q3 6 0 8q-3-2 0-8z" fill="#7dd3fc"><animate attributeName="opacity" values="1;.3;1" dur="1.2s" repeatCount="indefinite"/></path>' : '', bob = m === 'panic' ? 'values="0 0;1 -1;-1 1;0 0" dur=".25s"' : m === 'triumph' ? 'values="0 0;0 -3;0 0" dur=".6s"' : 'values="0 0;0 -1;0 0" dur="2.4s"';
  return '<svg viewBox="0 0 64 64" width="' + sz + '" height="' + sz + '" style="display:inline-block;vertical-align:middle"><g><animateTransform attributeName="transform" type="translate" ' + bob + ' repeatCount="indefinite"/><circle cx="32" cy="34" r="22" fill="' + sk + '" stroke="#1c1917" stroke-width="1.5"/><path d="M10 30q2-20 22-20q20 0 22 20q-6-10-22-10q-16 0-22 10z" fill="' + hr + '"/>' + (beard ? '<path d="M14 40q4 20 18 20q14 0 18-20q-6 8-18 8q-12 0-18-8z" fill="' + hr + '"/>' : '') + brow + eyes + mouth + sweat + '<rect x="12" y="10" width="40" height="4" rx="2" fill="#78350f" opacity=".8"/></g></svg>';
}
// whole-page forge skins: colours, background art and fonts
var GF_SKINS = [['', 'Guild hall (default)', '', '', ''],
  ['classic', 'Classic crimson', '--accent:#e11d48;--accent2:#be123c;--gold:#fbbf24;--bg:#09090b;--panel:#121215;--card:#1a1a1f;--card2:#24242a;--text:#f4f4f5;--muted:#a1a1aa;--dim:#93939c;--bdr:#2e2e35;--glow:#e11d48', '#09090b', "'Segoe UI',system-ui,sans-serif"],
  ['dwarf', 'Dwarven hall', '--accent:#d97706;--accent2:#92400e;--gold:#fbbf24;--bg:#0f0b07;--panel:#1a140d;--glow:rgba(217,119,6,.35)', "linear-gradient(#0f0b07cc,#0f0b07ee),url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='40'%3E%3Cpath d='M0 0h80v40H0z' fill='%23140f0a'/%3E%3Cpath d='M0 20h80M40 0v20M20 20v20M60 20v20' stroke='%23332517' stroke-width='3'/%3E%3C/svg%3E\")", 'Georgia,"Times New Roman",serif'],
  ['moon', 'Elven moon-forge', '--accent:#a5b4fc;--accent2:#6366f1;--gold:#e0e7ff;--bg:#070814;--panel:#0e1022;--glow:rgba(165,180,252,.35)', "radial-gradient(circle at 80% 12%,#c7d2fe33 0,#c7d2fe11 6%,transparent 14%),radial-gradient(circle at 20% 80%,#6366f122,transparent 40%),url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='%23c7d2fe'%3E%3Ccircle cx='10' cy='20' r='1'/%3E%3Ccircle cx='70' cy='50' r='.8'/%3E%3Ccircle cx='100' cy='10' r='1.2'/%3E%3Ccircle cx='40' cy='95' r='.7'/%3E%3Ccircle cx='95' cy='100' r='1'/%3E%3C/g%3E%3C/svg%3E\"),#070814", '"Palatino Linotype","Book Antiqua",Palatino,serif'],
  ['hell', 'Infernal pit', '--accent:#ef4444;--accent2:#991b1b;--gold:#f97316;--bg:#0d0404;--panel:#1a0808;--glow:rgba(239,68,68,.4)', "radial-gradient(ellipse at 50% 110%,#dc262666 0,#7f1d1d33 30%,transparent 60%),url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M0 60L15 35L30 60L45 30L60 60' fill='none' stroke='%232a0a0a' stroke-width='3'/%3E%3C/svg%3E\"),#0d0404", 'Impact,"Arial Black",sans-serif'],
  ['clock', 'Clockwork workshop', '--accent:#b45309;--accent2:#78350f;--gold:#fcd34d;--bg:#0c0a08;--panel:#17130e;--glow:rgba(180,83,9,.35)', "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cg fill='none' stroke='%232b2114' stroke-width='5'%3E%3Ccircle cx='35' cy='35' r='22' stroke-dasharray='8 6'/%3E%3Ccircle cx='105' cy='100' r='28' stroke-dasharray='10 7'/%3E%3C/g%3E%3Cg fill='%231f1810'%3E%3Ccircle cx='35' cy='35' r='8'/%3E%3Ccircle cx='105' cy='100' r='10'/%3E%3C/g%3E%3C/svg%3E\"),#0c0a08", '"Courier New",Courier,monospace'],
  ['glacier', 'Frozen glacier forge', '--accent:#38bdf8;--accent2:#0369a1;--gold:#e0f2fe;--bg:#050b12;--panel:#0b1622;--glow:rgba(56,189,248,.35)', "linear-gradient(160deg,#0ea5e922,transparent 40%),url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cpath d='M0 40L30 55L45 30L80 50L120 35M20 120L40 85L70 95L90 70L120 80' fill='none' stroke='%2312324a' stroke-width='1.5'/%3E%3C/svg%3E\"),#050b12", '"Trebuchet MS","Segoe UI",sans-serif']];
function gfSkinApply(k) { if (typeof document === 'undefined') return; var st = document.getElementById('gfSkin'); if (!st) { st = document.createElement('style'); st.id = 'gfSkin'; document.head.appendChild(st); } var S = GF_SKINS.find(function (x) { return x[0] === (k || ''); }) || GF_SKINS[0]; st.textContent = S[0] ? ':root{' + S[2] + '}body{background:' + S[3] + '!important;background-attachment:fixed!important}h1,h2,h3,.mh6,.ttl,button.nb{font-family:' + S[4] + '}' : ''; try { document.body.dataset.skin = S[0]; } catch (e) {} }
// real-world holidays: a light layer of falling decorations
function gfHolKey(d) { d = d || new Date(); var m = d.getMonth() + 1, day = d.getDate(); if ((m === 12 && day === 31) || (m === 1 && day === 1)) return 'newyear'; if (m === 12 || (m === 1 && day <= 6)) return 'winter'; if ((m === 10 && day >= 15) || (m === 11 && day === 1)) return 'spooky'; if (m === 11 && day >= 18) return 'harvest'; if (m === 2 && day >= 10 && day <= 15) return 'hearts'; if ((m === 3 && day >= 15) || (m === 4 && day <= 20)) return 'spring'; if (m === 6 && day >= 19 && day <= 23) return 'midsummer'; return ''; }
var GF_HOL = { winter: ['❄', '❅', '❆'], spooky: ['🦇', '🎃', '🕸'], harvest: ['🍂', '🍁', '🌾'], hearts: ['❤', '💕'], spring: ['🌸', '🌼'], midsummer: ['☀', '✶'], newyear: ['✨', '🎆', '🎇'] };
function gfHoliday(k, off) { if (typeof document === 'undefined') return; var L = document.getElementById('gfHol'); if (off || !k || !GF_HOL[k]) { if (L) L.remove(); return; } if (L && L.dataset.k === k) return; if (L) L.remove(); L = document.createElement('div'); L.id = 'gfHol'; L.dataset.k = k; L.setAttribute('aria-hidden', 'true'); L.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden'; var G = GF_HOL[k], h = ''; for (var i = 0; i < 18; i++) { var x = (i * 53) % 100, dur = 9 + (i * 7) % 11, del = -((i * 3.7) % dur), sz = 12 + (i * 5) % 12; h += '<span style="position:absolute;top:-30px;left:' + x + '%;font-size:' + sz + 'px;opacity:.55;animation:gfFall ' + dur + 's linear ' + iartF(del) + 's infinite">' + G[i % G.length] + '</span>'; } L.innerHTML = h + '<style>@keyframes gfFall{to{transform:translate(40px,110vh) rotate(300deg)}}@media (prefers-reduced-motion:reduce){#gfHol span{animation:none!important;display:none}}</style>'; document.body.appendChild(L); }
(function () { if (typeof document === 'undefined') return; var st = document.createElement('style'); st.textContent = '.iaw{position:relative;display:inline-block;max-width:100%;line-height:0;vertical-align:middle}.iaw>svg{position:relative;z-index:1}.iaw::before{content:"";position:absolute;inset:10%;border-radius:50%;z-index:0;pointer-events:none}.iaw.faint::before{box-shadow:0 0 18px 4px var(--iag);opacity:.45}.iaw.pulse::before{box-shadow:0 0 26px 8px var(--iag);animation:iaPulse 2.6s ease-in-out infinite}.iaw.halo::before{box-shadow:0 0 34px 12px var(--iag),inset 0 0 20px var(--iag);animation:iaPulse 2s ease-in-out infinite}.iaw.storm::before{background:conic-gradient(from 0deg,transparent,var(--iag),transparent 30%,var(--iag2),transparent 60%,var(--iag),transparent);filter:blur(14px);opacity:.7;animation:iaSpin 7s linear infinite}.iaw.god::before{inset:0;border-radius:50%;background:conic-gradient(from 0deg,var(--iag),transparent 20%,var(--iag2),transparent 45%,#fde68a,transparent 70%,var(--iag));filter:blur(22px);opacity:.6;animation:iaSpin 12s linear infinite}@keyframes iaPulse{0%,100%{opacity:.35}50%{opacity:.85}}@keyframes iaSpin{to{transform:rotate(360deg)}}.iaeng{position:absolute;left:4%;right:4%;bottom:3%;z-index:2;text-align:center;font:600 12px/1.3 Georgia,serif;color:#fde68a;text-shadow:0 1px 0 #000,0 0 6px #b45309;letter-spacing:.1em;pointer-events:none}.iaeng b{display:block;font-size:15px;letter-spacing:.3em}@media (prefers-reduced-motion:reduce){.iaw::before{animation:none!important}}'; (document.head || document.documentElement).appendChild(st); })();
(function () { try { localStorage.removeItem('grandforge.aipaint'); localStorage.removeItem('grandforge.libseeds'); if (window.indexedDB && indexedDB.deleteDatabase) indexedDB.deleteDatabase('grandforge-paintings'); } catch (e) {} })();

// What went into the item shows on it: technique names (stage + method, with the roll result) and the material
function iartTraits(tx, mat) {
  var t = (tx || []).join(' | ').toLowerCase(), m = String(mat || '').toLowerCase(), T = {};
  T.fold = /fold|layer|damascus|pattern|twist|weave/.test(t);
  if (/quench|temper|cool|bath|douse|plunge/.test(t)) T.quench = /ice|frost|snow|cold|glacier/.test(t) ? '#7dd3fc' : /blood/.test(t) ? '#dc2626' : /oil|tallow|amber/.test(t) ? '#d4a017' : /fire|lava|flame|magma|ember/.test(t) ? '#f97316' : /void|shadow|night|ink/.test(t) ? '#7c3aed' : /water|brine|sea|tide|river|rain/.test(t) ? '#93c5fd' : '#cbd5e1';
  T.hammer = /hammer|beat|strik|pound|anvil|draw|upset|swage/.test(t);
  T.inlay = /gild|inlay|gold|silver|filigree|chase/.test(t);
  T.engrave = /engrav|etch|rune|inscri|carv|sigil|glyph|script/.test(t);
  T.serrate = /serrat|tooth|teeth|\bsaw|barb|jag|fang/.test(t);
  T.nicks = Math.min(4, (t.match(/~fail/g) || []).length);
  T.rust = /~nat1/.test(t);
  T.scales = /dragon|scale|wyrm|drake/.test(m);
  T.speck = /star|meteor|astral|sky|comet/.test(m);
  T.crystal = /crystal|glass|ice|diamond|quartz|prism/.test(m);
  T.grain = /wood|oak|yew|root|bark|branch|ash\b/.test(m);
  T.bone = /bone|ivory|horn|tooth|skull/.test(m);
  T.rivet = /rivet/.test(t);
  T.stitch = /stitch|lacing|seam|sinew|strap|knot/.test(t);
  T.links = /chain|link/.test(t);
  T.feather = /feather|plume|fletch/.test(t + ' ' + m);
  T.horn = /horn|antler/.test(t);
  T.heart = /heart|engine|phoenix|spirit cage/.test(t) || /heart|core|phylactery/.test(m);
  T.gears = /clockwork|gear|hourglass|chrono/.test(t);
  T.wire = /wire|thread|string|strand/.test(t);
  T.vine = /vine|greenwood|wild whittling|worldroot|yggdrasil/.test(t + ' ' + m);
  T.gems = /gem|jewel/.test(t);
  T.skull = /skull|grave|lich|death|bone flute/.test(t + ' ' + m);
  T.cloth = /silk|weave|ectoplasm|padded/.test(m);
  T.hide = /hide|leather|wolf|fur|pelt/.test(m);
  T.metalM = /iron|steel|mithral|silver|adamant|bronze|metal|sunsteel|lawsteel|gravesteel|moonsilver|nebulite|rod/.test(m);
  if (/chitin|carapace/.test(m)) T.scales = true;
  // the grip wrap from the techniques used on it
  T.wrap = /silk/.test(t) ? ['#a78bfa', '#5b21b6', '#1e1036'] : /shark|ray|eel/.test(t) ? ['#9ca3af', '#4b5563', '#111827'] : /dragonhide|wyvern|crimson|red/.test(t) ? ['#dc2626', '#7f1d1d', '#2a0808'] : /fur|wolf|bear/.test(t) ? ['#a8a29e', '#57534e', '#1c1917'] : /gold|royal/.test(t) ? ['#fde68a', '#b45309', '#3a1d05'] : null;
  return T;
}

// sparks flying out in arcs and falling under gravity: once (kept at the end), or every `per` seconds
function iartBurst(R, x, y, n, cols, begin, dur, per) {
  var F = iartF, out = '';
  for (var i = 0; i < n; i++) {
    var a = -Math.PI / 2 + (R() - .5) * 2.6, v = 30 + R() * 70, dx = Math.cos(a) * v, dy = Math.sin(a) * v, fall = 50 + R() * 60, d = dur * (.7 + R() * .5), col = cols[i % cols.length];
    var path = 'M0,0 Q' + F(dx * .6) + ',' + F(dy * 1.1) + ' ' + F(dx) + ',' + F(dy + fall), sp = '<path d="M0,0 l' + F(-dx * .05) + ',' + F(-dy * .05) + '" stroke="' + col + '" stroke-width="' + F(1 + R() * 1.4) + '" stroke-linecap="round" opacity="0">';
    if (per) { var t0 = Math.min(.9, begin / per), t1 = Math.min(.99, t0 + d / per), kt = '0;' + F(t0) + ';' + F(t1) + ';1';
      sp += '<animateMotion path="' + path + '" dur="' + per + 's" keyPoints="0;0;1;1" keyTimes="' + kt + '" calcMode="linear" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="' + kt + '" dur="' + per + 's" repeatCount="indefinite"/>'; }
    else sp += '<animateMotion path="' + path + '" dur="' + F(d) + 's" begin="' + F(begin) + 's" fill="freeze"/><animate attributeName="opacity" values="1;1;0" dur="' + F(d) + 's" begin="' + F(begin) + 's" fill="freeze"/>';
    out += '<g transform="translate(' + F(x) + ',' + F(y) + ')">' + sp + '</path></g>';
  }
  return out;
}

// ======== Batch S1: shared looks (frames, heat, silhouettes, picture styles, outfits, close-up, picture cards, seasonal skins) ========
var GF_LOOK = { frame: 1, heat: 1, sil: 1, outfit: 1 };
function iartFrame(ti) { if (ti == null || ti < 0) return ''; return ti >= 12 ? 'star' : ti >= 9 ? 'crystal' : ti >= 6 ? 'gilded' : ti >= 3 ? 'iron' : 'wood'; }
var IART_FRAMEC = { wood: '#92400e', iron: '#a1a1aa', gilded: '#eab308', crystal: '#67e8f9', star: '#c4b5fd' };
(function () { var ip = itemPic; itemPic = function (o) { o = o || {}; var h = ip(o), cls = [], sty = '', live = o.prog != null && o.prog < 1 && !o.reveal;
  if (GF_LOOK.frame && o.ti != null && !live) { var f = iartFrame(o.ti); if (f) cls.push('iafr iafr-' + f); }
  if (live && GF_LOOK.heat) { sty += '--iah:' + (o.prog < .34 ? '#dc2626' : o.prog < .67 ? '#f97316' : '#fef3c7') + ';'; cls.push('iaheat'); }
  if (live && GF_LOOK.sil) { sty += '--ias:' + Math.round((1 - o.prog) * 100) + '%;'; cls.push('iasil'); }
  return cls.length ? '<div class="iaw2 ' + cls.join(' ') + '" style="' + sty + '">' + h + '</div>' : h; }; })();
// smith outfits: an apron, goggles, a cloak, a circlet and a crown as Forging skill grows
var GF_OUTFIT = function () { return 0; };
function smithOutfit(lv) { var s = ''; if (lv >= 1) s += '<path d="M20 56l4-6h16l4 6v8H20z" fill="#78350f" stroke="#451a03"/><path d="M28 54h8v6h-8z" fill="#a16207"/>'; if (lv >= 5) s += '<path d="M6 64q2-14 14-16l-2 16zM58 64q-2-14-14-16l2 16z" fill="#7f1d1d" stroke="#450a0a"/>'; if (lv >= 3) s += '<g><rect x="17" y="13" width="12" height="7" rx="3" fill="#0e7490" stroke="#1c1917" stroke-width="1.5"/><rect x="35" y="13" width="12" height="7" rx="3" fill="#0e7490" stroke="#1c1917" stroke-width="1.5"/><path d="M29 16h6" stroke="#1c1917" stroke-width="2"/></g>'; if (lv >= 9) s += '<path d="M16 12l4-9 6 6 6-8 6 8 6-6 4 9z" fill="#facc15" stroke="#a16207"/><circle cx="32" cy="7" r="2" fill="#dc2626"/>'; else if (lv >= 7) s += '<path d="M15 12q17-7 34 0" stroke="#e5e7eb" stroke-width="3" fill="none"/><circle cx="32" cy="8.5" r="2.4" fill="#38bdf8"/>'; return s; }
(function () { var sf = smithFace; smithFace = function (n, m, px, lv) { var s = sf(n, m, px); if (!GF_LOOK.outfit) return s; if (lv == null) { try { lv = GF_OUTFIT(n); } catch (e) { lv = 0; } } lv = +lv || 0; return lv > 0 ? s.replace(/<\/svg>\s*$/, smithOutfit(lv) + '</svg>') : s; }; })();
// picture styles: ink, stained glass, pixel, gold leaf
var GF_PICS = [['', 'Painted (normal)'], ['ink', 'Ink sketch'], ['glass', 'Stained glass'], ['pixel', 'Pixel art'], ['gold', 'Gold-leaf manuscript']];
function gfPicsApply(k) { if (typeof document === 'undefined') return; if (!document.getElementById('gfPicF')) { var d = document.createElement('div'); d.id = 'gfPicF'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg width="0" height="0"><filter id="gfPix" x="0" y="0"><feFlood x="2" y="2" height="1" width="1"/><feComposite width="6" height="6"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="3"/></filter><filter id="gfGlass"><feComponentTransfer><feFuncR type="discrete" tableValues="0 .35 .7 1"/><feFuncG type="discrete" tableValues="0 .35 .7 1"/><feFuncB type="discrete" tableValues="0 .35 .7 1"/></feComponentTransfer><feColorMatrix type="saturate" values="1.8"/></filter></svg>'; document.body.appendChild(d); } document.body.dataset.pics = GF_PICS.some(function (p) { return p[0] === k; }) ? (k || '') : ''; }
// item close-up: a big turning picture with light running over it
function gfCloseup(el) { if (typeof document === 'undefined' || !el) return; var svg = el.querySelector('svg'); if (!svg) return; var o = document.getElementById('gfCu'); if (o) o.remove(); o = document.createElement('div'); o.id = 'gfCu'; o.style.cssText = 'position:fixed;inset:0;z-index:300;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:zoom-out;perspective:900px'; o.onclick = function (e) { if (e.target.tagName !== 'BUTTON') o.remove(); }; o.innerHTML = '<div class="gfcuS" style="position:relative;width:min(70vw,60vh);animation:gfCuTurn 7s ease-in-out infinite">' + svg.outerHTML.replace(/style="[^"]*"/, 'style="width:100%;display:block"') + '<div style="position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,#ffffff55 50%,transparent 65%);background-size:250% 100%;animation:gfCuSheen 3.5s linear infinite;mix-blend-mode:overlay;pointer-events:none"></div></div><div style="color:#fde68a;font-size:1.3rem;margin-top:12px;text-align:center">' + iartEsc(el.dataset.n || '') + (el.dataset.t ? '<div style="font-size:.9rem;color:#a8a29e">' + iartEsc(el.dataset.t) + '</div>' : '') + '</div><button class="nb" style="margin-top:10px" onclick="gfShowcase(document.getElementById(\'gfCuSrc\'))">📸 Save a picture card</button>'; o.appendChild(Object.assign(document.createElement('div'), { id: 'gfCuSrc', hidden: true })); o.lastChild.dataset.n = el.dataset.n || ''; o.lastChild.dataset.t = el.dataset.t || ''; o.lastChild.dataset.e = el.dataset.e || ''; o.lastChild.dataset.f = el.dataset.f || ''; o.lastChild.innerHTML = svg.outerHTML; document.body.appendChild(o); }
// picture card: an image of the item with its name, tier and engraving, saved as a PNG
function gfShowcaseSvg(svg, n, t, e, f) { var c = IART_FRAMEC[f] || '#b45309', inner = String(svg || '').replace(/<svg\b/, '<svg x="100" y="150" width="400" height="480"').replace(/style="[^"]*"/, ''); return '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="840" viewBox="0 0 600 840"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1917"/><stop offset="1" stop-color="#0c0a09"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="' + c + '" stop-opacity=".45"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs><rect width="600" height="840" rx="34" fill="url(#bg)"/><rect x="14" y="14" width="572" height="812" rx="26" fill="none" stroke="' + c + '" stroke-width="6"/><rect x="26" y="26" width="548" height="788" rx="20" fill="none" stroke="' + c + '" stroke-opacity=".4" stroke-width="2"/><circle cx="300" cy="390" r="260" fill="url(#gl)"/><text x="300" y="92" text-anchor="middle" font-family="Georgia,serif" font-size="38" font-weight="bold" fill="#fde68a">' + iartEsc(String(n || 'An item').slice(0, 34)) + '</text><text x="300" y="130" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="' + c + '">' + iartEsc(String(t || '').slice(0, 40)) + '</text>' + inner + (e ? '<text x="300" y="690" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="24" fill="#e7e5e4">“' + iartEsc(String(e).slice(0, 40)) + '”</text>' : '') + '<text x="300" y="790" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#a8a29e">Forged at DRAKENSTEEL</text></svg>'; }
function gfShowcase(el, noSave) { if (!el) return null; var svg = el.querySelector('svg'); if (!svg) return null; var card = gfShowcaseSvg(svg.outerHTML, el.dataset.n, el.dataset.t, el.dataset.e, el.dataset.f); return new Promise(function (res) { var im = new Image(); im.onload = function () { var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 1680; var x = cv.getContext('2d'); x.drawImage(im, 0, 0, 1200, 1680); var u = ''; try { u = cv.toDataURL('image/png'); } catch (e) {} if (u && !noSave) { var a = document.createElement('a'); a.href = u; a.download = String(el.dataset.n || 'item').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.png'; document.body.appendChild(a); a.click(); a.remove(); } res(u); }; im.onerror = function () { res(''); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(card); }); }
function gfCuWrap(h, n, t, e, f) { return '<div class="gfcu" title="Click for a close-up" data-n="' + iartEsc(n || '') + '" data-t="' + iartEsc(t || '') + '" data-e="' + iartEsc(e || '') + '" data-f="' + iartEsc(f || '') + '" onclick="event.stopPropagation();gfCloseup(this)">' + h + '</div>'; }
// seasonal skins: only on their dates (and kept once seen)
GF_SKINS.push(['solstice', 'Winter Solstice', '--accent:#7dd3fc;--accent2:#0369a1;--gold:#f0f9ff;--bg:#06121c;--panel:#0b1d2b;--glow:rgba(125,211,252,.35)', 'radial-gradient(circle at 50% -10%,#bae6fd33,transparent 45%),linear-gradient(#06121c,#020617)', 'Georgia,serif', [12, 1, 1, 6]],
  ['harvestmoon', 'Harvest Moon', '--accent:#f97316;--accent2:#9a3412;--gold:#fed7aa;--bg:#140a04;--panel:#21120a;--glow:rgba(249,115,22,.35)', 'radial-gradient(circle at 82% 14%,#fdba7466 0,#fb923c33 7%,transparent 16%),linear-gradient(#140a04,#0a0502)', 'Georgia,serif', [9, 15, 10, 31]],
  ['midsummer', 'Midsummer Fire', '--accent:#facc15;--accent2:#ca8a04;--gold:#fef9c3;--bg:#0f0d04;--panel:#1c1808;--glow:rgba(250,204,21,.35)', 'radial-gradient(circle at 50% 110%,#f59e0b44,transparent 50%),linear-gradient(#0f0d04,#070602)', 'Georgia,serif', [6, 10, 7, 10]]);
function gfSkinWindow(k, d) { var S = GF_SKINS.find(function (x) { return x[0] === k; }); if (!S || !S[5]) return true; d = d || new Date(); var w = S[5], v = (d.getMonth() + 1) * 100 + d.getDate(), a = w[0] * 100 + w[1], b = w[2] * 100 + w[3]; return a <= b ? v >= a && v <= b : v >= a || v <= b; }
if (typeof document !== 'undefined') { var gfS1Css = document.createElement('style'); gfS1Css.textContent = '.iaw2{position:relative;display:block}.iaw2.iasil::after{content:"";position:absolute;left:0;right:0;top:0;height:var(--ias);backdrop-filter:grayscale(1) brightness(.18);-webkit-backdrop-filter:grayscale(1) brightness(.18);pointer-events:none;transition:height .8s;mask-image:linear-gradient(#000 80%,transparent);-webkit-mask-image:linear-gradient(#000 80%,transparent)}.iaw2.iaheat>svg,.iaw2.iaheat .iaw>svg{filter:drop-shadow(0 0 5px var(--iah)) drop-shadow(0 0 14px var(--iah));animation:gfHeatP 1.6s ease-in-out infinite}@keyframes gfHeatP{50%{filter:drop-shadow(0 0 8px var(--iah)) drop-shadow(0 0 22px var(--iah))}}.iafr{border-radius:14px;padding:6px;background:#0c0a09}.iafr-wood{border:5px solid #78350f;box-shadow:inset 0 0 0 2px #a16207}.iafr-iron{border:5px ridge #71717a}.iafr-gilded{border:5px double #eab308;box-shadow:0 0 12px #eab30866}.iafr-crystal{border:3px solid #67e8f9;box-shadow:0 0 16px #67e8f988,inset 0 0 14px #67e8f944;background:linear-gradient(135deg,#0c1a22,#0c0a09)}.iafr-star{border:3px solid transparent;background:linear-gradient(#0c0a09,#0c0a09) padding-box,conic-gradient(#fde68a,#a78bfa,#38bdf8,#f472b6,#fde68a) border-box;box-shadow:0 0 20px #a78bfa88;animation:gfStarF 4s ease-in-out infinite}@keyframes gfStarF{50%{box-shadow:0 0 32px #fde68aaa}}.gfcu{cursor:zoom-in}@keyframes gfCuTurn{0%,100%{transform:rotateY(-22deg)}50%{transform:rotateY(22deg)}}@keyframes gfCuSheen{0%{background-position:150% 0}100%{background-position:-50% 0}}body[data-pics="ink"] svg[viewBox="0 0 200 240"]{filter:grayscale(1) contrast(1.7) sepia(.4) brightness(1.1)}body[data-pics="glass"] svg[viewBox="0 0 200 240"]{filter:url(#gfGlass) drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000)}body[data-pics="pixel"] svg[viewBox="0 0 200 240"]{filter:url(#gfPix)}body[data-pics="gold"] svg[viewBox="0 0 200 240"]{filter:sepia(1) saturate(2.6) hue-rotate(-12deg) brightness(1.05) drop-shadow(0 0 4px #fbbf24)}@media (prefers-reduced-motion:reduce){.iaw2.iaheat>svg,.iafr-star,.gfcuS{animation:none!important}}'; (document.head || document.documentElement).appendChild(gfS1Css); }

// weather window drawing, shared by the DM page and the TV
function winSvgP(s,w,hr){w=String(w).toLowerCase();s=String(s).toLowerCase();var night=hr>=20||hr<6,sky=night?'#0b1026':hr<8||hr>=18?'#7c2d12':'#38bdf8',rain=/rain|storm|shower|drizzle/.test(w),snow=/snow|blizzard|sleet/.test(w)||(s==='winter'&&/cold|frost/.test(w)),fog=/fog|mist|haze/.test(w),storm=/storm|thunder|lightning/.test(w),cloud=rain||snow||fog||/cloud|overcast|wind/.test(w),h='<svg viewBox="0 0 80 64" width="100%" height="100%"><defs><clipPath id="wcl"><rect x="6" y="6" width="68" height="52" rx="4"/></clipPath></defs><g clip-path="url(#wcl)"><rect width="80" height="64" fill="'+sky+'"/>';
 h+=night?'<circle cx="58" cy="18" r="7" fill="#f1f5f9"/><circle cx="61" cy="16" r="6" fill="'+sky+'"/><circle cx="20" cy="14" r=".9" fill="#fff"/><circle cx="35" cy="22" r=".7" fill="#fff"/>':'<circle cx="58" cy="18" r="8" fill="#fde68a"/>';
 h+='<path d="M6 50q12-8 22-2t24-4 22 4v16H6z" fill="'+(s==='winter'?'#e2e8f0':s==='autumn'?'#9a3412':s==='summer'?'#15803d':'#4ade80')+'"/>';
 if(cloud)h+='<g fill="'+(storm?'#475569':'#e2e8f0')+'" opacity=".95"><ellipse cx="30" cy="18" rx="16" ry="7"><animate attributeName="cx" values="24;36;24" dur="14s" repeatCount="indefinite"/></ellipse><ellipse cx="50" cy="24" rx="12" ry="5"/></g>';
 if(rain)for(var i=0;i<9;i++)h+='<path d="M'+(10+i*7)+' 20l-3 8" stroke="#bfdbfe" stroke-width="1"><animateTransform attributeName="transform" type="translate" values="0 0;-4 34" dur="'+(.7+i%3*.15)+'s" repeatCount="indefinite"/></path>';
 if(snow)for(var j=0;j<10;j++)h+='<circle cx="'+(8+j*7)+'" cy="10" r="1.2" fill="#fff"><animateTransform attributeName="transform" type="translate" values="0 0;'+(j%2?3:-3)+' 50" dur="'+(3+j%4)+'s" repeatCount="indefinite"/></circle>';
 if(storm)h+='<path d="M44 26l-5 10h5l-4 10" stroke="#fde047" stroke-width="2" fill="none" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" dur="5s" repeatCount="indefinite"/></path>';
 if(fog)h+='<rect width="80" height="64" fill="#e2e8f0" opacity=".45"/>';
 return h+'</g><rect x="6" y="6" width="68" height="52" rx="4" fill="none" stroke="#78350f" stroke-width="5"/><path d="M40 6v52M6 32h68" stroke="#78350f" stroke-width="3"/></svg>'}

/* Keyword codex: what the short ability words on forged items mean in play.
   Shared by the DM page (Codex > Keywords) and the player page (📚 Keywords).
   Each entry: [name, also-matches (| separated, may be ''), rule]. */
var KW_GLOSS = [
  ['How to read item text', [
    ['Numbers in brackets', '', 'A bracket gives the exact rule, and the word before it is just the name. "Rusts (-1 Hit)" means -1 to attack rolls; "Heavy (Str Req 15)" means you need Strength 15. When a word appears with no bracket, use the rule in this codex.'],
    ['1/d, 2/d, 1/wk', '1/day|3/d|1/rest', 'Uses per day (regained at dawn or after a long rest), per week, or per rest. "Blink 1/d" means you can use Blink once, then again after a long rest.'],
    ['/t, /turn, rnd', '1/turn|1 rnd', '/t = once on each of your turns. rnd = round (6 seconds, until the start of your next turn).'],
    ['Atk, Hit, Dmg', 'Atk/Dmg', 'Atk or Hit = attack rolls made with the item. Dmg = its damage rolls. "+2 Atk/Dmg" = +2 to both.'],
    ['Adv / Disadv', 'Advantage|Disadvantage', 'Roll two d20s and keep the higher (Adv) or the lower (Disadv). "Adv Stealth" = advantage on Stealth checks; "Disadv Wis" = disadvantage on Wisdom checks and saves.'],
    ['Str, Dex, Con, Int, Wis, Cha', 'Perc|Athl|Init', 'Ability scores and their checks. Perc = Perception, Athl = Athletics, Init = Initiative.'],
    ['Resist, Immune, Vuln', 'Resistance|Immunity|Vulnerable|Vuln Fire', 'Resist = take half that damage type. Immune = take none. Vuln = take double. "Vuln Fire" means you (or the item, if it says so) take double fire damage.'],
    ['Elem / Elemental', '+1d6 Elemental', 'Extra damage of the item\'s strongest element. Use the damage type of its dominant essence (fire for Flame, cold for Frost, lightning for Storm, and so on); the DM decides if it is unclear.'],
    ['Rad, Necro, Bludg, Pierce', 'Radiant|Necrotic', 'Damage types: radiant, necrotic, bludgeoning, piercing.'],
    ['Nat 1 / Nat 20', 'Nat 1-2|on 1', 'The number shown on the d20 itself, before any bonus. "Shatters on Nat 1" happens only when the die shows 1.'],
    ['BA', 'Bonus Action', 'Bonus Action. "Load BA" means reloading takes a bonus action instead of your action.'],
    ['Daily Spell', '1 Daily Spell', 'The item can cast one spell once per day, with no spell slot. The DM and player choose a spell that fits its essences, of a level no higher than the item\'s tier allows (5th for Legendary unless stated).'],
    ['Failed-step marks', 'Off-key|Faint|Fickle|Late|Lone|Empty|Murky|Static|Faded|Rotten|Cloudy|Sickly|Plain', 'Off-key, Faint, Fickle, Late, Lone, Empty, Murky, Static, Faded, Rotten, Cloudy, Sickly and Plain mark a forge step that failed. They have no rule effect: that step simply added nothing to the item.']
  ]],
  ['Critical hits and killing blows', [
    ['Keen', 'Keen 19|Crit 19-20|Crit 19', 'Your attacks with this item score a critical hit on a roll of 19 or 20. "Crit 19-20 vs Objects" works only against objects and structures. Keen does not stack with itself.'],
    ['Crit 18-20', 'Crit 18', 'Critical hit on a roll of 18, 19 or 20.'],
    ['Vorpal', 'Vorpal 20|Vorpal 19-20|Behead on 20', 'On a natural 20 against a creature with a head, you cut off one of its heads. It dies if it cannot survive without it. A creature that is immune to slashing damage, has no head, or has legendary actions instead takes an extra 6d8 slashing damage. "Vorpal 19-20" works on a 19 or 20.'],
    ['Instakill', 'Instakill 20', 'On a natural 20 the target must make a Constitution save (DC shown, DC 20 if none). On a fail, a creature with 100 HP or fewer drops to 0 HP; a bigger one takes an extra 10d10 damage instead.'],
    ['Brutal', 'Brutal Crit', 'When you score a critical hit, roll one extra weapon damage die and add it.'],
    ['Siege Monster', 'Siege', 'Double damage to objects and structures (doors, walls, siege engines, constructs\' armor is not included).'],
    ['Bane (Fey Bane, Were Bane...)', 'Fey Bane|Were/Ghost Bane|Ghost Bane', 'The item is the bane of that creature type: +1d8 damage against it, and the creature has disadvantage on saves against the item\'s powers. "Bane 1/d" is the Bane spell, once per day.'],
    ['Lifesteal', 'Life Steal|Drain|Life Drain', 'When you hit, you regain hit points equal to the extra damage shown ("Lifesteal 1d4": deal 1d4 extra necrotic and heal 1d4). "Life Drain 1/d" works once per day for 3d6. Undead and constructs give no healing.'],
    ['Absorb', 'Absorb 1st|Absorb soul', '"Absorb 1st 1/d": once per day, when a 1st-level spell targets you, you can use your reaction to cancel it and store 1 charge, adding 1d6 to your next hit. "Absorb soul on crit": a creature killed by your critical hit cannot be raised for 7 days.'],
    ['Executioner', 'Dread Executioner', 'Advantage on attacks against creatures at half their hit points or fewer.']
  ]],
  ['Weapon masteries (2024 rules)', [
    ['Cleave', '', 'When you hit with a melee attack, you can make one more attack against a second creature within 5 ft of the first, also in reach. It deals no ability modifier damage. Once per turn.'],
    ['Graze', '', 'If your attack misses, the target still takes damage equal to your ability modifier (same damage type).'],
    ['Nick', '', 'The extra attack from fighting with two light weapons is part of your Attack action, so it does not cost your bonus action. Once per turn.'],
    ['Push', 'Push 10', 'On a hit, push a Large or smaller creature up to 10 ft straight away from you ("Push 10" means 10 ft).'],
    ['Sap', '', 'On a hit, the target has disadvantage on its next attack roll before the start of your next turn.'],
    ['Slow (mastery)', '', 'On a hit, the target\'s speed drops by 10 ft until the start of your next turn. Hitting it again does not stack this.'],
    ['Topple', '', 'On a hit, the target makes a Constitution save (DC 8 + your attack ability modifier + proficiency bonus) or falls prone.'],
    ['Vex', '', 'On a hit, you have advantage on your next attack against that creature before the end of your next turn.']
  ]],
  ['Slowing, holding and moving enemies', [
    ['Slowed', 'Slow on crit|Enemies Slowed|Slowed 1 rnd', 'A slowed creature has half speed, -2 to AC and Dexterity saves, and cannot take reactions, until the end of its next turn (or for the time shown). "Slow on crit": your critical hits slow the target. "Enemies Slowed": enemies within 10 ft of you start their turns slowed.'],
    ['Slow 1/d', 'Slow (spell)', 'Cast the Slow spell once per day (save DC: your spell save DC, or 15 if you have none).'],
    ['-10ft Speed on hit', '-5ft Speed', 'A creature you hit loses that much speed until the start of your next turn.'],
    ['Tether', 'Tether 1/d|Tether 2/d', 'When you hit a creature, a spectral chain binds it to you: it cannot move farther away from you until the end of its next turn (Strength save DC 15 ends it early).'],
    ['Shackled', '', 'A flaw: a chain essence that did not bond. -1 to attack rolls (or as shown).'],
    ['Restrained, Prone, Grappled', 'Restrained|Prone|Grapple', 'Standard D&D conditions. Restrained: speed 0, attacks against it have advantage, its attacks and Dex saves have disadvantage. Prone: must crawl or spend half its speed to stand; melee attacks against it have advantage.']
  ]],
  ['Boons and powers', [
    ['Regen', 'Regen 1/turn|Regen 3/turn|HP regen', 'Regain the hit points shown at the start of each of your turns, as long as you have at least 1 HP.'],
    ['Lucky', 'Lucky 2/d', 'Reroll a d20 (an attack, check or save) after you see the roll, and use the new roll. Uses per day as shown.'],
    ['Reroll', 'Reroll 1 Dmg die|Reroll 1 Atk/d', 'Reroll the die named, once per turn for damage dice or per day as shown, and take the new result.'],
    ['Blink', 'Blink 1/d|Blink 3/d', 'As a bonus action, teleport up to 30 ft to a space you can see.'],
    ['Phase Shift', '', 'As a bonus action, step into the Ethereal Plane until the start of your next turn: you can pass through creatures and objects and cannot be targeted from the material world.'],
    ['Ethereal / Incorporeal', 'Hits Ethereal|Ethereal|Incorporeal|Possess', '"Hits Ethereal": the weapon can hit creatures on the Ethereal Plane and incorporeal creatures normally. "Ethereal" or "Incorporeal" on you: you can pass through objects (ending a turn inside one deals 1d10 force) and cannot be grappled or held.'],
    ['Weightless / Featherweight', 'Weightless|Featherweight', 'The item weighs almost nothing: +5 ft speed or double thrown range, as shown, and no Strength requirement.'],
    ['Inspire', 'Inspire 1/d|Mass Inspire', 'As a bonus action, give an ally within 60 ft a d6 (or the die shown) to add to one attack, check or save in the next 10 minutes. Mass Inspire: every ally of your choice.'],
    ['Subtle', 'Subtle casting|Subtle spell', 'Cast a spell with no verbal or somatic parts, so nobody can tell you are casting. Uses as shown.'],
    ['Aegis', 'Aegis of Law', 'Once per turn, when you take bludgeoning, piercing or slashing damage, reduce that hit to 0 damage.'],
    ['Aura / Holy Aura', 'Aura 10ft|Holy Aura', 'An aura around you of the size shown. "+1d8 Rad. Aura 10ft": enemies that start their turn in it take 1d8 radiant. Holy Aura: allies in it have advantage on saves, and attackers have disadvantage against them; fiends and undead that hit them are blinded.'],
    ['Halo', 'Halo Arrow', 'The item sheds bright light 20 ft; undead and fiends in it have disadvantage on attacks against you. A Halo Arrow does +1d6 radiant and makes the target glow for 1 minute, so it cannot become invisible.'],
    ['Sheds light / Glows', 'Sheds|Glows', 'The item gives light (bright in the radius shown, dim for the same again), or glows faintly when the named creatures are within 60 ft, warning you.'],
    ['Magic Resist', 'Magic Resistance|Spellguard', 'Advantage on saving throws against spells and other magic. Spellguard (armor): the same, and spell attacks against you have disadvantage.'],
    ['Shifting Resist', '', 'At the start of each of your turns, choose one damage type (acid, cold, fire, lightning or thunder): you resist it until your next turn.'],
    ['Thought Ward', '', 'Immunity to being charmed and to having your thoughts read. Psychic damage against you is halved.'],
    ['Pyre Ward', '', 'Immunity to fire damage. Creatures that hit you in melee take 1d6 fire.'],
    ['Pack Tactics', '', 'Advantage on an attack roll if an ally who is not incapacitated is within 5 ft of the target.'],
    ['Freedom', 'Freedom of Movement', 'As the Freedom of Movement spell, always on: difficult terrain does not slow you, and magic cannot reduce your speed, paralyze or restrain you.'],
    ['Sentient / Sentience', 'Sentient|Sentience', 'The item is a character with the Intelligence shown, its own personality and goals, and can speak to its wielder (Telepathy if listed). If it disagrees with you, the DM can have it resist (a Charisma contest).'],
    ['Telepathy', 'Telepathy 30ft', 'Speak mind-to-mind with any creature within the range shown that knows a language.'],
    ['Wild Surge', 'Wild Surge on crit', 'Roll on the Wild Magic Surge table (Player\'s Handbook, Sorcerer) when this triggers. "Your choice" means you may decide not to roll.'],
    ['Avatar', 'Avatar of the Bear|Divine Avatar', 'Once per long rest, as an action, take the form named for 1 minute and gain the listed benefits.'],
    ['Choir Mail', '', 'Allies within 10 ft of you get +1 AC.'],
    ['Living Carapace', '', 'The armor heals itself and you: regain 1d4 HP at the start of each turn while below half HP, and you resist poison.'],
    ['Lucky Mail', '', 'Once per rest, one attack that hits you misses instead (50% chance if stated). Reroll any 1 once per day.'],
    ['Grave Plate', '', 'Creatures that attack you have disadvantage on saves against your powers. When you drop to 0 HP, everything within 10 ft takes 6d8 necrotic.'],
    ['Phase Silk', '', 'Cast Etherealness once per day, or Misty Step at will, as shown.'],
    ['Wildhide', '', 'The armor changes with you: it stays on when you Wild Shape or polymorph and keeps its AC bonus.'],
    ['Doom Heart', '', '+2d6 necrotic on hits, and cast Blight (or Bane) the number of times shown.'],
    ['Named arrows', 'Fated Arrow|Freezing Arrow|Phase Arrow|Ghost Arrow|Singing Arrow|Thunder Arrow|Herald\'s Arrow|Healing Arrow|Blight Arrow', 'Special shots, uses as shown (once per day if not). Fated: this shot automatically hits and crits. Freezing: +2d6 cold and the target is slowed. Phase and Ghost: ignore cover and walls, and can hit ethereal targets. Singing: +1d6 thunder and an ally within 30 ft gets a d6 Inspiration. Thunder: +2d6 thunder and the target is pushed 10 ft. Herald\'s: allies within 30 ft of the target gain advantage on their next attack. Healing: instead of damage, the target regains the HP shown. Blight: 4d8 necrotic (Con save half).']
  ]],
  ['Flaws on the item', [
    ['Rusts / Rusty', 'Rusts|Rusty', 'Water got into the metal: -1 to attack rolls (or damage, as shown) until a smith cleans it.'],
    ['Corroded', '', 'Acid ate the surface: -1 to hit (or -2 AC on armor, as shown).'],
    ['Brittle', 'Brittle (Break on 1)', 'Fragile: the penalty shown, and if no penalty is shown, the item breaks on a natural 1.'],
    ['Shatters / Snaps / Splits', 'Shatters|Snaps|Splits|Shattered', 'The item breaks when stated (on a natural 1, or at once). A broken item does nothing until it is reforged. "Shattered" is a step that broke: the penalty shown, often "No Magic".'],
    ['Cracks / Cracked', 'Cracked Bell', 'A crack: the penalty shown, or the named power is lost ("Cracks (No Telepathy)").'],
    ['Warped / Bent / Buckles', 'Warps|Warped|Bent|Buckles', 'The shape is off: -1 to attack rolls (Buckles: -1 AC).'],
    ['Weakened, Withers, Pale, Dull', 'Weakened|Withers|Pale|Dull|Dull Bite|Thaws|Rigid|Leashed|Wakes|Clumped|Tarnished|Hollow|Hollowed|Rots|Aged|Tainted|Rejected|Too Gentle', 'All mean the magic went in weaker than planned: -1 damage (or the number shown).'],
    ['Exposed, Jinxed, Clashes, Gritty', 'Exposed|Jinxed|Clashes|Silted|Gritty|Smoky|Erratic|Feral|Lit', 'The item fights your aim: -1 to attack rolls (or as shown).'],
    ['Stiff / Too Heavy', 'Stiff|Too Heavy|Heavy (Range -10)', '-5 ft speed while you carry or wear it, or less range, as shown.'],
    ['Heavy (Str Req)', 'Heavy', 'Small creatures have disadvantage with it. "Str Req 15": without Strength 15, you have disadvantage on attacks (armor: -10 ft speed).'],
    ['Gaudy', '', 'Overdecorated: -2 AC, or it loses one enchant slot, as shown.'],
    ['Waterlogged', '', 'Swollen with water: range halved, or -1 damage, as shown.'],
    ['Grounded, Muffled, Dims, Doused', 'Grounded|Muffled|Dims|Doused|Mute|Neutralized|Scorched|Anchored|Clouded', 'One of the item\'s powers is switched off, named in the bracket: Grounded = no lightning, Muffled = no thunder, Dims = no light, Doused = no magic, Mute = no charm or inspire, Neutralized = no poison, Scorched = no regen, Anchored = no teleport (or no reach), Clouded = no bonus.'],
    ['Hums / Rattles / Loud', 'Hums|Rattles|Loud', 'It makes noise: no Stealth bonus, or disadvantage on Stealth, as shown.'],
    ['Unruly / Unstable', 'Unruly|Unstable', 'Unruly: -1 initiative (or disadvantage on initiative). Unstable: disadvantage on saving throws, as shown.'],
    ['Smoulders', '', 'It stays hot: you are vulnerable to fire while you hold or wear it.'],
    ['Loose / Slippery', 'Loose|Slippery', 'Loose: -1 AC. Slippery: you drop the weapon on a natural 1.'],
    ['Jams', 'Jams on Nat 1', 'On the natural roll shown, the weapon jams: it cannot attack until you spend an action clearing it.'],
    ['No Magic / Unravel', 'No Magic|Unravel', 'No Magic: the item works as a plain, non-magical item. Unravel: it loses one enchant slot.']
  ]],
  ['Backlash on the wielder', [
    ['Burned / Burns You', 'Burned|Burns You', 'You take the fire damage shown (1d6 Fire/t = at the start of each of your turns while holding it; otherwise once, when the step fails).'],
    ['Shocked, Frostbite, Grave Chill', 'Shocked|Frostbite|Grave Chill|Grave Rot|Arcane Backlash|Bleeds you', 'The smith or wielder takes the damage shown once, when the step goes wrong.'],
    ['Drain 1 HP/t', 'Drains 1 HP/turn', 'The item feeds on you: lose 1 HP at the start of each of your turns while attuned.'],
    ['Self-Poisoned / Spores', 'Self-Poisoned|Spores|Fever', 'You are poisoned (disadvantage on attacks and checks) for the time shown.'],
    ['Haunted, Possessed, Migraine', 'Haunted|Possessed|Migraine|Self-Doubt|Penance|Broken Oath|Burning Doubt', 'Disadvantage on the checks shown (Wisdom, Intelligence, Insight...) until a long rest unless a time is given.'],
    ['Night Terror', '', 'Frightened of the item for 1 hour and 2d6 psychic damage.'],
    ['Glare / Lost in Shadow', 'Glare|Lost in Shadow', 'Blinded for 1 round.'],
    ['Shrieks / Ringing Ears', 'Shrieks|Ringing Ears', 'Deafened for 1 round.'],
    ['Time Slip', '', 'You lose your next turn.'],
    ['Unlucky / Bad Luck', 'Unlucky|Bad Luck', 'A d20 roll of 1 or 2 counts as a natural 1 for the time shown (until a long rest if not), or disadvantage on your first save, as shown.'],
    ['Exhaust', 'Exhaust 1', 'Gain the levels of Exhaustion shown (each level: -2 to d20 rolls and -5 ft speed).'],
    ['Soul Nick', '', 'Your maximum HP drops by the amount shown until a long rest.'],
    ['Aged', 'Aged (you age', 'You age the number of years shown.'],
    ['The Void Looks Back', '', 'Disadvantage on saving throws for 1 hour.']
  ]]
];

// ---- Second pass: every remaining keyword found in the forge's item text ----
function kwAdd(group, entries) {
  var g = KW_GLOSS.filter(function (x) { return x[0] === group; })[0];
  if (!g) { g = [group, []]; KW_GLOSS.push(g); }
  entries.forEach(function (e) { g[1].push(e); });
}
kwAdd('How to read item text', [
  ['More short forms', 'Psy|Lgt|Psn|Ele|SA|Spd|Lvl|Atks|Imm|Imm Force|Imm Fire|Imm Necro|Darkvis|See Inv|Tele|Prot Evil|Prof|No Prof', 'Psy = psychic, Lgt = lightning, Psn = poison, Ele = elemental, SA = Sneak Attack damage, Spd = speed, Lvl = level, Atks = attacks, Imm = immune to, Darkvis = darkvision, See Inv = see invisible creatures, Tele = teleport, Prot Evil = Protection from Evil and Good, Prof = proficiency. "No Prof": you do not add your proficiency bonus with it.'],
  ['Rarity words', 'Common|Uncommon|Rare|Very Rare|Legendary|Artifact|Mythic|Masterwork|Enchanted|Standard|Mundane|Non-magical', 'The item\'s tier. Common to Artifact follow D&D rarity. Masterwork is a fine non-magical item (+1 to hit). Standard, Mundane and Non-magical mean no magic at all. "Artifact. +3 AC": the item counts as an artifact (it cannot be destroyed by normal means) and gives the bonus shown.'],
  ['Spells on an item', 'Cast|Spell Slot|No Slot|Cantrip|Random Cantrip|Recharge|without a slot|at will', 'A spell name with a use count ("Misty Step 1/d") casts that spell from the item with no spell slot, using your spell save DC and attack bonus (DC 15 and +7 if you have none). "At will" = no limit. "Random Cantrip": each dawn, roll a random cantrip the item knows that day. "Recharge" = regain the use on a d6 roll of 5-6 at the start of your turn.'],
  ['Spells cast this way', 'Concentration', 'Spells from an item still need concentration if the spell normally does. "+1 Concentration": +1 to Constitution saves to keep concentrating. "Adv Concentration": advantage on them.'],
  ['Seasons and places', 'Spring|Summer|Autumn|Winter|The Ashen Peaks|The Drowned Library|The Frozen Wastes', 'Region and season names are where a material came from or when a bonus is active. They are not powers.']
]);
kwAdd('Critical hits and killing blows', [
  ['Max Dmg', 'Max Dmg 1/turn|Perfect Form', 'Once per turn, when you hit, don\'t roll this weapon\'s damage dice: they count as their highest number.'],
  ['Min 2 Dmg dice', 'Min|Damage dice roll at least', 'Any damage die that rolls below the number shown counts as that number ("Min 2": a 1 counts as 2).'],
  ['Sneak (+1d6 Sneak, SA)', 'Sneak|SA|Silent Kill', 'Extra damage when you have advantage on the attack or an ally is next to the target (the Sneak Attack rule, once per turn). Silent Kill: the extra damage applies only while you are hidden.'],
  ['Ignore Res', 'Ignore Res/Imm|Ignores|Ignore cover/AC|Ignore immunity', 'The damage ignores resistance (and immunity, if shown). "Ignores +1 AC from shields": the target\'s shield bonus does not count. "Ignore cover": half and three-quarters cover give the target no bonus.'],
  ['Ignite', 'Ignite on crit', 'The target catches fire: 1d6 fire at the start of each of its turns until it or an ally uses an action to put it out.'],
  ['Hellfire', 'Hellfire Burn', 'The extra damage shown is half fire and half necrotic, so fire resistance only halves part of it.'],
  ['Garg Slayer', '', '+2d6 damage against giants and gargantuan creatures, and your shots ignore their resistance to non-magical damage.'],
  ['World Breaker', '', 'Double damage to objects and structures, and your critical hits against them destroy a 10-ft section outright.'],
  ['Heal on hit', 'Heal 1 HP on crit|Heal 1 on hit|Regain', 'You regain the HP shown when the condition happens (on a hit, a crit, a kill, below half HP, on a short rest).']
]);
kwAdd('Slowing, holding and moving enemies', [
  ['Shove / Pull', 'Shove|Pull|Shove 5ft|Pull 10ft', 'On a hit, move the target the distance shown away from you (Shove) or toward you (Pull). Huge and bigger creatures can make a Strength save (DC 15) to resist.'],
  ['Trample', 'Trample (Prone)|Trample Shot', 'On a hit, a creature your size or smaller is knocked prone.'],
  ['Black Hole / Gravity Well', 'Black Hole|Gravity Well', 'Creatures within 15 ft of the point are pulled 15 ft toward it, and have disadvantage on checks to escape a grapple or restraint while there. Gravity Well (arrow): the same around where the arrow lands, once per day.'],
  ['Target -1 AC / -1 save', 'Target -|Attackers -1|Attackers below', 'The creature you hit gets the penalty shown until the start of your next turn (or on its next save).'],
  ['Cold Aura', 'Cold Aura (Slow)', 'Enemies that start their turn within 10 ft of you are slowed (see Slowed) and take 1d6 cold.']
]);
kwAdd('Boons and powers', [
  ['Silent / Unheard', 'Silent|Unheard|Whisper Arrow|Silent footfalls', 'The item makes no sound. Silent: advantage on Stealth while it is sheathed. Unheard / Whisper Arrow: attacking with it does not reveal your position if you were hidden.'],
  ['No Stealth Disadv', 'No Disadv Stealth|No Disadv|No AC Disadv', 'Armor that normally gives disadvantage on Stealth (or another penalty shown) no longer does.'],
  ['Translucent', '', 'Half-see-through: +2 AC (as shown) and advantage on Stealth in dim light.'],
  ['Rainbow', 'Rainbow (All 5 Resist)|Rainbow light', 'Resist acid, cold, fire, lightning and thunder. "Rainbow light": sheds colored light 10 ft and gives advantage against illusions.'],
  ['Reflect', 'Reflect 1d8|Reflect 2d6', 'When a spell or magical attack damages you, the caster takes the damage shown (once per turn).'],
  ['Unbreakable / Indestructible', 'Unbreakable|Indestructible|Never rusts|No Disarm|Cannot be disarmed', 'The item cannot be broken, bent or rusted by normal means. No Disarm: nobody can make you drop it against your will.'],
  ['Damage Threshold', 'Damage Threshold 3', 'Ignore any single hit that deals less damage than the number shown; a hit that meets it deals full damage.'],
  ['Rekindles / Rebirth', 'Rekindles|Rebirth|Eternal Flame', 'When you drop to 0 HP, you instead regain hit points (Rekindles: half your max HP; Rebirth: all of them) and burst in flame (Rebirth adds a Fireball centered on you). Uses as shown.'],
  ['Regrows / Regrowth', 'Regrows|Regrowth|Regrows nicks|Regenerate', 'The item repairs its own damage overnight. "Repair 1/d": once a day it can undo a Brittle, Cracked or broken result.'],
  ['Ghost Touch', 'Hits Ethereal', 'The weapon hits incorporeal and ethereal creatures normally and ignores their resistance.'],
  ['Spirit Sight', 'See 30ft into the Ethereal|Sense Life|Beast Sense', 'See ghosts, spirits and the Ethereal Plane within 30 ft (Sense Life: sense living creatures within 30 ft through walls).'],
  ['Glide', 'Glide 30ft|Flight|Fly', 'Glide: when you fall, you drift 30 ft sideways for every 5 ft down and take no falling damage. Fly / Flight: a flying speed (the number shown, or equal to your speed).'],
  ['Lava Walk', '', 'You can walk on lava and burning ground without harm.'],
  ['Disengage Bonus', '', 'You can take the Disengage action as a bonus action.'],
  ['Parry Reaction', 'Parry', 'When a melee attack would hit you, use your reaction to add +3 to AC against it.'],
  ['Load Free / Load BA', 'Load Free|Load BA|Reload', 'Load Free: the weapon ignores the Loading property. Load BA: reloading it takes a bonus action.'],
  ['Seeker / Seeking Arrow', 'Seeker|Seeking Arrow|True Line|True Flight|Long Shot', 'Shots curve to their target: no disadvantage at long range, and they ignore half and three-quarters cover. Long Shot: long range doubles.'],
  ['Fear Aura / Dread Aura / Dragon Fear', 'Fear Aura|Dread Aura|Dragon Fear|Frightful Presence', 'Enemies within 30 ft who can see you make a Wisdom save (DC 15) or are frightened of you for 1 minute, repeating the save at the end of each turn. A creature that succeeds is immune for 24 hours.'],
  ['Silence Aura', 'Silence Aura 5ft|Silence Aura (10ft)', 'No sound in the radius around you: nobody in it can cast spells that need speech, and everyone in it is deafened.'],
  ['Poison Aura', 'Plague Aura', 'Enemies that start their turn within 10 ft of you take 1d6 poison (Con save DC 15 or also poisoned for the turn).'],
  ['Spend HP for slots', 'Spend HP|Blood Focus|Crimson Focus', 'Instead of a spell slot, lose 5 HP per spell level (1d8 back on a kill, as shown).'],
  ['Recall', '', 'Once per day, regain one expended 1st-level spell slot.'],
  ['Know Lies', 'Know if a target is lying|Know|Detect Lies', 'Once per day, ask a creature one question: you know whether its answer was a deliberate lie.'],
  ['Alpha / Pack', 'Alpha|Summon Dire Wolf', 'Beasts are friendly to you unless attacked. Alpha Soul summons a dire wolf ally once per day for 1 hour.'],
  ['Abyssal Rage', '', 'Once per day, as a bonus action, rage for 1 minute: +2 damage on melee hits and resistance to bludgeoning, piercing and slashing.'],
  ['Winter\'s Bite', '', 'Your hits deal +1d6 cold, and a creature that takes this cold damage cannot take reactions until its next turn.'],
  ['Wail', 'Wail Arrow', 'Once per day, a ghostly scream: creatures within 30 ft (or around the arrow) make a Wisdom save (DC 15) or take 3d6 psychic and are frightened until the end of their next turn.'],
  ['Laser Beam / Lightning Loop', 'Laser Beam|Lightning Loop', 'Laser Beam: once per day, a 60-ft line of light, 4d8 radiant (Dex save half). Lightning Loop: cast Shocking Grasp (or the lightning spell shown) for free once per turn.'],
  ['Inferno', 'Inferno: 2d6 Fire/t', 'Your hits set the target burning: 2d6 fire at the start of each of its turns until it uses an action to put it out.'],
  ['Storm Sphere / Earth Tremor / Tidal Wave', 'Storm Sphere|Earth Tremor|Tidal Wave|Tsunami|Sandstorm', 'These are D&D spells (Xanathar\'s Guide to Everything). Cast as shown with no slot. Sandstorm: a 20-ft-radius cloud for 1 minute; creatures in it are blinded and take 1d4 slashing at the start of their turns.'],
  ['Psychic Shot / Thoughtseeker', 'Psychic Shot|Thoughtseeker', 'Your shots deal psychic damage instead (Thoughtseeker: and ignore cover against creatures you can sense with telepathy).'],
  ['More named arrows', 'Sleep Arrow|Stun Arrow|Toxic Arrow|Burning Arrow|Fire Arrow|Lightning Arrow|Blinding Shot|Scatter Shot|Ghostflight|Explosion', 'Sleep: Wisdom save DC 15 or fall asleep for 1 minute (wakes if damaged). Stun: Con save DC 15 or stunned until the end of its next turn. Toxic: +2d6 poison and poisoned 1 minute (Con save ends). Burning / Fire: +2d6 fire and Ignite. Lightning: as the Lightning Arrow spell. Blinding: Con save DC 15 or blinded 1 round. Scatter: one attack roll against up to three creatures within 10 ft of each other. Ghostflight: the shot passes through walls up to 5 ft thick. Explosion: 3d6 fire in a 10-ft radius around the target (Dex save half).'],
  ['Armor powers', 'Mindshield|Spirit Ward|Ghost Ward|Dream Ward|Witness Ward|Winter Ward|Thunder Ward|Spellward|Bastion|Bulwark|Immovable|Mountain\'s Mantle|Shade Mantle|Shroud|Shroudmail|Hushmail|Whisper Mail|Tempest Mail|Furnace Plate|Rimeguard|Rime Shell|Wave Shell|Mercy Shell|Charmed Shell|Barkskin Heart|Chrono Heart|Throne Heart|Bound Heart|Adaptation|Psychic Reprisal', 'Mindshield: immune to charm and mind-reading. Spirit / Ghost Ward: resist necrotic, and undead attacks against you have disadvantage. Dream Ward: immune to sleep and nightmares, advantage on Wisdom saves. Witness Ward: you see through illusions within 10 ft. Winter Ward: immune to cold. Thunder Ward: resist thunder and lightning; melee attackers take 1d6 thunder. Spellward: advantage on saves against spells. Bastion / Bulwark: +1 AC, and you cannot be pushed or knocked prone. Immovable / Mountain\'s Mantle: you cannot be moved against your will and have advantage on Strength saves. Shade Mantle / Shroud / Shroudmail: advantage on Stealth, and once per day become invisible in dim light or darkness until you attack. Hushmail / Whisper Mail: no noise; cast Silence 3/d and you are invisible while you don\'t move (Hushmail). Tempest Mail: resist lightning; attackers that hit you in melee take 1d8 lightning. Furnace Plate: resist fire and cold; melee attackers take 1d6 fire. Rimeguard / Rime Shell: resist cold; melee attackers take 1d6 cold and lose 10 ft speed. Wave Shell: swim speed, breathe water, resist acid. Mercy Shell: cast Greater Restoration 1/d. Charmed Shell: once per day, make an attack that hits you miss. Barkskin Heart: your AC can\'t be lower than 16. Chrono Heart: cast Haste on yourself 1/d. Throne Heart: advantage on Persuasion and Intimidation; allies within 10 ft can\'t be frightened. Bound Heart: you know where your bonded ally is. Adaptation: you can breathe in any environment and ignore extreme heat and cold. Psychic Reprisal: a creature that hits you takes 1d8 psychic.']
]);
kwAdd('Flaws on the item', [
  ['Soft, Muted, Quenched, Chilled', 'Soft|Too Soft|Muted|Quenched|Chilled|Rusted|Rusting|Bleaches|Dries Out|Meltwater|Unravels|Bound|Withered|Weak|Flaking|Erodes|Ages|Yellows|Dented', 'The magic went in weaker than planned: -1 damage (or -1 AC on armor, or the number shown). "Weak: Vuln Acid": the item is easily eaten by acid.'],
  ['Recoils, Flickers, Sour Note, Spalls', 'Recoils|Flickers|Sour Note|Spalls|Sweats|Profaned|Torn|Tangled|Clumsy|Shakes|Splinters|Dead Wood|Muddled', 'The item fights your aim: -1 to attack rolls (or the number shown). Dead Wood (No Magic): plain wood, no magic.'],
  ['Rejects You', 'Angry Spirit|Rejects Bonds', 'Rejects You: disadvantage on attack rolls with it until it accepts you (the DM decides, usually after a deed it approves of). Angry Spirit: on a natural 1 the item\'s spirit attacks you instead (take the weapon\'s damage). Rejects Bonds: it cannot form item bonds or kindred resonance.'],
  ['Cursed', 'Cursed (Disadv Saves)|Cursed Gold|Jinx', 'Disadvantage on saving throws (or on your first save each day, for Jinx) while you are attuned. You cannot end the attunement until the curse is removed (Remove Curse).'],
  ['Corrupted', 'Corrupted (Necrotic only)', 'The item\'s extra damage all turns necrotic, or -1 AC on armor, as shown.'],
  ['Flammable', 'Flammable (Vuln Fire)|Smoldering', 'The item can catch fire: you are vulnerable to fire while you hold or wear it.'],
  ['Weeps, Creaks, Revealed, Bald', 'Weeps|Creaks|Revealed|Bald|Musky|Rust', 'It gives you away: disadvantage on Stealth (Bald: no Stealth bonus, or -30 range on a bow, as shown). Rust: -1 AC (or disadvantage, as shown).'],
  ['Restless / Numb', 'Restless|Numb|Nightmares', '-1 initiative, or disadvantage on Wisdom, as shown. Nightmares: you get no benefit from a long rest\'s dreams; disadvantage on Wisdom checks and saves.'],
  ['Dulls, Snuffed, Solidifies, Shorted', 'Dulls|Snuffed|Solidifies|Fades|Shorted|Dried|Melt|Evaporated|Banished|Lifeless|Smudged|Blank', 'One of the item\'s powers is switched off, named in the bracket: Dulls = no light, Snuffed = no resistance, Solidifies = no bonus, Fades = no reroll, Shorted = no magic, Dried = all material properties lost, Melt = no cold, and so on. With no bracket, the item gives nothing from that step.'],
  ['Jammed / Drop', 'Jammed|Drop|Drop weapon|Drop on 1|Breaks|Breaks Crit|Broken|Broken Scrap|Molten Slag', 'Jammed: disadvantage on your first attack each fight (or on reloading). Drop: on a natural 1 you drop it. Breaks (Cosmetic): looks broken but works. Breaks Crit: your critical hits count as normal hits. Broken Scrap / Molten Slag: the forging failed completely; the item is useless.'],
  ['Pretender / Haughty / Greedy', 'Pretender|Haughty|Greedy|Stern|Dour|Distant|Hungry|Madness', 'Personality quirks of the item. Pretender: disadvantage on Persuasion. Madness: the DM can impose one short-term madness when it awakens. The rest are roleplay only, with no rule effect.'],
  ['Overgrowth', 'Overgrowth: -5ft Speed', 'Plants grow on it: -5 ft speed.'],
  ['Consumed', 'Consumed. 1d4 Necro/t|Consumed (Necro Dmg)', 'The item eats at you: 1d4 necrotic at the start of each of your turns while attuned.']
]);
kwAdd('Backlash on the wielder', [
  ['Sandblind / Seized / Undertow', 'Sandblind|Seized|Undertow|Tangled: Restrained|Discord', 'Sandblind: blinded 1 round. Seized / Tangled: restrained 1 round. Undertow: knocked prone (and takes the damage shown). Discord: deafened 1 round.'],
  ['Torn / Bruised', 'Torn: 1d6 to you|Bruised: 1d6 to you|Lose 1d4 HP/t|Lose 1d4 Int', 'You take the damage shown once, or each turn if it says /t. "Lose 1d4 Int": your Intelligence drops by 1d4 until a long rest.'],
  ['Brain Damage', '', 'You lose 1d4 Intelligence permanently (Greater Restoration restores it).'],
  ['Black String', '', 'One level of Exhaustion that does not go away with a long rest until the string is cut (Remove Curse).'],
  ['No Heal / Withered', 'No Heal|Withered|No healing', 'You cannot regain hit points while attuned (Withered: also your max HP drops by 10 until the curse ends).'],
  ['Rand Tele / Tele Miss', 'Rand Tele|Tele Miss', 'Rand Tele: on a natural 1 you teleport 1d6 x 10 ft in a random direction. Tele Miss: when you miss, you teleport 5 ft in a random direction.']
]);

kwAdd('Boons and powers', [
  ['Shadow Walk', 'Shadow Walk 1/d|Shadow Plane Walker', 'Once per day, as a bonus action, step into any shadow and out of another area of dim light or darkness you can see within 120 ft. You are invisible until the start of your next turn.']
]);

function kwFlat() {
  var a = [];
  KW_GLOSS.forEach(function (g) { g[1].forEach(function (e) { a.push({ g: g[0], n: e[0], also: e[1], t: e[2] }); }); });
  return a;
}
function kwEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
// Body of the keyword codex, filtered by q. idPrefix keeps ids apart on each page.
function kwListHtml(q) {
  q = String(q || '').trim().toLowerCase();
  var all = kwFlat(), hit = all.filter(function (e) { return !q || (e.n + ' ' + e.also + ' ' + e.t + ' ' + e.g).toLowerCase().indexOf(q) >= 0; });
  if (!hit.length) return '<p class="hint">No keyword matches "' + kwEsc(q) + '". Ask the DM: it may be a standard D&D spell or rule.</p>';
  var h = '', last = '';
  hit.forEach(function (e) {
    if (e.g !== last) { h += '<h4 style="margin:14px 0 6px">' + kwEsc(e.g) + '</h4>'; last = e.g; }
    h += '<div class="kwe" style="padding:7px 10px;margin:0 0 5px;border-radius:8px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)"><b style="color:#fde68a">' + kwEsc(e.n) + '</b>' +
      (e.also ? ' <small style="opacity:.6">' + kwEsc(e.also.split('|').slice(0, 6).join(' · ')) + '</small>' : '') +
      '<div style="margin-top:3px;line-height:1.45">' + kwEsc(e.t) + '</div></div>';
  });
  return h;
}
function kwCodexHtml(inputId, listId) {
  return '<p class="hint" style="margin-top:0">What the short ability words on forged items do at the table. Spells on items are forge spells, made from the method, essence or fusion that gave them; look each one up under ✦ Forge spells. They work once per day unless the item says otherwise.</p>' +
    '<input id="' + inputId + '" placeholder="Search: vorpal, keen, slow, rusts..." oninput="document.getElementById(\'' + listId + '\').innerHTML=kwListHtml(this.value)" style="width:100%;box-sizing:border-box;margin:0 0 6px;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.35);color:inherit;font:inherit">' +
    '<div id="' + listId + '">' + kwListHtml('') + '</div>';
}

// ---- Spells and spell-like powers named on items (summaries; full text in the Player's Handbook) ----
var KW_SPELLS = {
  'Absorb Elements': 'Reaction when you take acid, cold, fire, lightning or thunder damage: resist that type until your next turn, and your next melee hit deals +1d6 of it.',
  'Aid': 'Up to three creatures gain 5 to their current and maximum HP for 8 hours.',
  'Animate Dead': 'Raise a skeleton or zombie from a corpse or bones; it obeys you for 24 hours.',
  'Antimagic Field': 'A 10-ft sphere around you for up to 1 hour where spells and magic items stop working.',
  'Armor of Agathys': 'Gain 5 temporary HP for 1 hour; while you have them, a creature that hits you in melee takes 5 cold.',
  'Augury': 'Ask about a plan in the next 30 minutes: the DM answers Weal, Woe, Weal and woe, or Indifference.',
  'Banishing Smite': 'On a hit, +5d10 force; if that leaves the target at 50 HP or fewer, it is banished (as Banishment) for up to 1 minute.',
  'Banishment': 'Charisma save or the target is sent to a harmless demiplane (or its home plane) for up to 1 minute; if it lasts the full minute, an outsider does not come back.',
  'Bane': 'Up to three creatures (Cha save) subtract 1d4 from attack rolls and saves for up to 1 minute.',
  'Barkskin': 'Your AC cannot be lower than 17 (16 in older rules) for up to 1 hour.',
  'Bestow Curse': 'On touch, Wisdom save or the target is cursed for up to 1 minute: disadvantage on one ability, or wastes turns, or takes +1d8 necrotic from you.',
  'Bless': 'Up to three creatures add 1d4 to attack rolls and saves for up to 1 minute.',
  'Blight': 'One creature makes a Con save: 8d8 necrotic, half on a success. Plants fail automatically.',
  'Blindness': 'Con save or the target is blinded for up to 1 minute (it repeats the save each turn).',
  'Blinding Smite': 'On a hit, +3d8 radiant and the target is blinded (Con save each turn ends it).',
  'Blindsight': 'You perceive everything within the range shown without sight, including invisible creatures, in darkness, without seeing them.',
  'Blink': 'For 1 minute, roll a d6 at the end of each turn: on 4-6 you vanish to the Ethereal Plane until your next turn.',
  'Blur': 'Attackers have disadvantage against you for up to 1 minute unless they can see invisible creatures.',
  'Burning Hands': '15-ft cone: 3d6 fire, Dex save for half.',
  'Call Lightning': 'For up to 10 minutes, each action calls a bolt into a 5-ft area within 120 ft: 3d10 lightning, Dex save half.',
  'Calm Emotions': 'Creatures in a 20-ft sphere (Cha save) stop being charmed or frightened, or stop being hostile, for up to 1 minute.',
  'Chain Lightning': 'A bolt hits one target and jumps to three more: 10d8 lightning each, Dex save half.',
  'Chaos Bolt': 'Ranged spell attack: 2d8 + 1d6 damage of a random type; if the two d8s match, it leaps to another creature.',
  'Charm Person': 'Wisdom save or a humanoid is charmed by you (friendly) for 1 hour or until you or allies harm it.',
  'Chill Touch': 'Necrotic attack; the target cannot regain HP until your next turn.',
  'Circle of Death': '60-ft-radius sphere: 8d8 necrotic, Con save half.',
  'Clone': 'Grows a body that your soul moves into when you die.',
  'Cloudkill': '20-ft poison cloud for up to 10 minutes that drifts 10 ft a turn: 5d8 poison, Con save half.',
  'Color Spray': 'Creatures in a 15-ft cone (Con save) are blinded until the end of your next turn.',
  'Command': 'One word (Approach, Drop, Flee, Grovel, Halt): Wisdom save or the target obeys on its next turn.',
  'Commune': 'Ask your deity up to three yes-or-no questions.',
  'Commune with Nature': 'Learn facts about the land within 3 miles (terrain, water, creatures, plants).',
  'Comprehend Languages': 'Understand any spoken or written language for 1 hour.',
  'Cone of Cold': '60-ft cone: 8d8 cold, Con save half.',
  'Confusion': 'Creatures in a 10-ft sphere (Wis save) act randomly for up to 1 minute.',
  'Conjure Animals': 'Summon spirit beasts (a pack of animals) that fight with you for up to 10 minutes.',
  'Conjure Woodland Beings': 'Summon fey spirits that fight with you for up to 10 minutes.',
  'Contagion': 'On touch, the target is poisoned and makes Con saves; after three fails it catches a magical disease for 7 days.',
  'Control Water': 'Raise, part, redirect or whirlpool water in a 100-ft cube for up to 10 minutes.',
  'Control Weather': 'Change the weather within 5 miles over the next hours.',
  'Counterspell': 'Reaction when a creature within 60 ft casts a spell: it makes a Con save or the spell fails.',
  'Crown of Madness': 'Wisdom save or a humanoid is charmed and must attack a creature you choose each turn.',
  'Cure Wounds': 'Touch: a creature regains 2d8 + your spellcasting modifier HP (1d8 + mod in older rules).',
  'Dancing Lights': 'Up to four floating lights you can move for 1 minute.',
  'Darkness': '15-ft sphere of magical darkness for up to 10 minutes; darkvision cannot see through it.',
  'Darkvision': 'See in darkness within the range shown as if it were dim light.',
  'Daylight': '60-ft sphere of bright light for 1 hour; it dispels magical darkness it overlaps.',
  'Death Ward': 'The first time the creature would drop to 0 HP in 8 hours, it drops to 1 instead.',
  'Detect Magic': 'Sense magic within 30 ft and see its aura for up to 10 minutes.',
  'Detect Thoughts': 'Read surface thoughts of creatures within 30 ft for up to 1 minute; probe deeper with a Wis save.',
  'Dimension Door': 'Teleport yourself (and one willing creature) up to 500 ft.',
  'Disguise Self': 'Look like another humanoid for 1 hour.',
  'Dispel Magic': 'End one spell on a creature, object or area (automatic up to 3rd level, a check for higher).',
  'Divine Favor': 'Your weapon hits deal +1d4 radiant for 1 minute.',
  'Divination': 'Ask one question about something in the next 7 days and get a truthful (if cryptic) answer.',
  'Dominate Beast': 'Wisdom save or a beast is charmed and obeys your commands for up to 1 minute.',
  'Dominate Monster': 'Wisdom save or any creature is charmed and obeys your commands for up to 1 hour.',
  'Dominate Person': 'Wisdom save or a humanoid is charmed and obeys your commands for up to 1 minute.',
  "Dragon's Breath": 'For up to 1 minute, a creature can use its action to breathe a 15-ft cone of the chosen element: 3d6, Dex save half.',
  'Dream': 'Enter a sleeping creature\'s dreams to talk with it (or give it a nightmare that ruins its rest).',
  'Dust Devil': 'A 5-ft whirlwind for up to 1 minute: 1d8 bludgeoning and pushed 10 ft (Str save).',
  'Earth Tremor': 'Creatures within 10 ft: 1d6 bludgeoning and knocked prone (Dex save negates); the ground becomes difficult terrain.',
  'Earthquake': 'A 100-ft-radius quake for up to 1 minute: creatures may fall prone, structures crack and collapse, fissures open.',
  'Eldritch Blast': 'Ranged spell attack: 1d10 force (more beams at higher level).',
  'Elemental Weapon': 'A weapon gains +1 to hit and +1d4 damage of a chosen element for up to 1 hour.',
  'Enhance Ability': 'Advantage on checks with one ability for up to 1 hour.',
  'Enlarge': 'A creature doubles in size for up to 1 minute: advantage on Strength checks and saves, +1d4 weapon damage.',
  'Ensnaring Strike': 'On a hit, Strength save or thorny vines restrain the target and deal 1d6 piercing each turn.',
  'Entangle': '20-ft square of grasping plants: Strength save or restrained for up to 1 minute.',
  'Erupting Earth': '20-ft cube: 3d12 bludgeoning, Dex save half; the area becomes difficult terrain.',
  'Etherealness': 'Step onto the Ethereal Plane for up to 8 hours: you can move through walls and objects, see and hear the normal world in grey, and nothing there can see or touch you (and you can\'t affect it) until you return.',
  'Faerie Fire': 'Creatures in a 20-ft cube (Dex save) glow for up to 1 minute: attacks against them have advantage and they can\'t be invisible.',
  'False Life': 'Gain 2d4 + 4 temporary HP for 1 hour.',
  'Fear': 'Creatures in a 30-ft cone (Wis save) drop what they hold and are frightened, fleeing you, for up to 1 minute.',
  'Feather Fall': 'Up to five falling creatures fall slowly (60 ft a round) and take no falling damage.',
  'Feeblemind': '4d6 psychic and Int save or the target\'s Int and Cha become 1 until cured.',
  'Finger of Death': '7d8 + 30 necrotic, Con save half; a humanoid killed rises as your zombie.',
  'Fire Bolt': 'Ranged spell attack: 1d10 fire (more at higher level).',
  'Fire Shield': 'For 10 minutes, resist cold or fire, and a creature within 5 ft that hits you in melee takes 2d8 fire or cold.',
  'Fire Storm': 'Ten 10-ft cubes of fire: 7d10 fire, Dex save half.',
  'Fireball': '20-ft-radius explosion within 150 ft: 8d6 fire, Dex save half.',
  'Flame Strike': '10-ft-radius column: 5d6 fire + 5d6 radiant, Dex save half.',
  'Fly': 'A creature gains a 60-ft flying speed for up to 10 minutes.',
  'Fog Cloud': '20-ft sphere of heavy fog for up to 1 hour (heavily obscured).',
  'Forcecage': 'An invisible cage of force traps creatures for 1 hour; no save, and they can\'t teleport out without a Cha save.',
  'Foresight': 'For 8 hours: advantage on attacks, checks and saves, and attackers have disadvantage against you.',
  'Freedom of Movement': 'For 1 hour: difficult terrain does not slow you, and you can\'t be paralyzed or restrained by magic; escaping grapples costs 5 ft.',
  'Freezing Sphere': '60-ft-radius burst: 10d6 cold, Con save half; it can freeze water.',
  'Gate': 'Open a portal to another plane, or summon a named creature through it.',
  'Globe of Invulnerability': '10-ft barrier around you for up to 1 minute: spells of 5th level or lower cast from outside can\'t affect anything inside.',
  'Globe of Protection': 'A smaller globe: spells of 3rd level or lower from outside can\'t affect anything inside (a forge version of Globe of Invulnerability).',
  'Glyph of Warding': 'Inscribe a trap rune that triggers a stored spell or a 5d8 explosion.',
  'Goodberry': 'Ten berries; each heals 1 HP and feeds a creature for a day.',
  'Greater Restoration': 'End one effect: a level of exhaustion, charm, petrification, a curse, an ability or max HP reduction.',
  'Guidance': 'The creature adds 1d4 to one ability check.',
  'Guiding Bolt': 'Ranged spell attack: 4d6 radiant, and the next attack against the target has advantage.',
  'Gust of Wind': 'A 60-ft line of wind for up to 1 minute: Str save or pushed 15 ft; it disperses gas and fog.',
  'Harm': '14d6 necrotic and max HP reduced by the same, Con save half (it can\'t drop the target below 1 HP max).',
  'Haste': 'One creature for up to 1 minute: double speed, +2 AC, advantage on Dex saves, and one extra limited action (one attack, Dash, Disengage, Hide or Use an Object) each turn. When it ends, the creature loses its next turn.',
  'Heal': 'A creature regains 70 HP and is cured of blindness, deafness and diseases.',
  'Healing Word': 'Bonus action at range: a creature regains 2d4 + your spellcasting modifier HP.',
  'Hellish Rebuke': 'Reaction when damaged: the attacker takes 2d10 fire, Dex save half.',
  'Heroism': 'For up to 1 minute: immune to being frightened and gain temporary HP equal to your spellcasting modifier each turn.',
  'Hex': 'Bonus action curse: +1d6 necrotic on your hits against the target and disadvantage on one of its ability checks.',
  'Hold Monster': 'Wisdom save or any creature is paralyzed for up to 1 minute (it repeats the save each turn).',
  'Hold Person': 'Wisdom save or a humanoid is paralyzed for up to 1 minute (it repeats the save each turn).',
  'Holy Aura': 'For up to 1 minute, allies within 30 ft have advantage on saves and attackers have disadvantage against them; fiends and undead that hit them are blinded.',
  'Hunger of Hadar': '20-ft sphere of freezing darkness for up to 1 minute: 2d6 cold at the start of a turn, 2d6 acid at the end (Dex save).',
  "Hunter's Mark": 'Bonus action: your weapon hits deal +1d6 to the marked creature and you have advantage on checks to find it; move the mark when it dies.',
  'Hypnotic Pattern': 'Creatures in a 30-ft cube (Wis save) are charmed and incapacitated, speed 0, for up to 1 minute or until damaged or shaken awake.',
  'Ice Knife': 'Ranged spell attack: 1d10 piercing, then it bursts: 2d6 cold to everything within 5 ft (Dex save).',
  'Ice Storm': '20-ft-radius cylinder: 2d10 bludgeoning + 4d6 cold, Dex save half; difficult terrain until your next turn.',
  'Identify': 'Learn a magic item\'s properties, how to use it, and spells affecting a creature or object.',
  'Inflict Wounds': 'Necrotic touch: 2d10 necrotic, Con save half (3d10 as an attack in older rules).',
  'Invisibility': 'A creature becomes invisible for up to 1 hour, until it attacks, deals damage or casts a spell.',
  'Jump': 'A creature\'s jump distance triples for 1 minute.',
  'Legend Lore': 'Learn significant lore about a named person, place or object.',
  'Lesser Restoration': 'End blinded, deafened, paralyzed or poisoned on a creature.',
  'Levitate': 'A creature or object rises up to 20 ft and floats for up to 10 minutes (Con save for an unwilling target).',
  'Light': 'An object sheds bright light 20 ft for 1 hour.',
  'Lightning Arrow': 'Your next ranged weapon attack turns to lightning: 4d8 lightning on the target (half on a miss) and 2d8 to everything within 10 ft (Dex save).',
  'Lightning Bolt': '100-ft line: 8d6 lightning, Dex save half.',
  'Locate Creature': 'Sense the direction to a creature you know, within 1,000 ft, for up to 1 hour.',
  'Mage Armor': 'An unarmored creature\'s AC becomes 13 + Dex modifier for 8 hours.',
  'Mage Hand': 'A floating spectral hand that can lift up to 10 lb within 30 ft.',
  'Magic Missile': 'Three darts that always hit, 1d4 + 1 force each.',
  'Magic Weapon': 'A non-magical weapon becomes +1 for up to 1 hour.',
  'Mass Cure Wounds': 'Up to six creatures in a 30-ft sphere regain 5d8 + your spellcasting modifier HP.',
  'Mass Heal': 'Restore up to 700 HP split among creatures you choose, and cure blindness, deafness and diseases.',
  'Mass Healing Word': 'Bonus action: up to six creatures regain 2d4 + your spellcasting modifier HP.',
  'Mass Suggestion': 'Up to twelve creatures (Wis save) follow a reasonable suggestion for 24 hours.',
  'Mending': 'Repair a single break or tear in an object.',
  'Message': 'Whisper a message to a creature within 120 ft, who can reply.',
  'Meteor Swarm': 'Four 40-ft-radius blasts: 20d6 fire + 20d6 bludgeoning each, Dex save half.',
  'Mind Blank': 'For 24 hours: immune to psychic damage, to charm, and to reading thoughts or divination.',
  'Minor Illusion': 'Create a sound or a still image for 1 minute.',
  'Mirror Image': 'Three illusory duplicates: each attack that would hit you may hit a duplicate instead (destroying it).',
  'Mislead': 'You turn invisible and an illusory double of you appears that you can control for up to 1 hour.',
  'Modify Memory': 'Wisdom save or you rewrite up to 10 minutes of a creature\'s memory.',
  'Moonbeam': '5-ft-radius beam for up to 1 minute: 2d10 radiant, Con save half; shapechangers revert.',
  'Pass Without Trace': 'You and allies within 30 ft get +10 to Stealth and leave no tracks for up to 1 hour.',
  'Passwall': 'Open a tunnel through a wall up to 20 ft deep for 1 hour.',
  'Phantasmal Force': 'Int save or the target sees an illusion that can deal 1d8 psychic each turn, for up to 1 minute.',
  'Phantasmal Killer': 'Wis save or the target is frightened and takes 4d10 psychic each turn, for up to 1 minute.',
  'Plane Shift': 'Travel with up to eight creatures to another plane, or banish one creature there (Cha save).',
  'Plant Growth': 'Plants in a 100-ft radius become overgrown (difficult terrain costing 4 ft per foot), or enrich land for a year.',
  'Poison Spray': 'Ranged attack or Con save: 1d12 poison.',
  'Polymorph': 'Wisdom save or a creature turns into a beast for up to 1 hour.',
  'Power Word Kill': 'A creature with 100 HP or fewer dies (no save).',
  'Power Word Stun': 'A creature with 150 HP or fewer is stunned (it repeats a Con save each turn).',
  'Prestidigitation': 'Minor magical tricks: clean, light a candle, chill or warm food, make a small mark.',
  'Prismatic Spray': '60-ft cone of eight rays: each creature is hit by a random color (fire, acid, lightning, poison, cold, restrained-to-petrified, blinded, or banished), 12d6 for the damaging ones, Dex save half.',
  'Protection from Evil': 'For up to 10 minutes, aberrations, celestials, elementals, fey, fiends and undead have disadvantage to attack the creature and can\'t charm, frighten or possess it.',
  'Protection from Evil and Good': 'For up to 10 minutes, aberrations, celestials, elementals, fey, fiends and undead have disadvantage to attack the creature and can\'t charm, frighten or possess it.',
  'Raise Dead': 'Return a creature dead up to 10 days to life with 1 HP.',
  'Ray of Frost': 'Ranged spell attack: 1d8 cold and -10 ft speed.',
  'Ray of Sickness': 'Ranged spell attack: 2d8 poison and Con save or poisoned until your next turn.',
  'Regeneration': 'For 1 hour, regain 1 HP every turn, and severed limbs grow back.',
  'Resistance': 'The creature adds 1d4 to one saving throw (or resists one damage type, in newer rules).',
  'Resurrection': 'Return a creature dead up to a century to life with full HP.',
  'Revivify': 'Touch a creature that died in the last minute: it returns to life with 1 HP.',
  'Reverse Gravity': 'Gravity flips in a 50-ft-radius cylinder for up to 1 minute; everything falls upward.',
  'Sacred Flame': 'Dex save or 1d8 radiant (more at higher level); cover does not help.',
  'Sanctuary': 'For 1 minute, a creature attacking the warded creature must make a Wisdom save or choose another target; ends if the warded creature attacks.',
  'Scrying': 'See and hear a creature or place on the same plane for up to 10 minutes (Wis save for creatures).',
  'Searing Smite': 'On a hit, +1d6 fire and the target burns for 1d6 each turn until a Con save.',
  'See Invisibility': 'See invisible creatures and the Ethereal Plane for 1 hour.',
  'Sending': 'Send a 25-word message to a creature you know anywhere on the plane; it can reply.',
  'Shadow Blade': 'A sword of shadow for up to 1 minute: 2d8 psychic, Finesse, Light, Thrown, advantage on attacks in dim light or darkness.',
  'Shape Water': 'Move, shape, color or freeze a small amount of water.',
  'Shapechange': 'Turn into any creature you have seen (CR up to your level) for up to 1 hour, and change form again as an action.',
  'Shatter': '10-ft-radius burst of sound: 3d8 thunder, Con save half (constructs have disadvantage).',
  'Shield': 'Reaction when hit: +5 AC until your next turn, and Magic Missile can\'t hurt you.',
  'Shield of Faith': '+2 AC for up to 10 minutes.',
  'Shocking Grasp': 'Melee spell attack: 1d8 lightning, the target can\'t take reactions; advantage against metal armor.',
  'Silence': '20-ft sphere of total silence for up to 10 minutes: no sound, no spells with spoken parts, everyone inside is deafened.',
  'Simulacrum': 'Create an obedient duplicate of a creature with half its HP.',
  'Sleep': 'Creatures in a 5-ft sphere (Wis save) fall unconscious for up to 1 minute (older rules: 5d8 HP of creatures fall asleep).',
  'Slow': 'Up to six creatures (Wis save) for up to 1 minute: half speed, -2 AC and Dex saves, no reactions, only an action or a bonus action, and only one attack.',
  'Spare the Dying': 'A dying creature becomes stable.',
  'Speak with Animals': 'Talk with beasts for 10 minutes.',
  'Speak with Dead': 'Ask a corpse up to five questions.',
  'Speak with Plants': 'Talk with plants for 10 minutes; they can also move to help or hinder.',
  'Spell Turning': 'Spells that target only you are reflected back at the caster (a forge power).',
  'Spider Climb': 'Climb walls and ceilings with your hands free for up to 1 hour.',
  'Spirit Guardians': 'For up to 10 minutes, spirits fill 15 ft around you: enemies there have half speed and take 3d8 radiant or necrotic each turn (Wis save half).',
  'Spirit Shroud': 'For up to 1 minute, your hits deal +1d8 radiant, necrotic or cold, and creatures you damage can\'t regain HP.',
  'Spiritual Weapon': 'A floating weapon you attack with as a bonus action: 1d8 + spellcasting modifier force.',
  'Staggering Smite': 'On a hit, +4d6 psychic and Wis save or the target can\'t take reactions and has disadvantage on its next attacks.',
  'Stoneskin': 'Resist bludgeoning, piercing and slashing for up to 1 hour.',
  'Storm Sphere': '20-ft sphere of storm for up to 1 minute: 2d6 bludgeoning to creatures inside, and you can throw 4d6 lightning bolts from it.',
  'Suggestion': 'Wisdom save or a creature follows a reasonable course of action you suggest for up to 8 hours.',
  'Sunbeam': 'For up to 1 minute, a 60-ft line of sunlight each action: 6d8 radiant and blinded, Con save half and not blinded.',
  'Sunburst': '60-ft-radius burst of sunlight: 12d6 radiant and blinded for 1 minute, Con save half and not blinded.',
  'Synaptic Static': '20-ft sphere: 8d6 psychic (Int save half); those who fail subtract 1d6 from attacks and checks for 1 minute.',
  'Telekinesis': 'Move creatures (Str contest) or objects up to 1,000 lb with your mind for up to 10 minutes.',
  'Teleport': 'Teleport yourself and up to eight others to a place you know, anywhere on the plane.',
  'Thaumaturgy': 'Minor wonders: booming voice, flickering flames, tremors, slamming doors.',
  'Thunderclap': 'Everything within 5 ft: 1d6 thunder, Con save negates.',
  'Thunderous Smite': 'On a hit, +2d6 thunder and Str save or pushed 10 ft and knocked prone.',
  'Thunderwave': '15-ft cube: 2d8 thunder and pushed 10 ft, Con save half and not pushed.',
  'Tidal Wave': '30-ft-long wave: 4d8 bludgeoning and knocked prone, Dex save half and not prone.',
  'Time Stop': 'You take 1d4 + 1 extra turns in a row; it ends early if you affect another creature.',
  'Toll the Dead': 'Wis save or 1d8 necrotic (1d12 if the target is already hurt).',
  'Tongues': 'A creature understands and speaks every language for 1 hour.',
  'Tree Stride': 'Step into one tree and out of another of the same kind within 500 ft, for up to 1 minute.',
  'Tremorsense': 'Sense creatures that touch the ground within the range shown, even without seeing them.',
  'True Polymorph': 'Turn a creature or object into another creature or object; it can become permanent.',
  'True Seeing': 'For 1 hour: truesight to 120 ft (see invisible things, through illusions and shapechanges, into the Ethereal Plane).',
  'True Strike': 'Your next weapon attack uses your spellcasting ability and can deal radiant damage (older rules: advantage on your next attack).',
  'Truesight': 'See in normal and magical darkness, see invisible creatures, see through illusions and the true form of shapechangers, and see into the Ethereal Plane, within the range shown.',
  'Tsunami': 'A 300-ft wall of water for up to 6 rounds: 6d10 bludgeoning, Str save half, that sweeps creatures along.',
  'Turn Undead': 'Undead within 30 ft (Wis save) are frightened and flee you for 1 minute or until damaged.',
  'Vampiric Touch': 'For up to 1 minute, melee spell attacks deal 3d6 necrotic and you regain half the damage dealt.',
  'Vicious Mockery': 'Wis save or 1d6 psychic and disadvantage on its next attack (more at higher level).',
  'Wall of Fire': 'A 60-ft wall of flame for up to 1 minute: 5d8 fire to creatures that enter or end their turn near its hot side (Dex save half).',
  'Wall of Force': 'An invisible, unbreakable wall or dome for up to 10 minutes.',
  'Wall of Ice': 'A wall of ice for up to 10 minutes: 10d6 cold when it appears, then freezing air beyond it.',
  'Wall of Stone': 'A permanent stone wall if you concentrate for 10 minutes.',
  'Wall of Thorns': 'A wall of thorns for up to 10 minutes: 7d8 piercing to creatures that enter, and difficult terrain.',
  'Wall of Water': 'A wall of water for up to 10 minutes: difficult terrain, ranged attacks through it have disadvantage, fire damage through it is halved.',
  'Water Breathing': 'Up to ten creatures can breathe underwater for 24 hours.',
  'Water Walk': 'Up to ten creatures can walk on water and other liquids for 1 hour.',
  'Watery Sphere': '10-ft ball of water for up to 1 minute: Str save or restrained inside it, and you can roll it around.',
  'Web': '20-ft cube of webs for up to 1 hour: Dex save or restrained; difficult terrain.',
  'Wild Shape': 'Turn into a beast (as a druid\'s Wild Shape) for the time shown.',
  'Wish': 'Duplicate any spell of 8th level or lower, or ask the DM for something greater (with risk).',
  'Word of Recall': 'Teleport yourself and up to five others to a sanctuary you prepared.',
  'Zone of Truth': '15-ft-radius sphere for 10 minutes: creatures inside (Cha save) can\'t lie deliberately.'
};
(function () {
  var es = Object.keys(KW_SPELLS).sort().map(function (k) { return [k, '', KW_SPELLS[k]]; });
  // Items now cast forge spells (tools/forgespells.js); the D&D spell glossary stays for lookups but is not listed.
  if (typeof window !== 'undefined' && window.KW_DND_SPELLS) KW_GLOSS.push(['Spells cast by items', es]);
})();

// ---- Third pass: named powers that appear on items with no explanation ----
(function () {
  var S = {
    'Misty Step': 'Bonus action: teleport up to 30 ft to a space you can see. "At will" = as often as you like; "BA" = it is a bonus action.',
    'Disintegrate': 'A green ray: Dex save or 10d6 + 40 force; a creature reduced to 0 HP turns to dust. It destroys force walls and large objects.',
    'Witch Bolt': 'Ranged spell attack: 2d12 lightning (1d12 in older rules), and each later turn you can deal 1d12 again as a bonus action while it stays in range.',
    'Dissonant Whispers': 'Wis save or 3d6 psychic and the target must use its reaction to move away from you (half damage on a success, no movement).',
    "Otto's Dance": "Otto's Irresistible Dance: a creature dances for up to 1 minute: it can't move, attacks against it have advantage and its attacks and Dex saves have disadvantage (Wis save each turn ends it).",
    'Weird': 'Creatures in a 30-ft sphere (Wis save) see their worst fears: frightened and 10d10 psychic each turn until they save.',
    'Storm of Vengeance': 'A 300-ft storm for up to 1 minute: thunder, acid rain, lightning bolts, hail and freezing wind round by round.',
    'Imprisonment': 'Wis save or the target is imprisoned forever (buried, chained, shrunk into a gem, or slumbering) until a condition you set is met.',
    'Forbiddance': 'Wards up to 40,000 sq ft for a day: no teleporting in, and chosen creature types take 5d10 radiant or necrotic when entering.',
    'Grease': '10-ft square of slick grease for 1 minute: Dex save or fall prone; difficult terrain.',
    'Druidcraft': 'Tiny nature tricks: predict weather, make a flower bloom, light or snuff a candle.',
    'Create or Destroy Water': 'Create up to 10 gallons of clean water or rain, or destroy as much water or fog.',
    'Compelled Duel': 'Wis save or the target has disadvantage attacking anyone but you and can\'t willingly move more than 30 ft away from you, for up to 1 minute.',
    'Warding Bond': 'A willing ally gets +1 AC and saves and resists all damage for 1 hour, but you take the same damage it does.',
    'Black Tentacles': 'Evard\'s Black Tentacles: a 20-ft square of tentacles for up to 1 minute: 3d6 bludgeoning and Str save or restrained.',
    'Evasion': 'When an effect lets you make a Dex save for half damage, you take none on a success and half on a failure.',
    'Uncanny Dodge': 'Reaction when an attacker you can see hits you: halve the damage.',
    'Action Surge': 'Once (per use shown), take one extra action on your turn.',
    'Second Wind': 'Bonus action: regain 1d10 + your level in HP.',
    "Cat's Grace": 'Enhance Ability (Dexterity): advantage on Dexterity checks for up to 1 hour.',
    'Mind Blast': '60-ft cone: Int save or 4d8 psychic and stunned for 1 minute (save each turn).',
    'Banish': 'Banishment: see the spell. "Banish 1/d" casts it once per day.',
    'Spell Eater / Absorb Spell': 'When a spell of the level shown targets you, use your reaction to cancel it and store its energy to cast one spell of that level or lower without a slot.'
  };
  KW_GLOSS.forEach(function (g) { if (g[0] === 'Spells cast by items') Object.keys(S).forEach(function (k) { g[1].push([k, k === 'Misty Step' ? 'Misty Step At-Will|Misty At-Will|Misty Step BA' : k === 'Banish' ? 'Banish 1/d' : k === "Otto's Dance" ? "Otto's Irresistible Dance" : k === 'Spell Eater / Absorb Spell' ? 'Absorb Spell|Absorb Any Spell|Spell Eater|Absorb Ele|Absorb 9th' : k === "Cat's Grace" ? 'Enhance Ability' : k === 'Uncanny Dodge' ? 'Reflexes' : '', S[k]]); }); });
})();
kwAdd('Shots and arrows', [
  ['Ghost / Seeking / Homing Arrows', 'Ghost Arrows|Seeking Arrows|Homing|Eagle Eye|Hunter\'s Sight|Mark Prey|Pass Trace|Through walls', 'Ghost Arrows ignore cover and walls up to 1 ft thick. Seeking / Homing: no disadvantage at long range and ignore half cover; Homing also gives the bonus shown. Eagle Eye / Hunter\'s Sight: no disadvantage at long range and advantage on Perception to spot targets. Mark Prey: as Hunter\'s Mark once per day. Pass Trace: as Pass Without Trace once per day.'],
  ['Pack Hunter / Pack Shot / Pack Guard', 'Pack Hunter|Pack Shot|Pack Guard', 'Advantage on an attack if an ally is within 5 ft of the target (Pack Shot: for ranged attacks, an ally within 5 ft of the target). Pack Guard: +1 AC while an ally is within 5 ft of you.'],
  ['Lucky Shot', '', 'Once per day, reroll a missed ranged attack.'],
  ['Volley / Scatter / Extra Shot / Rapid Shot', 'Volley|Scatter|Extra Shot|Rapid Shot|Arc Shot|Switch element each shot', 'Volley: once per day, make one ranged attack against every creature in a 10-ft radius you can see. Scatter: one attack roll against up to three creatures within 10 ft of each other. Extra Shot / Rapid Shot: make one extra ranged attack as a bonus action (once per day for Extra Shot). Arc Shot: on a hit, lightning jumps to a second creature within 10 ft for half the damage. Switch element: choose the damage type of each shot\'s extra damage.'],
  ['Elemental arrows', 'Flaming Arrows|Searing Arrow|Hellfire Arrow|Tidal Arrow|Abyssal Arrow|Blood Arrow|Drain Arrow|Holy Shot|Wind Shot|Mountain Shot|Raptor Shot|Thorn Arrows|Living Arrow|Burn Sun', 'Shots that deal +1d6 of their kind (+2d6 for once-a-day ones): Flaming / Searing = fire, Hellfire = fire and necrotic, Tidal = cold and the target is pushed 10 ft, Abyssal = necrotic, Blood = +2d6 and you take 1d4, Drain = necrotic and you heal half, Holy = radiant (double vs undead), Wind = thunder and pushed 10 ft, Mountain = bludgeoning and prone (Str save), Raptor = advantage against flying targets, Thorn / Living = piercing and -10 ft speed.'],
  ['Control arrows', 'Slowing Shot|Harpoon Shot|Stampede Shot|Knockback|Entangling Arrow|Petrify Shot|Color Spray Arrow|Blink Arrow|Hush Arrow|Execute Shot|Dirge Shot|Guiding Arrow|Rebirth Arrow|Armor-Piercing|Armor-piercing', 'Slowing: the target is slowed for 1 round. Harpoon: pull the target 10 ft toward you. Stampede: prone (Str save). Knockback: push 10 ft. Entangling: restrained (Str save ends). Petrify: Con save or restrained, and petrified after a second failure (once per week). Color Spray: blinded 1 round (Con save). Blink: you teleport next to where the arrow lands. Hush: Silence 5 ft around the target for 1 round. Execute: a crit against a creature under 1/4 HP. Dirge: +1d6 psychic and the target has disadvantage on its next save. Guiding: the next attack on the target has advantage. Rebirth: an ally within 30 ft regains 2d4 HP. Armor-piercing: ignore 2 points of AC once per day.'],
  ['Strings and limbs', 'Regenerating String|Regen String|Slack String|Dull String|Brittle Vanes|Restring|Frayed|Sundered|Twangs|Bends|Sap Boils|Kindling', 'Regenerating String: the string never breaks and repairs itself. Slack / Dull String: -1 damage. Brittle Vanes: -1 to hit at long range. Restring: you must restring it after each fight (1 minute). Frayed: breaks on a natural 1. Sundered / Bends / Sap Boils: range reduced as shown. Twangs: disadvantage on Stealth. Kindling: vulnerable to fire.'],
  ['Readied / Long range', 'Readied|Long range has no Disadv|Long', 'Readied shots (Ready action) get the bonus shown. "Long range has no Disadv": attacks at long range are not at disadvantage.'],
  ['Infinity Ammo / Returning', 'Infinity Ammo|Returning|Return hand', 'Infinity Ammo: the weapon makes its own ammunition. Returning: a thrown weapon flies back to your hand after the attack.'],
  ['Jam / Load Act / Unseasoned', 'Jam|Load Act|Unseasoned|Uneven|Wobbly|Misaligned|Scope', 'Jam: on a natural 1 it jams until you use an action. Load Act: reloading takes an action. Unseasoned, Uneven, Wobbly, Misaligned: -1 to hit (or -1 Perception, as shown). "Scope shatters": the sight broke, no range bonus.']
]);
kwAdd('Armor powers', [
  ['Wards on armor', 'Hymn Ward|Storm Ward|Truth Ward|Rot Ward|Ocean Ward|Engrave Ward|Engrave Glyph|Aegis of Dawn|Silent Guard|Stampede Guard|Trample Guard|Harvest Guard|Dirge Guard', 'Hymn Ward: allies within 10 ft get +1 on saves against fear and charm. Storm Ward: resist lightning and thunder. Truth Ward: illusions within 10 ft can\'t fool you. Rot Ward: immune to disease, resist necrotic. Ocean Ward: +2 AC and Tidal Wave once per day. Engrave Ward / Glyph: +2 AC. Aegis of Dawn: radiant aura, undead have disadvantage attacking you. Silent Guard: no noise, advantage on Stealth. Stampede / Trample Guard: you can\'t be knocked prone or pushed. Harvest Guard: heal 1d6 when a creature within 10 ft dies. Dirge Guard: attackers that hit you take 1d4 psychic.'],
  ['Shells and mails', 'Glass Shell|Ember Shell|Ageless Shell|Toxic Mail|Desert Mail|Phase Armor|Phase Heart|Serpent Heart|Frost Aura|Hellfire Aura|Static Field|Fright Aura|Fear Aura|Frightening Presence|Aura of Life|Burn Melee|Pulse', 'Glass Shell: reflect one ray or ranged spell per day. Ember Shell: resist fire; melee attackers take 1d4 fire. Ageless Shell: you don\'t age, immune to magical ageing and slowing. Toxic Mail: melee attackers take 1d6 poison. Desert Mail: ignore heat and thirst, resist fire. Phase Armor / Phase Heart: once per day, a hit passes through you (no damage). Serpent Heart: immune to poison, advantage against grapples. Frost / Hellfire Aura: creatures that end their turn within 5 ft take 1d6 cold / fire. Static Field: melee attackers take 1d4 lightning. Fright / Fear Aura: see Fear Aura. Aura of Life: allies within 10 ft regain 1 HP at the start of their turn if they have at least 1. Burn Melee / Pulse: creatures that hit you in melee take the damage shown.'],
  ['Reprisals', 'Shatter Reprisal|Drain Reprisal|Thunder Reprisal|Stun Reprisal|Chains Attack|Melee attackers', 'Use your reaction when hit: Shatter = 3d8 thunder to the attacker, Drain = it takes 1d8 necrotic and you heal that much, Thunder = 2d6 thunder and pushed 10 ft, Stun = Con save or stunned 1 round, Chains Attack = the armor\'s chains make an attack (1d8 + 3). "Melee attackers take X": automatic, no reaction.'],
  ['Donning', 'Don|Dons|Don Bonus Act|Don Free Action|Donning|Don 1 Min', 'Changes how long putting the armor on or off takes (normally 1 to 10 minutes): to a bonus action, a free action, 1 action, or longer, as shown.'],
  ['Defensive powers', 'Shield of Stars|Change Resist|Random Resist|Adaptive|Impenetrable|Dmg Thresh|Dragon Hide|Watertight|Waterproof|Water Resistant|Self-repairs|Self-repair|Self-Repair|Self-repairing|Below half HP|Crit Immunity|Obj Immunity|Slips', 'Shield of Stars: once per day, +5 AC until your next turn as a reaction. Change Resist: at the start of each turn, choose a damage type to resist. Random Resist: each dawn, roll a random damage type you resist that day. Impenetrable (Dmg Thresh 5): ignore hits of less than 5 damage. Dragon Hide: +3 AC and immunity to one dragon\'s element. Watertight / Waterproof: works and doesn\'t rust underwater. Self-repair: fixes itself after a long rest. Below half HP: the bonus shown only while you are under half HP. Crit Immunity: critical hits against you count as normal hits. Obj Immunity: can\'t be damaged as an object. Slips: advantage to escape grapples, nets and restraints.']
]);
kwAdd('Boons and powers', [
  ['Initiative / Saves bonuses', 'Initiative|Saves|Death Saves|Act first|Fast|Speed of Light|Concentration Adv|Arcana|History|Intimidate|Intimidate Adv|Intim Adv|Persuade Adv|Sleight|Acro|Surv|Stat|Stats|All Stats|Perception', 'A flat bonus to the roll named ("+1 Initiative", "+1 Saves" to all saving throws, "+1 Death Saves"). "Adv" = advantage on it. "+1 Stats" = +1 to every ability score (max 20). Act first: once per day you go first in the first round. Fast: +5 initiative. Speed of Light: +10 initiative and two turns in the first round.'],
  ['Spell boosts', 'Slot|Highest|Slot Cost|Free Cast|Cast Twice|Duration|Double Duration|Enchant double dur|Enchantment|Light Cantrip|Utility|Random 1st slot|Infinite Range|Echo Chamber', '+1 Slot: one extra spell slot of that level (or your highest, as shown) per long rest. Free Cast: cast that spell without a slot. Cast Twice: once per day, cast a second spell as a bonus action. Double Duration: your spells from it last twice as long. "+1 DC Enchantment": +1 to the save DC of enchantment spells. Utility: one 1st-level utility spell once per day. Infinite Range (Line): your line spells reach as far as you can see. Echo Chamber: once per day, a spell repeats on the next turn for free.'],
  ['Senses', 'See Invisible|See Invis|Sees Inv|See Ethereal|Divine Sight|Sense life|Sense|DV|True|Detect Mag|Identify At-Will|Read thoughts|Whisper Secrets|Comprehend Lang', 'See Invisible: see invisible creatures within the range shown. See Ethereal: see into the Ethereal Plane. Divine Sight: as True Seeing. Sense life: know where living creatures are within the range shown. DV = darkvision range. "True 60" = truesight 60 ft. Detect Mag / Identify At-Will: cast Detect Magic or Identify whenever you like. Read thoughts: as Detect Thoughts on a creature you hit. Whisper Secrets: once per day, ask the item\'s spirit one question about the area; the DM answers truthfully. Comprehend Lang: as Comprehend Languages.'],
  ['Movement', 'Dash|Dash Bonus|Phasing|FoM Always|Walk Walls|Pass Wall|Haste Always|Haste SR|Jumps doubled|Floats|Hover|Perm Fly|Angel Wings|Burrow|Breathe water|Squeeze|Ooze Form', 'Dash Bonus: Dash as a bonus action. Phasing: move through enemies\' spaces. FoM Always: Freedom of Movement all the time. Walk Walls / Pass Wall: walk through walls (ending a turn inside one deals 1d10 force). Haste Always: permanently hasted (no lost turn). Haste SR: cast Haste once per short rest. Floats: stand on water for 1 minute once per day. Hover / Perm Fly: a permanent flying speed that lets you hover. Burrow: a burrowing speed. Breathe water: breathe underwater for the time shown. Ooze Form: squeeze through 1-inch gaps and immune to acid.'],
  ['Forms', 'Adult Form|Adult Dragon|Draconic Shape|Dragon Form|Breath Weapon|Breath|Lichdom|Ghost Form|Lunar Veil|Lord of Shadows|Elder Brain|Mind Flayer|Druidic', 'Once per long rest, transform for 1 minute (or as shown). Adult Form / Dragon Form: fly 60 ft, +2 AC and a Breath Weapon (a 30-ft cone of the item\'s element, damage shown, Dex save half, recharge 5-6). Lichdom: you count as undead (immune to poison and necrotic, no need to breathe), but healing spells only half-work. Ghost Form: invisible until you attack. Lunar Veil: invisible at night. Lord of Shadows: Invisibility 3/day and 120-ft darkvision. Elder Brain: Mind Blast once per day.'],
  ['Execute / Smite-like', 'Execute|Phase Strike|Hidden Blade|First hit from hiding|Dirge|Freeze|Shock Bolt|Shock Grasp|Burst|Stampede|Frightful Roar|Draconic Roar|Petrify Glance|Puppet Master|Blood Puppet|Groot Protocol|Auto-Heal|Auto Crit|Fail an enemy save|Undo|Rewind|Rise|Auto-rebirth|Harvest|Steal|Soul Eater', 'Execute: your hits crit against creatures under 1/4 of their HP. Phase Strike: once per day, an attack that ignores armor (target AC 10). Hidden Blade / First hit from hiding: advantage on (or the bonus shown to) your first attack each fight. Dirge: +1d6 once per day. Freeze: once per day, a hit stops the target (speed 0) for 1 round. Shock Bolt / Shock Grasp: as Shocking Grasp. Burst: the damage shown to everything within 5 ft. Stampede: once per day, everything in a 30-ft line takes 2d6 and falls prone (Str save). Frightful / Draconic Roar: Frightful Presence once per day. Petrify Glance: once per week, Con save or petrified (as a basilisk). Puppet Master / Blood Puppet: Dominate Person once per week. Groot Protocol: regain 1d6 HP at the start of each turn while below half HP. Auto Crit 19-20: rolls of 19-20 are crits. Fail an enemy save: once per day, a creature automatically fails a save against you. Undo: once per rest, reroll a failed save. Rise: once per long rest, drop to 1 HP instead of 0. Harvest: heal 1d6 on a kill. Steal: on a hit, you gain 1d6 temporary HP. Soul Eater: on a kill, gain the max HP bonus shown until a long rest.'],
  ['Item quirks (no rule effect)', 'Mischief|Shy|Dozy|Arrogance|Usurper|Brainy|Blessed|Shiny|Matte|Glow|Red Color|Light Color|Salty|Scaly|Peeling|Molting|Hair stands up|Draw feels alive|Perfectly balanced|Folds down|Gleams|Quality|Value|Counts as magical|Hardened|Reliable|Wrapped grip|Makes no sound|Life Domain|Liquid|Tick|Time Trick|Demands food|Dragons regard you as kin', 'Personality or look of the item, for roleplay. "Counts as magical": overcomes resistance to non-magical attacks. "+1 Value": sells for more. "Perfectly balanced", "Draw feels alive", "Quality": only the bonus written next to them applies. "Folds down": it collapses to dagger size to carry or hide. "Gleams": advantage on Persuasion, as shown.'],
  ['Wild Magic', 'Wild Magic|Wild Magic Surge|Mana Leak|Random Eff|Random Cantrip every turn|Alter Reality|Godhood|God-Tier|Fey Touched|Infinity', 'Wild Magic +5: when you cast a spell, roll a d20; on a 1-5 (instead of 1) you roll on the Wild Magic Surge table. Mana Leak / Random Eff: each time you cast, roll on that table. Fey Touched: Misty Step and one 1st-level spell once per day each. Alter Reality, Godhood, God-Tier, Infinity: mythic results; the DM decides what the item can do, starting from one Wish per year.']
]);
kwAdd('Flaws on the item', [
  ['More -1 flaws', 'Ash|Dulled|Yellowed|Clunky|Open|Sooty|Chokes|Corrodes|Cleansed|Demagnetized|Shattered Star|Usurped|Cooled|Sunburnt|Forsworn|Grinds|Drowsy|Cured|Fractured|Slagged|Illegible|Collapsed|Drowned|Erased|Ashen|Melting|Arc Leak|Dull Flash|Tarnished Luck|Sluggish|Dim|Dazzled|Tangle|Hunted|Glue|Broken Limb|Scratched|Ragged|Fizzles|Distracted|Bulky|Foggy|Clanks|Shaky|Rigidity|Stuck|Unbalanced|Stifling|Fading|Wounds Open|Rotting|Heavy Encumbrance|Weighed Down|Spilled|Strangled|Melted|Extinguished|Snuffed Out|Dissolved|Absorbed|Snapped|Burned Strings|Diluted|Anemic|Cools Too Fast|Washed Out|Lightless|Bust|Hollow Mind|Solidified|Reflected|Imploded|Fried|Conductive|Magnetism|Loose Stone|Turned|Blasphemy|Cut|Leaked|Greasy|Bloated|Sliced|Wrong|Forgotten|Mechanism breaks|Core shatters|Engraving burned|Fletching destroyed', 'A forge step that went wrong. Use the penalty written next to it (-1 Atk, -2 AC, Disadv, lose 1 slot, Vuln Fire...). With no number: -1 to attack rolls for a weapon, -1 AC for armor, -1 spell DC for a focus. Notable ones: Spilled / Strangled = speed 0 for 1 round; Greasy = you drop it on a natural 1; Wrong = your spell hits a random target on a natural 1; Leaked = vulnerable to acid; Conductive = vulnerable to lightning; Bloated = it counts as Heavy; Sliced = you bleed 1d4 at the start of your turns until healed.'],
  ['Breaks / Destroyed', 'Break|Destroy|Destroyed|Catastrophe|Melts|Failure|Useless|Becomes non-magical|Becomes Heavy', 'The item is ruined by that step: Destroyed, Catastrophe, Failure and Useless mean it has to be forged again from scratch. "Becomes non-magical": it keeps its shape but loses all magic. "Becomes Heavy": it gains the Heavy property.']
]);
kwAdd('Backlash on the wielder', [
  ['More backlash', 'Unconscious|Sleepwalker|Echoes|Bad Omen|Bad Beat|Self-Judged|Usurper\'s Curse|Fey Curse|Sin|Scar|Crush|Crushed|Lvl Drain|Level drain|Self Pain|Corrupts|Drains|Doomed|Damned|Scourged|Exhaustion|Causes Exhaustion|Allergy|Sickened|Mercury|Sneeze|Weeping|Refraction|Glass Burst|Dragon\'s Curse|Greed|Feywild Charm|Perm Charm|Perm|Void Touched|Oily|Contact Poison|Void Suck|Random Teleport|Random Target|Dizzy|Screech|Berserk|Thief|Ashes|Speed Halved|Time Lag|Singularity|Ongoing|Bleeds|Take 1d4|Focus goes dead|Crumbles|Structural', 'Something goes wrong for the wielder, as written next to it. Unconscious / Sleepwalker: unconscious for 1 round. Echoes: disadvantage on Concentration saves. Bad Omen / Bad Beat: disadvantage on your first save each day. Self-Judged / Sin / Usurper\'s / Fey Curse: the disadvantage or -1 shown until a long rest (Usurper\'s: 1 week). Scar: permanent -1 Cha until Greater Restoration. Crush: -1 Str until a long rest. Level drain: you lose one level until Greater Restoration. Self Pain / Corrupts / Drains / Doomed: lose the HP shown each turn while holding it. Exhaustion: one level. Allergy / Sickened / Mercury: poisoned until a long rest. Sneeze: disadvantage on Stealth. Weeping / Refraction: blinded 1 round. Glass Burst: 3d6 to you and blinded 1 round. Dragon\'s Curse: dragons are hostile to you. Greed / Perm Charm: charmed by gold or by the fey until Remove Curse. Perm: deafened permanently until healed. Void Touched / Oily: vulnerable to necrotic / fire. Contact Poison: touching it poisons you (Con save DC 13). Void Suck: 1d6 force to you on a natural 1. Random Teleport: when hit, teleport 1d6 x 5 ft randomly. Dizzy: disadvantage on Dex saves. Screech: deafened 1 round. Berserk: on a natural 1 you must attack the nearest creature. Thief: it vanishes to a random pocket nearby once per day. Speed Halved / Time Lag / Singularity: the speed loss shown. Take 1d4 on each draw: damage every time you draw it. Focus goes dead / Crumbles: the focus stops working and you take the psychic damage shown.']
]);
kwAdd('Boons and powers', [
  ['Giant / Gargantuan Slayer', 'Giant Slayer|Gargantuan Slayer', '+1d10 damage (or as shown) against Large or bigger creatures, and they have disadvantage on saves against being knocked prone by you.'],
  ['Weapon properties', 'Versatile|Finesse|Thrown|Loading|Medium|Two-Handed|Light|Reach', 'Standard D&D properties. Versatile (d8): use the bigger die two-handed. Finesse: use Str or Dex. Thrown: you can throw it (range shown). Loading: one shot per action. Light: good for two-weapon fighting. Reach: +5 ft reach. Medium (armor): add up to +2 Dex to AC.'],
  ['Lite spells', 'Contagion-lite|Spirit Guardians-lite|Ice Storm-lite|Mind Blank-lite|Fog Cloud Hit|Cone Cold|Sandstorm Cloud|Antimagic Cone', 'Weaker versions of the spell, once per day unless shown: Contagion-lite = poisoned and disadvantage on Con saves for 1 minute; Spirit Guardians-lite = 10-ft radius, 1d8 per turn; Ice Storm-lite = 2d8 cold in a 10-ft radius; Mind Blank-lite = immune to charm and mind reading for 1 hour; Fog Cloud Hit = a hit creates a 10-ft fog cloud; Cone Cold = Cone of Cold; Sandstorm Cloud = see Storm Sphere / Sandstorm; Antimagic Cone = a 30-ft cone where magic stops working for 1 round.'],
  ['Dissolve / Corrode', 'Dissolve Non-Mag|Dissolve Magic|Dissolve Armor|Corrode Arm|Dissolve', 'On a hit, the target\'s armor loses 2 AC for 1 minute (Non-Mag: only non-magical armor; Magic: magical armor too). Corrode Arm: a creature that hits you with a metal weapon has it lose 1 from its damage until repaired.'],
  ['Permanent Invisibility', 'Permanent Invis|Perm Invis|Undetectable', 'You are always invisible. Attacking does not end it, but creatures can still guess your square by sound. Undetectable: magic like See Invisibility or Truesight does not reveal you.'],
  ['Sanctuary / Cantrips At-Will', 'Sanctuary At-Will|Cantrips At-Will|Speak Plants|Speak Plants/Animals', 'Cast the spell whenever you like, with no limit. Speak Plants/Animals: as Speak with Plants and Speak with Animals.'],
  ['Aquatic Mastery', 'Vacuum|Storm King|Moon Gate|Time Weaver|Mental Prison|Titan\'s|God-Touch|Quick|Copper|Psionic', 'Aquatic Mastery: breathe water, 60-ft swim speed, Tsunami once per week. Storm King: Control Weather once per day. Moon Gate: teleport, as the spell, at night. Time Weaver: once per day, take two turns in a row. Mental Prison: once per week, Int save or the target is trapped in an illusion for 1 minute (incapacitated). Titan\'s: +1 Strength (max 22). God-Touch: +3 AC, resist all damage once per day for 1 minute. Quick: Uncanny Dodge. Copper: Lightning Loop. Psionic: your spells need no verbal or somatic parts. Vacuum: creatures within 5 ft can\'t breathe or speak (no verbal spells).'],
  ['Hide BA / Intimidating', 'Hide BA|Intimidating|Frighten DC|Fear DC|Entangle Adv|Auto-reflect MM|Dmg Type|Survival|Life Bond|Oathbreakers|Moonlight Burn|Instant Success|Instant|Fused|Effects', 'Hide BA: Hide as a bonus action (in dim light, as shown). Intimidating: advantage on Intimidation. Frighten / Fear DC: the save DC of its fear effect. Entangle Adv: creatures you entangle have disadvantage to escape. Auto-reflect MM: Magic Missile aimed at you bounces back. "+1d4 Dmg Type": extra damage of the item\'s main essence. Survival: +1 or advantage as shown. Life Bond: you and the item share HP; it heals 1 HP each time you heal. Oathbreakers cannot wield it: it refuses anyone who broke a sworn oath. Moonlight Burn: +1d6 radiant against shapechangers. Instant Success: once, a check automatically succeeds. Fused to hand: you can\'t drop it or be disarmed, but can\'t put it down either until Remove Curse. Effects can\'t be dispelled: as written.'],
  ['Smited / Rejection / Sun Metal', 'Smited|Rejection|Sun Metal|Unraveled|Dents|Heavy Heart|Sticky|Bleeding|MaxHP|Str Save Fail', 'Forge results with the effect written beside them. Smited: the item takes the radiant or necrotic damage shown and loses 1 slot. Rejection: the essence refuses the material, disadvantage as shown. Sun Metal: the metal glows (bright light 20 ft) and deals +1d4 fire. Unraveled: loses 1 enchant slot. Dents: a rune is dented, -1 to its bonus. Heavy Heart: disadvantage on Charisma checks. Sticky: disadvantage on Athletics. Bleeding: 1d4 at the start of your turns until healed. MaxHP -10: your maximum HP is 10 lower while attuned. Str Save Fail: you automatically fail one Strength save.']
]);

// ---- Forge spells: every D&D spell an item casts becomes a homebrew spell built from the power that gave it ----
// Each entry: level, family, form. Families give the damage type and the words; forms give the shape and effect.
var FSPD='Fire Bolt|0|fire|bolt;Burning Hands|1|fire|burst;Hellish Rebuke|1|fire|bolt;Scorching Ray|2|fire|bolt;Flaming Sphere|2|fire|zone;Fireball|3|fire|burst;Fire Shield|4|fire|ward;Wall of Fire|4|fire|zone;Immolation|5|fire|bolt;Flame Strike|5|radiant|burst;Fire Storm|7|fire|burst;Incendiary Cloud|8|fire|zone;Meteor Swarm|9|fire|burst;'+
'Ray of Frost|0|cold|bolt;Ice Knife|1|cold|bolt;Sleet Storm|3|cold|zone;Ice Storm|4|cold|burst;Cone of Cold|5|cold|burst;Wall of Ice|6|cold|zone;'+
'Shocking Grasp|0|storm|bolt;Thunderwave|1|storm|burst;Shatter|2|storm|burst;Gust of Wind|2|storm|zone;Dust Devil|2|storm|zone;Lightning Bolt|3|storm|burst;Call Lightning|3|storm|zone;Storm Sphere|4|storm|zone;Chain Lightning|6|storm|bolt;Whirlwind|7|storm|zone;Storm of Vengeance|9|storm|zone;'+
'Goodberry|1|nature|make;Entangle|1|nature|zone;Fog Cloud|1|nature|veil;Barkskin|2|nature|ward;Spike Growth|2|nature|zone;Plant Growth|3|nature|zone;Erupting Earth|3|nature|burst;Tidal Wave|3|nature|burst;Conjure Animals|3|nature|summon;Watery Sphere|4|nature|bind;Control Water|4|nature|zone;Tree Stride|5|nature|move;Control Weather|8|nature|zone;Earthquake|8|nature|burst;Tsunami|8|nature|zone;'+
'Cure Wounds|1|heal|heal;Healing Word|1|heal|heal;Lesser Restoration|2|heal|heal;Prayer of Healing|2|heal|heal;Mass Healing Word|3|heal|heal;Revivify|3|heal|raise;Mass Cure Wounds|5|heal|heal;Greater Restoration|5|heal|heal;Raise Dead|5|heal|raise;Heal|6|heal|heal;Heroes\' Feast|6|heal|make;Regenerate|7|heal|heal;Mass Heal|9|heal|heal;'+
'Guiding Bolt|1|radiant|bolt;Bless|1|radiant|boon;Sanctuary|1|radiant|ward;Heroism|1|radiant|boon;Moonbeam|2|radiant|zone;Daylight|3|radiant|light;Spirit Guardians|3|radiant|zone;Guardian of Faith|4|radiant|zone;Dawn|5|radiant|zone;Sunbeam|6|radiant|burst;Divine Word|7|radiant|bind;Holy Aura|8|radiant|boon;Sunburst|8|radiant|burst;'+
'Command|1|mind|bind;Charm Person|1|mind|bind;Sleep|1|mind|bind;Hideous Laughter|1|mind|bind;Suggestion|2|mind|bind;Hold Person|2|mind|bind;Calm Emotions|2|mind|bind;Hypnotic Pattern|3|mind|bind;Fear|3|mind|bind;Charm Monster|4|mind|bind;Confusion|4|mind|bind;Dominate Beast|4|mind|bind;Dominate Person|5|mind|bind;Hold Monster|5|mind|bind;Geas|5|mind|bind;Synaptic Static|5|mind|burst;Mass Suggestion|6|mind|bind;Eyebite|6|mind|bind;Power Word Stun|8|mind|bind;Dominate Monster|8|mind|bind;'+
'Shield|1|ward|ward;Protection from Evil and Good|1|ward|ward;Mirror Image|2|ward|veil;Blink|3|ward|ward;Stoneskin|4|ward|ward;Freedom of Movement|4|ward|ward;Globe of Invulnerability|6|ward|ward;Foresight|9|ward|boon;'+
'Feather Fall|1|travel|move;Jump|1|travel|move;Misty Step|2|travel|move;Levitate|2|travel|move;Find Steed|2|travel|summon;Fly|3|travel|move;Gaseous Form|3|travel|move;Dimension Door|4|travel|move;Teleportation Circle|5|travel|move;Wind Walk|6|travel|move;Etherealness|7|travel|move;Plane Shift|7|travel|move;Teleport|7|travel|move;Astral Projection|9|travel|move;'+
'Toll the Dead|0|death|bolt;Bane|1|death|curse;Hex|1|death|curse;Ray of Sickness|1|death|bolt;Ray of Enfeeblement|2|death|curse;Bestow Curse|3|death|curse;Vampiric Touch|3|death|bolt;Animate Dead|3|death|summon;Blight|4|death|curse;Contagion|5|death|curse;Cloudkill|5|death|zone;Harm|6|death|curse;Circle of Death|6|death|burst;Finger of Death|7|death|curse;Power Word Kill|9|death|curse;'+
'Detect Magic|1|lore|sense;Identify|1|lore|sense;Comprehend Languages|1|lore|sense;Find Familiar|1|lore|summon;Detect Thoughts|2|lore|sense;Locate Object|2|lore|sense;Clairvoyance|3|lore|sense;Locate Creature|4|lore|sense;Divination|4|lore|sense;Scrying|5|lore|sense;Legend Lore|5|lore|sense;Commune|5|lore|sense;True Seeing|6|lore|sense;'+
'Minor Illusion|0|shadow|veil;Dancing Lights|0|shadow|light;Light|0|radiant|light;Silent Image|1|shadow|veil;Disguise Self|1|shadow|veil;Faerie Fire|1|shadow|curse;Phantasmal Force|2|shadow|bolt;Darkness|2|shadow|veil;Silence|2|shadow|veil;Shadow Blade|2|shadow|bolt;Major Image|3|shadow|veil;Greater Invisibility|4|shadow|veil;Phantasmal Killer|4|shadow|bolt;Mislead|5|shadow|veil;Dream|5|shadow|sense;Mirage Arcane|7|shadow|veil;'+
'Magic Missile|1|arcane|bolt;Chaos Bolt|1|arcane|unmake;Arcane Lock|2|arcane|make;Web|2|arcane|unmake;Enlarge/Reduce|2|arcane|shape;Haste|3|arcane|boon;Slow|3|arcane|bind;Counterspell|3|arcane|unmake;Dispel Magic|3|arcane|unmake;Tiny Hut|3|arcane|make;Banishment|4|arcane|unmake;Polymorph|4|arcane|shape;Fabricate|4|arcane|make;Mordenkainen\'s Private Sanctum|4|arcane|make;Creation|5|arcane|make;Symbol|7|arcane|make;Forcecage|7|arcane|unmake;Prismatic Spray|7|arcane|burst;Time Stop|9|arcane|unmake;Absorb Elements|1|ward|ward;Aid|2|heal|boon;Antimagic Field|8|arcane|unmake;Armor of Agathys|1|cold|ward;Augury|2|lore|sense;Banishing Smite|5|arcane|unmake;Blindness|2|death|curse;Blinding Smite|3|radiant|bolt;Blur|2|shadow|veil;Chill Touch|0|death|bolt;Clone|8|death|raise;Color Spray|1|shadow|bind;Commune with Nature|5|lore|sense;Conjure Woodland Beings|4|nature|summon;Crown of Madness|2|mind|bind;Death Ward|4|heal|ward;Divine Favor|1|radiant|boon;Dragon\'s Breath|2|fire|burst;Earth Tremor|1|nature|burst;Eldritch Blast|0|arcane|bolt;Elemental Weapon|3|arcane|boon;Enhance Ability|2|arcane|boon;Enlarge|2|arcane|shape;Ensnaring Strike|1|nature|bind;False Life|1|death|ward;Feeblemind|8|mind|curse;Freezing Sphere|6|cold|burst;Gate|9|travel|move;Glyph of Warding|3|arcane|make;Guidance|0|lore|boon;Hunger of Hadar|3|shadow|zone;Hunter\'s Mark|1|nature|curse;Inflict Wounds|1|death|bolt;Invisibility|2|shadow|veil;Lightning Arrow|3|storm|bolt;Mage Armor|1|ward|ward;Mage Hand|0|arcane|make;Magic Weapon|2|arcane|boon;Mending|0|arcane|make;Message|0|lore|sense;Mind Blank|8|ward|ward;Modify Memory|5|mind|bind;Pass Without Trace|2|shadow|veil;Passwall|5|travel|move;Poison Spray|0|death|bolt;Prestidigitation|0|arcane|make;Protection from Evil|1|ward|ward;Resistance|0|ward|ward;Resurrection|7|heal|raise;Reverse Gravity|7|arcane|burst;Sacred Flame|0|radiant|bolt;Searing Smite|1|fire|bolt;See Invisibility|2|lore|sense;Sending|3|lore|sense;Shape Water|0|nature|make;Shapechange|9|arcane|shape;Shield of Faith|1|radiant|ward;Simulacrum|7|shadow|summon;Spare the Dying|0|heal|heal;Speak with Animals|1|lore|sense;Speak with Dead|3|lore|sense;Speak with Plants|3|lore|sense;Spider Climb|2|travel|move;Spirit Shroud|3|death|ward;Spiritual Weapon|2|radiant|summon;Staggering Smite|4|mind|bolt;Telekinesis|5|arcane|shape;Thaumaturgy|0|radiant|light;Thunderclap|0|storm|burst;Thunderous Smite|1|storm|bolt;Tongues|3|lore|sense;True Polymorph|9|arcane|shape;True Strike|0|arcane|boon;Vicious Mockery|0|mind|bolt;Wall of Force|5|arcane|zone;Wall of Stone|5|nature|zone;Wall of Thorns|6|nature|zone;Wall of Water|3|nature|zone;Water Breathing|3|nature|ward;Water Walk|3|travel|move;Wish|9|arcane|wish;Word of Recall|6|travel|move;Zone of Truth|2|mind|bind';
var FSP={};FSPD.split(';').forEach(function(r){var a=r.split('|');FSP[a[0]]=[+a[1],a[2],a[3]]});
var FSFAM={fire:{p:['Ember','Cinder','Pyre','Kiln','Ash'],d:'fire',sv:'Dexterity',sc:'evocation'},cold:{p:['Rime','Frost','Hoar','Glacier','Sleet'],d:'cold',sv:'Constitution',sc:'evocation'},storm:{p:['Thunder','Gale','Storm','Spark','Squall'],d:'lightning',sv:'Dexterity',sc:'evocation'},nature:{p:['Thorn','Root','Tide','Stone','Moss'],d:'bludgeoning',sv:'Strength',sc:'transmutation'},heal:{p:['Mend','Balm','Vital','Salve','Kindle'],d:'radiant',sv:'Constitution',sc:'abjuration'},radiant:{p:['Sun','Morn','Halo','Star','Gleam'],d:'radiant',sv:'Dexterity',sc:'evocation'},mind:{p:['Whisper','Thrall','Reverie','Will','Lull'],d:'psychic',sv:'Wisdom',sc:'enchantment'},ward:{p:['Aegis','Bastion','Ward','Iron','Bulwark'],d:'force',sv:'Dexterity',sc:'abjuration'},travel:{p:['Drift','Gate','Wind','Fold','Path'],d:'force',sv:'Dexterity',sc:'conjuration'},death:{p:['Grave','Rot','Dusk','Bone','Wither'],d:'necrotic',sv:'Constitution',sc:'necromancy'},lore:{p:['Seer','Lore','Eye','Rune','Sage'],d:'psychic',sv:'Wisdom',sc:'divination'},shadow:{p:['Shade','Veil','Gloam','Mist','Murk'],d:'psychic',sv:'Wisdom',sc:'illusion'},arcane:{p:['Weave','Sigil','Aether','Arc','Mote'],d:'force',sv:'Dexterity',sc:'transmutation'}};
var FSFORM={bolt:['lash','dart','spear'],burst:['burst','bloom','nova'],zone:['wall','ring','field'],ward:['mantle','guard','shell'],heal:['mend','balm','song'],raise:['return','rekindle'],bind:['bind','hush','chain','snare','yoke'],move:['step','stride','way','leap','crossing'],sense:['sight','glimpse','reading','gaze','omen'],veil:['veil','shroud','mask'],make:['craft','work','making'],curse:['bane','mark','wane'],unmake:['unravel','break','undoing'],boon:['blessing','surge','rally'],light:['glow','lantern','beacon'],summon:['call','host','beckon'],shape:['shift','change','turn'],wish:['wish','word','will']};
var FSFORMR={wish:'self'};
var FSORD=['cantrip','1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];
var FSS=[1,2,3,5,6,8,10,11,12,15],FSA=[1,2,4,6,7,8,11,12,13,14];
function fsCapOn(){return typeof REN==='undefined'||!REN||REN.spCap!==0}
function fsCap(st){return fsCapOn()?Math.min(9,(st==null?1:+st)+1):9}
function fsHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function fsCtx(t){t=String(t||'');var p=t.split(' — ');var s=p.length>1?p[1]:t.replace(/^(Fusion|Greater Paradox|Grand Paradox|Paradox|Alloy|Gift|Mythic Core|Signature|Rune \S+)\s*[:—-]?\s*/,'');var w=s.replace(/[^A-Za-z' ]/g,' ').split(/\s+/).filter(function(x){return x.length>=3&&!/^(the|of|and|II|III|IV|VI|Failure|Apex|Ascendant|Greater|Lesser)$/i.test(x)&&!FSP[x]});return w[0]?w[0][0].toUpperCase()+w[0].slice(1):''}
// Every spell gets its own core name: spells are placed in a fixed order, each taking the first free prefix and ending, starting where its hash points.
var FSCORE=null;function fsCores(){if(FSCORE)return FSCORE;FSCORE={};var used={};Object.keys(FSP).sort().forEach(function(o){var f=FSP[o],F=FSFAM[f[1]],S2=FSFORM[f[2]],h=fsHash(o),np=F.p.length,ns=S2.length,tot=np*ns,st=(h%np)*ns+((h>>>5)%ns);for(var i=0;i<tot;i++){var k=(st+i)%tot,c=F.p[Math.floor(k/ns)]+S2[k%ns];if(!used[c]){used[c]=1;FSCORE[o]=[F.p[Math.floor(k/ns)],c];return}}var c2=F.p[h%np]+S2[(h>>>5)%ns]+' II';used[c2]=1;FSCORE[o]=[F.p[h%np],c2]});return FSCORE}
function fsName(orig,ctx){var cc=fsCores()[orig],pre=cc[0],core=cc[1];return ctx&&ctx.toLowerCase()!==pre.toLowerCase()?ctx+' '+core:core}
function fsPick(a,L){for(var i=L;i>=0;i--)if(a[i]!=null)return a[i];return a[a.length-1]}
function fsEffect(f,L){var r=fsEffect0(f,L);return r||L!==0?r:fsEffect0(f,1)}
function fsEffect0(f,L){var F=FSFAM[f[1]],dt=F.d,sv=F.sv,fm=f[2],n=function(k){return Math.max(1,k)};
  if(f[1]==='storm'&&fm!=='bolt')dt='thunder';
  switch(fm){
  case'bolt':return'Ranged spell attack, 120 ft: '+FSS[L]+'d10 '+dt+' damage'+(L>=3?{fire:', and the target burns for 1d6 fire at the start of its next turn',cold:', and its speed is halved until your next turn',storm:", and it can't take reactions until its next turn",death:', and you regain HP equal to half the damage',shadow:', and it is frightened of you until your next turn',arcane:', and it is pushed 10 ft'}[f[1]]||'':'')+'.';
  case'burst':return(L<3?'10':L<6?'20':'40')+'-ft-radius burst within '+(L<3?60:L<6?150:300)+' ft: '+sv+' save, '+FSA[L]+'d6 '+dt+' damage, half on a success.';
  case'zone':return'A '+(L<4?'30':'60')+'-ft '+(f[1]==='nature'?'field':'wall or ring')+' within 120 ft for 1 minute (concentration). A creature that enters it or starts its turn there makes a '+sv+' save: '+n(Math.round(FSA[L]*0.6))+'d8 '+dt+' damage, half on a success'+(f[1]==='nature'||f[1]==='cold'?'; the area is difficult terrain':'')+'.';
  case'ward':return L<=1?'Reaction when you are hit or targeted: +5 AC until the start of your next turn.':'For 1 minute (concentration): +'+(L>=6?3:L>=4?2:1)+' AC and resistance to '+dt+(dt==='force'?' and bludgeoning, piercing and slashing':'')+' damage'+(L>=4?'; a creature that hits you in melee takes '+L+'d4 '+dt+' damage':'')+(L>=6?'; spells of 5th level or lower aimed only at you fail':'')+'.';
  case'heal':var c=L>=3?Math.min(6,L):1;return(c>1?'Up to '+c+' creatures':'A creature')+' within 60 ft regain'+(c>1?'':'s')+' '+(L*2)+'d8'+(L>=6?' + 20':' + your spellcasting modifier')+' HP'+(L>=2?', and one condition ends (blinded, deafened, paralyzed or poisoned)':'')+(L>=5?'; one curse or exhaustion level also ends':'')+'.';
  case'raise':return'Touch a creature that died within the last '+(L>=7?'100 years':L>=5?'10 days':'minute')+': it returns to life with '+(L>=7?'all':'1')+' HP.';
  case'bind':return(L<3?'One creature':'Up to '+Math.min(12,L)+' creatures')+' within 60 ft: '+sv+' save or '+fsPick(['charmed for 1 minute','charmed for 1 minute','paralyzed for 1 minute (Humanoids only)','frightened for 1 minute','charmed or confused for 1 minute (any creature)','paralyzed for 1 minute (any creature)','charmed for 8 hours and follows your reasonable suggestions',null,'stunned for 1 minute (150 HP or fewer)'],L)+'. It repeats the save at the end of each of its turns.';
  case'move':return fsPick(['','Bonus action: leap up to 30 ft, and you take no falling damage this turn.','Bonus action: teleport up to 30 ft to a space you can see.','For 10 minutes (concentration): a flying speed of 60 ft.','Teleport yourself and one willing creature up to 500 ft.','Open a gate for 1 minute to a place you have seen, up to 500 miles away.','For 8 hours you and up to 10 creatures become drifting mist that moves 300 ft a round.','You and up to 8 creatures step to any place you know on this plane, or onto another plane.',null,'Your spirit and up to 8 companions travel the planes while your bodies rest safely.'],L);
  case'sense':return fsPick(['','For 10 minutes you sense magic within 30 ft and learn an item\'s properties by touch.','For 1 minute you read the surface thoughts of creatures within 30 ft (Wisdom save to resist).','For 10 minutes you see and hear a place you know within 1 mile.','You learn where a creature or object you know is, within 1,000 ft, or ask the DM one question about the next 7 days.','For 10 minutes you watch a creature you name, anywhere on this plane (Wisdom save to resist).','For 1 hour you have truesight 120 ft.',null,null,'For 8 hours you can\'t be surprised and have advantage on attacks, checks and saves.'],L);
  case'veil':return fsPick(['A small illusion of sound or image for 1 minute.','For 1 hour you change how you look, or make a silent illusion up to 15 ft.','A 15-ft sphere of magical darkness, mist or silence for 10 minutes (concentration).','A 20-ft illusion with sound, smell and heat for 10 minutes (concentration).','You are invisible for 1 minute, even while you attack or cast (concentration).','You turn invisible and leave an illusory double you can see through, for 1 hour.',null,'For 10 days, a square mile of land looks, sounds and feels as you choose.'],L);
  case'make':return fsPick(['','You make 10 berries (each heals 1 HP) or a fist-sized piece of plain material.','A door, chest or window is sealed with a lock only you and those you name can open.','A 10-ft dome of force shelters you for 8 hours; creatures and weather can\'t pass.','You turn raw materials into a finished object up to a 10-ft cube (no magic items).','You make a plain object up to a 5-ft cube from shadowstuff; it lasts 1 hour per level of this spell.','A feast for 12 creatures: cured of poison and fear, +2d10 maximum HP for 24 hours.','You inscribe a glyph that triggers a chosen effect when a creature passes it (save vs the item\'s DC).'],L);
  case'curse':return fsPick(['','Up to 3 creatures within 30 ft: Charisma save or subtract 1d4 from attacks and saves for 1 minute.','One creature within 60 ft: Constitution save or its weapon attacks deal half damage for 1 minute.','Touch: Wisdom save or the creature is cursed for 1 minute: your attacks deal it 1d8 extra necrotic damage and it has disadvantage on one ability\'s saves.','One creature within 30 ft: Constitution save, 8d8 '+dt+' damage, half on a success.','A 20-ft cloud within 120 ft for 10 minutes (concentration): Constitution save, 5d8 poison damage each turn, half on a success.','One creature within 60 ft: Constitution save, 14d6 necrotic damage (it can\'t drop below 1 HP from this), half on a success.','One creature within 60 ft: Constitution save, 7d8 + 30 necrotic damage, half on a success.',null,'A creature with 100 HP or fewer within 60 ft dies.'],L);
  case'unmake':return fsPick(['','Ranged spell attack, 120 ft: 2d8 damage of a random type (roll a d8: acid, cold, fire, force, lightning, poison, psychic, thunder).','A 20-ft cube of sticky threads within 60 ft for 1 hour (concentration): Dexterity save or restrained.','End one spell of 3rd level or lower on a creature or object, or, as a reaction, stop a creature casting one.','Up to '+Math.max(1,L-3)+' creatures within 60 ft: Charisma save or banished to a harmless demiplane for 1 minute (concentration).',null,null,'A 20-ft cage of force within 100 ft for 1 hour; nothing passes through it, even by teleport.',null,'Time stops: you take 1d4 + 1 turns in a row.'],L);
  case'boon':return fsPick(['','Up to 3 creatures within 30 ft add 1d4 to attack rolls and saves for 1 minute (concentration).','Up to 3 creatures gain 5 temporary HP at the start of each of their turns and can\'t be frightened, for 1 minute.','One willing creature for 1 minute (concentration): +2 AC, double speed and an extra action each turn.','Up to 2 willing creatures for 1 minute (concentration): +2 AC, double speed and an extra action each turn.',null,'Creatures you choose within 30 ft for 1 minute: advantage on saves, and attacks against them have disadvantage.'],L);
  case'light':return fsPick(['Bright light 20 ft and dim light 20 ft more, for 1 hour.',null,null,'A 60-ft sphere of bright light for 1 hour; it ends magical darkness of 3rd level or lower.',null,'A 30-ft column of light for 1 minute (concentration): Constitution save, 4d10 radiant damage, half on a success.'],L);
  case'summon':return(L<4?'A spirit appears':'Two spirits appear')+' within 30 ft and serve you for 1 hour (concentration): AC '+(12+Math.ceil(L/2))+', '+(10*L+10)+' HP each; each hit deals '+(Math.ceil(L/2)+1)+'d8 '+dt+' damage.';
  case'wish':return'Copy the effect of any forge spell of 8th level or lower, or ask the DM for one wish: the DM sets its price.';
  case'shape':return L<4?'One creature within 30 ft grows or shrinks one size for 1 minute (concentration): +1d4 or −1d4 to its weapon damage.':'One creature within 60 ft: Wisdom save or it becomes a beast of your choice for 1 hour (concentration); a willing creature needs no save.';
  }return''}
function fsTime(o){return /^(Shield|Counterspell|Hellish Rebuke|Feather Fall)$/.test(o)?'reaction':/^(Misty Step|Healing Word|Mass Healing Word|Shadow Blade|Hex|Sanctuary)$/.test(o)?'bonus action':'action'}
function fsRange(f,L){if(f[2]==='burst')return(L<3?60:L<6?150:300)+' ft';return FSFORMR[f[2]]||{bolt:'120 ft',burst:'150 ft',zone:'120 ft',ward:'self',heal:'60 ft',raise:'touch',bind:'60 ft',move:'self',sense:'self',veil:'self',make:'touch',curse:'60 ft',unmake:'60 ft',boon:'30 ft',light:'touch',summon:'30 ft',shape:'60 ft'}[f[2]]||'60 ft'}
function fsMake(orig,L0,ctx,st){var f=FSP[orig];if(!f)return null;L0=L0==null?f[0]:L0;var L=Math.min(L0,fsCap(st));if(f[0]===0)L=0;var nm=fsName(orig,ctx);return{o:orig,n:nm,L:L,L0:L0,b:(L?FSORD[L]+'-level ':'Cantrip, ')+FSFAM[f[1]].sc+' · '+fsTime(orig)+' · '+fsRange(f,L||0)+'. '+fsEffect(f,L||0)+(L<L0?' It grows into its '+FSORD[L0]+'-level form when the item is tempered at level '+(2*L0-1)+' or higher.':'')}}
var FSRE=null;function fsRe(){if(FSRE)return FSRE;var ns=Object.keys(FSP).sort(function(a,b){return b.length-a.length}).map(function(n){return n.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')});FSRE=new RegExp("(?<![A-Za-z'])("+ns.join('|')+")(?![A-Za-z'])(\\s+at\\s+(\\d)(?:st|nd|rd|th)\\s+level|\\s*\\((\\d)(?:st|nd|rd|th)[- ]level\\))?(\\s*\\((DC [^)]{1,24})\\))?",'g');return FSRE}
function fsScan(t,ctx,st,cb){var re=fsRe();re.lastIndex=0;return String(t).replace(re,function(m,name,g1,a1,a2,g3,dc,off,whole){
  if(name.indexOf(' ')<0&&name.indexOf('/')<0){var pre=whole.slice(Math.max(0,off-40),off),post=whole.slice(off+name.length,off+name.length+28);var pw=/([A-Z][a-z']+)\s$/.exec(pre);if(pw&&!/^(Cast|Casts|Once|Or|And|As|Then)$/.test(pw[1]))return m;if(/^\s*(speed\b|HP\b|to\b|against\b|of\b|from\b|vs\.?\b|bonus\b|aura\b)/i.test(post))return m;if(/^\s*\d/.test(post)&&!/^\s*\d+\s*\/\s*(d|day|dawn|long|short|rest|week|turn|round|year)\b/.test(post))return m;if(/^\s*-\s*\w/.test(post)&&!/^-lite/.test(post))return m;
    var okPre=/(\bcasts?|\bcasting|\bas|\bor|\band|\bthen|rest,|day,|dawn,|turn,|:|^)\s*$/i.test(pre),okPost=/^\s*(\(|\d+\s*\/|once\b|twice\b|at will|on (yourself|itself|a |an |one|the |any)|through\b|without\b|for (\d|up to|one|an? )|centered|-lite|or [A-Z]|and [A-Z]|[.,;]\s*$)/i.test(post);if(!okPre&&!okPost)return m}
  var sp=fsMake(name,a1?+a1:a2?+a2:null,ctx,st);if(!sp)return m;cb&&cb(sp);if(/^-lite/.test(whole.slice(off+m.length,off+m.length+5)))return sp.n+(dc?' ('+dc+')':'');return sp.n+' ('+(sp.L?FSORD[sp.L]+' level':'cantrip')+(dc?', '+dc:'')+(sp.L<sp.L0?'; '+FSORD[sp.L0]+' at level '+(2*sp.L0-1):'')+')'})}

// ---- The codex lists every forge spell, grouped by element, at its full power ----
var FSFAMN={fire:'Fire',cold:'Frost',storm:'Storm',nature:'Nature',heal:'Healing',radiant:'Radiant',mind:'Mind',ward:'Warding',travel:'Travel',death:'Death',lore:'Lore',shadow:'Shadow',arcane:'Arcane'};
var FSCAT=null;
function fsCatalog(){if(FSCAT)return FSCAT;var L=[];Object.keys(FSP).forEach(function(o){var f=FSP[o],c=fsCores()[o][1],L0=f[0],b=(L0?FSORD[L0]+'-level ':'Cantrip, ')+FSFAM[f[1]].sc+' · '+fsTime(o)+' · '+fsRange(f,L0)+'. '+fsEffect(f,L0)+(L0>1?' On an item it starts at the highest level the party can cast and grows into this form from level '+(2*L0-1)+'.':'')+' On an item, the name of the method, essence or fusion that made it comes first.';L.push({g:'✦ Forge spells: '+FSFAMN[f[1]],n:c,also:'',t:b,_l:L0})});
 L.sort(function(a,b){return a.g<b.g?-1:a.g>b.g?1:a._l-b._l||(a.n<b.n?-1:1)});FSCAT=L.map(function(e){return{g:e.g,n:e.n,also:'',t:e.t}});return FSCAT}
(function(){if(typeof kwFlat!=='function')return;var kf=kwFlat;kwFlat=function(){var a=kf.apply(this,arguments);try{a=a.concat(fsCatalog())}catch(e){}return a}})();
