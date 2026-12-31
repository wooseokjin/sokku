# 소꾸 독립 작업판
## 지금 작업 중
없음
## 인계
Claude(클로디) BG07 · 2026-12-31 · 우군 확정 순서(가입 없이 방 만들기 → 원하면 아이디·비밀번호로 지키기)로 서버 기능 4개. ① 친구가 남긴 흔적이 다음 친구에게도 보임(이름·시각은 주인만), 청소하면 똥과 냉장고가 정리됨 ② 내 방 지키기·내 방 있어요·비밀번호 바꾸기·이 기기에서 나가기. 이메일 없음, 분실 복구 없음 ③ 방문 별명 기억 ④ 새로 온 것만 CCTV(숫자 배지, 마지막 8장면 재연, 나머지는 글). 변경: public/api.php, app.js, index.html CSS 두 줄, room.js는 똥 자리와 그 방문객 위치만(코기에 가려 안 보였음), check-server.mjs 새로 씀(임시 DB 사용, 로컬 DB를 건드리지 않음), sokku.html·public/index.html, 캡처, README·START-HERE. DB는 표 3개(accounts, sessions, seen)가 자동으로 추가되고 기존 방과 쿠키는 그대로 열림. 확인: check.mjs, check-server.mjs(Linux php-cgi 8.3), 이전 api.php로 만든 방이 새 api.php에서 열림. 미확인: Windows에서 새 check-server.mjs, 카페24 PHP 7.3·PDO_SQLite·쓰기 권한, 실기기와 카톡 안 브라우저. 남은 디자인 후보(리라): 토끼 등 귀여운 미니미 고르기, 주인·방문객 크기 통일(CCTV 때 주인이 작아짐), 폰에서 방 크게, 장난 창에 도트 그림, 320px에서 장난 창 닫기 잘림.
회사 Codex BG06 · 2026-12-31 · [공통 인계](START-HERE.md) 작성, AGENTS.md·CLAUDE.md·README.md에서 연결. 문서 로컬 링크와 Git 상태 확인. 코드 변경 및 검사 재실행 없음. BG05·06 로컬 미커밋, 카페24 미확인. 다음 작업자는 공통 인계와 실제 변경을 대조하고 우군의 다음 요청 확인.
회사 Codex BG05 · app/sokku 첫 화면 토끼, 코기, 배경과 미니미 조정. room.js, index.html, app.js, sokku.html, public/index.html, 캡처 3장. node check.mjs 및 node check-server.mjs 통과. 카페24 미검증, 미배포. 다음은 public 두 파일 업로드 후 운영 방 생성 확인.
회사 Codex BG04 · 2026-12-31 · app/sokku 이름 변경 a575e1c 및 이전 첫 커밋을 wooseokjin/sokku main에 푸시. origin/main 추적 및 원격 해시 확인, DB와 IDE 설정 제외. 운영 미배포. 다음은 IntelliJ에서 소꾸 원격 확인.
회사 Codex BG03 · 2026-12-31 · app/sokku로 .git 포함 이전. app.js, index.html, build.mjs, check.mjs, sokku.html, public/index.html, 캡처 3장, README, 작업판, IDE 모듈 및 루트 Git 매핑 변경. DB 경로와 내부 키 유지. node check.mjs 및 node check-server.mjs 통과, 첫 커밋 유지. IDE 화면 및 운영 미확인. 이전 빈 디렉터리는 잠금 해제 후 정리. 다음은 IntelliJ에서 소꾸 이름 변경 커밋.
회사 Codex BG02 · 2026-12-31 · 방긋 main 독립 Git 초기화, .gitignore 보강, 루트 .idea/vcs.xml에 방긋 추가. 기존 회사 매핑 유지. XML 두 경로, DB·IDE·환경 파일 제외와 첫 커밋 대상 확인. IDE 화면 미확인, 원격 미연결. 다음은 IntelliJ 매핑 확인.
회사 Codex BG01 · 2026-12-31 · app/banggeut 독립 방 서버 연동 완료. app.js, build.mjs, banggeut.html, public/index.html 및 api.php, check-server.mjs, .gitignore, README, COLLAB. PHP 구문 통과. 로컬 포트 제한으로 Chrome 두 컨텍스트에서 CGI 직접 연결 검사 통과(주인 부재 중 방문, 비공개 기록, 재접속 재생). 운영 미배포. 다음은 우군이 호스팅 PDO_SQLite와 비공개 경로 권한 확인 후 public 두 파일 배포 및 실기기 확인.
