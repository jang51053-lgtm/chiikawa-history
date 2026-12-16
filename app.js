const $=s=>document.querySelector(s), key='chi-history-v1';
let state={page:0,done:{}};
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
state.read ||= {};
const points=i=>[0,1,2].filter(k=>state.done[i+'-'+k]).length;
const complete=i=>state.read[i] && points(i)===3;
function limit(){let i=0;while(i<20&&complete(i))i++;return i}
let n=Math.min(state.page,limit(),19),quiz=false,scale=100,order=[],pick='',row,opts,events;
const img=i=>'assets/'+String(i+1).padStart(2,'0')+'.png';
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
 const total=limit();refresh();
 $('#count').textContent=total+' / 20화';$('progress').value=total;
 lessons.forEach((_,i)=>{
 let el=$('#l'+i),score=[0,1,2].filter(k=>state.done[i+'-'+k]).length;
 el.disabled=i>total;el.classList.toggle('active',i===n);el.querySelector('small').textContent=(i+1)+'화 · '+lessons[i][1]+(el.disabled?' · 잠김':complete(i)?' · ✓ 완료':' · '+score+'/3');
 });
}
parts.forEach((p,j)=>{
 const d=document.createElement('details');d.innerHTML='<summary>'+(j+1)+'부　'+p+'</summary>';
 for(let i=starts[j];i<(starts[j+1]||20);i++){
 const b=document.createElement('button');b.id='l'+i;
 b.innerHTML='<em style="background-image:url('+img(i)+')"></em><span><small></small>'+lessons[i][0]+'</span>';
 b.onclick=()=>go(i);d.append(b);
 }
 $('nav').append(d)
});
function drawer(show){$('.layout').classList.toggle('open',show);$('#shade').hidden=!show;if(show)locate()}
function locate(){const b=$('#l'+n);b.parentElement.open=true;b.scrollIntoView({block:'nearest'})}
$('#menu').onclick=()=>drawer(true);$('#shade').onclick=$('#close').onclick=()=>drawer(false);
function zoom(x){
 scale=Math.min(300,Math.max(50,x));$('#percent').textContent=scale+'%';
 $('#comic').style.width=Math.min($('#paper').clientWidth-(innerWidth>800?40:0),800)*scale/100+'px';
 $('#minus').disabled=scale===50;$('#plus').disabled=scale===300
}
$('#minus').onclick=()=>zoom(scale-25);$('#plus').onclick=()=>zoom(scale+25);$('#percent').onclick=()=>zoom(100);

