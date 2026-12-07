# 포트폴리오 재디자인 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 검정+보라 다크 테마의 반응형 정적 포트폴리오를 새로 만들고, 프로젝트 상세를 "요약 카드 3칸(역할/기술/결과) + 가로 행" 구조로 보여준다.

**Architecture:** 한 페이지 스크롤 사이트. `index.html` 하나에 섹션(home, about, projects, contact)을 두고, CSS는 토큰/공통, 섹션, 프로젝트 컴포넌트로 나눈다. JS는 모바일 메뉴와 현재 섹션 표시만 담당하며, JS 없이도 내용과 링크가 모두 보여야 한다. 첫 화면(home)은 이후 대화에서 설계하므로 이 계획에서는 이름과 한 줄 소개만 있는 자리 표시로 둔다.

**Tech Stack:** HTML5, CSS3(변수, grid, 미디어 쿼리), 바닐라 JS, Pretendard(CDN), 검증용 Node 내장 테스트 러너(`node --test`, 외부 의존성 없음)

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md`

## Global Constraints

- 순수 HTML/CSS/JS 정적 사이트, 빌드 도구 없음
- 바탕 `#0b0b0f`, 보라 포인트 `#8b5cf6`, 글자 대비 WCAG AA 이상
- 폰트: Pretendard 계열
- 구조: 첫 화면 자리 표시 → 소개 → 프로젝트 2개(모이고 2026.09–10, 요리조리 2026.04–06) → 연락처
- 프로젝트 상세: 요약 카드 3칸(역할/기술/결과) + 가로 행. 모바일에서 3칸은 세로로, 행은 라벨이 위로
- 기존 내용은 재구성만 하고 사실을 바꾸지 않음. "이후 다른 팀원이 추가" 같은 범위 표시 유지. 지표·수치를 지어내지 않음
- 인턴·수상·자격증·추가 프로젝트 없음. 넣지 않음
- 접근성: 제목 구조, 키보드 이동, `prefers-reduced-motion`
- 이 폴더는 git 저장소가 아니므로 커밋 단계 없음. 각 작업 끝의 `node --test` 통과가 체크포인트

## Review Focus

1. 320px 너비에서 긴 한글 문장과 `code` 텍스트가 가로로 넘치지 않음
2. JS가 꺼져 있어도 모든 섹션과 링크가 보이고 메뉴로 이동 가능
3. 고정 상단바에 가려지지 않고 앵커 이동 (`scroll-margin-top`)
4. 모션 줄이기 설정에서 부드러운 스크롤·전환 없음
5. 존재하지 않는 파일·앵커를 가리키는 링크 없음

---

## 파일 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 전체 마크업 |
| `css/base.css` | 색·간격 토큰, 리셋, 타이포, 상단바, 컨테이너, 공통 반응형 |
| `css/sections.css` | home 자리 표시, 소개, 연락처, 푸터 |
| `css/project.css` | 프로젝트 컴포넌트(헤더, 요약 카드, 행, 흐름도) |
| `js/main.js` | 모바일 메뉴 토글, 현재 섹션 표시 |
| `tests/site.test.mjs` | 구조·내용·링크·CSS 규칙 검증 |
| `legacy/` | 기존 index.html, styles.css, script.js, assets (내용 참고용, 마지막에 사용자 확인 후 삭제) |

---

### Task 1: 골격, 토큰, 상단바, 자리 표시 home, 소개, 연락처

**Files:**
- Move: 기존 `index.html`, `styles.css`, `script.js`, `assets/` → `legacy/`
- Create: `index.html`, `css/base.css`, `css/sections.css`, `js/main.js`, `tests/site.test.mjs`

**Interfaces:**
- Produces: 섹션 id `home`, `about`, `projects`, `contact`. 상단바 링크 `.nav-link`가 `#about #projects #contact`를 가리킴. CSS 변수 `--bg #0b0b0f`, `--accent #8b5cf6`, `--text`, `--muted`, `--surface`, `--border`. `.container`, `.section-title` 클래스. `<main id="main-content">`와 본문 바로가기 링크.
- Consumes: 없음

