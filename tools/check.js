// 올리기 전 검사: node tools/check.js [YYYY-MM-DD]
// 날짜를 주면 news.js와 terms.js의 맨 앞 항목이 그 날짜인지도 확인합니다. 문제가 있으면 이유를 적고 1로 끝납니다.
global.window = {};
const path = require("path"), root = path.join(__dirname, "..");
const bad = [];
for (const f of ["news.js", "terms.js"]) {
  try { require(path.join(root, "data", f)); } catch (e) { bad.push(`${f}: 문법 오류 - ${e.message}`); }
}
const NEWS = window.NEWS || [], TERMS = window.TERMS || [], want = process.argv[2];
const DATE = /^\d{4}-\d\d-\d\d$/, CATS = ["design","code","art","sound","ui","net","ai","math","security","ship"];
const PROJ = ["model","product","dev","research","industry","video"];
const str = v => typeof v === "string" && v.trim().length > 0;
const tags = (v, ok) => (JSON.stringify(v).match(/<[^>]*>/g) || []).filter(t => !ok.includes(t));

for (const [name, list] of [["news.js", NEWS], ["terms.js", TERMS]]) {
  if (!Array.isArray(list) || !list.length) { bad.push(`${name}: 비어 있음`); continue; }
  const ds = list.map(d => d.date);
  ds.forEach(d => { if (!DATE.test(d)) bad.push(`${name}: 날짜 모양이 아님 ${d}`); });
  if (new Set(ds).size !== ds.length) bad.push(`${name}: 같은 날짜가 두 번 있음`);
  if (ds.some((d, i) => i && d > ds[i-1])) bad.push(`${name}: 최신 날짜가 맨 앞이 아님`);
  if (want && ds[0] !== want) bad.push(`${name}: 맨 앞 날짜가 ${want}이 아니라 ${ds[0]}`);
}

const day = NEWS[0];
if (day) {
  if (!str(day.lead)) bad.push("news.js: lead 없음");
  if (tags(day, ["<b>","</b>","<mark>","</mark>"]).length) bad.push(`news.js: 쓸 수 없는 태그 ${tags(day, ["<b>","</b>","<mark>","</mark>"])}`);
  for (const n of [...(day.top || []), ...(day.items || [])]) {
    const at = `news.js "${n.title}"`;
    if (!PROJ.includes(n.project)) bad.push(`${at}: project 값 ${n.project}`);
    if (!str(n.title) || !Array.isArray(n.body) || !n.body.length) bad.push(`${at}: title 또는 body 없음`);
    if (!["official","cross"].includes(n.verify?.level)) bad.push(`${at}: verify.level은 official 또는 cross`);
    if (!n.sources?.length || n.sources.some(s => !/^https:\/\//.test(s.url) || !str(s.name))) bad.push(`${at}: 출처 없음 또는 https 아님`);
  }
}

const key = s => String(s).replace(/[\s·]/g, "").toLowerCase(), seen = new Map();
for (const d of [...TERMS].reverse()) for (const t of d.terms || []) {
  const k = key(t.t);
  if (seen.has(k)) bad.push(`terms.js: "${t.t}"가 ${seen.get(k)}와 ${d.date}에 두 번 나옴`);
  seen.set(k, d.date);
}
const first = TERMS[0];
if (first) {
  if (first.terms?.length !== 10) bad.push(`terms.js: 용어가 10개가 아니라 ${first.terms?.length}개`);
  if (new Set((first.terms || []).map(t => t.cat)).size !== 10) bad.push("terms.js: 열 분야에서 하나씩이 아님");
  if (tags(first, ["<b>","</b>"]).length) bad.push(`terms.js: 쓸 수 없는 태그 ${tags(first, ["<b>","</b>"])}`);
  for (const t of first.terms || []) {
    const at = `terms.js "${t.t}"`;
    if (!CATS.includes(t.cat)) bad.push(`${at}: cat 값 ${t.cat}`);
    for (const f of ["t","e","short","why","example","tryit"]) if (!str(t[f])) bad.push(`${at}: ${f} 없음`);
    if (str(t.short) && t.short.length > 60) bad.push(`${at}: short가 너무 긺(${t.short.length}자, 60자 이내)`);
    if (!Array.isArray(t.what) || t.what.length < 2 || t.what.join("").length < 160) bad.push(`${at}: what은 2문단 이상, 모두 160자 이상`);
    if (!Array.isArray(t.related) || t.related.length < 2) bad.push(`${at}: related는 2개 이상`);
  }
}
if (bad.length) { console.error("고칠 곳:\n- " + bad.join("\n- ")); process.exit(1); }
console.log(`통과: 소식 ${NEWS.length}일(맨 앞 ${NEWS[0].date}), 용어 ${TERMS.length}일(맨 앞 ${TERMS[0].date})`);