new ResizeObserver(()=>zoom(scale)).observe($('#paper'));
function mode(q){
 if(q&&!state.read[n])return;quiz=q;$('#paper').hidden=q;$('article').hidden=!q;$('#zoom').hidden=q;
 $('#read').classList.toggle('active',!q);$('#test').classList.toggle('active',q);
 $('#prev').disabled=!q&&!n;$('#prev').textContent=q?'‹　만화로':'‹　이전 화';
 refresh();
 $('#page').textContent=(n+1)+'화 / 20화';
 if(!q)zoom(scale)
}
function go(i){
 if(i<0||i>19||i>limit())return;
 state.page=n=i;row=lessons[n];drawer(false);save();locate();
 $('#comic').src=img(n);$('#comic').alt=(n+1)+'화 '+row[0];mode(false);
 $('#paper').scrollTo(0,0);requestAnimationFrame(checkRead);build();$('article').scrollTop=0
}
$('#read').onclick=()=>mode(false);$('#test').onclick=()=>mode(true);
$('#prev').onclick=()=>quiz?mode(false):go(n-1);
function shuffle(a){
 const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}
 return r
}
function build(){
 pick='';order=[];opts=row[5].split(',');events=row[6].split(',');
 let mixed=shuffle(events);if(mixed.join()===events.join())mixed.push(mixed.shift());
 const qs=[row[2],row[4],'먼저 일어난 사건부터 차례로 눌러 보세요.'];
 $('article').innerHTML='<div class="sheet"><span class="tag">'+(n+1)+'화 · '+row[1]+'</span><h1>'+row[0]+'</h1>'+
 ['빈칸 채우기','객관식','사건 순서'].map((s,k)=>'<div class="card"><div class="tag">0'+(k+1)+'　'+s+(state.done[n+'-'+k]?'　✓ 정답 기록 있음':'')+'</div><h2>'+qs[k]+'</h2>'+
 (k===0?'<input aria-label="빈칸 정답" placeholder="정답을 입력하세요" autocomplete="off">':(k===1?shuffle(opts):mixed).map(x=>'<button class="option" data-k="'+k+'" data-v="'+x+'">'+x+'</button>').join(''))+
 '<button class="primary" id="grade'+k+'">정답 확인</button><button id="hint'+k+'">풀이 보기</button><p aria-live="polite" id="msg'+k+'"></p></div>').join('')+'<button id="retry">다시 풀기 ↻</button></div>';
 $('input').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')grade(0)};
 $('input').oninput=()=>$('#msg0').textContent='';
 document.querySelectorAll('.option').forEach(b=>b.onclick=()=>{
 const {k,v}=b.dataset;
 if(k==='1')pick=v;else if(order.includes(v))order=order.filter(x=>x!==v);else order.push(v);
 document.querySelectorAll('.option').forEach(t=>{
 const x=t.dataset.v,j=order.indexOf(x);
 t.classList.toggle('chosen',t.dataset.k==='1'?pick===x:j>=0);
 t.textContent=(j>=0?(j+1)+'　':'')+x
 });$('#msg'+k).textContent=''
 });
 for(let k=0;k<3;k++){
 $('#grade'+k).onclick=()=>grade(k);$('#hint'+k).onclick=()=>grade(k,true)
 }
 $('#retry').onclick=()=>{build();$('article').scrollTop=0}
}
function grade(k,hint=false){
 const el=$('#msg'+k),ans=[row[3],opts[0],events.join(' → ')][k],v=[$('input').value.trim(),pick,order.join(' → ')][k];
 const norm=x=>x.replace(/\s/g,'');const ok=norm(v)===norm(ans);
 el.className=ok&&!hint?'ok':'';
 if(hint){el.textContent='정답 · '+ans+'　'+row[7];return}
 if(!v||(k===2&&order.length<3)){el.textContent=k===2?'세 사건을 모두 선택하세요.':'답을 입력하거나 선택하세요.';return}
 if(ok){state.done[n+'-'+k]=true;save();el.textContent='정답이에요! '+(k===2?ans:row[7])}
 else el.textContent='다시 생각해 보세요. '+(k===2?'선택한 사건을 다시 누르면 순서를 바꿀 수 있어요.':'풀이 보기에서 정답을 확인할 수 있어요.')
}


