import fs from 'node:fs/promises';
export async function buildReading(){
 await fs.mkdir('dist/assets/pretendard',{recursive:true});
 await fs.copyFile('node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2','dist/assets/pretendard/PretendardVariable.woff2');
 for(const name of await fs.readdir('dist'))if(name.endsWith('.html')){
  const file='dist/'+name;let html=await fs.readFile(file,'utf8');
  html=html.replace('</head>','<link rel="stylesheet" href="reading.css"><script src="reading.js" defer></script></head>');
  html=html.replace('글꼴 Noto Sans KR (OFL)','웹 글꼴 Pretendard Variable (OFL), PDF 글꼴 Noto Sans KR (OFL)');
  await fs.writeFile(file,html);
 }
}
