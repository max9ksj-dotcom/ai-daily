// 2027-01-01 용어 그림. 만들기: node tools/dot.js 2027-01-01 --sheet /tmp/sheet
const ground = (s, y, c = "l", line = "g") => { s.rect(0, y, 160, 95 - y, c); s.rect(0, y, 160, 2, line); };
const at = (s, name, cx, cy, o = {}) => { const [w, h] = s.size(name), k = o.scale || 1; s.spr(name, cx - w * k / 2, cy - h * k / 2, o); };

module.exports = {
  // 맞은 직후 잠깐 깜빡이는 동안은 적이 지나가도 안 맞는다.
  "i-frames": { sec: 10, draw(s, t) {
    s.bg("c"); ground(s, 78);
    const px = 66;
    const sx = t < 2.2 ? s.mix(150, 78, s.seg(t, .2, 2.2)) : t < 6 ? s.mix(78, -20, s.seg(t, 2.2, 6)) : 200;
    if (t < 6.2) s.spr("slime", sx, 56, { scale: 1 });
    if (t >= 6.6) s.spr("slime", s.mix(150, 90, s.seg(t, 6.6, 8)), 56, { scale: 1 });
    const hit = t >= 2.2 && t < 3;
    if (t < 2.2 || t >= 6.2) s.spr("person", px, 42, { scale: 2 });
    else if (hit) s.spr("person", px, 42, { scale: 2, tint: "r" });
    else if (s.blink(t, 3)) s.spr("person", px, 42, { scale: 2, ghost: "w" });
    s.burst(px + 12, 56, s.seg(t, 2.2, 3), "r");
    if (t >= 3 && t < 6.2) s.label("무적!", px + 12, 18, "k", "y");
    if (t >= 6.6) s.label("다시 맞아요", px + 12, 18, "r", "w");
    s.say(t < 2.6 ? "적에게 한 대 맞으면" : t < 6.2 ? "깜빡이는 동안 안 맞아요" : "끝나면 다시 맞아요");
  } },

  // 상자 안에 같은 모양의 더 작은 상자가 계속 들어 있고, 끝에 닿으면 돌아 나온다.
  "recursion": { sec: 10, draw(s, t) {
    s.bg("b");
    const W = [140, 112, 84, 56, 28], Hh = [86, 68, 50, 32, 14], C = ["o", "y", "m", "c", "l"];
    for (let i = 0; i < 5; i++) {
      if (t < .3 + i * .9) continue;
      const x = 80 - W[i] / 2, y = 47 - Hh[i] / 2;
      s.box(x, y, W[i], Hh[i], C[i], "k");
    }
    if (t > 4.8) { at(s, "star", 80, 47, { scale: 1 }); s.burst(80, 47, s.seg(t, 4.8, 5.8), "y"); }
    const p = t < 4.8 ? s.seg(t, .4, 4.8) : 1 - s.seg(t, 6, 9.4);
    const ax = s.mix(4, 70, p);
    s.arrow(ax, 4, ax + 10, 4, "r", 2);
    s.say(t < 2 ? "상자 안에 상자가 있고" : t < 4.8 ? "같은 일을 되풀이해요" : "끝에 닿으면 돌아 나와요");
  } },

  // 작은 타일 몇 종류로 큰 지도를 깐다.
  "tilemap": { sec: 10, draw(s, t) {
    s.bg("w");
    const T = 14, GX = 44, GY = 12, cols = 8, rows = 5;
    const kind = (c, r) => (r === 2 ? 3 : (c >= 5 && r >= 3) ? 1 : (c <= 1 && r <= 1) ? 2 : 0);
    const col = k => ["l", "u", "d", "b"][k];
    s.label("타일", 22, 6, "k", "y");
    for (let k = 0; k < 4; k++) { s.box(8, 20 + k * 16, 14, 14, col(k), "k"); }
    for (let i = 0; i < cols * rows; i++) {
      if (t < 1 + i * .11) continue;
      const c = i % cols, r = Math.floor(i / cols), k = kind(c, r);
      s.box(GX + c * T, GY + r * T, T, T, col(k), "k");
      if (t < 1.4 + i * .11 && t >= 1 + i * .11){}
    }
    if (t > 6.5) { const x = s.mix(GX, GX + 100, s.seg(t, 6.6, 9.4)); s.walk(x, GY + 2 * T - 4, t, { scale: 1 }); }
    s.say(t < 5.5 ? "작은 타일을 하나씩 놓으면" : t < 6.6 ? "큰 지도가 완성돼요" : "같은 타일을 계속 써요");
  } },

  // 벽을 지나면 낮은 소리만 통과해서 먹먹하게 들린다.
  "low-pass": { sec: 10, draw(s, t) {
    s.bg("w");
    s.spr("speaker", 4, 34, { scale: 2 });
    const wallIn = s.ease(s.seg(t, 2, 3));
    const wall = (wallIn > 0) ? s.box(88, 94 - 86 * wallIn, 12, 86 * wallIn, "t", "k") : 0;
    const wave = (x0, x1, a, f, ph, c) => { let py = null; for (let x = x0; x < x1; x++) { const y = 46 + Math.sin(x * f - ph) * a; if (py !== null) s.line(x - 1, py, x, y, c, 1); py = y; } };
    const ph = t * 8;
    for (let x = 36; x < 86; x++) { const y = 46 + Math.sin(x * .12 - ph) * 16 + Math.sin(x * .9 - ph * 3) * 5; s.rect(x, y, 2, 2, "r"); }
    if (t >= 3) wave(102, 130, 16, .12, ph, "u"); else for (let x = 102; x < 130; x++) { const y = 46 + Math.sin(x * .12 - ph) * 16 + Math.sin(x * .9 - ph * 3) * 5; s.rect(x, y, 2, 2, "r"); }
    s.spr("person", 138, 36, { scale: 1 });
    if (t > 3) { s.label("벽", 94, 2, "k", "y"); s.label("낮은 소리", 126, 74, "u", "w"); }
    s.say(t < 2 ? "높고 낮은 소리가 와요" : t < 5 ? "벽이 높은 소리를 막아요" : "먹먹하게 들려요");
  } },

  // 내용이 오기 전에 회색 뼈대를 먼저 보여 줘서 덜 지루하다.
  "skeleton-ui": { sec: 10, draw(s, t) {
    s.bg("b");
    const done = t >= 5.2;
    const pulse = s.blink(t, 1.2) ? "s" : "b";
    s.label("빈 화면", 40, 3, "k", "w"); s.label("뼈대 화면", 120, 3, "k", "y");
    s.box(8, 14, 64, 76, "w", "k"); s.box(88, 14, 64, 76, "w", "k");
    if (!done) {
      at(s, "clock", 40, 52, { scale: 1 });
      s.circle(104, 32, 8, pulse, "s"); s.rect(118, 26, 28, 5, pulse); s.rect(118, 35, 20, 5, pulse);
      s.rect(94, 50, 52, 20, pulse); s.rect(94, 76, 44, 4, pulse); s.rect(94, 83, 30, 4, pulse);
    } else {
      s.spr("person", 28, 36, { scale: 1 }); s.rect(14, 62, 52, 4, "s"); s.rect(14, 70, 40, 4, "s");
      s.circle(104, 32, 8, "o", "k"); s.text("MIN", 118, 25, "k", 1); s.text("HI!", 118, 35, "d", 1);
      s.rect(94, 50, 52, 20, "c"); s.spr("star", 112, 52, {}); s.text("HELLO", 98, 73, "k", 1); s.text("NEW", 98, 80, "d", 1);
      s.burst(120, 50, s.seg(t, 5.2, 6.2), "y");
    }
    s.say(t < 2.5 ? "내용이 오기 전에는" : t < 5.2 ? "회색 뼈대가 자리를 잡아요" : "내용이 오면 바로 채워져요");
  } },

  // 먼 서버까지 가는 건 느리지만, 가까이 복사해 두면 다음엔 빠르다.
  "cache": { sec: 11, draw(s, t) {
    s.bg("c"); ground(s, 80, "s", "d");
    s.spr("person", 6, 44, { scale: 2 });
    s.spr("chest", 54, 58, { scale: 1 }); s.label("보관함", 62, 70, "k", "w");
    s.spr("server", 128, 54, { scale: 2 }); s.label("서버", 140, 28, "k", "w");
    const mailAt = (x) => s.spr("mail", x, 46, {});
    const copied = t >= 4.9;
    if (copied) at(s, "star", 62, 52, { scale: 1 });
    if (t >= .3 && t < 2.6) mailAt(s.mix(24, 120, s.seg(t, .3, 2.6)));
    else if (t >= 2.6 && t < 4.9) { mailAt(s.mix(120, 24, s.seg(t, 2.6, 4.9))); at(s, "star", s.mix(120, 24, s.seg(t, 2.6, 4.9)) + 7, 40, { scale: 1 }); }
    else if (t >= 6 && t < 6.8) mailAt(s.mix(24, 50, s.seg(t, 6, 6.8)));
    else if (t >= 6.8 && t < 7.6) { mailAt(s.mix(50, 24, s.seg(t, 6.8, 7.6))); at(s, "star", s.mix(50, 24, s.seg(t, 6.8, 7.6)) + 7, 40, { scale: 1 }); }
    if (t > 2.6 && t < 4.9) s.label("느려요", 70, 14, "r", "w");
    if (t >= 7.6) { s.label("빨라요!", 60, 14, "g", "w"); s.burst(18, 46, s.seg(t, 7.6, 8.6), "y"); }
    s.say(t < 2.6 ? "먼 서버까지 가서" : t < 5.5 ? "받아 오면 느려요" : t < 7.6 ? "가까이 두었다가 꺼내면" : "다음엔 금방 받아요");
  } },

  // 연습 문제를 모두 외우면 연습은 만점이지만 새 문제는 틀린다.
  "overfitting": { sec: 11, draw(s, t) {
    s.bg("w");
    s.line(10, 88, 152, 88, "d", 1); s.line(10, 6, 10, 88, "d", 1);
    const P = [[24, 66], [48, 54], [72, 58], [96, 40], [120, 46]];
    const lin = x => 70 - (x - 24) * .27;
    P.forEach(([x, y], i) => { if (t > .3 + i * .4) s.circle(x, y, 3, "u", "k"); });
    if (t < 2.5) s.label("연습 문제", 80, 4, "k", "y");
    const wig = x => { let i = 0; while (i < 3 && x > P[i + 1][0]) i++; const f = (x - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i][1] + (P[i + 1][1] - P[i][1]) * f + (i % 2 ? 1 : -1) * 14 * Math.sin(Math.PI * f); };
    if (t >= 2.5) {
      const lim = 24 + (120 - 24) * s.seg(t, 2.5, 5);
      let py = wig(24);
      for (let x = 25; x <= lim; x++) { const y = wig(x); s.line(x - 1, py, x, y, "r", 1); py = y; }
      if (t < 6) s.label("전부 외웠어요", 80, 4, "r", "w");
    }
    if (t >= 6) {
      s.label("새 문제", 107, 72, "k", "y");
      at(s, "star", 107, lin(107) - 2, { scale: 1 });
      s.line(24, lin(24), 120, lin(120), "g", 1);
      at(s, "cross", 107, wig(107) - 1, { scale: 1 });
      if (t >= 8) at(s, "check", 132, lin(120) + 8, { scale: 1 });
    }
    s.say(t < 2.5 ? "연습 문제가 있어요" : t < 5.4 ? "하나도 빠짐없이 외우면" : t < 8 ? "새 문제 앞에서는" : "틀리고 말아요");
  } },

  // 가운데부터 열어 보고 절반씩 버리면서 찾는다.
  "binary-search": { sec: 11, draw(s, t) {
    s.bg("b");
    const V = [1, 3, 5, 7, 9, 11, 13, 15];
    s.label("찾는 수 11", 80, 4, "k", "y");
    const dim = i => (t >= 3.2 && i <= 3);
    for (let i = 0; i < 8; i++) {
      const x = 5 + i * 19, y = 36;
      const open = (i === 3 && t >= 1.4) || (i === 5 && t >= 6.4);
      s.box(x, y, 17, 26, dim(i) ? "s" : open ? "w" : "o", "k");
      if (open) s.text(String(V[i]), x + (V[i] > 9 ? 3 : 6), y + 10, "k", 1);
    }
    if (t >= 1 && t < 3.2) at(s, "glass", 5 + 3 * 19 + 8, 24, { scale: 1 });
    if (t >= 3.2 && t < 6.4) { s.label("작아요! 버려요", 50, 68, "r", "w"); }
    if (t >= 4.8 && t < 8) at(s, "glass", 5 + 5 * 19 + 8, 24, { scale: 1 });
    if (t >= 6.4) { at(s, "check", 5 + 5 * 19 + 8, 74, { scale: 2 }); s.burst(5 + 5 * 19 + 8, 48, s.seg(t, 6.4, 7.4), "y"); }
    s.say(t < 3.2 ? "가운데를 먼저 열어 봐요" : t < 6.4 ? "작으면 왼쪽을 버려요" : "두 번 만에 찾았어요");
  } },

  // 나쁜 프로그램도 울타리 안에서는 밖을 건드리지 못한다.
  "sandbox": { sec: 11, draw(s, t) {
    s.bg("c"); ground(s, 80, "l", "g");
    s.spr("chest", 120, 56, { scale: 2 }); s.label("내 파일", 134, 36, "k", "w");
    let bx;
    if (t < 4) {
      bx = s.mix(20, 100, s.seg(t, .3, 3));
      s.spr("bug", bx, 56, { scale: 2 });
      if (t > 3) { at(s, "cross", 134, 70, { scale: 2 }); s.burst(120, 66, s.seg(t, 3, 4), "r"); }
    } else {
      s.frame(6, 36, 64, 46, "t", 3); s.label("울타리", 38, 24, "k", "y");
      const q = ((t - 4.3) % 2.6) / 2.6, x = 14 + (q < .5 ? q * 2 : 2 - q * 2) * 30;
      s.spr("bug", x, 56, { scale: 1 });
      if (t > 7.5) at(s, "check", 134, 70, { scale: 2 });
    }
    s.say(t < 3 ? "나쁜 프로그램이 퍼지면" : t < 4.3 ? "내 파일이 망가져요" : t < 7.5 ? "울타리 안에 가두면" : "밖은 안전해요");
  } },

  // 새 버전에 문제가 생기면 이전 버전으로 되돌린다.
  "rollback": { sec: 11, draw(s, t) {
    s.bg("w"); ground(s, 80, "s", "d");
    const ver = (t >= 3 && t < 7) ? 2 : 1, bad = t >= 3.6 && t < 7;
    s.box(40, 24, 50, 50, bad ? "m" : "c", "k"); s.text("V" + ver, 52, 40, "k", 3);
    s.label("서버", 65, 10, "k", "y");
    if (bad) { at(s, "bug", 80, 30, { scale: 1 }); }
    for (let i = 0; i < 3; i++) {
      s.spr("person", 108 + i * 16, 50, { tint: bad ? "r" : "u" });
      at(s, bad ? "cross" : "check", 115 + i * 16, 40, { scale: 1 });
    }
    if (t >= 3 && t < 3.8) s.burst(65, 48, s.seg(t, 3, 3.8), "r");
    if (t >= 7 && t < 8) s.burst(65, 48, s.seg(t, 7, 8), "g");
    if (t >= 5.2) s.label("되돌려요", 65, 83, "k", "w");
    s.say(t < 3 ? "잘 돌아가던 서버에" : t < 5.2 ? "새 버전에 문제가 터져요" : t < 7 ? "옛 버전으로 되돌려요" : "다시 안전해졌어요");
  } },
};
