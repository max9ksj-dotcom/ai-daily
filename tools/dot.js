// 움직이는 도트 그림(APNG) 만들기.
//   node tools/dot.js 2026-12-29                 -> dots/2026-12-29.js 의 그림을 dots/2026-12-29/이름.png 로 저장
//   node tools/dot.js 2026-12-29 --sheet /tmp/a  -> 그림마다 8장면씩 뽑은 확인용 그림도 저장 (/tmp/a-1.png, a-2.png ... 한 장에 그림 3개)
//   node tools/dot.js --list /tmp/list.png       -> s.spr에 쓸 수 있는 그림과 이름을 한 장에 모아 보기
//   node tools/dot.js 2026-12-29 --only 이름     -> 그 그림만
//
// 장면 파일은 module.exports = { "이름": { sec: 5, draw(s, t) { ... } } } 모양입니다. t는 흐른 시간(초), 화면은 가로 160 세로 112칸이고 맨 아래 17칸(y 95부터)은 설명 띠입니다.
// 색: k 검정 w 크림 b 베이지 o 주황 y 노랑 r 빨강 m 분홍 g 초록 l 연두 c 하늘 u 파랑 n 남색 p 보라 s 회색 d 진회색 t 갈색 f 살색
// s.bg(색)  s.rect(x,y,w,h,색)  s.box(x,y,w,h,속색,테두리색)  s.circle(cx,cy,r,속색,테두리색)  s.line(x1,y1,x2,y2,색,굵기)
// s.say("음악이 작아져요")  맨 아래 설명 띠. 지금 벌어지는 일을 12자 안팎으로. 모든 그림에서 늘 보여야 합니다.
// s.arrow(x1,y1,x2,y2,색)  s.text("보관함 3",x,y,색)  s.label("서버",가운데x,y,글자색,바탕색)  한글·영문·숫자·기호 .:!?+-=/%,<>()~
// s.spr("person",x,y,{tint:"o",flip:true,scale:1,ghost:"s"})  tint는 옷·몸 색, ghost는 한 색으로 칠한 그림자
// s.burst(cx,cy,진행0~1,색)  퍼지는 반짝임
// 시간 도우미: s.seg(t,a,b) a초~b초를 0~1로, s.ease(x) 부드럽게, s.mix(a,b,x) 사이값, s.on(t,a,b) a~b초 사이인지, s.blink(t,빠르기)
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const W = 160, H = 112, UP = 4, FPS = 12;   // 그림은 y 0~94, 맨 아래 17칸은 설명 띠(s.say)
const COLORS = { k:"1a1410", w:"fffaf1", b:"f5e6cc", o:"ee7a06", y:"ffd07a", r:"d8432f", m:"f2a7a0", g:"4c9a4a", l:"b5d99c", c:"a8d8ea", u:"2f6db5", n:"26364f", p:"7b55a8", s:"b3a797", d:"6b5f54", t:"9a5b2a", f:"f3c9a0" };
const KEYS = Object.keys(COLORS), IDX = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const color = c => { if (!(c in IDX)) throw new Error(`없는 색 "${c}"`); return IDX[c]; };

const FONT = { 0:"75557",1:"26227",2:"71747",3:"71717",4:"55711",5:"74717",6:"74757",7:"71122",8:"75757",9:"75717",
  A:"25755",B:"65656",C:"34443",D:"65556",E:"74647",F:"74644",G:"34553",H:"55755",I:"72227",J:"11152",K:"55655",L:"44447",M:"57755",N:"65555",O:"25552",P:"65644",Q:"25563",R:"65655",S:"34216",T:"72222",U:"55557",V:"55552",W:"55775",X:"55255",Y:"55222",Z:"71247",
  " ":"00000",".":"00002",":":"02020","!":"22202","?":"71202","+":"02720","-":"00700","=":"07070","/":"11244","%":"51245",",":"00024",">":"42124","<":"12421","(":"12221",")":"42224","~":"03600" };

