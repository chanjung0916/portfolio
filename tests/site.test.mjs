import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const html = read("index.html");
const baseCss = read("css/base.css");

test("html basics", () => {
  assert.match(html, /<html lang="ko"/);
  assert.match(html, /<meta name="viewport"/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /href="#main-content"/);
});

test("sections exist", () => {
  for (const id of ["home", "about", "projects", "contact"]) {
    assert.ok(html.includes(`id="${id}"`), `missing id ${id}`);
  }
});

test("no broken local refs", () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const r of refs) {
    if (/^(https?:|mailto:)/.test(r)) continue;
    if (r.startsWith("#")) {
      assert.ok(html.includes(`id="${r.slice(1)}"`), `missing anchor ${r}`);
    } else {
      assert.ok(existsSync(join(root, r.split("?")[0])), `missing file ${r}`);
    }
  }
});

test("contact mailto", () => {
  assert.match(html, /href="mailto:rud099087@g\.shingu\.ac\.kr"/);
});

test("theme tokens", () => {
  assert.ok(baseCss.includes("#0b0b0f"));
  assert.ok(baseCss.includes("#8b5cf6"));
});

test("a11y css", () => {
  assert.ok(baseCss.includes("prefers-reduced-motion"));
  assert.ok(baseCss.includes("scroll-margin-top"));
});

test("responsive css", () => {
  assert.ok(baseCss.includes("@media (max-width"));
});

const projectBlocks = () =>
  [...html.matchAll(/<article class="project"[\s\S]*?<\/article>/g)].map((m) => m[0]);

test("project contract", () => {
  const blocks = projectBlocks();
  assert.ok(blocks.length >= 1);
  for (const b of blocks) {
    for (const k of ["role", "stack", "result"]) {
      assert.equal((b.match(new RegExp(`data-summary="${k}"`, "g")) || []).length, 1, k);
    }
    for (const label of ["담당 기능", "사용 기술", "문제와 해결", "담당 범위"]) {
      assert.ok(b.includes(`<summary>${label}</summary>`), label);
    }
  }
  assert.ok(html.includes('id="moigo"'));
});

test("scope notes preserved", () => {
  const moigo = projectBlocks().find((b) => b.includes('id="moigo"')) || "";
  assert.ok(moigo.includes("다른 팀원"));
});

test("no invented metrics", () => {
  for (const b of projectBlocks()) assert.doesNotMatch(b, /\d+\s?%/);
});

test("project css", () => {
  const css = read("css/project.css");
  assert.match(css, /\.summary\s*\{[^}]*repeat\(3/);
  assert.ok(css.includes("@media (max-width"));
});

test("both projects present", () => {
  const blocks = projectBlocks();
  assert.equal(blocks.length, 2);
  assert.ok(blocks.some((b) => b.includes('id="yorijori"')));
  assert.equal((html.match(/data-summary=/g) || []).length, 6);
});

test("yorijori scope notes preserved", () => {
  const y = projectBlocks().find((b) => b.includes('id="yorijori"')) || "";
  assert.ok(y.includes("영상 검색"));
  assert.ok(y.includes("SNS"));
});

test("button text keeps AA contrast (darker fill than accent)", () => {
  assert.ok(baseCss.includes("--accent-strong: #7c3aed"));
  assert.match(read("css/sections.css"), /\.contact-link\s*\{[^}]*var\(--accent-strong\)/);
});

const heroBlock = () => (html.match(/<section class="hero"[\s\S]*?<\/section>/) || [""])[0];

test("hero content", () => {
  const h = heroBlock();
  for (const t of ["정경찬", "백엔드 개발자", "프로젝트 보기", "연락하기"]) assert.ok(h.includes(t), t);
  for (const href of ["#moigo", "#yorijori", "#projects", "#contact"]) assert.ok(h.includes(`href="${href}"`), href);
  assert.match(h, /<h1[s>]/);
  assert.ok(!h.includes("서버로 맡은 일을 씁니다"), "old headline removed");
  assert.ok(!h.includes("hero-lead"), "old lead removed");
});

test("hero carousel", () => {
  const h = heroBlock();
  assert.match(h, /class="hero-carousel"/);
  assert.match(h, /class="hero-track"/);
  assert.match(h, /class="hero-progress"/);
  for (const label of ["이전", "다음", "일시정지"]) {
    assert.match(h, new RegExp('<button[^>]*aria-label="' + label + '"'), label);
  }
  assert.ok(!h.includes('type="range"'), "old drag bar removed");
  const css = read("css/sections.css");
  assert.ok(css.includes("scroll-snap-type"));
  assert.ok(!css.includes("-webkit-slider-thumb"), "old slider css removed");
  const js = read("js/main.js");
  assert.ok(js.includes("prefers-reduced-motion"));
  assert.ok(js.includes("setInterval"));
  assert.ok(js.includes("pointerdown"));
  assert.ok(!js.includes("inert"), "old slider js removed");
});

test("hero cards", () => {
  const h = heroBlock();
  assert.equal((h.match(/class="hero-card[ "]/g) || []).length, 2);
  assert.ok(h.includes("2026.09–10"));
  assert.ok(h.includes("2026.04–06"));
});