function sidebar(){
 $('.layout').classList.toggle('wide',!!state.hide);
 $('#menu').textContent=innerWidth<=800?'☰':state.hide?'☰ 목차 열기':'☰ 목차 숨기기';
 if(innerWidth>800)drawer(false)
}
sidebar();window.addEventListener('resize',sidebar);
$('#menu').onclick=()=>{if(innerWidth<=800)return drawer(true);state.hide=!state.hide;sidebar();save();locate()};
function refresh(){
 const read=state.read[n],done=complete(n);
 $('#test').disabled=!read;
 $('#next').disabled=quiz&&!done;
 $('#next').textContent=done?(n===19?'종합 퀴즈 ›':'다음 화 ›'):quiz?'정답 '+points(n)+'/3':read?'문제 풀기 ›':'더 읽기 ↓';
}
function checkRead(){
 const p=$('#paper'),c=$('#comic');
 if(!quiz&&!state.read[n]&&c.complete&&c.naturalWidth&&p.clientHeight&&p.scrollTop+p.clientHeight>=p.scrollHeight-3){
 state.read[n]=true;save()
 }
}
$('#paper').onscroll=checkRead;$('#comic').onload=checkRead;
new ResizeObserver(checkRead).observe($('#comic'));
$('#next').onclick=()=>{
 if(!state.read[n])return $('#paper').scrollBy({top:$('#paper').clientHeight*.85,behavior:'smooth'});
 if(!complete(n))return mode(true);
 if(n===19)return startFinal();
 go(n+1)
};
const dialog=$('dialog'),panel=$('#panel');
$('#dismiss').onclick=()=>dialog.close();
function show(title,body){
 $('#heading').textContent=title;panel.innerHTML=body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
$('#stats').onclick=()=>{
 const total=limit();
 let html='<b>'+total+' / 20화 완료　·　'+total*5+'%</b><progress max="20" value="'+total+'"></progress><small>만화를 끝까지 읽고 3문제를 모두 맞히면 다음 화가 열려요.</small>';
 parts.forEach((p,j)=>{
 const start=starts[j],end=starts[j+1]||20;
 html+='<h3>'+(j+1)+'부　'+p+'<small>'+Math.max(0,Math.min(total,end)-start)+' / '+(end-start)+'</small></h3><div class="cells">';
 for(let i=start;i<end;i++)html+='<button data-i="'+i+'" '+(i>total?'disabled':i<total?'class="passed"':'class="current"')+'>'+(i+1)+'화<small>'+(i>total?'잠김':i<total?'✓ 완료':state.read[i]?points(i)+'/3':'읽기')+'</small></button>';
 html+='</div>'
 });
 show('나의 진도표',html+'<button id="final" class="primary" '+(total<20?'disabled':'')+'>종합 퀴즈 · 랜덤 10문제'+(total<20?' (잠김)':'')+'</button> '+(state.best!=null?'최고 '+state.best+' / 10':''));
 panel.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{dialog.close();go(+b.dataset.i)});
 $('#final').onclick=startFinal
};
let deck=[],index=0,hits=0;
function startFinal(){
 if(limit()<20)return;
 deck=shuffle(Array.from({length:60},(_,i)=>i)).slice(0,10);index=hits=0;question()
}
function question(){
 const id=deck[index],i=Math.floor(id/3),k=id%3,r=lessons[i],seq=r[6].split(','),choices=r[5].split(',');
 const answer=[r[3],choices[0],seq.join(' → ')][k],selected=[];
 let list=shuffle(k===2?seq:choices);
 if(k===2&&list.join()===seq.join())list.reverse();
 show('종합 퀴즈　'+(index+1)+' / 10','<progress max="10" value="'+(index+1)+'"></progress><h2>'+[r[2],r[4],'먼저 일어난 사건부터 차례로 눌러 보세요.'][k]+'</h2>'+
 (k?list.map(v=>'<button class="option" data-v="'+v+'">'+v+'</button>').join(''):'<input aria-label="정답" placeholder="정답을 입력하세요">')+'<p aria-live="polite"></p><button class="primary" id="submit" disabled>정답 제출</button>');
 const submit=$('#submit'),buttons=panel.querySelectorAll('.option'),input=panel.querySelector('input');
 if(input){input.oninput=()=>submit.disabled=!input.value.trim();input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)submit.click()}}
 buttons.forEach(b=>b.onclick=()=>{
 const v=b.dataset.v;
 if(k===1)selected.length=0;
 if(selected.includes(v))selected.splice(selected.indexOf(v),1);else selected.push(v);
 buttons.forEach(t=>{const pos=selected.indexOf(t.dataset.v);t.classList.toggle('chosen',pos>=0);t.textContent=(k===2&&pos>=0?(pos+1)+'　':'')+t.dataset.v});
 submit.disabled=selected.length!==(k===2?3:1)
 });
 submit.onclick=()=>{
 const value=input?input.value:selected.join(' → '),ok=value.replace(/\s/g,'')===answer.replace(/\s/g,'');
 if(ok)hits++;
 if(input)input.disabled=true;buttons.forEach(b=>b.disabled=true);
 panel.querySelector('p').textContent=(ok?'정답이에요! ':'오답 · 정답은 '+answer+'입니다. ')+(i+1)+'화 — '+r[7];
 submit.textContent=index===9?'결과 보기':'다음 문제 ›';
 submit.onclick=()=>{
 if(++index<10)return question();
 state.best=Math.max(state.best||0,hits);save();
 show('종합 퀴즈 결과','<h1>'+hits*10+'점</h1><p>10문제 중 '+hits+'문제 정답 · 최고 '+state.best*10+'점</p><button class="primary" id="again">새 문제로 다시 도전</button>');
 $('#again').onclick=startFinal
 }
 }
}
go(n)