/* ---------- 도트 한글: 자모를 짜 맞춰 가로 11 세로 13칸 글자를 만듭니다 ---------- */
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", JONG = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const PAIR = { ㄲ:"ㄱㄱ",ㄸ:"ㄷㄷ",ㅃ:"ㅂㅂ",ㅆ:"ㅅㅅ",ㅉ:"ㅈㅈ",ㄳ:"ㄱㅅ",ㄵ:"ㄴㅈ",ㄶ:"ㄴㅎ",ㄺ:"ㄹㄱ",ㄻ:"ㄹㅁ",ㄼ:"ㄹㅂ",ㄽ:"ㄹㅅ",ㄾ:"ㄹㅌ",ㄿ:"ㄹㅍ",ㅀ:"ㄹㅎ",ㅄ:"ㅂㅅ" };
const MIX = { ㅘ:"ㅗㅏ",ㅙ:"ㅗㅐ",ㅚ:"ㅗㅣ",ㅝ:"ㅜㅓ",ㅞ:"ㅜㅔ",ㅟ:"ㅜㅣ",ㅢ:"ㅡㅣ" };
const GLYPH = new Map();
function hangul(ch) {
  if (GLYPH.has(ch)) return GLYPH.get(ch);
  const n = ch.charCodeAt(0) - 0xac00, cho = CHO[Math.floor(n / 588)], jung = JUNG[Math.floor(n / 28) % 21], jong = JONG[n % 28].trim(), dots = [];
  const h = (y, a, b) => { for (let x = a; x <= b; x++) dots.push([x, y]); }, v = (x, a, b) => { for (let y = a; y <= b; y++) dots.push([x, y]); };
  const con = (j, x, y, w, t) => {   // 자음 하나를 가로 w, 세로 t 칸에
    if (PAIR[j]) { const k = (w - 1) >> 1; con(PAIR[j][0], x, y, k, t); con(PAIR[j][1], x + w - k, y, k, t); return; }
    const r = x + w - 1, b = y + t - 1, m = y + (t >> 1);
    const roof = top => { const c = (w - 1) / 2, k = b - top; for (let i = 0; i <= k; i++) { const o = Math.round(c * i / Math.max(1, k) - .01); dots.push([x + Math.floor(c) - Math.min(o, Math.floor(c)), top + i], [x + Math.ceil(c) + Math.min(o, Math.floor(c)), top + i]); } };
    const ring = top => { h(top, x + 1, r - 1); h(b, x + 1, r - 1); v(x, top + 1, b - 1); v(r, top + 1, b - 1); };
    if ("ㄱㄷㄹㅁㅋㅌㅍㅈ".includes(j)) h(y, x, r);
    if ("ㄴㄷㄹㅁㅂㅌㅍ".includes(j)) h(b, x, r);
    if ("ㄴㄷㅁㅂㅌ".includes(j)) v(x, y, b);
    if ("ㄱㅁㅂㅋ".includes(j)) v(r, y, b);
    if ("ㄹㅂㅋㅌ".includes(j)) h(m, x, r);
    if (j === "ㄹ") { v(r, y, m); v(x, m, b); }
    if (j === "ㅍ") { const q = w > 4 ? 1 + (w > 6) : 0; v(x + q, y, b); v(r - q, y, b); }
    if (j === "ㅅ") roof(y);
    if (j === "ㅈ") roof(y + 1);
    if (j === "ㅊ" || j === "ㅎ") { const c = (w - 1) / 2; h(y, x + Math.floor(c) - (w > 5 && w % 2 ? 1 : 0), x + Math.ceil(c) + (w > 5 && w % 2 ? 1 : 0)); h(y + 1, x, r); j === "ㅊ" ? roof(y + 2) : ring(y + 2); }
    if (j === "ㅇ") ring(y);
  };
  const flat = MIX[jung] ? MIX[jung][0] : "ㅗㅛㅜㅠㅡ".includes(jung) ? jung : "", tall = MIX[jung] ? MIX[jung][1] : flat ? "" : jung;
  const dbl = tall && PAIR[cho] ? 1 : 0;   // 쌍자음 옆의 세로 모음은 한 칸 오른쪽으로
  if (tall) flat ? con(cho, 0, 0, 6 + dbl, jong ? 5 : 6) : con(cho, 0, jong ? 0 : 2, 6 + dbl, jong ? 6 : 8); else con(cho, 2, 0, 7, jong ? 5 : 6);
  if (flat) {
    const r = tall ? 6 : 10, stems = tall ? [3] : "ㅛㅠ".includes(flat) ? [3, 7] : [5], up = "ㅗㅛ".includes(flat), bar = jong ? 6 : up ? 10 : flat === "ㅡ" ? 9 : 8;
    h(bar, 0, r); if (flat !== "ㅡ") for (const x of stems) up ? v(x, jong ? 5 : 7, bar) : v(x, bar, jong ? 7 : 12);
  }
  if (tall) {
    const b = jong ? (flat ? 7 : 6) : 12, two = "ㅑㅒㅕㅖ".includes(tall), at = two ? (jong ? [2, 4] : [4, 8]) : [jong ? 3 : flat === "ㅜ" ? 10 : flat ? 4 : 6], d = dbl;
    if ("ㅏㅑ".includes(tall)) { v(8 + d, 0, b); for (const y of at) h(y, 9 + d, 10 + d); }
    if ("ㅓㅕ".includes(tall)) { v(10 + d, 0, b); for (const y of at) h(y, 8 + d, 9 + d); }
    if (tall === "ㅣ") v(9 + d, 0, b);
    if ("ㅐㅒ".includes(tall)) { v(8 + d, 0, b); v(10 + d, 0, b); for (const y of at) h(y, 9 + d, 9 + d); }
    if ("ㅔㅖ".includes(tall)) { v(8 + d, 0, b); v(10 + d, 0, b); for (const y of at) h(y, 7 + d, 7 + d); }
  }
  if (jong) con(jong, 1, 8, 9, 5);
  const g = { dots, w: 12 + dbl }; GLYPH.set(ch, g); return g;
}
const isKo = ch => ch >= "가" && ch <= "힣";
const advance = (ch, n) => isKo(ch) ? hangul(ch).w : ch === " " ? 3 * n : 4 * n;