test("hero no metrics", () => {
  assert.doesNotMatch(heroBlock(), /\d+\s?%/);
});

test("hero css", () => {
  const css = read("css/sections.css");
  assert.ok(css.includes(".hero-card:hover"));
  assert.ok(css.includes(".hero-card:focus-visible"));
  assert.match(css, /prefers-reduced-motion[\s\S]*\.hero-card[\s\S]*transform:\s*none/);
});

test("project cta links to github", () => {
  const urls = { moigo: "https://github.com/puri0822-new/moigo", yorijori: "https://github.com/puri0822/FRAME_-" };
  for (const b of projectBlocks()) {
    assert.equal((b.match(/class="project-cta"/g) || []).length, 1);
    const cta = (b.match(/<div class="project-cta">[\s\S]*?<\/div>/) || [""])[0];
    const id = b.includes('id="moigo"') ? "moigo" : "yorijori";
    assert.ok(cta.includes(`href="${urls[id]}"`), id);
    assert.ok(cta.includes("GitHub 저장소 보기"));
    assert.ok(cta.includes('rel="noopener noreferrer"'));
    assert.ok(!cta.includes("#contact"));
  }
});

test("translucent glass look", () => {
  assert.match(baseCss, /body\s*\{[^}]*radial-gradient/);
  assert.match(baseCss, /--surface:\s*rgba\(/);
  for (const f of ["css/sections.css", "css/project.css"]) {
    assert.ok(read(f).includes("backdrop-filter"), f);
  }
});


test("guide: tech rows say what each tech is for", () => {
  for (const b of projectBlocks()) {
    const row = (b.match(/<summary>사용 기술<\/summary>[\s\S]*?<\/details>/) || [""])[0];
    assert.ok((row.match(/<strong>/g) || []).length >= 3, "tech items need <strong>name</strong> + purpose");
  }
});

test("guide: verification and failure handling row", () => {
  for (const b of projectBlocks()) {
    assert.ok(b.includes("<summary>검증과 실패 처리</summary>"));
    assert.ok(b.indexOf("<summary>검증과 실패 처리</summary>") < b.indexOf("<summary>담당 범위</summary>"));
  }
});

test("hero shots", () => {
  const h = heroBlock();
  assert.equal((h.match(/class="hero-shot /g) || []).length, 2);
  assert.ok(h.includes("shot-moigo") && h.includes("shot-yori"));
  assert.equal((h.match(/화면 예시/g) || []).length, 2, "mockups are labeled as examples");
  assert.doesNotMatch(h.match(/class="hero-shot shot-moigo"[\s\S]*?<\/a>/)[0], /\d[\d,]*\.?\d*\s?%|\d{2,3},\d{3}/, "no invented prices or rates");
  const css = read("css/sections.css");
  assert.ok(css.includes(".hero-shot"));
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*\.hero-shot\s*\{[^}]*display:\s*none/);
});

test("hero shots overlap two screens each", () => {
  const h = heroBlock();
  for (const key of ["shot-moigo", "shot-yori"]) {
    const block = (h.match(new RegExp('class="hero-shot ' + key + '"[\\s\\S]*?</a>')) || [""])[0];
    assert.equal((block.match(/class="shot-panel shot-back/g) || []).length, 1, key + " back");
    assert.equal((block.match(/class="shot-panel shot-front/g) || []).length, 1, key + " front");
  }
  const css = read("css/sections.css");
  assert.match(css, /\.shot-panel\s*\{[^}]*position:\s*absolute/);
  assert.match(css, /\.shot-back\s*\{[^}]*z-index:\s*1/);
  assert.match(css, /\.shot-front\s*\{[^}]*z-index:\s*2/);
});

test("about sits above the banner in the first screen", () => {
  const h = heroBlock();
  assert.ok(h.includes('id="about"'), "about lives inside hero");
  assert.ok(h.indexOf('id="about"') < h.indexOf('class="hero-carousel"'), "about before carousel");
  assert.ok(h.indexOf("<h1") < h.indexOf('id="about"'), "name first");
  for (const t of ["신구대학교 IT소프트웨어과", "2027년 3월 졸업 예정", "백엔드", "정보처리산업기사"]) assert.ok(h.includes(t), t);
  assert.ok(!html.includes('<section id="about"'), "old standalone about section removed");
  assert.ok(!read("css/sections.css").includes(".about-card"), "old about css removed");
});

test("skill phrase next to the name", () => {
  const h = heroBlock();
  assert.match(h, /<div class="hero-name">\s*<h1>정경찬<\/h1>\s*<p class="hero-skill">시세·레시피·영수증 데이터를 다루는 백엔드 개발자<\/p>\s*<\/div>/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(read("css/sections.css"), /\.hero-name\s*\{[^}]*display:\s*flex/);
});

test("readability: features numbered, cases split into problem/solution", () => {
  const counts = { moigo: { feature: 6, caseN: 5 }, yorijori: { feature: 3, caseN: 2 } };
  for (const b of projectBlocks()) {
    const id = b.includes('id="moigo"') ? "moigo" : "yorijori";
    const feat = (b.match(/<summary>담당 기능<\/summary>[\s\S]*?<\/details>/) || [""])[0];
    assert.equal((feat.match(/<div class="feature">/g) || []).length, counts[id].feature, id + " features");
    const cs = (b.match(/<summary>문제와 해결<\/summary>[\s\S]*?<\/details>/) || [""])[0];
    assert.equal((cs.match(/<div class="case">/g) || []).length, counts[id].caseN, id + " cases");
    assert.equal((cs.match(/class="case-line problem"/g) || []).length, counts[id].caseN, id + " problem lines");
    assert.equal((cs.match(/class="case-line solve"/g) || []).length, counts[id].caseN, id + " solve lines");
  }
  const css = read("css/project.css");
  assert.ok(css.includes("counter-increment"));
  assert.match(css, /\.case-line\s*\{/);
  assert.match(css, /\.case-line\.problem/);
  assert.match(css, /\.case-line\.solve/);
});

test("case text is one wrapped block (inline code stays in the sentence)", () => {
  const lines = html.match(/<p class="case-line (?:problem|solve)">[\s\S]*?<\/p>/g) || [];
  assert.equal(lines.length, 14);
  for (const l of lines) assert.match(l, /<span class="case-text">[\s\S]*<\/span><\/p>$/);
});

test("moigo demo link", () => {
  const b = projectBlocks().find((x) => x.includes('id="moigo"')) || "";
  const cta = (b.match(/<div class="project-cta">[\s\S]*?<\/div>/) || [""])[0];
  assert.match(cta, /<a[^>]*href="https:\/\/moigo-design\.vercel\.app\/dashboard"[^>]*rel="noopener noreferrer"[^>]*>데모 보기<\/a>/);
  assert.ok(cta.includes("https://github.com/puri0822-new/moigo"), "github link kept");
  const y = projectBlocks().find((x) => x.includes('id="yorijori"')) || "";
  assert.ok(!y.includes("moigo-design.vercel.app"), "demo only on moigo");
});

test("banner card has demo link at top-right without nesting anchors", () => {
  const h = heroBlock();
  assert.equal((h.match(/class="hero-slide"/g) || []).length, 2);
  const moigoSlide = (h.match(/<div class="hero-slide">[\s\S]*?hero-card-moigo[\s\S]*?<\/div>\s*(?=<div class="hero-slide">|<\/div>\s*<div class="hero-controls")/) || [""])[0];
  assert.match(moigoSlide, /<a class="hero-card-demo" href="https:\/\/moigo-design\.vercel\.app\/dashboard" target="_blank" rel="noopener noreferrer">데모 보기/);
  assert.ok(!/<a [^>]*>(?:(?!<\/a>)[\s\S])*<a /.test(h), "no anchor nested in anchor");
  const css = read("css/sections.css");
  assert.match(css, /\.hero-card-demo\s*\{[^}]*position:\s*absolute[^}]*z-index/);
  assert.match(css, /\.hero-slide\s*\{[^}]*position:\s*relative/);
  assert.ok(read("js/main.js").includes(".hero-slide"), "carousel measures slides, not cards");
});

test("project buttons sit in the header, top-right, not at the bottom", () => {
  for (const b of projectBlocks()) {
    const head = (b.match(/<header class="project-head">[\s\S]*?<\/header>/) || [""])[0];
    assert.ok(head.includes('class="project-cta"'), "cta inside header");
    assert.ok(head.includes('class="project-title"'), "title wrapped");
    assert.ok(head.indexOf('class="project-title"') < head.indexOf('class="project-cta"'), "title first, buttons right");
    const afterHead = b.slice(b.indexOf("</header>"));
    assert.ok(!afterHead.includes('class="project-cta"'), "no cta below the header");
    assert.ok(b.indexOf('class="project-cta"') < b.indexOf('class="summary"'), "cta above summary cards");
  }
  const css = read("css/project.css");
  assert.match(css, /\.project-head\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*space-between/);
  assert.ok(!/\.project-cta\s*\{[^}]*margin-top:\s*28px/.test(css), "old bottom spacing removed");
});

test("detail rows are collapsible sections", () => {
  const labels = ["담당 기능", "사용 기술", "문제와 해결", "검증과 실패 처리", "담당 범위"];
  for (const b of projectBlocks()) {
    assert.ok(!b.includes('<dl class="rows">'), "no dl");
    assert.equal((b.match(/<details class="row"/g) || []).length, 5);
    assert.equal((b.match(/<details class="row" open>/g) || []).length, 1, "only the first is open");
    assert.ok(/<details class="row" open>\s*<summary>담당 기능<\/summary>/.test(b), "first open one is 담당 기능");
    labels.forEach((l) => assert.ok(b.includes('<summary>' + l + '</summary>'), l));
    assert.equal((b.match(/class="row-body"/g) || []).length, 5);
    assert.equal((b.match(/class="rows-toggle"/g) || []).length, 1);
    assert.ok(b.indexOf('class="rows-toggle"') < b.indexOf('<details class="row"'), "toggle above the sections");
  }
  const css = read("css/project.css");
  assert.ok(css.includes("details.row"));
  assert.ok(css.includes("summary"));
  assert.match(css, /details\.row\[open\]/);
  const js = read("js/main.js");
  assert.ok(js.includes("rows-toggle"));
  assert.ok(js.includes("details.row"));
});

test("html tags are balanced", () => {
  const count = (re) => (html.match(re) || []).length;
  for (const tag of ["div", "dl", "details", "section", "article", "header", "a", "button", "span", "p", "ul", "li"]) {
    const open = count(new RegExp("<" + tag + "[\\s>]", "g"));
    const close = count(new RegExp("</" + tag + ">", "g"));
    assert.equal(open, close, `<${tag}> opens ${open} but closes ${close}`);
  }
});

test("rows animate open and close smoothly", () => {
  const js = read("js/main.js");
  assert.ok(js.includes(".animate("), "uses the Web Animations API");
  assert.ok(js.includes("closing"), "close keeps content visible until the animation ends");
  assert.match(js, /summary[\s\S]*preventDefault/, "summary click is handled");
  assert.ok(js.includes("reduceMotion"), "respects reduced motion");
  const css = read("css/project.css");
  assert.match(css, /details\.row\[open\]:not\(\.closing\)/, "chevron flips immediately on close");
});

test("animation holds its end state so the row does not flash back", () => {
  const js = read("js/main.js");
  assert.match(js, /fill:\s*"forwards"/);
  assert.match(js, /anim\.cancel\(\)/, "releases the held end state when done");
});

test("animation also animates bottom padding so the last pixels do not snap", () => {
  const js = read("js/main.js");
  assert.ok(js.includes("paddingBottom"));
});
