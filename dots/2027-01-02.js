// 2027-01-02 용어 그림. 만들기: node tools/dot.js 2027-01-02 --sheet /tmp/sheet
const ground = (s, y, c = "l", line = "g") => { s.rect(0, y, 160, 95 - y, c); s.rect(0, y, 160, 2, line); };
const at = (s, name, cx, cy, o = {}) => { const [w, h] = s.size(name), k = o.scale || 1; s.spr(name, cx - w * k / 2, cy - h * k / 2, o); };
const pk = (s, x, y, n, c = "y") => { s.box(x, y, 13, 11, c, "k"); s.text(String(n), x + 5, y + 3, "k", 1); };

module.exports = {
  // 맞으면 뒤로 밀려난다. 밀림이 없으면 밋밋하다.
  "knockback": { sec: 10, draw(s, t) {
    s.bg("c"); ground(s, 78);
    const hit = (t0, push, ti) => {
      // 사람이 다가와 망치로 치고, 슬라임이 밀려난다
      const px = t < t0 ? s.mix(10, 40, s.ease(s.seg(t, t0 - 1.4, t0))) : 40;
      s.spr("person", px, 44, { scale: 2 });
      const sw = s.seg(t, t0 - .5, t0);
      const hx = px + 32 + (t < t0 ? sw * 6 : 6);
      s.spr("hammer", hx, 44 + (t < t0 ? sw * 6 : 6), { scale: 1 });
      let sx = 84;
      if (t >= t0) sx = 84 + push * s.ease(s.seg(t, t0, t0 + 1.2));
      const jump = t >= t0 ? Math.sin(Math.PI * s.seg(t, t0, t0 + 1.2)) * 16 : 0;
      s.spr("slime", sx, 58 - jump, { scale: 2, tint: t >= t0 && t < t0 + .5 ? "r" : "o" });
      s.burst(hx + 10, 56, s.seg(t, t0, t0 + .6), "y");
      return sx;
    };
    if (t < 5) {
      hit(2, 42);
      if (t > 3.4) { s.arrow(90, 86, 132, 86, "r", 2); }
      if (t > 3.4) s.label("멀리", 112, 30, "k", "y");
    } else {
      // 두 번째: 밀림 없음
      const t0 = 7;
      const px = 40;
      s.spr("person", px, 44, { scale: 2 });
      const sw = s.seg(t, t0 - .5, t0);
      const hx = px + 32 + (t < t0 ? sw * 6 : 6);
      s.spr("hammer", hx, 44 + (t < t0 ? sw * 6 : 6), { scale: 1 });
      s.spr("slime", 84, 58, { scale: 2, tint: t >= t0 && t < t0 + .5 ? "r" : "o" });
      s.burst(hx + 10, 56, s.seg(t, t0, t0 + .6), "y");
      if (t >= 7.6) s.label("제자리", 116, 28, "k", "y");
    }
    s.say(t < 2 ? "망치로 쳐요" : t < 5 ? "뒤로 쭉 밀려나요" : t < 7.6 ? "밀림이 없으면" : "맞은 느낌이 약해요");
  } },

  // 버튼을 연타해도 멈출 때까지 기다렸다가 한 번만 보낸다.
  "debounce": { sec: 11, draw(s, t) {
    s.bg("b"); ground(s, 80, "s", "d");
    s.spr("server", 128, 40, { scale: 2 }); s.label("서버", 140, 12, "k", "w");
    s.label("버튼", 34, 6, "k", "w");
    const press = (x) => { s.circle(x, 70, 8, "r", "k"); };
    const btn = (down) => { s.rect(16, 74, 36, 6, "d"); s.box(20, down ? 66 : 62, 28, 10 - (down ? 4 : 0), "r", "k"); };
    s.spr("person", 8, 30, { scale: 1 });
    let got = 0;
    const mail = (L) => { if (t >= L && t < L + .9) { pk(s, s.mix(52, 112, s.seg(t, L, L + .9)), 34, "?"); } if (t >= L + .9) got++; };
    if (t < 5.2) {
      const P = [.4, .9, 1.4, 1.9, 2.4, 2.9];
      btn(P.some(p => t >= p && t < p + .2));
      P.forEach(mail);
      if (t > 4.2) s.label("너무 많아요", 104, 58, "r", "w");
    } else {
      const P = [5.6, 6.0, 6.4, 6.8, 7.2, 7.6];
      btn(P.some(p => t >= p && t < p + .15));
      const w = s.seg(t, 7.8, 9.2);
      if (t >= 7.7 && t < 9.2) { s.box(56, 58, 48, 8, "w", "k"); s.rect(58, 60, 44 * w, 4, "g"); }
      if (t >= 7.7 && t < 9.2) s.label("기다려요", 80, 72, "k", "y");
      mail(9.2);
      got = 0; if (t >= 10.1) got = 1;
      if (t >= 10.1) { s.label("한 번만!", 104, 58, "g", "w"); }
    }
    s.say(t < 5.2 ? (t < 2 ? "누를 때마다 보내면" : "서버가 힘들어요") : t < 7.7 ? "마구 눌러도" : t < 9.2 ? "멈출 때까지 기다려요" : "한 번만 보내요");
  } },

  // 계단 모양 가장자리에 중간 색 점을 섞어 부드럽게 보이게 한다.
  "anti-aliasing": { sec: 10, draw(s, t) {
    s.bg("w");
    const C = 5, N = 10, gx = [14, 96], gy = 16;
    s.label("그냥", gx[0] + 25, 2, "k", "y"); s.label("부드럽게", gx[1] + 25, 2, "k", "y");
    const grid = (ox, smooth, k) => {
      s.rect(ox, gy, C * N, C * N, "b");
      for (let c = 0; c < N; c++) {
        const r = N - 1 - c;
        s.rect(ox + c * C, gy + r * C, C, C, smooth ? "d" : "k");
        if (smooth && k && c < Math.floor(N * s.seg(t, 3.5, 5.5)) + 1) { if (c + 1 < N) s.rect(ox + (c + 1) * C, gy + r * C, C, C, "s"); if (r - 1 >= 0) s.rect(ox + c * C, gy + (r - 1) * C, C, C, "s"); }
      }
      for (let i = 0; i <= N; i++) { s.rect(ox + i * C, gy, 1, C * N, "s"); s.rect(ox, gy + i * C, C * N + 1, 1, "s"); }
    };
    grid(gx[0], false, false);
    if (t < 3) { s.rect(gx[1], gy, C * N, C * N, "b"); for (let i = 0; i <= N; i++) { s.rect(gx[1] + i * C, gy, 1, C * N, "s"); s.rect(gx[1], gy + i * C, C * N + 1, 1, "s"); } }
    else grid(gx[1], true, t >= 3.5);
    if (t >= 3 && t < 6.2) { const bob = Math.round(Math.sin(t * 6) * 2); s.arrow(80, 40 + bob, 66, 40 + bob, "r", 2); }
    if (t >= 6.2) {
      // 멀리서 본 모습
      s.label("실제 크기", 80, 72, "k", "y");
      const small = (ox, smooth) => { for (let c = 0; c < N; c++) { const r = N - 1 - c; s.rect(ox + c * 2, 70 + r * 2, 2, 2, smooth ? "d" : "k"); if (smooth) { if (c + 1 < N) s.rect(ox + (c + 1) * 2, 70 + r * 2, 2, 2, "s"); if (r > 0) s.rect(ox + c * 2, 70 + (r - 1) * 2, 2, 2, "s"); } } };
      small(gx[0] + 15, false); small(gx[1] + 15, true);
    }
    s.say(t < 3 ? "네모 점으로 그은 선은" : t < 6.2 ? "중간 색을 섞어요" : "계단이 덜 보여요");
  } },

  // 소리의 크기 곡선: 커지고, 조금 줄고, 유지되고, 사라진다.
  "adsr": { sec: 11, draw(s, t) {
    s.bg("w");
    // 그래프 틀
    s.line(44, 86, 154, 86, "d", 1); s.line(44, 86, 44, 10, "d", 1);
    const pts = [[44, 86, "r"], [64, 20, "r"], [80, 44, "o"], [118, 44, "g"], [146, 86, "u"]];
    const T = [1, 2.4, 3.6, 7, 9.4];
    // 곡선 진행
    let cur = 86;
    for (let i = 1; i < pts.length; i++) {
      const p = s.seg(t, T[i - 1], T[i]);
      if (p <= 0) break;
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      s.line(x0, y0, s.mix(x0, x1, p), s.mix(y0, y1, p), pts[i][2], 3);
      cur = s.mix(y0, y1, p);
    }
    const vol = (86 - cur) / 66;
    // 건반과 손
    const down = t >= 1 && t < 7;
    s.box(6, 64, 30, 28, "w", "k");
    s.rect(7, down ? 72 : 66, 28, down ? 19 : 25, down ? "b" : "w");
    s.spr("hand", 12, down ? 42 : 36, { scale: 1, tint: "f" });
    // 스피커와 음표
    s.spr("speaker", 12, 12, { scale: 1 });
    if (vol > .05) { s.spr("note", 30, 24 - vol * 10, { scale: vol > .6 ? 2 : 1 }); }
    s.say(t < 2.4 ? "건반을 누르면 커져요" : t < 3.6 ? "조금 줄어들고" : t < 7 ? "누르는 동안 이어져요" : "손을 떼면 사라져요");
  } },

  // 확인 창이 뜨면 뒤 화면은 눌러도 반응하지 않는다.
  "modal": { sec: 11, draw(s, t) {
    s.bg("c");
    s.box(8, 6, 144, 86, "w", "k");
    s.box(16, 14, 40, 26, "o", "k"); s.spr("chest", 26, 18, { scale: 1 });
    s.box(64, 14, 40, 26, "y", "k"); s.spr("coin", 78, 20, { scale: 1 });
    s.box(112, 14, 32, 26, "g", "k"); s.spr("tree", 120, 22, { scale: 1 });
    s.spr("bomb", 30, 56, { scale: 1 });
    const open = t >= 1.2 && t < 8;
    if (open) {
      for (let y = 6; y < 92; y += 2) for (let x = 8 + (y % 4 ? 0 : 2); x < 152; x += 4) s.rect(x, y, 2, 2, "n");
      s.box(34, 24, 92, 50, "w", "k");
      s.label("지울까요?", 80, 30, "k");
      s.box(44, 52, 32, 16, "g", "k"); s.text("예", 53, 55, "w");
      s.box(84, 52, 34, 16, "s", "k"); s.text("아니", 90, 55, "k");
    }
    // 손가락(화살표)
    let cx = 120, cy = 70;
    if (t >= 3 && t < 5) { const p = s.ease(s.seg(t, 3, 4)); cx = s.mix(120, 84, p); cy = s.mix(70, 26, p); }
    else if (t >= 5 && t < 8) { const p = s.ease(s.seg(t, 5.6, 7)); cx = s.mix(84, 56, p); cy = s.mix(26, 58, p); }
    else if (t >= 8) { cx = 56; cy = 58; }
    s.arrow(cx + 10, cy + 10, cx, cy, "r", 2);
    if (t >= 4 && t < 5.6) { s.label("안 눌려요", 80, 2, "r", "w"); }
    if (t >= 7 && t < 8) s.burst(56, 58, s.seg(t, 7, 8), "y");
    if (t >= 8.3) s.label("닫혔어요", 80, 64, "g", "w");
    s.say(t < 1.2 ? "화면이 떠 있어요" : t < 4 ? "창이 뜨고 뒤가 어두워져요" : t < 7 ? "뒤 화면은 눌러도 안 돼요" : "창에 답해야 닫혀요");
  } },

  // 데이터 조각이 가다가 하나 사라지면 받는 쪽에 구멍이 생긴다.
  "packet-loss": { sec: 11, draw(s, t) {
    s.bg("c"); ground(s, 60, "s", "d");
    s.spr("person", 6, 30, { scale: 1 }); s.label("보내요", 30, 8, "k", "w");
    s.spr("pc", 136, 30, { scale: 1 }); s.label("받아요", 130, 8, "k", "w");
    s.rect(24, 48, 106, 2, "w");
    for (let i = 0; i < 5; i++) {
      const L = .5 + i * 1.0, dur = 2.2;
      if (t < L || t > L + dur) continue;
      const p = s.seg(t, L, L + dur);
      if (i === 2 && p > .5) { if (p < .65) s.burst(s.mix(24, 120, .5) + 6, 40, (p - .5) / .15, "r"); continue; }
      pk(s, s.mix(24, 120, p), 36, i + 1);
    }
    for (let i = 0; i < 5; i++) {
      const x = 22 + i * 26, arrive = .5 + i * 1.0 + 2.2;
      s.box(x, 68, 22, 22, "w", "k");
      if (i === 2) { if (t >= arrive) { s.box(x, 68, 22, 22, "m", "r"); s.text("?", x + 8, 72, "r", 2); } }
      else if (t >= arrive) pk(s, x + 5, 73, i + 1);
    }
    s.say(t < 3 ? "조각들이 날아가요" : t < 5 ? "가다가 하나가 사라져요" : "받는 쪽에 구멍이 생겨요");
  } },

  // 글을 작은 조각으로 자르고, 조각마다 번호를 붙여 읽는다.
  "token": { sec: 11, draw(s, t) {
    s.bg("b");
    let robotX = 80; const parts = ["나는", "피자", "를", "좋아", "해요"], ids = ["412", "907", "35", "618", "77"];
    const W = parts.map(p => s.textWidth(p));
    const total = W.reduce((a, b) => a + b + 6, 0), gap = 1 + 4 * s.ease(s.seg(t, 2, 3.5));
    let x0 = 80 - (total + gap * 4) / 2;
    if (t < 2) { s.box(10, 24, 140, 24, "w", "k"); s.text("나는 피자를 좋아해요", 80 - s.textWidth("나는 피자를 좋아해요") / 2, 30, "k"); }
    else {
      let x = x0;
      parts.forEach((p, i) => {
        const on = t >= 7 && Math.floor((t - 7) / .6) === i;
        s.box(x, 24, W[i] + 6, 24, on ? "y" : "w", "k");
        s.text(p, x + 3, 30, "k");
        if (t >= 4.5) { s.label(ids[i], x + (W[i] + 6) / 2, 56, "u", "w"); }
        if (on) robotX = x + (W[i] + 6) / 2;
        x += W[i] + 6 + gap;
      });
    }
    if (t >= 2 && t < 3.6) s.label("싹둑!", 80, 6, "r", "w");
    if (t >= 7) { s.spr("robot", robotX - 7, 70, { scale: 1 }); }
    if (t >= 9) s.label("토큰 5개", 80, 6, "k", "y");
    s.say(t < 2 ? "글이 있어요" : t < 4.5 ? "작은 조각으로 잘라요" : t < 7 ? "조각마다 번호를 붙여요" : "이 조각 수를 세어요");
  } },

  // 두 네모가 가로로도 세로로도 겹쳐야 부딪힌 것이다.
  "aabb-collision": { sec: 11, draw(s, t) {
    s.bg("b");
    const ox = 70, oy = 12, ow = 34, oh = 34, pw = 26, ph = 26;
    let px, py;
    if (t < 5) { py = 56; px = s.mix(6, 126, s.seg(t, .3, 4.7)); }
    else { const up = s.ease(s.seg(t, 5, 6)); py = s.mix(56, 24, up); px = t < 6 ? 126 : s.mix(126, 100, 0); if (t >= 6.2) px = s.mix(126, 6, s.seg(t, 6.2, 6.6)); if (t >= 6.6) px = s.mix(6, 86, s.seg(t, 6.6, 8.6)); }
    const xo = px < ox + ow && px + pw > ox, yo = py < oy + oh && py + ph > oy;
    const hit = xo && yo;
    s.box(ox, oy, ow, oh, hit ? "m" : "o", "k");
    s.box(px, py, pw, ph, hit ? "r" : "c", "k");
    s.spr("person", px + 5, py + 5, { scale: 1 });
    // 가로 그림자
    s.rect(ox, 84, ow, 3, "o"); s.rect(px, 89, pw, 3, "u");
    s.rect(Math.max(ox, px), 84, Math.max(0, Math.min(ox + ow, px + pw) - Math.max(ox, px)), 8, xo ? "g" : "b");
    // 세로 그림자
    s.rect(146, oy, 3, oh, "o"); s.rect(151, py, 3, ph, "u");
    if (yo) s.rect(146, Math.max(oy, py), 8, Math.min(oy + oh, py + ph) - Math.max(oy, py), "g");
    if (hit) { s.label("부딪혔어요!", 66, 64, "r", "w"); s.burst(ox + ow / 2, oy + oh / 2, (t * 1.5) % 1, "y"); }
    else if (t < 5 && xo) s.label("가로만 겹쳐요", 48, 36, "k", "y");
    s.say(t < 5 ? (xo ? "가로는 겹쳐도" : "한쪽만 겹치면 안 닿아요") : hit ? "둘 다 겹치면 닿아요" : "이번엔 높이를 맞춰요");
  } },

  // 가능한 번호를 차례로 전부 넣다 보면 언젠가는 열린다.
  "brute-force": { sec: 11, draw(s, t) {
    s.bg("c"); ground(s, 80, "s", "d");
    const p = s.seg(t, .5, 8.5), n = Math.floor(43 * p * p), open = t >= 8.6;
    s.spr("robot", 10, 40, { scale: 2 });
    if (open) { s.spr("chest", 104, 36, { scale: 2 }); s.burst(118, 50, s.seg(t, 8.6, 9.8), "y"); }
    else s.spr("lock", 112, 32, { scale: 2 });
    const code = String(open ? 42 : n).padStart(4, "0");
    s.box(50, 22, 48, 24, "k", "k"); s.text(code, 56, 28, open ? "l" : "y", 2);
    if (!open) { s.spr("cross", 56, 50, {}); s.text("틀림", 70, 50, "r", 1); } else { s.spr("check", 56, 50, {}); s.text("열림", 70, 50, "g", 1); }
    s.label("시도 " + (open ? 43 : n + 1) + "번", 74, 70, "k", "w");
    s.say(t < .5 ? "잠긴 자물쇠예요" : !open ? (t < 4 ? "번호를 차례로 넣어 봐요" : "틀리면 다음 번호로 가요") : "언젠가는 열려요");
  } },

  // 흩어진 재료를 빌드 기계에 넣으면 실행 파일이 나온다.
  "build": { sec: 11, draw(s, t) {
    s.bg("b"); ground(s, 80, "s", "d");
    const items = [["코드", "bug", 12], ["그림", "tree", 34], ["소리", "note", 56]];
    const goT = [1.5, 2.6, 3.7];
    s.box(86, 22, 34, 50, "d", "k");
    const run = t > 4.4 && t < 7;
    const sh = run ? (Math.floor(t * 10) % 2 ? 1 : -1) : 0;
    s.spr("gear", 93 + sh, 28, { scale: 2 });
    s.rect(92, 58, 22, 8, "s"); s.rect(110, 59, 6, 6, run ? "g" : "r");
    items.forEach(([name, sp, y0], i) => {
      const y = 6 + i * 24;
      let x = 6, vis = true;
      if (t >= goT[i]) { x = s.mix(6, 84, s.ease(s.seg(t, goT[i], goT[i] + 1))); if (t > goT[i] + 1) vis = false; }
      if (vis) { s.box(x, y, 50, 22, "w", "k"); s.spr(sp, x + 4, y + 4, {}); s.text(name, x + 20, y + 4, "k", 1); }
    });
    if (t >= 7) {
      const x = s.mix(118, 130, s.ease(s.seg(t, 7, 8)));
      s.box(x, 44, 28, 34, "u", "k"); s.rect(x + 4, 48, 20, 10, "w");
      s.line(x + 10, 51, x + 10, 55, "u", 2); s.line(x + 10, 51, x + 15, 53, "u", 1);
      s.label("실행 파일", 126, 3, "k", "y");
      s.burst(x + 14, 60, s.seg(t, 7.1, 8.4), "y");
    }
    s.say(t < 1.5 ? "재료가 따로 있어요" : t < 4.4 ? "기계에 하나씩 넣어요" : t < 7 ? "하나로 묶는 중이에요" : "실행 파일이 나와요");
  } }
};