// O는 tint로 바뀌는 색, .은 빈칸
const S = {
  person: ["...kkkkkk...","..kttttttk..",".kttttttttk.",".kffffffffk.",".kfkffffkfk.",".kffffffffk.","..kffffffk..","...kkkkkk...","..kOOOOOOk..",".kOOOOOOOOk.",".kfOOOOOOfk.","..kOOOOOOk..","..knnnnnnk..","..knnkknnk..","..knk..knk..","..kkk..kkk.."],
  person2:["...kkkkkk...","..kttttttk..",".kttttttttk.",".kffffffffk.",".kfkffffkfk.",".kffffffffk.","..kffffffk..","...kkkkkk...","..kOOOOOOk..",".kOOOOOOOOk.",".kfOOOOOOfk.","..kOOOOOOk..","..knnnnnnk..","...knnnnk...","...kknnk....","....kkkk...."],
  slime:  [".....kkkk.....","...kkOOOOkk...","..kOOOOOOOOk..",".kOwwOOOOOOOk.",".kOwOOOOOOOOk.","kOOOkOOOOkOOOk","kOOOkOOOOkOOOk","kOOOOOOOOOOOOk",".kOOOOkkOOOOk.","..kkkkkkkkkk.."],
  robot:  ["......kk......","......rk......","..kkkkkkkkkk..",".kssssssssssk.",".kskkkkkkkksk.",".kskckkkkcksk.",".kskckkkkcksk.",".kskkkkkkkksk.",".kssssssssssk.","..kkkkkkkkkk..","..kOOOOOOOOk..",".skOOOOOOOOks.",".skOOOOOOOOks.","..kkkkkkkkkk..","...kk....kk..."],
  duck:   ["...kkkk.........","..kyyyyk........",".kyykyyyk.......","ookyyyyyk.......",".okyyyyyk....kk.","...kyyyk....kyk.","...kyyyykkkkyyk.","..kyyyyyyyyyyyk.","..kyyyyyooyyyyk.","..kyyyyoooyyyk..","...kyyyyyyyyk...","....kkkkkkkk....","......o..o......"],
  tree:   ["......kkkk......","....kkggggkk....","...kggggggggk...","..kggllggggggk..",".kgglggggggggk..",".kggggggggggggk.",".kggggggggggggk.","..kggggggggggk..","...kkggttggkk...",".....kkttkk.....","......kttk......","......kttk......",".....kttttk.....",".....kkkkkk....."],
  hammer: ["..kkkkkkkk..",".ksssssssdk.",".ksssssssdk.",".ksssssssdk.","..kkkttkkk..","....kttk....","....kttk....","....kttk....","....kttk....","....kttk....","....kkkk...."],
  axe:    ["...kkkk.kk..","..kssssktk..",".kssssskttk.",".kssssskttk.","..kssskkttk.","...kkk.kttk.",".......kttk.",".......kttk.",".......kttk.",".......kkkk."],
  flag:   ["kk..........","ktkkkkk.....","ktkOOOOkkk..","ktkOOOOOOOk.","ktkOOOOOOOk.","ktkOOOOkkk..","ktkkkkk.....","ktk.........","ktk.........","ktk.........","ktk.........","kkk........."],
  chest:  [".kkkkkkkkkkkk.","kttttttttttttk","kttttttttttttk","kkkkkkyykkkkkk","kttttkyykttttk","kttttkkkkttttk","kttttttttttttk","kttttttttttttk","kkkkkkkkkkkkkk"],
  ship:   ["kk..........","kOk.........","kOOkkkk.....","kOOOOOOkkk..","kOOOccOOOOk.","kOOOccOOOOOk","kOOOOOOOOOk.","kOOOOOOkkk..","kOOkkkk.....","kOk.........","kk.........."],
  server: ["kkkkkkkkkkkkkk","kddddddddddddk","kdgdodssssssdk","kddddddddddddk","kkkkkkkkkkkkkk","kddddddddddddk","kdgdodssssssdk","kddddddddddddk","kkkkkkkkkkkkkk","kddddddddddddk","kdgdodssssssdk","kddddddddddddk","kkkkkkkkkkkkkk"],
  pc:     ["kkkkkkkkkkkkkkkk","kssssssssssssssk","kskkkkkkkkkkkksk","kskOOOOOOOOOOksk","kskOOOOOOOOOOksk","kskOOOOOOOOOOksk","kskOOOOOOOOOOksk","kskkkkkkkkkkkksk","kssssssssssssssk","kkkkkkkkkkkkkkkk","......kssk......","....kkkkkkkk...."],
  phone:  [".kkkkkkkk.","kddddddddk","kdkkkkkkdk","kdOOOOOOdk","kdOOOOOOdk","kdOOOOOOdk","kdOOOOOOdk","kdOOOOOOdk","kdOOOOOOdk","kddddddddk","kdddkkdddk",".kkkkkkkk."],
  speaker:["kkkkkkkkkkkkkk","kddddddddddddk","kdddddkkdddddk","kddddkwwkddddk","kddddkwwkddddk","kdddddkkdddddk","kddddddddddddk","kddddkkkkddddk","kdddksssskdddk","kddkskkkkskddk","kddkskddkskddk","kddkskddkskddk","kddkskkkkskddk","kdddksssskdddk","kddddkkkkddddk","kddddddddddddk","kkkkkkkkkkkkkk"],
  mail:   ["kkkkkkkkkkkk","kwkwwwwwwkwk","kwwkwwwwkwwk","kwwwkwwkwwwk","kwwwwkkwwwwk","kwwwwwwwwwwk","kwwwwwwwwwwk","kkkkkkkkkkkk"],
  clock:  ["....kkkkk....","..kkwwwwwkk..",".kwwwwkwwwwk.",".kwwwwkwwwwk.","kwwwwwkwwwwwk","kwwwwwkwwwwwk","kwwwwwkkkkwwk","kwwwwwwwwwwwk","kwwwwwwwwwwwk",".kwwwwwwwwwk.",".kwwwwwwwwwk.","..kkwwwwwkk..","....kkkkk...."],
  note:   ["....kkkkkk","....kOOOOk","....kkkkkk","....kk...k","....kk...k","....kk...k",".kkkkk.kkk","kOOOkkkOOk","kOOOkkkOOk",".kkk..kkk."],
  heart:  [".kkk...kkk.","krrrk.krrrk","krmrrkrrrrk","krmrrrrrrrk","krrrrrrrrrk",".krrrrrrrk.","..krrrrrk..","...krrrk...","....krk....",".....k....."],
  star:   [".....k.....","....kyk....","....kyk....","kkkkyyykkkk",".kyyyyyyyk.","..kyyyyyk..","..kyyyyyk..",".kyyykyyyk.",".kykk.kkyk.",".kk.....kk."],
  coin:   ["..kkkkk..",".kyyyyyk.","kywyyooyk","kywyyooyk","kyyyyooyk","kyyyyooyk","kyyyoooyk",".kyyyyyk.","..kkkkk.."],
  key:    ["..kkkk........",".kyyyyk.......","kyykkyykkkkkkk","kyk..kyyyyyyyk","kyykkyykkykkyk",".kyyyyk.kk.kk.","..kkkk........"],
  lock:   ["...kkkkkk...","..kssssssk..","..ksk..ksk..","..ksk..ksk..",".kkkkkkkkkk.",".kOOOOOOOOk.",".kOOOkkOOOk.",".kOOOkkOOOk.",".kOOOOOOOOk.",".kkkkkkkkkk."],
  shield: ["kkkkkkkkkkk","kOOOOOwwwwk","kOOOOOwwwwk","kOOOOOwwwwk","kOOOOOwwwwk",".kOOOOwwwk.",".kOOOOwwwk.","..kOOOwwk..","...kOOwk...","....kkk...."],
  bomb:   ["........oy.",".......k.o.","......k....","...kkkkk...","..knnnnnk..",".knwnnnnnk.",".knwnnnnnk.",".knnnnnnnk.",".knnnnnnnk.","..knnnnnk..","...kkkkk..."],
  bug:    ["k..k...k..k",".k.kkkkk.k.","..kkrrrkk..",".krrrkrrrk.","kkrkrkrkrkk",".krrrkrrrk.","kkrkrkrkrkk",".krrrkrrrk.","k.krrkrrk.k","...kkkkk..."],
  check:  [".........kk","........kgk",".......kggk","kk....kggk.","kgk..kggk..","kggkkggk...",".kggggk....","..kggk.....","...kk......"],
  cross:  ["kk.....kk","krk...krk","krrk.krrk",".krrkrrk.","..krrrk..",".krrkrrk.","krrk.krrk","krk...krk","kk.....kk"],
  hand:   ["...kk.......","..kwwk......","..kwwk......","..kwwk......","..kwwkkk....","..kwwkwwkk..","kkkwwkwwkwk.","kwwwwwwwwwwk","kwwwwwwwwwwk",".kwwwwwwwwwk",".kwwwwwwwwwk","..kwwwwwwwk.","..kkkkkkkkk."],
  gear:   ["....kkk....",".kk.ksk.kk.","ksskssskssk",".ksssssssk.",".ksskkkssk.","ksskkwkkssk",".ksskkkssk.",".ksssssssk.","ksskssskssk",".kk.ksk.kk.","....kkk...."],
  cloud:  [".....kkkk.......","...kkwwwwkkk....","..kwwwwwwwwwkk..",".kwwwwwwwwwwwwk.","kwwwwwwwwwwwwwwk","kwwwwwwwwwwwwwwk",".kkkkkkkkkkkkkk."],
  fire:   ["....k......","...kok.....","...kook.k..","..kooookok.",".koooyoook.",".kooyyyook.","kooyywyyook","kooywwwyook",".kooywwyok.","..kkooookk.","....kkkk..."],
  eye:    ["....kkkkkk....","..kkwwwwwwkk..",".kwwwOOOOwwwk.","kwwwOOkkOOwwwk","kwwwOOkkOOwwwk",".kwwwOOOOwwwk.","..kkwwwwwwkk..","....kkkkkk...."],
  glass:  ["...kkkk.....","..kcccck....",".kcwcccck...",".kcccccck...",".kcccccck...","..kcccckk...","...kkkkttk..",".......kttk.","........kttk",".........kk."],
};

