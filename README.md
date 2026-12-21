# 정경찬 포트폴리오

시세·레시피·영수증 데이터를 다루는 백엔드 개발자 정경찬의 포트폴리오 사이트입니다.

**사이트:** https://chanjung0916.github.io/portfolio/

## 소개

- 신구대학교 IT소프트웨어과, 2027년 2월 졸업 예정
- 자격증: 정보처리산업기사
- 포지션: 백엔드

## 프로젝트

| 프로젝트 | 맡은 일 | 기술 | 링크 |
| --- | --- | --- | --- |
| 모이고 (2026.09–10) | 시세 조회 API, 캔들 집계 | FastAPI, 토스 시세·네이버 뉴스 API, 일봉 저장 | [GitHub](https://github.com/puri0822-new/moigo.git) · [데모](https://moigo-design.vercel.app/dashboard) |
| 요리조리 (2026.04–06) | 레시피 조회 API, 영수증 재료 저장 | Express, MySQL, AWS Lambda | [GitHub](https://github.com/puri0822/FRAME_-.git) |

두 프로젝트 모두 팀 서비스이며, 사이트에는 서버에서 맡은 기능만 적었습니다.

## 사이트 구성

- 첫 화면: 이름과 소개, 프로젝트 2개를 보여주는 배너 캐러셀
- 프로젝트 상세: 역할·기술·결과 요약, 그리고 접었다 펼 수 있는 항목(담당 기능, 사용 기술, 문제와 해결, 검증과 실패 처리, 담당 범위)
- 연락처
- 반응형(모바일 320px부터), 검정·보라 테마

## 기술

빌드 도구 없이 HTML, CSS, 바닐라 JavaScript로 만든 정적 사이트입니다. 폰트는 Pretendard(CDN)를 씁니다.

```
index.html        페이지
css/              base.css(공통), sections.css(첫 화면·연락처), project.css(프로젝트 상세)
js/main.js        내비게이션, 배너 캐러셀, 항목 펼침 애니메이션
tests/            구조·접근성·반응형 검사
docs/superpowers/ 설계와 구현 계획 문서
```

## 로컬 실행

`index.html`을 브라우저로 열면 됩니다.

검사 실행(Node.js 필요):

```
node --test tests/site.test.mjs
```

## 배포

GitHub Pages로 `main` 브랜치 루트를 서비스합니다. `main`에 푸시하면 자동으로 반영됩니다.
