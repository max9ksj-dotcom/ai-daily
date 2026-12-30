// 2026-12-31 용어 그림. 만들기: node tools/dot.js 2026-12-31 --sheet /tmp/sheet
const ground = (s, y, c = "l", line = "g") => { s.rect(0, y, 160, 95 - y, c); s.rect(0, y, 160, 2, line); };
const at = (s, name, cx, cy, o = {}) => { const [w, h] = s.size(name), k = o.scale || 1; s.spr(name, cx - w * k / 2, cy - h * k / 2, o); };

module.exports = {
  // 깃발을 지나면 저장되고, 쓰러져도 맨 처음이 아니라 깃발에서 다시 시작한다.
  "checkpoint": { sec: 10, draw(s, t) {
    s.bg("c"); ground(s, 78);
    const flagX = 62, bombX = 116, startX = 8;
    s.label("처음", 24, 22, "k", "w");
    s.rect(14, 40, 2, 38, "s");
    const passed = t >= 2.6;
    s.spr("flag", flagX, 62, { scale: 2, ghost: passed ? null : "s" });
    s.rect(flagX, 62, 2, 16, "t");
    if (passed) s.label("저장!", flagX + 12, 24, "k", "y");
    s.burst(flagX + 12, 56, s.seg(t, 2.6, 3.6), "y");
    s.spr("bomb", bombX, 60, { scale: 2 });
    let x, dead = false;
    if (t < 2.6) x = s.mix(startX, flagX - 8, s.seg(t, .3, 2.6));
    else if (t < 5.2) { x = s.mix(flagX - 8, bombX - 28, s.seg(t, 2.8, 5)); }
    else if (t < 6.4) { x = bombX - 28; dead = true; }
    else x = flagX - 8;
    const moving = (t > .3 && t < 2.6) || (t > 2.8 && t < 5);
    if (dead) { if (s.blink(t, 6)) s.spr("person", x, 46, { scale: 2, tint: "r" }); s.burst(bombX - 4, 60, s.seg(t, 5.2, 6), "r"); at(s, "cross", x + 12, 36, { scale: 2 }); }
    else s.walk(x, 46, moving ? t : 0, { tint: "u", scale: 2 });
    if (t >= 6.4) { s.arrow(bombX - 6, 40, flagX + 16, 40, "r", 2); s.label("여기서!", flagX + 12, 4, "k", "w"); }
    s.say(t < 2.6 ? "깃발을 지나가면" : t < 6.4 ? "다음 곳에서 쓰러져도" : "깃발에서 다시 시작해요");
  } },

  // 접시를 위로 쌓고, 꺼낼 때는 맨 위(나중에 넣은 것)부터 나온다.
  "stack": { sec: 10, draw(s, t) {
    s.bg("b"); ground(s, 82, "s", "d");
    const cols = ["r", "u", "g", "o"], X = 18, PW = 34;
    const plate = (x, y, i) => { s.box(x, y, PW, 12, cols[i]); s.text(String(i + 1), x + 14, y + 3, "w", 1); };
    for (let i = 0; i < 4; i++) {
      const a = .4 + i * 1.0, base = 70 - i * 12;
      const outAt = 5 + (3 - i) * 1.7, outP = s.ease(s.seg(t, outAt, outAt + 1));
      if (t < a) continue;
      if (t < a + .5) { plate(X, s.mix(0, base, (t - a) / .5), i); continue; }
      if (t < outAt) { plate(X, base, i); continue; }
      const slot = 3 - i; // 0번째로 나온 것 = 4번 접시
      plate(s.mix(X, 92 + slot * 34, outP), s.mix(base, 70, outP), i);
    }
    s.rect(X - 4, 82, PW + 8, 2, "t");
    if (s.on(t, 4.4, 5.4)) s.spr("hand", X + 10, 14, { scale: 2 });
    s.label("꺼낸 순서", 126, 36, "k", "w");
    s.say(t < 4.4 ? "접시를 위로 쌓고" : t < 7 ? "맨 위에서만 꺼내요" : "나중 것이 먼저 나와요");
  } },

  // 멀리 있는 것은 느리게, 가까운 것은 빠르게 지나가야 깊이가 느껴진다.
  "parallax": { sec: 10, draw(s, t) {
    s.bg("c"); const T = 3.5, V = t < T ? [30, 30, 30] : [6, 30, 90];
    const off = k => t < T ? 30 * t : 30 * T + V[k] * (t - T);
    const o0 = off(0), o1 = off(1), o2 = off(2);
    s.circle(130, 16, 8, "y", "o");
    for (let x = 0; x < 160; x++) { const u = ((x + o0) % 70 + 70) % 70, h = 34 - Math.abs(u - 35) * 1.0; s.rect(x, 62 - h, 1, h, "s"); }
    ground(s, 62, "l", "g");
    for (let k = -1; k < 5; k++) { const x = ((k * 44 - o1) % 220 + 220) % 220 - 30; s.spr("tree", x, 46, { scale: 2 }); }
    s.rect(0, 78, 160, 17, "t"); s.rect(0, 78, 160, 2, "f");
    for (let k = 0; k < 6; k++) { const x = ((k * 40 - o2) % 240 + 240) % 240 - 20; s.rect(x, 70, 4, 14, "d"); s.rect(x - 2, 70, 8, 3, "d"); }
    s.walk(70, 48, t, { tint: "u", scale: 2 });
    if (t >= T) { s.label("먼 산", 22, 6, "k", "w"); s.label("가까운 기둥", 124, 54, "k", "w"); }
    s.say(t < T ? "모두 같은 속도면 납작해요" : t < 7 ? "먼 것은 느리게 지나가요" : "그러면 깊이가 생겨요");
  } },

  // 물결이 촘촘하면 높은 소리, 듬성하면 낮은 소리.
  "pitch": { sec: 10, draw(s, t) {
    s.bg("w");
    s.spr("speaker", 8, 30, { scale: 2 });
    const wave = (y0, cycles, c, ph) => { let py = null; for (let x = 44; x < 154; x++) { const y = y0 + Math.sin((x - 44) / 110 * cycles * 2 * Math.PI - ph) * 14; if (py !== null) s.line(x - 1, py, x, y, c, 2); py = y; } };
    if (t < 3.4) { wave(48, 2, "u", t * 6); s.label("낮은 소리", 100, 4, "k", "y"); s.spr("note", 100, 72, { scale: 2 }); }
    else if (t < 6.8) { wave(48, 7, "r", t * 12); s.label("높은 소리", 100, 4, "k", "y"); s.spr("note", 100, 66, { scale: 2 }); }
    else { wave(30, 2, "u", t * 6); wave(66, 7, "r", t * 12); s.label("듬성", 28, 14, "u", "w"); s.label("촘촘", 28, 78, "r", "w"); }
    s.say(t < 3.4 ? "물결이 듬성하면 낮은 소리" : t < 6.8 ? "촘촘하면 높은 소리예요" : "빨리 떨릴수록 높아요");
  } },

  // 아이템을 꾹 잡고 끌어서 원하는 칸에 놓는다.
  "drag-drop": { sec: 10, draw(s, t) {
    s.bg("b");
    s.box(6, 36, 40, 44, "w"); s.label("바닥", 26, 20, "k", "y");
    const sx = [74, 102, 130];
    sx.forEach(x => s.box(x, 46, 26, 26, "d")); s.label("가방", 102, 20, "k", "y");
    const approach = s.ease(s.seg(t, .4, 2)), drag = s.ease(s.seg(t, 3, 5.6)), release = t > 5.8;
    const hx = t < 3 ? s.mix(130, 18, approach) : s.mix(18, 102, drag), hy = t < 3 ? s.mix(70, 52, approach) : s.mix(52, 50, drag);
    const gx = s.mix(14, 98, drag), gy = s.mix(48, 52, drag) - (t >= 2.2 && !release ? 4 : 0);
    if (t >= 5.6 && t < 6) s.frame(100, 44, 30, 30, "y", 2);
    if (s.on(t, 4.2, 5.8)) s.frame(100, 44, 30, 30, "o", 2);
    if (!release) { if (t >= 2.2) s.spr("shield", gx + 4, gy + 24, { scale: 2, ghost: "s" }); s.spr("shield", gx + (t >= 2.2 ? 2 : 4), gy + (t >= 2.2 ? 0 : 20), { scale: 2 }); }
    else { s.spr("shield", 102 - 11, 50, { scale: 2 }); s.burst(102, 58, s.seg(t, 5.8, 6.8), "y"); if (t > 7) at(s, "check", 140, 20, { scale: 2 }); }
    if (t < 7.6) s.spr("hand", hx, hy, { scale: 2 });
    s.say(t < 3 ? "물건을 꾹 잡고" : t < 5.8 ? "끌고 가서" : "원하는 칸에 놓아요");
  } },

  // 한 서버로만 몰리면 느려지고, 분배기가 나눠 주면 모두 여유롭다.
  "load-balancing": { sec: 12, draw(s, t) {
    s.bg("w");
    const cy = [22, 50, 78], sy = [22, 50, 78], phase2 = t >= 5.2;
    cy.forEach(y => s.spr("person", 6, y - 8, {}));
    s.box(60, 36, 28, 28, "y"); at(s, "gear", 74, 50, { scale: 2 }); s.label("분배기", 74, 18, "k", "w");
    s.rect(18, 50, 42, 1, "s"); s.rect(88, 50, 30, 1, "s");
    sy.forEach((y, i) => { const busy = !phase2 && i === 0, off = !phase2 && i > 0;
      s.spr("server", 124, y - 8, { scale: 2, ghost: off ? "s" : null });
      s.frame(120, y - 12, 34, 30, off ? "s" : busy ? "r" : "g", 2); });
    if (!phase2 && s.blink(t, 2)) s.label("느려요!", 138, 4, "r", "w");
    if (phase2 && t > 7) at(s, "check", 140, 6, { scale: 1 });
    for (let k = 0; k < 24; k++) {
      const b = .3 + k * .45, tgt = b < 5.2 ? 0 : k % 3, from = cy[k % 3];
      const p = (t - b) / 1.8; if (p < 0 || p > 1) continue;
      let x, y;
      if (p < .45) { const q = p / .45; x = s.mix(20, 60, q); y = s.mix(from, 50, q); } else { const q = (p - .45) / .55; x = s.mix(88, 124, q); y = s.mix(50, sy[tgt], q); }
      if (p >= .45 && p < .45 + .0) continue;
      s.spr("mail", x, y - 4, {});
    }
    s.say(t < 5.2 ? "한 곳으로만 몰리면 느려요" : t < 8.5 ? "분배기가 나눠 보내요" : "서버가 모두 여유로워요");
  } },

  // 해 보고, 상을 받거나 벌을 받으며 좋은 길을 익힌다.
  "reinforcement": { sec: 12, draw(s, t) {
    s.bg("b");
    const GX = 10, GY = 18, CW = 28, CH = 24;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) s.box(GX + c * CW, GY + r * CH, CW, CH, (r + c) % 2 ? "w" : "b", "s");
    const cell = (c, r) => [GX + c * CW + (CW - 14) / 2, GY + r * CH + 3];
    const bombs = [[2, 1], [3, 2]];
    bombs.forEach(([c, r]) => { const [x, y] = cell(c, r); s.spr("bomb", x + 1, y + 3, {}); });
    { const [x, y] = cell(4, 1); s.spr("star", x + 1, y + 3, { scale: 1 }); }
    const A = [{ st: .3, path: [[0, 1], [1, 1], [2, 1]], end: "bomb" }, { st: 4.4, path: [[0, 1], [0, 2], [1, 2], [2, 2], [3, 2]], end: "bomb" }, { st: 8.0, path: [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1]], end: "star" }];
    let n = 0, cur = A[0];
    A.forEach((a, i) => { if (t >= a.st - .2) { n = i + 1; cur = a; } });
    const el = Math.max(0, (t - cur.st) / .6), idx = Math.min(cur.path.length - 1, Math.floor(el)), fr = el - idx;
    const p0 = cur.path[idx], p1 = cur.path[Math.min(idx + 1, cur.path.length - 1)], f = idx >= cur.path.length - 1 ? 0 : s.ease(Math.min(1, fr * 1.6));
    const [x0, y0] = cell(p0[0], p0[1]), [x1, y1] = cell(p1[0], p1[1]);
    const rx = s.mix(x0, x1, f), ry = s.mix(y0, y1, f), done = el >= cur.path.length - 1, tt = el - (cur.path.length - 1);
    s.spr("robot", rx, ry + 2, {});
    s.label("시도 " + n, 80, 2, "k", "y");
    if (done && tt < 2.2) { if (cur.end === "bomb") { s.label("-1", rx + 7, ry - 12, "r", "w"); s.burst(rx + 7, ry + 8, Math.min(.99, tt / 1.2), "r"); } else { s.label("+10", rx + 7, ry + 18, "g", "w"); s.burst(rx + 7, ry + 8, Math.min(.99, tt / 1.2), "y"); } }
    s.say(t < 4.4 ? "이리저리 가 보다가" : t < 8 ? "부딪히면 점수가 깎여요" : "별 가는 길을 익혀요");
  } },

  // 화살표의 방향은 가는 쪽, 길이는 속도나 힘의 크기.
  "vector": { sec: 10, draw(s, t) {
    s.bg("c"); ground(s, 86, "l", "g");
    const seg = t < 3.2 ? 0 : t < 6.4 ? 1 : 2, q = s.ease(s.seg(t - seg * 3.2, .8, 2.8));
    const sx = 24, sy = 66, D = [[24, 0], [64, 0], [38, -38]], d = D[seg];
    const hx = sx + d[0] * q, hy = sy + d[1] * q;
    s.arrow(sx + 8, sy + 4, sx + 8 + d[0] * (seg === 0 ? 1 : 1), sy + 4 + d[1], "r", 3);
    for (let i = 1; i < 5; i++) { const k = q * i / 5; if (k > 0 && q < 1) s.rect(sx + 5 + d[0] * k, sy + 8 + d[1] * k, 3, 3, "w"); }
    s.spr("slime", hx, hy - 2, { scale: 2 });
    s.label(seg === 0 ? "짧아요" : seg === 1 ? "길어요" : "위쪽이에요", 100, 8, "k", "w");
    s.say(seg === 0 ? "짧은 화살표는 조금만" : seg === 1 ? "긴 화살표는 멀리 가요" : "방향도 화살표를 따라가요");
  } },

  // 비밀번호만 있으면 도둑도 열 수 있지만, 휴대폰 코드까지 있어야 하면 막힌다.
  "two-factor": { sec: 11, draw(s, t) {
    s.bg("b"); ground(s, 80, "s", "d");
    const stage = t < 3.6 ? 0 : t < 7 ? 1 : 2, lt = t - [0, 3.6, 7][stage];
    s.box(120, 26, 32, 54, "t"); s.rect(124, 30, 24, 50, "n");
    const open = (stage === 0 && lt > 2) || (stage === 2 && lt > 2.4);
    if (open) { s.rect(124, 30, 24, 50, "k"); s.rect(130, 36, 12, 8, "y"); } else s.rect(124, 30, 24, 50, "n");
    s.spr("lock", 130, 8, { scale: 1, ghost: (stage === 0 || stage === 2) && open ? "g" : null });
    if (stage > 0) { s.spr("lock", 130 - 0, 8, {}); s.spr("phone", 146, 10, { scale: 1 }); s.label("코드", 136, 66, "k", "y"); }
    const who = stage === 2 ? "u" : "d", x = stage === 0 || stage === 1 ? s.mix(6, 76, s.ease(s.seg(lt, 0, 1.8))) : s.mix(6, 76, s.ease(s.seg(lt, 0, 1.8)));
    s.walk(x, 46, lt < 1.8 ? t : 0, { tint: who, scale: 2 });
    s.spr("key", x + 22, 60, {});
    if (stage === 2) { s.spr("phone", x + 20, 40, { scale: 2 }); s.box(x + 17, 18, 34, 17, "w"); s.text("4821", x + 20, 22, "k", 2); }
    if (stage === 0) { s.label("도둑", 24, 20, "r", "w"); if (open) at(s, "check", 100, 8, { scale: 2 }); if (open) s.label("뚫렸어요", 96, 26, "r", "w"); }
    if (stage === 1) { s.label("도둑", 24, 20, "r", "w"); if (lt > 2) { at(s, "cross", 100, 30, { scale: 2 }); s.label("코드가 없어요", 84, 24, "r", "w"); } }
    if (stage === 2) { s.label("나", 40, 4, "u", "w"); if (open) at(s, "check", 100, 8, { scale: 2 }); }
    s.say(stage === 0 ? "비밀번호만 알면 뚫려요" : stage === 1 ? "코드를 한 번 더 물어요" : "내 폰이 있어야 열려요");
  } },

  // 새 버전을 한 명에게 먼저 보내 살펴보고, 괜찮으면 모두에게 보낸다.
  "canary": { sec: 11, draw(s, t) {
    s.bg("w");
    s.box(4, 40, 30, 32, "d"); at(s, "server", 19, 56, { scale: 2 }); s.label("새 버전", 28, 22, "k", "y");
    const px = i => 56 + (i % 5) * 20, py = i => i < 5 ? 14 : 54;
    const first = 2, got = i => i === first ? t > 1.6 : t > 6.2 + (i % 5) * .15 + (i < 5 ? 0 : .3);
    const good = i => i === first ? t > 4.6 : t > 8.6;
    for (let i = 0; i < 10; i++) {
      s.spr("person", px(i), py(i), { tint: got(i) ? "o" : "u", scale: 1 });
      if (good(i)) s.frame(px(i) - 3, py(i) - 3, 18, 22, "g", 2); else if (got(i)) s.frame(px(i) - 3, py(i) - 3, 18, 22, "o", 2);
    }
    const pk = (b, tx, ty) => { const p = s.seg(t, b, b + 1.2); if (p > 0 && p < 1) s.spr("mail", s.mix(34, tx, p), s.mix(56, ty, p), {}); };
    pk(.4, px(first), py(first) + 4);
    for (let i = 0; i < 10; i++) if (i !== first) pk(5.2 + (i % 5) * .15 + (i < 5 ? 0 : .3), px(i), py(i) + 4);
    if (s.on(t, 2.2, 4.6)) { s.spr("eye", px(first) - 1, py(first) - 12, { scale: 1 }); s.label("살펴봐요", 106, 36, "k", "w"); }
    if (s.on(t, 4.6, 6)) at(s, "check", px(first) + 6, py(first) + 26, { scale: 1 });
    s.say(t < 2.2 ? "한 명에게만 먼저 보내고" : t < 5 ? "문제가 없나 살펴봐요" : "괜찮으면 모두에게 보내요");
  } },
};
