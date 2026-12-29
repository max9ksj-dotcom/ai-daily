# 나만의 데일리

매일 아침 7시, 자세히 풀어 쓴 용어 10개와 어제의 AI 이슈를 읽는 정적 웹 앱입니다. 휴대폰 홈 화면이나 컴퓨터에 설치할 수 있고, 인터넷이 끊겨도 마지막으로 받은 내용이 보입니다.

주소: https://max9ksj-dotcom.github.io/ai-daily/

- `index.html`, `style.css`, `app.js`: 화면
- `manifest.webmanifest`, `sw.js`, `icons/`: 앱 설치와 오프라인
- `data/terms.js`: 용어. 새 날짜 객체를 `window.TERMS` 맨 앞에 추가합니다. 하루에 10개, 열 분야에서 하나씩입니다.
- `data/news.js`: AI 이슈. 새 날짜 객체를 `window.NEWS` 맨 앞에 추가합니다. `date`는 올린 날이고, 2026-12-30부터 내용은 그 전날의 이슈입니다.
  - `project`: model / product / dev / research / industry / video
  - `verify`: `{ level: "official" | "cross", note }`. 공식 발표 1곳 또는 신뢰 매체 2곳 이상이어야 실립니다.
- `tools/check.js`: 올리기 전 검사. `node tools/check.js 2026-12-30`처럼 날짜를 주면 두 파일의 맨 앞 날짜도 확인합니다.
- 주소 뒤에 `#past`(지난 날) 또는 `#d-2026-12-28`(그날)을 붙이면 그 화면이 열립니다.
- 매일 아침 클라우드 예약 작업이 두 데이터 파일을 갱신하고, 7시에 노트북 알림이 뜹니다.

빌드 과정 없이 GitHub Pages(main 브랜치 루트)로 바로 배포됩니다. 로컬에서는 `python -m http.server`로 열어 봅니다.
