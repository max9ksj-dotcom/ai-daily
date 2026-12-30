# 나만의 데일리

매일 아침 7시, 움직이는 도트 그림으로 보는 용어 10개와 어제의 AI 이슈를 읽는 정적 웹 앱입니다. 휴대폰 홈 화면이나 컴퓨터에 설치할 수 있고, 인터넷이 끊겨도 마지막으로 받은 내용이 보입니다.

주소: https://max9ksj-dotcom.github.io/ai-daily/

앱 내려받기(안드로이드, 윈도우): https://github.com/max9ksj-dotcom/ai-daily/releases/latest

- `apps/android/`: 안드로이드 앱. `build.ps1`로 APK를 만듭니다. 매일 아침 7시 알림을 휴대폰이 직접 띄웁니다. 서명 키는 저장소에 없습니다.
- `apps/windows/`: 윈도우 앱과 설치 파일. `.github/workflows/windows-app.yml`이 만들고 시험합니다.
- 두 앱은 이 사이트를 화면으로 쓰므로 내용이 바뀌어도 다시 설치하지 않습니다.
- `index.html`, `style.css`, `app.js`: 화면. 사이트 배포가 밀려 오늘 것이 없으면 `app.js`가 raw.githubusercontent.com에서 이 저장소의 `data/`와 `dots/`를 직접 읽습니다. 실행하지 않고 글자로만 읽으므로, 데이터 파일은 지금처럼 문자열, 숫자, 목록, 객체로만 적습니다.
- `ask.js`: 질문 칸과 대답 창. 키가 없으면 claude.ai에 만들어 둔 질문 페이지(아티팩트)를 질문이 적힌 채로 열어, 보는 사람의 Claude 계정으로 답을 받습니다. 그 페이지는 주인만 볼 수 있으므로, 다른 사람을 위해 claude.ai 채팅 링크도 함께 둡니다. 쓰는 사람이 자기 Claude API 키를 넣어 두면 창 안에서 바로 답합니다. 키는 그 기기의 localStorage에만 저장됩니다. **이 저장소에 키를 적으면 안 됩니다.**
- `manifest.webmanifest`, `sw.js`, `icons/`: 홈 화면 추가와 오프라인
- `data/terms.js`: 용어. 새 날짜 객체를 `window.TERMS` 맨 앞에 추가합니다. 하루에 10개, 열 분야에서 하나씩입니다.
- `data/news.js`: AI 이슈. 새 날짜 객체를 `window.NEWS` 맨 앞에 추가합니다. `date`는 올린 날이고, 2026-12-30부터 내용은 그 전날의 이슈입니다.
  - `project`: model / product / dev / research / industry / video
  - `verify`: `{ level: "official" | "cross", note }`. 공식 발표 1곳 또는 신뢰 매체 2곳 이상이어야 실립니다.
- `dots/날짜.js`: 그날 용어 10개의 도트 장면. `node tools/dot.js 날짜`가 `dots/날짜/이름.png`(움직이는 PNG)로 그립니다. 한글 도트 글꼴도 `tools/dot.js` 안에서 자모를 짜 맞춰 만듭니다.
- `tools/check.js`: 올리기 전 검사. `node tools/check.js 2026-12-30`처럼 날짜를 주면 두 파일의 맨 앞 날짜도 확인합니다.
- 주소 뒤에 `#past`(지난 날) 또는 `#d-2026-12-28`(그날)을 붙이면 그 화면이 열립니다.
- 매일 아침 클라우드 예약 작업이 두 데이터 파일을 갱신하고, 7시에 노트북 알림이 뜹니다.

빌드 과정 없이 GitHub Pages(main 브랜치 루트)로 바로 배포됩니다. 로컬에서는 `python -m http.server`로 열어 봅니다.
