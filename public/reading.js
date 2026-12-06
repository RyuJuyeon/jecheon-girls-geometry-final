(() => {
 const key='geometry-reading-preferences-v1';
 const scales={standard:1,large:1.15,largest:1.3};let saved='standard';
 try{const value=localStorage.getItem(key);if(Object.hasOwn(scales,value))saved=value}catch{}
 const bar=document.createElement('aside');bar.className='reading-tools';bar.setAttribute('aria-label','읽기 설정');
 const label=document.createElement('label');label.textContent='글자 크기 ';const select=document.createElement('select');select.setAttribute('aria-label','글자 크기');
 for(const [value,text] of [['standard','기본'],['large','크게'],['largest','더 크게']]){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option)}
 select.value=saved;label.append(select);bar.append(label);
 const status=document.createElement('span');status.setAttribute('role','status');bar.append(status);
 const exit=document.createElement('button');exit.type='button';exit.textContent='집중 모드 종료 (Esc)';exit.hidden=true;bar.append(exit);{const ph=document.querySelector('.reading-tools[data-ph]');if(ph)ph.replaceWith(bar);else document.body.prepend(bar)}
 const resize=()=>{document.documentElement.style.setProperty('--reading-scale',scales[select.value]);try{localStorage.setItem(key,select.value)}catch{status.textContent='이 화면에만 적용됩니다.'}};resize();select.addEventListener('change',resize);
 let active=null,trigger=null;
 function leave(){document.querySelectorAll('.focus-path,.focused-question').forEach(el=>el.classList.remove('focus-path','focused-question'));document.body.classList.remove('reading-focus');exit.hidden=true;status.textContent='집중 모드를 종료했습니다.';if(trigger?.isConnected){trigger.setAttribute('aria-pressed','false');trigger.focus()}active=null}
 exit.addEventListener('click',leave);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();leave()}});
 function attach(){if(active&&!active.isConnected)leave();document.querySelectorAll('.question:not([data-reading-ready])').forEach(q=>{q.dataset.readingReady='true';const button=document.createElement('button');button.type='button';button.className='focus-question';button.textContent='이 문제에 집중';button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{if(active===q){leave();return}if(active)leave();active=q;trigger=button;button.setAttribute('aria-pressed','true');q.classList.add('focused-question');for(let el=q.parentElement;el&&el!==document.body;el=el.parentElement)el.classList.add('focus-path');document.body.classList.add('reading-focus');exit.hidden=false;status.textContent='집중 모드 · 힌트와 해설, 손풀이는 계속 사용할 수 있습니다.';exit.focus();window.scrollTo({top:0,behavior:'instant'})});q.prepend(button)})}
 attach();new MutationObserver(attach).observe(document.querySelector('main')||document.body,{subtree:true,childList:true});
})();

// 인터넷 연결 상태 안내: 끊기면 무엇이 계속 되는지 알려 주고, 다시 연결되면 잠깐 알려 준다.
(()=>{let box=null,timer=0;
 const show=(off)=>{if(!document.body)return;if(!box){box=document.createElement('div');box.className='net-status';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  clearTimeout(timer);box.dataset.state=off?'offline':'online';box.hidden=false;
  box.textContent=off?'인터넷 연결이 끊겼어요. 채점·오답노트·변형 문제는 계속 쓸 수 있고, 학습 기록은 다시 연결되면 자동으로 보내요.':'다시 연결됐어요. 모아 둔 학습 기록을 보내는 중이에요.';
  if(!off)timer=setTimeout(()=>{box.hidden=true},4000)};
 addEventListener('offline',()=>show(true));addEventListener('online',()=>show(false));
 if(navigator.onLine===false)addEventListener('DOMContentLoaded',()=>show(true));
})();

// 휴대폰 메뉴: 메뉴 접기 처리가 없는 페이지에서도 '메뉴' 버튼이 작동하게 한다(첫 화면이 접힌 상태로 그려져 화면이 밀리지 않음).
document.addEventListener('DOMContentLoaded',()=>{const t=document.querySelector('.menu-toggle'),n=document.querySelector('#platform-nav');if(!t||!n||t.dataset.bound)return;t.dataset.bound='1';
 const close=()=>{t.setAttribute('aria-expanded','false');n.classList.remove('is-open')};
 t.addEventListener('click',()=>{const o=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',String(o));n.classList.toggle('is-open',o)});
 n.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 n.addEventListener('keydown',e=>{if(e.key==='Escape'){close();t.focus()}});});
