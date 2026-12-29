// 2026-12-30 용어 그림. 만들기: node tools/dot.js 2026-12-30 --sheet /tmp/sheet
const ground = (s, y, c = "l", line = "g") => { s.rect(0, y, 160, 95 - y, c); s.rect(0, y, 160, 2, line); };
const at = (s, name, cx, cy, o = {}) => { const [w, h] = s.size(name), k = o.scale || 1; s.spr(name, cx - w * k / 2, cy - h * k / 2, o); };

module.exports = {
  // 스킬을 쓰면 버튼이 어두워지고 숫자가 줄어든다. 다 돌면 다시 쓸 수 있다.
  "cooldown": { sec: 9, draw(s, t) {
    s.bg("c"); ground(s, 78);
    const fire = (a, b) => { if (s.on(t, a, b)) { const p = s.seg(t, a, b); s.spr("fire", s.mix(50, 112, p), 56 - Math.sin(p * Math.PI) * 6, { scale: 2 }); } };
    fire(.6, 1.5); fire(6.8, 7.7);
    const hit = s.on(t, 1.5, 2) || s.on(t, 7.7, 8.2);
    s.spr("slime", 120, 62, { tint: hit && s.blink(t, 8) ? "r" : "g", scale: 2 });
    const sw = s.seg(t, 1.5, 6.4), ready = t < 1.5 || t >= 6.4, cast = s.on(t, .6, 1.5) || s.on(t, 6.8, 7.7);
    s.walk(14, 44, 0, { tint: "u", scale: 2 });
    s.label("쿨다운", 128, 5, "k", "w");
    s.box(110, 22, 36, 36, ready ? "y" : "s"); at(s, "fire", 128, 40, { scale: 2, ghost: ready ? null : "d" });
    if (!ready) { s.rect(111, 23, 34, Math.round(34 * (1 - sw)), "d"); s.text(String(Math.ceil(5 * (1 - sw))), 124, 32, "w", 3); }
    if (ready && s.blink(t, 4) && t > 6.4) s.frame(108, 20, 40, 40, "o", 2);
    if (s.on(t, 3, 4)) { at(s, "cross", 128, 40, { scale: 2 }); s.label("아직!", 80, 22, "r", "w"); }
    s.say(t < 1.5 ? "스킬을 쓰면" : t < 6.4 ? "다음에 쓰려면 기다려요" : "시간이 다 돌면 또 써요");
  } },

  // 줄 선 순서대로 먼저 온 사람부터 들어가고, 새 사람은 맨 뒤에 선다.
  "queue": { sec: 9, draw(s, t) {
    s.bg("b"); ground(s, 78, "s", "d");
    const d = s.ease(s.seg(t, 2, 3)) + s.ease(s.seg(t, 4.4, 5.4)), tint = ["r", "u", "g", "p", "o"];
    for (let i = 0; i < 5; i++) {
      const slot = i - d, tx = 98 - slot * 28; let x = tx, moving = (t > 2 && t < 3) || (t > 4.4 && t < 5.4);
      if (i === 4) { if (t < 6) continue; const p = s.seg(t, 6, 7.6); x = s.mix(-30, 98 - (4 - 2) * 28, p); moving = p < 1; }
      s.walk(x, 46, moving ? t : 0, { tint: tint[i], scale: 2 });
      s.text(String(i + 1), x + 8, 34, "k", 2);
    }
    s.box(126, 24, 32, 54, "n"); s.rect(130, 30, 24, 48, "k"); s.label("입구", 142, 6, "k", "y");
    s.say(t < 2 ? "순서대로 줄을 서요" : t < 6 ? "먼저 온 사람부터 입장" : "새 사람은 맨 뒤에 서요");
  } },

  // 그림 여러 장을 한 장에 모아 두고, 한 칸씩 골라 보여 주면 움직인다.
  "sprite-sheet": { sec: 9, draw(s, t) {
    s.bg("w");
    const W = [16, 10, 4, 10];
    const coin = (cx, cy, k, w) => { const ww = w * k, hh = 18 * k; s.box(cx - ww / 2, cy - hh / 2, ww, hh, "y", "o"); if (w > 6) s.rect(cx - 1, cy - hh / 2 + 3 * k, 2, hh - 6 * k, "o"); };
    const idx = t < 2 ? -1 : t < 4.8 ? Math.floor((t - 2) / .8) % 4 : Math.floor((t - 4.8) / .2) % 4;
    s.label("그림 모음", 80, 3, "k");
    for (let i = 0; i < 4; i++) { const x = 8 + i * 38; s.box(x, 18, 30, 30, "b"); coin(x + 15, 33, 1, W[i]); if (i === idx) s.frame(x - 2, 16, 34, 34, "r", 2); }
    s.label("화면", 26, 64, "k");
    s.box(50, 52, 100, 40, "c"); coin(100, 72, 2, idx < 0 ? 16 : W[idx]);
    s.say(t < 2 ? "그림 여러 장을 한 장에" : t < 4.8 ? "한 칸씩 골라서 보여 주면" : "동전이 도는 것 같아요");
  } },

  // 탁 트인 곳은 소리가 한 번, 벽이 있는 방은 소리가 여러 번 되돌아와 섞인다.
  "reverb": { sec: 10, draw(s, t) {
    const room = t >= 3.6;
    if (room) { s.bg("b"); s.rect(0, 0, 14, 95, "t"); s.rect(146, 0, 14, 95, "t"); s.rect(0, 84, 160, 11, "d"); } else { s.bg("c"); ground(s, 84); }
    const shouts = room ? [4.2, 5.2, 6.2, 7.2] : [.6], cols = ["o", "y", "m", "s"];
    shouts.forEach((a, k) => { const r = (t - a) * 46; if (r > 0 && r < 90) s.circle(80, 52, Math.round(r), null, room ? cols[k] : "u"); });
    s.walk(68, 52, 0, { tint: "u", scale: 2 });
    if (s.on(t, 4.2, 5.4) || s.on(t, .6, 1.8)) { s.bubble(96, 12, 56, 22, "left"); s.text("야호!", 102, 17, "r"); }
    s.say(t < 3.6 ? "탁 트인 곳에서는 한 번" : t < 6 ? "벽이 있는 방에서는" : "소리가 여러 번 되돌아와요");
  } },

  // 아이콘만 봐서는 뭔지 모를 때 마우스를 올리면 작은 설명이 뜬다.
  "tooltip": { sec: 9, draw(s, t) {
    s.bg("b");
    const names = ["key", "shield", "bomb"], sx = [30, 65, 100];
    names.forEach((n, i) => { s.box(sx[i], 56, 30, 30, "w"); at(s, n, sx[i] + 15, 71, { scale: 2 }); });
    const move = s.ease(s.seg(t, 0.5, 2.2)) - s.ease(s.seg(t, 6, 7.4));
    const hx = s.mix(120, 76, Math.min(1, move)), hy = s.mix(72, 66, Math.min(1, move));
    const tip = t > 3.2 && t < 6.2;
    if (tip) { s.box(44, 4, 72, 40, "y"); s.text("방패", 52, 10, "k"); s.text("방어 +5", 52, 26, "r"); s.rect(78, 44, 4, 6, "k"); s.rect(79, 44, 2, 5, "y"); }
    if (t >= 2.2 && t < 6) s.frame(63, 54, 34, 34, "o", 2);
    s.spr("hand", hx, hy, { scale: 2 });
    s.say(t < 2.2 ? "이게 뭔지 잘 모르겠어요" : t < 6.2 ? "올려 보면 설명이 떠요" : "치우면 사라져요");
  } },

  // 신호가 갔다 돌아오는 시간이 핑. 먼 서버는 더 오래 걸린다.
  "ping": { sec: 9, draw(s, t) {
    s.bg("w");
    const rows = [[30, 66, "24MS", 2.3], [68, 134, "55MS", 5.4]];
    s.label("가까운 서버", 66, 2, "g"); s.label("먼 서버", 128, 48, "r");
    rows.forEach(([y, sx, ms, back], i) => {
      const yy = y + 14;
      s.line(30, yy, sx - 12, yy, "s", 2); at(s, "pc", 16, yy, { scale: 1 }); at(s, "server", sx, yy, { scale: 1 });
      const p = (t - .5) / (back - .5 + 0), q = s.seg(t, .5, .5 + (back - .5) / 2), r = s.seg(t, .5 + (back - .5) / 2, back);
      if (t > .5 && t < back) { const x = t < .5 + (back - .5) / 2 ? s.mix(30, sx - 12, q) : s.mix(sx - 12, 30, r); at(s, "mail", x, yy - 8, { scale: 1 }); }
      if (t >= back) s.text(ms, 26, yy - 22 + 0, "u", 2);
    });
    s.say(t < 2.3 ? "신호가 왕복하는 시간" : t < 5.4 ? "먼 서버는 더 오래 걸려요" : "이 시간이 핑이에요");
  } },

  // 모르는 걸 물으면 그럴듯하게 지어내서 자신 있게 답한다.
  "hallucination": { sec: 10, draw(s, t) {
    s.bg("b"); ground(s, 84, "s", "d");
    s.walk(8, 52, t > 6.2 ? 0 : t * .5, { tint: "u", scale: 2 });
    s.spr("robot", 124, 52 + (Math.floor(t * 3) % 2) * 2, { tint: "o", scale: 2 });
    if (t < 6.2) { s.bubble(4, 8, 84, 22, "left"); s.text("어제 점심은?", 10, 13, "k"); }
    else { s.bubble(4, 8, 96, 22, "left"); s.text("사실은 김밥!", 10, 13, "g"); }
    if (s.on(t, 1.4, 3.4)) { s.text("...", 126, 36, "d", 3); }
    if (t >= 3.4) { s.bubble(88, 40, 66, 22, "right"); s.text("피자예요!", 94, 45, "r"); }
    if (t >= 6.2) { at(s, "cross", 78, 54, { scale: 2 }); }
    s.say(t < 3.4 ? "AI가 모르는 걸 물으면" : t < 6.2 ? "그럴듯하게 지어내요" : "틀려도 자신 있게 말해요");
  } },

  // 같은 씨앗이면 같은 순서로 나오고, 씨앗이 바뀌면 다른 순서가 나온다.
  "random-seed": { sec: 10, draw(s, t) {
    s.bg("w");
    const R = [["7", [.5, 1, 1.5], [3, 5, 2], "l"], ["7", [3, 3.5, 4], [3, 5, 2], "l"], ["8", [6, 6.5, 7], [6, 1, 4], "m"]];
    R.forEach(([seed, ts, v, c], r) => {
      const y = 6 + r * 29;
      s.box(4, y, 52, 24, "y"); s.text("씨앗 " + seed, 9, y + 5, "k");
      ts.forEach((a, k) => {
        if (t < a - .45) return; const x = 66 + k * 30, roll = t < a;
        s.box(x, y, 24, 24, roll ? "s" : c); s.text(roll ? String((Math.floor(t * 30) + k * 2 + r) % 6 + 1) : String(v[k]), x + 8, y + 5, "k", 3);
      });
    });
    if (t > 4.2) at(s, "check", 155, 49, { scale: 1 });
    s.say(t < 2.6 ? "씨앗 7로 굴렸어요" : t < 5.6 ? "또 씨앗 7이면 똑같아요" : "씨앗이 바뀌면 달라져요");
  } },

  // 글을 넣으면 짧은 코드가 나온다. 한 글자만 달라도 완전히 다르고 같은 글은 늘 같다.
  "hash": { sec: 9, draw(s, t) {
    s.bg("c"); ground(s, 80, "s", "d");
    const C = [["사과", "A3F9"], ["사과!", "5C0E"], ["사과", "A3F9"]], n = Math.min(2, Math.floor(t / 3)), q = t - n * 3;
    const prev = n > 0 ? C[n - 1][1] : null;
    if (q < 1.6) { const p = s.ease(s.seg(q, 0, 1.2)); const w = s.textWidth(C[n][0]) + 12; s.box(s.mix(-40, 62 - w, p), 36, w, 22, "y"); s.text(C[n][0], s.mix(-40, 62 - w, p) + 6, 41, "k"); }
    if (q >= 1.6) { s.box(108, 36, 44, 22, "g"); s.text(C[n][1], 114, 41, "w"); } else if (prev) { s.box(108, 36, 44, 22, "s"); s.text(prev, 114, 41, "d"); }
    s.box(62, 22, 40, 50, "d"); at(s, "gear", 82, 47, { scale: 2 }); s.label("해시", 82, 6, "k", "w");
    s.say(n === 0 ? "넣으면 짧은 코드가 나와요" : n === 1 ? "한 글자만 달라도 딴 코드" : "같은 글은 늘 같은 코드");
  } },

  // 서비스 중인 게임에 버그가 생기면 작은 수정만 빨리 만들어 바로 고친다.
  "hotfix": { sec: 9, draw(s, t) {
    s.bg("b"); ground(s, 82, "s", "d");
    const fixed = t >= 6, bug = t < 6;
    s.box(6, 14, 98, 66, "c"); s.rect(7, 62, 96, 17, "l"); s.label("지금 하는 게임", 55, 0, "k", "w");
    s.spr("slime", 20, 44, { tint: bug && s.blink(t, 6) ? "r" : "g", scale: 2 });
    if (bug) { s.spr("bug", 62 + Math.sin(t * 3) * 16, 34 + Math.sin(t * 5) * 6, { scale: 2 }); if (s.blink(t, 3)) s.text("!", 92, 22, "r", 3); }
    else { at(s, "check", 70, 40, { scale: 2 }); s.burst(70, 40, s.seg(t, 6, 7), "y"); }
    const x = t < 2.6 ? 190 : s.mix(190, 112, s.ease(s.seg(t, 2.6, 5.2)));
    const gone = t > 5.4;
    if (!gone) { s.walk(x, 50, t > 2.6 && t < 5.2 ? t : 0, { tint: "p", scale: 2, flip: true }); if (t > 2.6) { s.box(x - 20, 52, 18, 14, "y"); s.label("수정", x - 11, 28, "k", "y"); } }
    if (s.on(t, 5.2, 6)) { const p = s.seg(t, 5.2, 6); s.box(s.mix(92, 60, p), 52, 18, 14, "y"); }
    s.say(t < 2.6 ? "하는 중에 버그가 생겼어요" : t < 5.4 ? "작은 수정만 서둘러 만들어" : "바로 고쳐서 내보내요");
  } },
};