class Stage {
  constructor() { this.px = new Uint8Array(W * H); }
  put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) this.px[y * W + x] = c; }
  bg(c) { this.px.fill(color(c)); }
  rect(x, y, w, h, c) { const v = color(c); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, v); }
  box(x, y, w, h, fill, line = "k") { this.rect(x, y, w, h, line); if (fill) this.rect(x + 1, y + 1, w - 2, h - 2, fill); }
  frame(x, y, w, h, c = "k", n = 1) { this.rect(x, y, w, n, c); this.rect(x, y + h - n, w, n, c); this.rect(x, y, n, h, c); this.rect(x + w - n, y, n, h, c); }
  circle(cx, cy, r, fill, line) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j);
      if (d <= r + .3) { const edge = line && d > r - .8; const c = edge ? line : fill; if (c) this.put(cx + i, cy + j, color(c)); }
    }
  }
  line(x1, y1, x2, y2, c, n = 1) { const v = color(c), k = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))); for (let i = 0; i <= k; i++) { const x = x1 + (x2 - x1) * i / k, y = y1 + (y2 - y1) * i / k; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) this.put(x + a - (n >> 1), y + b - (n >> 1), v); } }
  arrow(x1, y1, x2, y2, c, n = 2) { this.line(x1, y1, x2, y2, c, n); const a = Math.atan2(y2 - y1, x2 - x1); for (const d of [2.5, -2.5]) this.line(x2, y2, x2 + Math.cos(a + d) * 5, y2 + Math.sin(a + d) * 5, c, n); }
  text(str, x, y, c = "k", n = 2) {
    const v = color(c); x = Math.round(x); y = Math.round(y);
    for (const ch of String(str).toUpperCase()) {
      if (isKo(ch)) { const g = hangul(ch); for (const [i, j] of g.dots) this.put(x + i, y + j - 1, v); x += g.w; continue; }
      const g = FONT[ch]; if (!g) throw new Error(`쓸 수 없는 글자 "${ch}" (한글, 영문, 숫자, 기호 일부만)`);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j] >> (2 - i) & 1) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) this.put(x + i * n + a, y + j * n + b, v);
      x += advance(ch, n); }
  }
  textWidth(str, n = 2) { let w = 0; for (const ch of String(str).toUpperCase()) w += advance(ch, n); return w - 1; }
  say(str, c = "w", back = "k") { const w = this.textWidth(str); if (w > W - 6) throw new Error(`설명 띠 글이 너무 긺: "${str}"`); this.rect(0, 95, W, 17, back); this.text(str, (W - w) / 2, 98, c); this.said = true; }
  label(str, cx, y, c = "k", back = null) { const w = this.textWidth(str), x = Math.round(cx - w / 2); if (back) this.box(x - 3, y - 3, w + 6, 17, back); this.text(str, x, y, c); }
  spr(name, x, y, { tint = "o", flip = false, scale = 1, ghost = null } = {}) {
    const rows = Array.isArray(name) ? name : S[name]; if (!rows) throw new Error(`없는 그림 "${name}"`);
    x = Math.round(x); y = Math.round(y);
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { let c = r[flip ? r.length - 1 - i : i]; if (c === ".") continue; if (c === "O") c = tint; if (ghost) c = ghost; const v = color(c); for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) this.put(x + i * scale + a, y + j * scale + b, v); } });
  }
  size(name) { return [S[name][0].length, S[name].length]; }
  walk(x, y, t, o) { this.spr(Math.floor(t * 6) % 2 ? "person2" : "person", x, y, o); }
  burst(cx, cy, p, c = "y") { if (p <= 0 || p >= 1) return; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 4 + p * 14; this.rect(cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r - 1, p < .6 ? 3 : 2, p < .6 ? 3 : 2, c); } }
  bubble(x, y, w, h, tail = "left") { this.box(x, y, w, h, "w"); const tx = tail === "left" ? x + 4 : x + w - 8; this.rect(tx, y + h - 1, 4, 1, "w"); this.rect(tx, y + h, 1, 2, "k"); this.rect(tx + 1, y + h, 2, 1, "w"); this.rect(tx + 3, y + h, 1, 1, "k"); this.rect(tx + 1, y + h + 1, 2, 1, "k"); }
  seg(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  ease(x) { return x * x * (3 - 2 * x); }
  mix(a, b, x) { return a + (b - a) * x; }
  on(t, a, b) { return t >= a && t < b; }
  blink(t, n = 4) { return Math.floor(t * n) % 2 === 0; }
}

