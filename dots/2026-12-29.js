// 2026-12-29 용어 그림. 만들기: node tools/dot.js 2026-12-29 --sheet sheet.png
// 한 그림은 한 가지 일만 보여 줍니다. 처음 상태 -> 일이 벌어짐 -> 결과 순서로, 단계마다 맨 아래 띠에 짧게 적습니다.
const ground = (s, y, c = "l", line = "g") => { s.rect(0, y, 160, 95 - y, c); s.rect(0, y, 160, 2, line); };
// 가운데를 맞춰 그림 놓기
const at = (s, name, cx, cy, o = {}) => { const [w, h] = s.size(name), k = o.scale || 1; s.spr(name, cx - w * k / 2, cy - h * k / 2, o); };

module.exports = {
  // 모으기 -> 만들기 -> 모험 -> 다시 모으기
  "core-loop": { sec: 8, draw(s, t) {
    s.bg("l");
    const P = [[26, 68], [80, 21], [134, 68]], stand = [[54, 52], [80, 54], [106, 52]], icons = ["tree", "hammer", "flag"];
    const leg = Math.floor(t / 2) % 3, last = t >= 6, k = (t % 2) / 2, move = s.ease(s.seg(k, .55, 1));
    const now = last ? 0 : leg, going = !last && k > .55;
    const A = [[[40, 47], [58, 32]], [[102, 32], [120, 47]], [[108, 79], [52, 79]]];
    A.forEach(([a, b], i) => s.arrow(a[0], a[1], b[0], b[1], i === leg && going ? "o" : "g", 3));
    P.forEach(([x, y], i) => { const on = i === now && !going; s.circle(x, y, 20, on ? "y" : "w", "k"); at(s, icons[i], x, y - (on && s.blink(t, 5) ? 2 : 0), { scale: 2 }); });
    const a = stand[now], b = stand[(now + 1) % 3], m = last ? 0 : move;
    s.walk(s.mix(a[0], b[0], m) - 6, s.mix(a[1], b[1], m) - 8, going ? t : 0, { tint: "u" });
    s.say(last ? "그래서 또 모으고 싶어져요" : ["나무를 모아서", "도구를 만들고", "더 멀리 가 봐요"][leg]);
  } },

  // 1번 총알 하나를 따라간다: 꺼내서 쏘고 -> 버리지 않고 돌려놓고 -> 같은 총알을 또 쏜다
  "object-pooling": { sec: 8, draw(s, t) {
    s.bg("n"); for (let i = 0; i < 16; i++) s.rect((i * 47) % 160, (i * 29) % 90, 1, 1, "s");
    s.box(4, 54, 64, 39, "t"); s.rect(7, 57, 58, 33, "k"); s.label("보관함", 36, 59, "y");
    s.spr("ship", 10, 14, { scale: 2 }); s.rect(s.blink(t, 6) ? 3 : 6, 22, s.blink(t, 6) ? 7 : 4, 5, "y");
    const ball = (x, y, n, c) => { s.circle(x, y, 7, c, "w"); s.text(n, x - 2, y - 4, c === "o" ? "k" : "w", 2); };
    ball(36, 82, 2, "d"); ball(54, 82, 3, "d");
    let x = 18, y = 82, c = "d";
    const shoot = q => { c = "o"; if (q < .3) { x = s.mix(18, 34, q / .3); y = s.mix(82, 25, s.ease(q / .3)); } else { x = s.mix(34, 150, (q - .3) / .7); y = 25; } };
    if (t < 2.6) { if (t > .5) shoot(s.seg(t, .5, 2.4)); }
    else if (t < 5) { const q = s.seg(t, 2.6, 4.8); if (q < .25) { x = 150; y = s.mix(25, 74, q / .25); } else if (q < .85) { x = s.mix(150, 78, (q - .25) / .6); y = 74; } else { const z = (q - .85) / .15; x = s.mix(78, 18, z); y = s.mix(74, 82, z) - Math.sin(z * Math.PI) * 24; } }
    else if (t > 5.5) shoot(s.seg(t, 5.5, 7.6));
    if (t >= 2.6 && t < 5) s.arrow(128, 88, 96, 88, "l", 2);
    ball(x, y, 1, c);
    s.say(t < 2.6 ? "총알을 꺼내서 쏘고" : t < 5 ? "버리지 않고 돌려놔요" : "같은 총알을 또 써요!");
  } },

  // 색이 없는 슬라임 -> 점마다 색을 받음 -> 빛이 움직이면 색도 다시 계산 -> 맞으면 번쩍
  "shader": { sec: 9, draw(s, t) {
    s.bg("b");
    const rows = [".....kkkk.....", "...kkOOOOkk...", "..kOOOOOOOOk..", ".kOOOOOOOOOOk.", ".kOOOOOOOOOOk.", "kOOOkOOOOkOOOk", "kOOOkOOOOkOOOk", "kOOOOOOOOOOOOk", ".kOOOOkkOOOOk.", "..kkkkkkkkkk.."], n = 7, ox = 31, oy = 25;
    const on = t > 2, sun = t > 4 ? s.ease(s.seg(t, 4, 6.4)) : 0, flash = t > 6.8 && s.on(t % .8, .2, .5);
    const lx = s.mix(0, 14, sun), ly = 1 - Math.sin(sun * Math.PI) * 1.5;
    rows.forEach((r, j) => [...r].forEach((c, i) => {
      if (c === ".") return; let v = c;
      if (c === "O") { const d = Math.hypot(i - lx, j - ly); v = !on ? "s" : flash ? "w" : d < 5 ? "y" : d < 8 ? "l" : d < 12 ? "g" : "d"; } else if (flash) v = "o";
      s.rect(ox + i * n, oy + j * n, n - 1, n - 1, v);
    }));
    if (on && t < 6.8) { const X = s.mix(20, 140, sun), Y = 13; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (s.blink(t, 4) ? .4 : 0); s.line(X + Math.cos(a) * 9, Y + Math.sin(a) * 9, X + Math.cos(a) * 12, Y + Math.sin(a) * 12, "o", 2); } s.circle(X, Y, 7, "y", "o"); }
    s.say(!on ? "아직 색이 없는 점들" : t < 4 ? "점마다 색을 정해 줘요" : t < 6.8 ? "빛이 가면 색도 바뀌고" : "맞았을 때 번쩍이게도 해요");
  } },

  // 음악이 크다 -> 말하는 동안 음악 막대가 낮아진다 -> 끝나면 다시 커진다
  "ducking": { sec: 8, draw(s, t) {
    s.bg("c"); ground(s, 86, "b", "k");
    const talk = s.ease(s.seg(t, 2.4, 2.8)) - s.ease(s.seg(t, 5.4, 6.4)), amp = 1 - talk * .82, quiet = talk > .5;
    const beat = Math.abs(Math.sin(t * 6)) * 2 * amp;
    s.spr("speaker", 4, 52 - beat, { scale: 2 }); s.rect(4, 86, 28, 2, "k");
    for (let i = 0; i < 7; i++) { const h = Math.max(3, (22 + 24 * Math.abs(Math.sin(t * 5 + i * 1.3)) + 10 * Math.abs(Math.sin(t * 9 + i * 2.1))) * amp); s.box(38 + i * 9, 86 - h, 8, h, quiet ? "s" : "o"); }
    s.label("음악", 68, quiet ? 56 : 8, "k", quiet ? "s" : "y");
    s.spr("person", 126, 54, { tint: "u", scale: 2 });
    if (t > 2.5 && t < 5.4) { s.bubble(100, 20, 56, 24, "right"); s.text("조심해!", 106, 26, "r"); if (s.blink(t, 6)) s.rect(136, 68, 4, 2, "k"); }
    s.say(t < 2.5 ? "음악이 크게 나오다가" : t < 5.4 ? "말할 땐 음악이 작아져요" : "끝나면 다시 커져요");
  } },

  // 멀쩡한 벽은 지나치고, 금 간 벽을 보고 '부술 수 있겠다' 생각해 두드리니 부서진다
  "affordance": { sec: 9, draw(s, t) {
    s.bg("b"); ground(s, 84, "s", "k");
    const brick = (x, w, c) => { s.box(x, 20, w, 65, c); for (let j = 0; j < 8; j++) { s.rect(x, 20 + j * 8, w, 1, "k"); for (let i = 0; i < w / 15; i++) { const bx = x + (j % 2 ? 7 : 14) + i * 15; if (bx < x + w) s.rect(bx, 20 + j * 8, 1, 8, "k"); } } };
    const broken = t >= 6.6, hitting = s.on(t, 5, 6.6), up = (t * 2.5) % 1 > .4, sh = hitting && !up ? 1 : 0;
    if (!broken) { brick(118 + sh, 38, "t"); const c = [[136, 24], [130, 36], [141, 46], [131, 58], [140, 74]]; for (let i = 0; i < 4; i++) s.line(c[i][0] + sh, c[i][1], c[i + 1][0] + sh, c[i + 1][1], "k", 3); s.line(130, 36, 121, 42, "k", 2); s.line(141, 46, 152, 40, "k", 2); s.line(131, 58, 122, 64, "k", 2); }
    else { s.spr("chest", 122, 66, { scale: 2 }); const p = s.seg(t, 6.6, 7.5); if (p < 1) for (let i = 0; i < 18; i++) { const bx = 120 + (i % 4) * 9, by = 24 + (i * 13) % 52; s.box(bx + ((i * 7) % 9 - 4) * 6 * p, by - 14 * p + 90 * p * p, 9, 6, "t"); } s.burst(136, 62, s.seg(t, 7.2, 8.1), "o"); }
    const x = t < 1 ? s.mix(-6, 14, t) : t < 2.2 ? 14 : s.mix(14, 86, s.ease(s.seg(t, 2.2, 3.8))), moving = t < 1 || s.on(t, 2.2, 3.8);
    s.walk(x, 53, moving ? t : 0, { tint: "u", scale: 2 });
    brick(44, 30, "d");
    if (s.on(t, 3.9, 5)) { s.bubble(72, 26, 40, 20, "left"); s.text("아하!", 78, 31, "r"); }
    if (hitting) s.spr("hammer", up ? 92 : 102, up ? 26 : 40, { scale: 2 });
    s.say(t < 2.2 ? "멀쩡한 벽은 그냥 지나가요" : t < 5 ? "그런데 금이 간 벽을 보면" : t < 6.6 ? "부술 수 있겠다 싶어요" : "설명 없이도 알았어요!");
  } },

  // 쏜 순간엔 맞았는데 신호가 가는 사이 상대가 움직였다 -> 서버가 시간을 되감아 맞았다고 확인
  "lag-compensation": { sec: 10, draw(s, t) {
    s.bg("c"); ground(s, 90);
    const y = s.mix(10, 66, s.ease(s.seg(t, 2.2, 4.4))), rew = s.ease(s.seg(t, 5.2, 7)), hurt = t > 7.2;
    s.spr("person", 2, 4, { tint: "u", scale: 2 }); s.rect(24, 22, 14, 5, "k"); s.rect(26, 26, 4, 4, "k");
    s.box(50, 48, 46, 42, "w"); s.label("서버", 73, 51); s.spr("server", 60, 65, { scale: 2 }); s.rect(50, 90, 46, 2, "g"); s.rect(50, 92, 46, 3, "l");
    if (s.on(t, .8, 2.2)) s.line(40, 24, s.mix(40, 124, s.seg(t, .8, 1.1)), 24, "o", 3);
    if (s.on(t, 2.2, 4.4)) { const p = s.seg(t, 2.2, 4.4); s.spr("mail", s.mix(38, 62, p), s.mix(30, 39, p) - Math.sin(p * 12) * 2); }
    if (t > 2.4) s.spr("slime", 126, 10, { ghost: "s", scale: 2 });
    if (t >= 5.2 && t < 7) { s.spr("slime", 126, s.mix(66, 10, rew), { ghost: "w", scale: 2 }); s.arrow(118, 82, 118, 34, "r", 3); }
    if (t >= 4.6) { s.circle(73, 34, 10, "w", "k"); const a = -Math.PI / 2 - rew * 12; s.line(73, 34, 73 + Math.cos(a) * 7, 34 + Math.sin(a) * 7, "r", 2); s.line(73, 34, 73, 30, "k", 2); }
    s.spr("slime", 126, y, { tint: (hurt && t < 8.4 && s.blink(t, 6)) || s.on(t, 1.1, 1.4) ? "w" : "g", scale: 2 });
    if (hurt || s.on(t, 1.1, 2.2)) { s.circle(140, 20, 15, null, "r"); s.circle(140, 20, 14, null, "r"); s.line(121, 20, 159, 20, "r", 1); s.line(140, 1, 140, 39, "r", 1); }
    if (hurt) { s.label("맞음!", 95, 5, "w", "r"); s.burst(140, 76, s.seg(t, 7.2, 8), "r"); }
    s.say(t < 2.2 ? "쏜 순간에는 맞았는데" : t < 4.8 ? "신호가 가는 새 움직였어요" : t < 7.1 ? "서버가 시간을 되감아 보고" : "맞은 걸로 해 줘요");
  } },

  // 새 글이 밀고 들어올수록 처음에 한 약속(별)이 창 밖으로 밀려나고, 로봇은 잊는다
  "context-window": { sec: 9, draw(s, t) {
    s.bg("b");
    const x0 = 44, w = 112, step = 28, C = ["r", "u", "g", "p", "u", "g", "p", "r", "u"];
    const sh = [2, 3, 4, 5].reduce((n, a) => n + s.ease(s.seg(t, a, a + .5)), 0) * step, star = x0 + 4 + step * 2 - sh, seen = star > x0 - 6;
    s.rect(x0, 20, w, 34, "w");
    for (let i = 0; i < 9; i++) { const x = star + i * step, inside = x > x0 - 6 && x < x0 + w - 8; if (x > 160 || x < -28) continue;
      s.box(x, 23, 24, 28, inside ? (i ? "w" : "y") : "s", inside ? "k" : "d");
      if (!i) s.spr("star", x + 6, 32 - (inside && s.blink(t, 3) ? 1 : 0), { ghost: inside ? null : "d" });
      else for (let j = 0; j < 5; j++) s.rect(x + 4, 27 + j * 4, j === 4 ? 9 : 16, 2, inside ? C[i] : "d"); }
    s.frame(x0 - 3, 17, w + 6, 40, "o", 3); s.label("AI가 보는 창", 100, 2, "k");
    s.rect(0, 91, 160, 4, "s"); s.spr("robot", 52, 61, { tint: "o", scale: 2 });
    s.bubble(88, 63, 60, 22); if (seen) { s.spr("star", 93, 69); s.text("약속!", 109, 68, "k"); } else s.text("뭐였지?", 95, 68, "r");
    s.say(t < 2 ? "처음 한 약속을 기억해요" : seen ? "그런데 글이 자꾸 들어오면" : "밀려난 약속은 잊어버려요");
  } },

  // 위: 중간 없이 뚝 / 아래: 사이를 채워 부드럽게
  "linear-interpolation": { sec: 7, draw(s, t) {
    s.bg("w"); s.rect(0, 46, 160, 1, "s");
    const a = 34, b = 128, k = s.seg(t, 1.6, 4.8), jump = t >= 1.6;
    s.label("그냥", 14, 20, "k"); s.label("보간", 14, 66, "o");
    for (const y of [38, 86]) s.rect(a - 4, y, b - a + 32, 3, "k");
    if (jump) s.spr("slime", a, 18, { ghost: "b", scale: 2 });
    s.spr("slime", jump ? b : a, 18, { tint: "s", scale: 2 }); if (s.on(t, 1.6, 2.6)) s.label("뚝!", 95, 14, "r");
    for (let i = 0; i < 4; i++) if (k > i / 4 + .04) s.spr("slime", s.mix(a, b, i / 4), 66, { ghost: i % 2 ? "b" : "y", scale: 2 });
    const x = s.mix(a, b, k); s.spr("slime", x, 66 - (k > 0 && k < 1 && s.blink(t, 5) ? 1 : 0), { tint: "o", scale: 2 });
    const p = Math.round(k * 100) + "%"; s.text(p, Math.min(158 - s.textWidth(p), x + 14 - s.textWidth(p) / 2), 51, "u");
    s.say(t < 1.6 ? "여기서 저기로 갈 때" : t < 4.8 ? "사이의 위치를 계산하면" : "부드럽게 움직여요");
  } },

  // 1부터 100까지만 들어가는 문. 7과 42는 통과, 999와 -5는 바닥으로
  "input-validation": { sec: 10, draw(s, t) {
    s.bg("w"); s.rect(0, 64, 160, 4, "k"); s.rect(0, 68, 160, 4, "s");
    for (let i = 0; i < 18; i++) s.rect((i * 10 + t * 24) % 180 - 10, 68, 5, 4, "d");
    const V = [["7", 1, "7은 통과!"], ["999", 0, "999는 너무 커서 막아요"], ["42", 1, "42도 통과!"], ["-5", 0, "-5도 이상해서 막아요"]];
    const n = Math.floor(t / 2.5) % 4, q = t % 2.5, [str, ok, word] = V[n], judged = q > 1.1;
    const open = !ok && judged && q < 2.1; if (open) { s.rect(52, 64, 56, 8, "w"); s.box(52, 80, 56, 15, "d"); }
    const w = s.textWidth(str, 3) + 9; let x = s.mix(-20, 80, s.ease(s.seg(q, 0, .9))), y = 42;
    if (judged && ok) x = s.mix(80, 190, s.seg(q, 1.3, 2.4) ** 1.3); if (judged && !ok) y = 42 + 60 * s.seg(q, 1.3, 1.9) ** 2;
    s.rect(46, 24, 4, 40, "k"); s.rect(110, 24, 4, 40, "k");
    if (y < 84) { s.box(x - w / 2, y, w, 22, judged ? (ok ? "l" : "m") : "y"); s.text(str, x - (w - 9) / 2, y + 4, "k", 3); }
    if (open) s.box(52, 86, 56, 9, "d");
    const lamp = !judged ? "y" : ok ? "g" : "r"; s.box(28, 4, 104, 20, lamp); s.label("1부터 100까지", 80, 8, judged ? "w" : "k");
    if (judged) at(s, ok ? "check" : "cross", 146, 40, { scale: 2 });
    s.say(judged ? word : "들어온 값을 확인해요");
  } },

  // 아직 회색인 큰 케이크(게임 전체)에서 한 조각만 잘라 모든 층을 완성한다
  "vertical-slice": { sec: 9, draw(s, t) {
    s.bg("c"); ground(s, 88, "b", "k");
    const cut = s.ease(s.seg(t, 1.8, 2.8)), out = s.ease(s.seg(t, 3.2, 4.2)), done = s.seg(t, 4.6, 6.8), H = 15, top = 26, C = ["o", "y", "m", "t"], N = ["그림", "소리", "조작", "이야기"];
    const layer = (x, w, n) => { s.box(x, top, w, H * 4 + 1, "s"); C.forEach((c, i) => { const y = top + i * H; s.rect(x + 1, y + 1, w - 2, H - 1, n > 3 - i ? c : i % 2 ? "s" : "b"); s.rect(x, y + H, w, 1, "k"); });
      for (let i = 0; i * 7 < w - 4; i++) s.circle(x + 4 + i * 7, top - 1, 4, n >= 4 ? "w" : "s", "k"); };
    s.rect(2, 86, 92, 3, "k");
    const n = done * 4.01, X = 66 + out * 28;
    layer(6, cut < 1 ? 82 : 60, 0);
    if (cut >= 1) { if (out > 0) s.rect(X - 3, 86, 30, 3, "k"); layer(X, 24, n); }
    N.forEach((w, i) => { if (n > 3 - i) s.text(w, 122, top + 2 + i * H, "k"); });
    if (!cut) s.label("게임 전체", 47, 49, "k", "w");
    if (t > 1.6 && t < 3.2) { const y = s.mix(-44, 28, cut); s.box(63, y, 6, 56, "w"); s.box(61, y - 18, 10, 20, "t"); }
    if (done >= 1) { at(s, "heart", X + 12, 12 - (s.blink(t, 3) ? 1 : 0)); s.burst(X + 12, 50, s.seg(t, 6.8, 7.7), "o"); }
    s.say(t < 1.8 ? "다 만들려면 너무 커요" : t < 4.4 ? "좁은 한 조각만 잘라서" : done < 1 ? "모든 층을 채우면" : "작지만 완성된 게임이에요");
  } },
};
