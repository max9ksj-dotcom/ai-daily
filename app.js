// data/terms.js(용어)와 data/news.js(AI 이슈)를 날짜별로 읽기 좋게 그립니다.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// 글에는 <b>와 <mark>만 살리고, 나머지는 글자 그대로 보여 줍니다.
const rich = s => esc(s).replace(/&#60;(\/?)(b|mark)&#62;/g, "<$1$2>");
const paras = list => (list || []).map(p => `<p>${rich(p)}</p>`).join("");

const WEEK = ["일","월","화","수","목","금","토"];
const isoOf = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const dateOf = iso => { const [y,m,d] = iso.split("-").map(Number); return new Date(y, m-1, d); };
const today = () => isoOf(new Date());
const before = iso => { const d = dateOf(iso); d.setDate(d.getDate()-1); return isoOf(d); };
const short = iso => { const d = dateOf(iso); return `${d.getMonth()+1}월 ${d.getDate()}일`; };
const long = iso => `${short(iso)} ${WEEK[dateOf(iso).getDay()]}요일`;

const CAT = { design:"게임 기획", code:"프로그래밍", art:"그래픽", sound:"소리와 음악", ui:"화면과 조작", net:"네트워크", ai:"인공지능", math:"수학과 데이터", security:"보안", ship:"제작과 출시" };
const PROJ = { model:"새 모델", product:"제품과 기능", dev:"개발 도구", research:"연구와 논문", industry:"업계와 정책", video:"영상",
  tool:"개발 도구", blade:"BladeArena", beacon:"Beacon Beat", format:"서식 퍼즐", mung:"멍때리는 방" };   // 뒷줄은 11/20~21 예전 분류
const CHECK = { official:"공식 발표로 확인했어요.", cross:"여러 매체로 확인했어요.", single:"출처가 한 곳뿐이에요." };

const sorted = list => (list || []).filter(d => /^\d{4}-\d\d-\d\d$/.test(d.date)).sort((a,b) => b.date.localeCompare(a.date));
const news = () => sorted(window.NEWS), terms = () => sorted(window.TERMS);
// 12월 30일부터는 아침에 '전날' 이슈를 올립니다. 그 전에는 그날 밤에 그날 소식을 올렸습니다.
const issueDay = d => d.date >= "2026-12-30" ? before(d.date) : d.date;
const stories = d => [...(d.top || []), ...(d.items || [])];

/* ---------- 질문 칸 (대답 창은 ask.js) ---------- */
const plain = s => String(s ?? "").replace(/<[^>]*>/g, "");
const topics = new Map();   // 질문 창에 함께 넘길 글
const CHIPS = { t: ["더 쉽게 설명해 줘", "예를 더 들어 줘", "직접 해 보려면?"], n: ["더 쉽게 설명해 줘", "왜 중요해?", "나는 뭘 해 보면 좋아?"] };
const askBox = (kind, key, title, text) => { topics.set(key, { title, text, chips: CHIPS[kind] });
  return `<form class="askbox" data-topic="${esc(key)}"><div><input name="q" maxlength="1000" enterkeyhint="send" autocomplete="off" aria-label="${esc(title)}에 대해 질문하기" placeholder="더 궁금한 점을 적어 주세요"><button>질문</button></div>
    <div class="chips">${CHIPS[kind].map(q => `<button type="button" data-q="${q}">${q}</button>`).join("")}</div></form>`; };
const termText = t => `용어: ${t.t} (${t.e})\n한 줄 설명: ${plain(t.short)}\n설명: ${(t.desc || []).map(plain).join(" ")}`;
const newsText = (n, date) => [`AI 이슈 (${long(issueDay({ date }))}): ${plain(n.title)}`, n.first, ...(n.body || []), n.caution && `주의할 점: ${n.caution}`, n.use && `써먹기: ${n.use}`].filter(Boolean).map(plain).join("\n");
const todayText = () => { const t = terms()[0], n = news()[0];
  return [t && `${long(t.date)} 용어\n` + t.terms.map((x, i) => `${i + 1}. ${x.t} (${x.e}): ${plain(x.short)}`).join("\n"), n && `${long(issueDay(n))} AI 이슈\n` + (stories(n).map((x, i) => `${i + 1}. ${plain(x.title)}: ${plain(x.first || x.body?.[0])}`).join("\n") || "없음")].filter(Boolean).join("\n\n"); };
window.Daily = { topics, today: todayText, esc };

/* ---------- 펼치는 줄 ---------- */
const OPEN = '<i class="open" aria-hidden="true"></i>';
// 용어는 움직이는 도트 그림이 주인공이고, 글은 그 아래 붙는 보충 설명입니다.
const termRow = (t, date) => `<details class="term"><summary><span class="cat">${CAT[t.cat] || ""}</span><h4>${esc(t.t)} <small lang="en">${esc(t.e)}</small></h4><span class="short">${rich(t.short)}</span>${OPEN}</summary>
  <div class="more">
    ${/^[a-z0-9-]+$/.test(t.dot || "") ? `<img class="dot" src="dots/${date}/${t.dot}.png" width="640" height="448" loading="lazy" alt="${esc(t.t)}: 움직이는 도트 그림. ${esc(String(t.short).replace(/<[^>]*>/g, ""))}">` : ""}
    <p class="desc">${(t.desc || []).map(rich).join(" ")}</p>
    ${askBox("t", `t:${date}:${t.t}`, t.t, termText(t))}
  </div></details>`;
const newsRow = (n, date) => `<details><summary><span class="cat">${PROJ[n.project] || ""}</span><h4>${rich(n.title)}</h4>${OPEN}</summary>
  <div class="more">${n.first ? `<p><b>${rich(n.first)}</b></p>` : ""}${paras(n.body)}
    ${n.caution ? `<h5>주의할 점</h5><p>${rich(n.caution)}</p>` : ""}
    ${n.use ? `<div class="tip"><h5>이렇게 써먹기</h5><p>${rich(n.use)}</p></div>` : ""}
    ${n.verify ? `<p class="ok">${CHECK[n.verify.level] || CHECK.single} ${rich(n.verify.note)}</p>` : ""}
    <ul class="src">${(n.sources || []).filter(s => /^https?:\/\//.test(s.url)).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} 원문</a></li>`).join("")}</ul>
    ${askBox("n", `n:${date}:${n.title}`, plain(n.title), newsText(n, date))}
  </div></details>`;
const head = (title, many) => `<div class="head"><h3>${title}</h3>${many ? `<button class="all" aria-expanded="false">모두 펼치기</button>` : ""}</div>`;

function termsHTML(d){
  return d?.terms?.length ? `<section id="s-terms">${head(`${d.date === today() ? "오늘의" : short(d.date)} 용어 ${d.terms.length}개`, true)}${d.terms.map(t => termRow(t, d.date)).join("")}</section>` : "";
}
function newsHTML(d){
  if (!d) return "";
  const list = stories(d), day = issueDay(d);
  return `<section id="s-news">${head(`${day === before(today()) ? "어제의" : day === today() ? "오늘의" : short(day)} AI 이슈`, list.length > 1)}
    ${d.lead ? `<p class="lead">${rich(d.lead)}</p>` : ""}${list.map(n => newsRow(n, d.date)).join("") || `<p class="empty">확인을 통과한 새 이슈가 없었어요.</p>`}</section>`;
}
const jump = (t, n) => `<div class="jump">${t?.terms?.length ? `<a href="#s-terms" data-go="s-terms">용어 ${t.terms.length}개</a>` : ""}${n ? `<a href="#s-news" data-go="s-news">AI 이슈 ${stories(n).length}개</a>` : ""}${inApp ? "" : `<a href="#app">앱 내려받기</a>`}</div>`;

/* ---------- 앱 내려받기 (앱 안에서는 보이지 않음) ---------- */
const inApp = / DailyApp\//.test(navigator.userAgent);
const FILES = "https://github.com/max9ksj-dotcom/ai-daily/releases/latest/download/";
function drawApp(){
  const android = `<section><div class="head"><h3>안드로이드 휴대폰</h3></div>
    <a class="get" href="${FILES}daily-android.apk">안드로이드 앱 내려받기</a>
    <ol class="steps"><li>내려받은 파일(daily-android.apk)을 열어요.</li><li>'출처를 알 수 없는 앱' 안내가 나오면 설정에서 허용해요.</li><li>설치한 뒤 앱을 한 번 열고 알림을 허용해요. 매일 아침 7시에 알림이 와요.</li></ol></section>`;
  const windows = `<section><div class="head"><h3>윈도우 컴퓨터</h3></div>
    <a class="get" href="${FILES}daily-windows-setup.exe">윈도우 앱 내려받기</a>
    <ol class="steps"><li>내려받은 파일(daily-windows-setup.exe)을 열어요.</li><li>파란 'PC 보호' 창이 나오면 '추가 정보'를 누르고 '실행'을 골라요. 개인이 만든 앱이라 나오는 안내예요.</li><li>바탕 화면의 '나만의 데일리'로 열어요.</li></ol></section>`;
  const ios = `<section><div class="head"><h3>아이폰</h3></div><p class="lead">아이폰은 App Store에 있는 앱만 설치할 수 있어요. 대신 사파리에서 공유 버튼을 누르고 '홈 화면에 추가'를 골라 주세요.</p></section>`;
  const ua = navigator.userAgent, list = /iPhone|iPad/.test(ua) ? [ios, android, windows] : /Android/.test(ua) ? [android, windows, ios] : [windows, android, ios];
  $("view").innerHTML = `<a class="back" href="#today">오늘로 돌아가기</a><h2 class="date">앱 내려받기</h2>${list.join("")}`;
}

/* ---------- 오늘 / 하루 / 지난 날 ---------- */
function drawToday(){
  const t = terms()[0], n = news()[0], now = today();
  $("view").innerHTML = `<h2 class="date">${long(now)}</h2>
    ${!t || t.date < now ? `<p class="note">${new Date().getHours() < 8 ? "오늘 것은 아침 7시에 올라와요. 그 전까지 마지막 것을 보여 드려요." : "오늘 것이 아직 올라오지 않아서 마지막 것을 보여 드려요."}</p>` : ""}
    ${jump(t, n)}${termsHTML(t)}${newsHTML(n)}`;
}
function drawDay(iso){
  const t = terms().find(d => d.date === iso), n = news().find(d => d.date === iso);
  $("view").innerHTML = `<a class="back" href="#past">지난 날 목록</a><h2 class="date">${long(iso)}</h2>` + (t || n ? jump(t, n) + termsHTML(t) + newsHTML(n) : `<p class="empty">이날 올라온 것이 없어요.</p>`);
}
function drawPast(){
  const q = $("q").value.trim().toLowerCase(), sq = q.replace(/\s/g, "");
  if (!q) {
    const T = new Map(terms().map(d => [d.date, d])), M = new Map(news().map(d => [d.date, d]));
    const days = [...new Set([...T.keys(), ...M.keys()])].sort().reverse();
    $("list").innerHTML = `<ul class="days">${days.map(iso => { const t = T.get(iso), n = M.get(iso);
      return `<li><a href="#d-${iso}"><b>${long(iso)}</b><span>${n?.lead ? esc(n.lead.replace(/<[^>]*>/g, "")) : t ? t.terms.slice(0, 4).map(x => esc(x.t)).join(", ") + " 등" : ""}</span><small>${[t && `용어 ${t.terms.length}개`, n && `AI 이슈 ${stories(n).length}개`].filter(Boolean).join(", ")}</small></a></li>`; }).join("")}</ul>`;
    return;
  }
  const hit = (...s) => s.some(x => { const v = String(x ?? "").toLowerCase(); return v.includes(q) || v.replace(/\s/g, "").includes(sq); });
  const ts = terms().flatMap(d => d.terms.map(t => ({ ...t, date: d.date }))).filter(t => hit(t.t, t.e, t.short)).slice(0, 30);
  const ns = news().flatMap(d => stories(d).map(n => ({ ...n, date: d.date }))).filter(n => hit(n.title, n.first, (n.body || []).join(" "))).slice(0, 30);
  $("list").innerHTML = (ts.length ? `<section>${head(`용어 ${ts.length}개`)}${ts.map(t => termRow(t, t.date)).join("")}</section>` : "")
    + (ns.length ? `<section>${head(`AI 이슈 ${ns.length}개`)}${ns.map(n => newsRow(n, n.date)).join("")}</section>` : "")
    || `<p class="empty">찾는 말이 없어요. 다른 말로 찾아 보세요.</p>`;
}

function route(){
  const h = location.hash.slice(1), past = h === "past", day = /^d-\d{4}-\d\d-\d\d$/.test(h) ? h.slice(2) : null;
  $("view").hidden = past; $("past").hidden = !past;
  for (const [id, on] of [["nav-today", !past && !day && h !== "app"], ["nav-past", past || !!day]]) on ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
  past ? drawPast() : day ? drawDay(day) : h === "app" ? drawApp() : drawToday();
  scrollTo(0, 0);
}
document.addEventListener("click", e => {
  const go = e.target.closest("[data-go]"), all = e.target.closest(".all");
  if (go) { e.preventDefault(); $(go.dataset.go).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  if (all) {
    const open = all.getAttribute("aria-expanded") !== "true";
    for (const d of all.closest("section").querySelectorAll("details")) d.open = open;
    all.setAttribute("aria-expanded", open); all.textContent = open ? "모두 접기" : "모두 펼치기";
  }
});
// 용어 하나를 펼치면 그림 전체가 화면에 들어오게 맞춥니다. ('모두 펼치기'일 때는 움직이지 않음)
let tapped = 0;
document.addEventListener("click", e => { if (e.target.closest(".term > summary")) tapped = Date.now(); }, true);
document.addEventListener("toggle", e => {
  if (!e.target.open || !e.target.matches(".term") || Date.now() - tapped > 500) return;
  e.target.querySelector(".dot")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}, true);
$("q").addEventListener("input", drawPast);

/* ---------- 새로 올라온 것 확인 ---------- */
let checked = Date.now(), openedOn = today();
const stamp = () => `${news()[0]?.date} ${terms()[0]?.date} ${news()[0]?.lead}`;
function check(){
  checked = Date.now();
  const was = stamp(), had = { NEWS: window.NEWS, TERMS: window.TERMS }; let left = 2;
  const done = s => {
    s.remove(); if (--left) return;
    for (const k in had) if (newest(window[k]) < newest(had[k])) window[k] = had[k];   // 저장소에서 읽어 둔 새것을 사이트의 옛것으로 되돌리지 않습니다.
    if (was !== stamp()) route();
    direct();
  };
  for (const f of ["news", "terms"]) { const s = document.createElement("script"); s.src = `data/${f}.js?t=${checked}`; s.onload = s.onerror = () => done(s); document.head.append(s); }
}

/* ---------- 사이트가 늦을 때 ---------- */
// GitHub가 밀리면 오늘 것이 저장소에는 있는데 사이트에는 없습니다. 그때는 저장소의 파일을 직접 읽습니다. (2026-12-31에 겪음)
const RAW = "https://raw.githubusercontent.com/max9ksj-dotcom/ai-daily/main/";
const newest = list => sorted(list)[0]?.date || "";
// 데이터 파일은 JSON이 아니라 JS로 적은 목록입니다. 실행하지 않고, 글자만 JSON으로 바꿔서 읽습니다.
function parse(js){
  const TOKEN = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|`(?:[^`\\]|\\[^])*`|\/\/[^\n]*|\/\*[^]*?\*\/|[A-Za-z_$][\w$]*|,(?=\s*[\]}])|[^]/g;
  const text = s => `"${s.slice(1, -1).replace(/\\([^])|["\n\r\t]/g, (m, c) => c === undefined ? JSON.stringify(m).slice(1, -1) : c === "\n" ? "" : /["\\\/bfnrtu]/.test(c) ? m : c)}"`;
  const bare = js.replace(TOKEN, m => /^\/[\/*]/.test(m) ? "" : m);
  const json = bare.slice(bare.search(/^window\.\w+\s*=/m)).replace(/^[^=]*=/, "").replace(/;\s*$/, "")
    .replace(TOKEN, m => /^["'`]/.test(m) ? text(m) : m[0] === "," && m.length === 1 ? m : /^[A-Za-z_$]/.test(m) && !/^(true|false|null)$/.test(m) ? `"${m}"` : m);
  return JSON.parse(json.replace(/("(?:[^"\\]|\\.)*")|,(?=\s*[\]}])/g, "$1"));
}
let reading = false;
async function direct(){
  const now = today(), late = [["news", "NEWS"], ["terms", "TERMS"]].filter(([, k]) => newest(window[k]) < now);
  if (reading || !late.length || new Date().getHours() < 6) return;   // 오늘 것은 6시쯤부터 만들어집니다.
  reading = true;
  const was = stamp();
  await Promise.all(late.map(async ([f, k]) => {
    try {
      const r = await fetch(`${RAW}data/${f}.js?t=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
      const list = r.ok ? parse(await r.text()) : [];
      if (newest(list) > newest(window[k])) window[k] = list;
    } catch {}
  }));
  reading = false;
  if (was !== stamp()) route();
}
// 그림도 사이트에 아직 없으면 저장소에서 가져옵니다.
document.addEventListener("error", e => {
  const path = e.target.matches?.("img.dot") && /^dots\/[\w-]+\/[\w-]+\.png$/.exec(e.target.getAttribute("src"))?.[0];
  if (path) e.target.src = RAW + path;
}, true);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (openedOn !== today()) { openedOn = today(); route(); }
  if (Date.now() - checked > 5*60*1000) check();
});
$("get").hidden = inApp;
{ const f = $("font"), on = () => { f.media = "all"; }; f.sheet ? on() : f.addEventListener("load", on); }   // 글꼴은 화면을 막지 않고 나중에
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  // 가장 최근 그림 10장은 미리 받아 두어 인터넷이 끊겨도 보이게 합니다.
  navigator.serviceWorker.ready.then(() => setTimeout(() => { const d = terms()[0]; for (const t of d?.terms || []) if (t.dot) fetch(`dots/${d.date}/${t.dot}.png`).catch(() => {}); }, 1500));
}

addEventListener("hashchange", route); route(); direct();
}
