import fs from 'node:fs/promises';
export async function buildReading(){
 await fs.mkdir('dist/assets/pretendard',{recursive:true});
 // 휴대폰 속도: 2MB짜리 글꼴 한 파일 대신, 화면에 쓰인 글자 묶음만 내려받는 분할(dynamic subset) 글꼴을 쓴다.
 await fs.cp('node_modules/pretendard/dist/web/variable/woff2-dynamic-subset','dist/assets/pretendard/woff2-dynamic-subset',{recursive:true});
 await fs.copyFile('node_modules/pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css','dist/assets/pretendard/pretendard-subset.css');
 for(const name of await fs.readdir('dist'))if(name.endsWith('.html')){
  const file='dist/'+name;let html=await fs.readFile(file,'utf8');
  html=html.replace(/<head([^>]*)>/,'<head$1><script>document.documentElement.classList.add("js")</script>');
  html=html.replace(/<body([^>]*)>/,'<body$1><aside class="reading-tools" data-ph aria-hidden="true"></aside>');
  html=html.replace('</head>','<link rel="stylesheet" href="assets/pretendard/pretendard-subset.css"><link rel="stylesheet" href="reading.css"><script src="reading.js" defer></script></head>');
  html=html.replace('글꼴 Noto Sans KR (OFL)','웹 글꼴 Pretendard Variable (OFL), PDF 글꼴 Noto Sans KR (OFL)');
  await fs.writeFile(file,html);
 }
}