- [ ] **Step 1: `node --version`으로 Node 18 이상인지 확인.** 아니면 사용자에게 알린다.
- [ ] **Step 2: 기존 파일을 `legacy/`로 옮긴다.** 내용은 이후 작업에서 참고한다.
- [ ] **Step 3: `tests/site.test.mjs`에 실패하는 테스트를 쓴다.** `node:test`와 `node:fs`만 사용. 이름과 단언:
  - `html basics`: `lang="ko"`, `<meta name="viewport"`, `<h1` 정확히 1개, 본문 바로가기 링크(`href="#main-content"`)
  - `sections exist`: `id="home"`, `id="about"`, `id="projects"`, `id="contact"`
  - `no broken local refs`: html의 `href`/`src` 중 `http`, `mailto:`, `#`로 시작하지 않는 값은 디스크에 존재해야 하고, `#id` 값은 html 안에 해당 `id`가 있어야 함
  - `contact mailto`: `mailto:rud099087@g.shingu.ac.kr` 링크 존재
  - `theme tokens`: `css/base.css`에 `#0b0b0f`와 `#8b5cf6` 포함
  - `a11y css`: `css/base.css`에 `prefers-reduced-motion`과 `scroll-margin-top` 포함
  - `responsive css`: `css/base.css`에 `@media (max-width` 포함
- [ ] **Step 4: `node --test tests/` 실행. 파일이 없어 실패하는지 확인.**
- [ ] **Step 5: `index.html`, `css/base.css`, `css/sections.css`, `js/main.js`를 구현한다.**
  - head: viewport, description, Pretendard CDN, 세 CSS, `defer`로 `js/main.js`
  - home: `<h1>정경찬</h1>`, "백엔드 개발자" 한 줄. 첫 화면 자리 표시임을 HTML 주석으로 남김
  - 소개: 학교 신구대학교 IT소프트웨어과, 졸업 2027년 3월, 포지션 백엔드. 아바타는 사용하지 않음(비워둠)
  - 연락처: 이메일 링크 하나
  - 상단바: 모바일에서 `.nav-toggle` 버튼으로 열림. `aria-expanded` 갱신. JS가 없을 때를 대비해 메뉴는 기본적으로 보이도록 CSS를 짬(JS가 `js` 클래스를 붙인 뒤에만 접힘)
  - `js/main.js`: 메뉴 토글, Esc로 닫기, 스크롤 시 현재 섹션의 `.nav-link`에 `active`. 부드러운 스크롤은 CSS `scroll-behavior`로 하고 reduced-motion에서 끔
  - 모든 섹션에 `scroll-margin-top`으로 상단바 높이만큼 여백
- [ ] **Step 6: `node --test tests/` 실행. 전부 통과 확인.**
- [ ] **Step 7: 브라우저에서 `index.html`을 열어 데스크톱과 폭 360px(개발자 도구)에서 상단바·소개·연락처가 깨지지 않는지 눈으로 확인.**

---

### Task 2: 프로젝트 컴포넌트와 모이고

**Files:**
- Modify: `index.html` (`#projects` 섹션 채움), `tests/site.test.mjs`
- Create: `css/project.css` (head에 링크 추가)

**Interfaces:**
- Consumes: Task 1의 토큰, `.container`, `.section-title`
- Produces: 프로젝트 마크업 계약. Task 3이 같은 구조를 그대로 쓴다.
  ```
  <article class="project" id="…">
    <header class="project-head"> p.eyebrow, h3, p.lead </header>
    <div class="summary"> 정확히 3개 <section class="summary-card" data-summary="role|stack|result"><h4/><p/></section> </div>
    <dl class="rows"> <div class="row"><dt/><dd/></div> × n </dl>
    <div class="flow"> 흐름도(.flow-node, .flow-arrow) </div>
  </article>
  ```
  행 라벨은 순서대로 `담당 기능`, `사용 기술`, `문제와 해결`, `담당 범위`.

- [ ] **Step 1: 테스트를 추가한다.** 이름과 단언:
  - `project contract`: 각 `class="project"` 블록은 `data-summary="role"`, `"stack"`, `"result"`를 각각 정확히 1개 포함하고, `<dt>`로 `담당 기능`, `사용 기술`, `문제와 해결`, `담당 범위`를 포함. 프로젝트 `id`가 `moigo`
  - `scope notes preserved`: `index.html`에 `다른 팀원`이 모이고 블록 안에 1회 이상
  - `no invented metrics`: 프로젝트 블록에 `%`가 들어간 숫자(예: `\d+%`)가 없음. 단, 기존 내용에 있는 `change_rate` 같은 식별자는 허용
  - `project css`: `css/project.css`에 `.summary` 3열 grid 규칙과 `@media (max-width` 포함
