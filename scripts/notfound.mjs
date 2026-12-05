// 없는 주소(404) 화면. GitHub Pages는 어떤 깊이의 주소든 이 파일을 보여 주므로, <base>로 사이트 첫 폴더를 기준 삼아 링크가 깨지지 않게 한다.
import fs from 'node:fs/promises';
import {platformHeader} from './platform.mjs';
export async function buildNotFound(){
 const header=platformHeader().replace(/href="#([^"]+)"/g,(_,id)=>`href="${id==='bank'?'bank.html':id==='mistakes'?'mistakes.html':'index.html#'+id}"`);
 const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><script>(function(){var m=location.pathname.match(/^\\/[^/]+\\//);document.write('<base href="'+(m&&!/\\.html$/.test(m[0])?m[0]:'/')+'">')})()</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>페이지를 찾을 수 없어요 | 공간을 읽는 기하 2.0</title><meta name="robots" content="noindex"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="platform.css"></head>
<body><a class="skip" href="#main">본문으로 건너뛰기</a>${header}<main id="main" class="section-wrap nf-page"><p class="eyebrow">404 · 길을 잃었어요</p><h1>찾는 페이지가<br><span class="nf-rose">이 공간에 없어요.</span></h1><p class="lead">주소가 바뀌었거나 잘못 입력되었을 수 있어요. 예전의 차시 문제는 문제은행의 <b>집중 복습 아카이브</b>로 옮겼어요. 내 풀이 기록과 오답노트는 그대로예요.</p>
<p class="nf-path" aria-live="polite">요청한 주소: <code id="nf-url"></code></p>
<div class="feature-grid nf-links"><a class="feature-card" href="index.html"><span class="status">처음으로</span><h3>메인 화면</h3><p>6개 카테고리에서 다시 시작해요.</p></a><a class="feature-card" href="bank.html"><span class="status">문제 연습</span><h3>문제은행</h3><p>난이도를 골라 풀고, 집중 복습 아카이브도 여기 있어요.</p></a><a class="feature-card" href="mistakes.html"><span class="status">오답노트</span><h3>내 오답노트</h3><p>틀린 문제와 변형 문제로 다시 풀기.</p></a><a class="feature-card" href="index.html#review"><span class="status">시험 대비</span><h3>나의 시험 준비</h3><p>시험 범위·준비도·시간 제한 연습.</p></a></div></main>
<footer><b>공간을 읽는 기하 2.0</b><span>창작 학습 자료 · 개인정보 수집 없음</span><span class="credit">만든 사람 · 제천여고 류주연</span></footer>
<script src="music.js" defer></script><script src="bank.js" defer></script><script>document.getElementById('nf-url').textContent=decodeURI(location.pathname+location.search);</script></body></html>`;
 await fs.writeFile('dist/404.html',html);
}