/* ---------- PNG ---------- */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; }, u16 = n => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const chunk = (type, data) => { const td = Buffer.concat([Buffer.from(type, "latin1"), data]); return Buffer.concat([u32(data.length), td, u32(crc(td))]); };
const HEAD = (w, h) => [Buffer.from([137,80,78,71,13,10,26,10]), chunk("IHDR", Buffer.concat([u32(w), u32(h), Buffer.from([8, 3, 0, 0, 0])])), chunk("PLTE", Buffer.from(KEYS.map(k => COLORS[k]).join(""), "hex"))];
function pack(px, stride, x, y, w, h, up) {   // up배로 키운 줄들. 같은 줄이 이어지면 '윗줄과 같음'으로 적어 작게 만듭니다.
  const out = Buffer.alloc((w * up + 1) * h * up); let o = 0;
  for (let j = 0; j < h; j++) for (let r = 0; r < up; r++) { if (r) { out[o] = 2; o += w * up + 1; continue; } out[o++] = 0; for (let i = 0; i < w; i++) { out.fill(px[(y + j) * stride + x + i], o, o + up); o += up; } }
  return zlib.deflateSync(out, { level: 9 });
}
function apng(frames) {
  const list = []; let last = null;
  for (const f of frames) {
    if (last && Buffer.compare(last, f) === 0) { list[list.length - 1].n++; continue; }
    let x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1;
    if (last) { x0 = W; y0 = H; x1 = y1 = -1; for (let i = 0; i < f.length; i++) if (f[i] !== last[i]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    list.push({ f, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, n: 1 }); last = f;
  }
  let seq = 0; const out = [...HEAD(W * UP, H * UP), chunk("acTL", Buffer.concat([u32(list.length), u32(0)]))];
  list.forEach((p, i) => {
    out.push(chunk("fcTL", Buffer.concat([u32(seq++), u32(p.w * UP), u32(p.h * UP), u32(p.x * UP), u32(p.y * UP), u16(p.n), u16(FPS), Buffer.from([0, 0])])));
    const d = pack(p.f, W, p.x, p.y, p.w, p.h, UP);
    out.push(i ? chunk("fdAT", Buffer.concat([u32(seq++), d])) : chunk("IDAT", d));
  });
  return { png: Buffer.concat([...out, chunk("IEND", Buffer.alloc(0))]), count: list.length };
}
function render(scene) {
  const n = Math.round(scene.sec * FPS), frames = [];
  for (let i = 0; i < n; i++) { const s = new Stage(); s.bg("w"); scene.draw(s, i / FPS); if (!s.said) throw new Error(`${(i / FPS).toFixed(1)}초에 설명 띠(s.say)가 없음`); frames.push(Buffer.from(s.px)); }
  return frames;
}

function sheetOf(rows) {   // 한 줄에 그림 하나, 왼쪽부터 시간 순서로 8장면을 4장씩 두 줄로
  const gap = 4, two = rows[0].length >= 8 ? 2 : 1, w = (W + gap) * 4, h = (H + gap) * two * rows.length, px = new Uint8Array(w * h).fill(IDX.r);
  rows.forEach((fr, r) => { const many = Math.min(8, fr.length); for (let i = 0; i < many; i++) { const f = fr[Math.floor(fr.length * (i + .5) / many)], ox = (i % 4) * (W + gap), oy = (r * two + (i >> 2)) * (H + gap); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px[(oy + y) * w + ox + x] = f[y * W + x]; } });
  return Buffer.concat([...HEAD(w * 2, h * 2), chunk("IDAT", pack(px, w, 0, 0, w, h, 2)), chunk("IEND", Buffer.alloc(0))]);
}

if (require.main === module) {
  if (process.argv[2] === "--list") {
    const pages = [], names = Object.keys(S);
    for (let i = 0; i < names.length; i += 12) { const s = new Stage(); s.bg("b"); names.slice(i, i + 12).forEach((n, j) => { const x = (j % 4) * 40 + 4, y = Math.floor(j / 4) * 37 + 4; s.spr(n, x, y, { scale: S[n].length > 13 || S[n][0].length > 14 ? 1 : 2 }); s.text(n, x, y + 27, "k", 1); }); pages.push(Buffer.from(s.px)); }
    fs.writeFileSync(process.argv[3], sheetOf([pages])); console.log(names.join(" ")); process.exit(0);
  }
  const [day, ...opt] = process.argv.slice(2), root = path.join(__dirname, ".."), get = k => opt.includes(k) ? opt[opt.indexOf(k) + 1] : null;
  if (!/^\d{4}-\d\d-\d\d$/.test(day || "")) { console.error("쓰는 법: node tools/dot.js YYYY-MM-DD [--sheet 파일.png] [--only 이름]"); process.exit(1); }
  const scenes = require(path.join(root, "dots", `${day}.js`)), dir = path.join(root, "dots", day), only = get("--only"), rows = []; let bad = 0;
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, sc] of Object.entries(scenes)) {
    if (only && name !== only) continue;
    try {
      if (sc.sec < 4 || sc.sec > 12) throw new Error("sec은 4~12초");
      if (!/^[a-z0-9-]+$/.test(name)) throw new Error("이름은 영문 소문자, 숫자, - 만");
      const fr = render(sc), { png, count } = apng(fr);
      fs.writeFileSync(path.join(dir, `${name}.png`), png); rows.push(fr);
      console.log(`${name}: ${sc.sec}초, ${count}장면, ${(png.length / 1024).toFixed(1)}KB`);
    } catch (e) { bad++; console.error(`${name}: ${e.message}`); }
  }
  const sheet = get("--sheet");
  for (let i = 0; sheet && i < rows.length; i += 3) { const f = sheet.replace(/(\.png)?$/, `-${i / 3 + 1}.png`); fs.writeFileSync(f, sheetOf(rows.slice(i, i + 3))); console.log(`확인용 그림: ${f}`); }
  process.exit(bad ? 1 : 0);
}
module.exports = { S, Stage, render, apng, sheetOf, W, H };