- [ ] **Step 2: 테스트 실행, 새 테스트가 실패하는지 확인.**
- [ ] **Step 3: 모이고 블록을 `legacy/index.html`의 사실 내용으로 구성한다.**
  - eyebrow `Project 01 · 2026.09–10`, 제목 `모이고`, lead는 기존 부제 재사용
  - 요약 카드 — 역할: 시세 조회 API, 캔들 집계 / 기술: FastAPI, 토스 시세·네이버 뉴스 API, 일봉 저장 / 결과: 종목 상세를 종목 코드 하나로 조회, 일봉 하나로 주·월·년봉 집계
  - 행 — 담당 기능: 기존 4개 항목(서버 뼈대와 종목 조회, 실데이터 연결, 일봉 저장과 기간 집계, 외부 API 호출 확인). 사용 기술: 위 기술의 용도 설명. 문제와 해결: 기존 사례 3개(상세가 목록 API를 써서 느림, 등락률이 전일 종가와 분리, 주·월·년 차트를 봉마다 다시 받음)를 문제→해결로. 담당 범위: 주문, 호가, 커뮤니티, AI 채점은 다른 팀원 작업. 일봉 재수신 주기·요청 제한 재시도·분봉 시각 보정은 이후 다른 팀원이 추가
  - 흐름도: 종목 화면 → /stocks, /stocks/by-code → 일봉 저장 → 주·월·년 집계
- [ ] **Step 4: `css/project.css` 구현.** 데스크톱에서 `.summary`는 3열, `.row`는 라벨 열(고정 폭)과 내용 열의 2열. 768px 이하에서 `.summary`는 1열, `.row`는 라벨이 위로. 긴 문자열이 넘치지 않게 `overflow-wrap: anywhere`를 `code`와 `dd`에 적용.
- [ ] **Step 5: `node --test tests/` 전부 통과 확인.**
- [ ] **Step 6: 브라우저에서 데스크톱과 360px로 모이고 블록 확인.**

---

### Task 3: 요리조리 프로젝트

**Files:**
- Modify: `index.html`, `tests/site.test.mjs`

**Interfaces:**
- Consumes: Task 2의 프로젝트 마크업 계약
- Produces: `#yorijori` 블록

- [ ] **Step 1: 테스트를 확장한다.** `project contract`가 `yorijori`까지 검증(프로젝트 2개, 요약 카드 총 6개). `scope notes preserved`에 요리조리 블록의 `영상 검색`, `SNS 추천` 제외 문구 포함 단언 추가.
- [ ] **Step 2: 테스트 실행, 실패 확인.**
- [ ] **Step 3: `legacy/index.html`의 사실 내용으로 요리조리 블록을 같은 구조로 작성.**
  - eyebrow `Project 02 · 2026.04–06`
  - 요약 카드 — 역할: 레시피 DB, 영수증 저장 / 기술: Express, MySQL, Gemini, 식품안전나라 데이터 / 결과: 공공 레시피를 카테고리·재료로 조회, 영수증에서 식재료만 뽑아 유통기한과 함께 저장
  - 행 — 담당 기능(레시피 저장과 조회, 영수증에서 식재료 추출, 카테고리와 유통기한 추정), 사용 기술, 문제와 해결(공공 조리법을 앱에서 바로 조회 불가, 영수증 문구를 그대로 냉장고에 넣을 수 없음), 담당 범위(영상 검색, 쇼츠 제거, SNS 요리 추천은 포함하지 않음)
  - 흐름도 2개: 식품안전나라 → MySQL 레시피 → 조회 API / 영수증 사진 → 식재료·유통기한 → 재료 저장
- [ ] **Step 4: `node --test tests/` 전부 통과 확인.**
- [ ] **Step 5: 브라우저에서 확인.**

---

### Task 4: 반응형·접근성 최종 점검과 정리

**Files:**
- Modify: `css/*.css`, `index.html` (필요한 수정만)
- Delete: `legacy/` (사용자 확인 후)

**Interfaces:**
- Consumes: Task 1–3 전체

- [ ] **Step 1: Review Focus를 하나씩 확인.**
  - 320px: 가로 스크롤이 생기지 않음(`document.documentElement.scrollWidth <= innerWidth`)
  - JS 비활성화: 메뉴 링크가 보이고 이동됨
  - 상단바에 가려지지 않고 앵커 이동
  - reduced-motion에서 전환·부드러운 스크롤 없음
  - 키보드 Tab으로 모든 링크·버튼에 포커스 표시가 보임
  - 문제가 있으면 CSS를 고치고, 고친 규칙이 테스트로 잡을 수 있으면 테스트를 추가
- [ ] **Step 2: 보라 포인트와 본문 글자의 대비를 확인.** 부족하면 보라를 밝게 조정하고 `--accent`와 테스트 값을 같이 바꾼다.
- [ ] **Step 3: `node --test tests/` 전부 통과 확인.**
- [ ] **Step 4: 시각 확인용 `.superpowers/` 폴더는 지우지 말고 사용자에게 알린다. `legacy/` 삭제는 사용자 확인 후 수행.**
- [ ] **Step 5: 사용자에게 결과를 보고하고 첫 화면 설계를 다음 대화에서 하자고 안내한다.**
