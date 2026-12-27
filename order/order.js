/* 注文の試作版。まだどこにも送らない。完成画面に入力欄を足し、伝票2種類の見た目を画面に出す。
   メニューと値段は、シミュレーター本体(make/index.html)の MENU をそのまま使う。 */
{
const L=window.Lang,T=(k,...a)=>L.T(k,...a);
Object.assign(L.D,{
'試作版：注文は送られません':['Prototype: orders are not sent','시험판: 주문이 전송되지 않습니다','试用版：不会真正下单','試用版：不會真正下單'],
'絵と量はイメージです。':['Look and amounts are for illustration.','그림과 양은 실제와 다를 수 있습니다.','图像和份量仅供参考。','圖像和份量僅供參考。'],
'注文する':['Place your order','주문하기','下单','下單'],
'お名前':['Your name','이름','姓名','姓名'],'ニックネームでOK':['A nickname is fine','닉네임도 괜찮아요','可以用昵称','可以用暱稱'],
'店内の合言葉':['Shop password','매장 암호','店内暗号','店內暗號'],'店内のPOPに書いてあります':['Written on the sign in the shop','매장 안내판에 적혀 있습니다','写在店内的告示牌上','寫在店內的告示牌上'],
'試作版では、合言葉は何を入れても進めます。':['In this prototype, any password works.','시험판에서는 아무 암호나 입력해도 됩니다.','试用版中输入任何暗号都可以。','試用版中輸入任何暗號都可以。'],
'お名前を入れてください':['Please enter your name','이름을 입력하세요','请输入姓名','請輸入姓名'],'合言葉を入れてください':['Please enter the password','암호를 입력하세요','请输入暗号','請輸入暗號'],
'注文して印刷':['Order & print','주문하고 인쇄','下单并打印','下單並列印'],
'注文番号':['Order number','주문 번호','订单号','訂單編號'],'お会計はレジでお願いします。':['Please pay at the register.','계산은 계산대에서 부탁드립니다.','请到收银台付款。','請到櫃檯付款。'],
'{0}さんのボウル':['{0}’s bowl','{0} 님의 볼','{0}的专属碗','{0}的專屬碗'],
'宮古島・伊良部島のポキ専門店':['Poke bowls on Miyako & Irabu Island','미야코섬·이라부섬 포케 전문점','宫古岛・伊良部岛波奇饭专门店','宮古島・伊良部島夏威夷蓋飯專賣店'],
'ご来店ありがとうございました！':['Thank you for coming!','찾아주셔서 감사합니다!','感谢您的光临！','謝謝您的光臨！'],'また宮古島で会いましょう':['See you again on Miyako Island','미야코섬에서 또 만나요','期待在宫古岛再次相见','期待在宮古島再次相見'],
'ご感想をお聞かせください':['Tell us what you thought','후기를 들려주세요','欢迎分享您的感受','歡迎分享您的感想']
});
const $=i=>document.getElementById(i),esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),yen=n=>'¥'+n.toLocaleString('ja-JP');
const F={name:'',word:''};let err='',cx=null;
document.head.insertAdjacentHTML('beforeend',`<style>
#trial{position:absolute;left:0;right:0;top:0;z-index:4;pointer-events:none;background:#1c1512;color:#fff;text-align:center;font-size:12px;font-weight:700;line-height:22px}
#stage{padding-top:0}#logo{margin-top:20px}#lang{margin-top:20px}#cap{margin-top:20px}#mute{margin-top:20px}#rs{margin-top:20px}
#of{margin:18px 0 0;padding-top:2px}#of h2{color:var(--ink);font-size:19px;margin:0 0 8px}#of label{display:block;font-weight:700;font-size:14px;margin-bottom:12px}
#of input{display:block;width:100%;height:50px;margin-top:4px;padding:0 14px;font:700 17px/1 inherit;font-family:inherit;color:var(--ink);background:var(--bg);border:2px solid var(--ink);border-radius:12px}#of input::placeholder{color:var(--sub);font-weight:500;font-size:15px}
#of input:focus-visible{outline:3px solid var(--red);outline-offset:1px}#of input[aria-invalid=true]{border-color:var(--red)}#of .er{color:var(--red);font-weight:700;font-size:14px;margin:4px 0 0}
#of p{font-size:13px}#bar .go{padding-inline:16px}#bar #osend{flex:1;white-space:normal;line-height:1.2}#again2{margin:14px 0 4px}
#slip{position:fixed;inset:0;z-index:20;overflow-y:auto;background:var(--field);color:var(--on-field);padding:0 16px max(24px,env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
#slip .tr{position:sticky;top:0;margin:0 -16px;background:#1c1512;color:#fff;text-align:center;font-size:13px;font-weight:700;line-height:30px;z-index:2}
#slip .wrap{max-width:1040px;margin:auto}#slip h2{color:inherit;font-size:19px;margin:26px 0 2px}#slip .nt{color:inherit;font-size:14px;margin:0 0 10px}
#slip .me{background:#fff;color:#1c1512;border:3px solid #1c1512;border-radius:20px;text-align:center;padding:18px 16px 20px;max-width:420px}#slip .me b{display:block;font-size:92px;line-height:1;font-weight:900;font-variant-numeric:tabular-nums}#slip .me p{color:inherit;margin:6px 0 0;font-size:16px;font-weight:700}
#slip .two{display:grid;gap:0 36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),384px));align-items:start}
.pp{background:#fff;color:#000;width:100%;max-width:384px;padding:24px 20px 28px;font-size:16px;line-height:1.45;font-weight:700;box-shadow:0 8px 22px #0004;clip-path:none;overflow-wrap:anywhere}
.pp hr{border:0;border-top:2px dashed #000;margin:12px 0}.pp .c{text-align:center}.pp .k{display:flex;justify-content:space-between;align-items:center;font-size:15px}.pp .k i{font-style:normal;background:#000;color:#fff;padding:2px 12px;font-size:18px;font-weight:900}
.pp .no{font-size:100px;line-height:1;font-weight:900;text-align:center;margin:10px 0 4px;font-variant-numeric:tabular-nums}.pp .nm{font-size:26px;font-weight:900;text-align:center;line-height:1.25}
.pp table{width:100%;border-collapse:collapse}.pp td{padding:5px 0;vertical-align:top}.pp td:first-child{width:88px;font-size:14px;padding-top:9px;white-space:nowrap}.pp td+td{font-size:22px;font-weight:900;line-height:1.3}.pp td+td div{display:flex;justify-content:space-between;gap:8px}.pp td small{font-size:15px;font-weight:700}
.pp .x{background:#000;color:#fff;padding:0 7px;white-space:nowrap;flex:none;align-self:flex-start}@media(max-width:400px){.pp{padding-inline:14px}.pp td+td{font-size:20px}.pp td:first-child{width:78px;font-size:13px}}.pp .al{border:2px solid #000;height:84px;padding:5px 8px;font-size:14px}.pp .sum{display:flex;justify-content:space-between;align-items:center;font-size:26px;font-weight:900;margin-top:12px}.pp .sum u{text-decoration:none;border:3px solid #000;font-size:18px;padding:1px 9px}
.pp .lg{display:block;width:210px;margin:0 auto 6px}.pp.sv td+td{font-size:16px;font-weight:700;line-height:1.45}.pp.sv td{padding:3px 0}.pp.sv td:first-child{padding-top:4px;white-space:normal;padding-right:8px}#slip [lang=ja]{font-family:"M PLUS 1","Hiragino Sans","Noto Sans JP",sans-serif}
.pp .qr{width:132px;height:132px;border:2px dashed #000;margin:10px auto 0;display:grid;place-items:center;text-align:center;font-size:14px;line-height:1.4}
#slip .bt{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}#slip .bt .go.sec{background:#fff;color:#1c1512;border-color:#1c1512}
@media(min-width:820px){#of{max-width:460px}}
</style>`);
const badge=()=>{let b=$('trial');if(!b){b=document.createElement('div');b.id='trial';$('stage').append(b)}b.textContent=T('試作版：注文は送られません')};
/* 本体の画面が描き直されるたびに呼ばれる */
const draw=c=>{cx=c;badge();if(!c.fin)return;
 $('panel').insertAdjacentHTML('beforeend',`<form id="of" novalidate autocomplete="off"><h2>${T('注文する')}</h2>
<label>${T('お名前')}<input id="oname" maxlength="16" enterkeyhint="next" placeholder="${T('ニックネームでOK')}" value="${esc(F.name)}" ${err==='name'?'aria-invalid="true" aria-describedby="oer"':''}>${err==='name'?`<p class="er" id="oer" role="alert">${T('お名前を入れてください')}</p>`:''}</label>
<label>${T('店内の合言葉')}<input id="oword" maxlength="20" autocapitalize="off" enterkeyhint="done" placeholder="${T('店内のPOPに書いてあります')}" value="${esc(F.word)}" ${err==='word'?'aria-invalid="true" aria-describedby="oer"':''}>${err==='word'?`<p class="er" id="oer" role="alert">${T('合言葉を入れてください')}</p>`:''}</label>
<p>${T('試作版では、合言葉は何を入れても進めます。')}</p></form><div id="again2"></div>`);
 $('again2').append($('again'));$('bar').querySelector('span')?.remove();$('edit').classList.add('sec');
 $('bar').insertAdjacentHTML('beforeend',`<button class="go" id="osend" type="submit" form="of">${T('注文して印刷')}</button>`)};
document.addEventListener('input',e=>{if(e.target.id==='oname')F.name=e.target.value;if(e.target.id==='oword')F.word=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id!=='of')return;e.preventDefault();F.name=F.name.trim();F.word=F.word.trim();err=!F.name?'name':!F.word?'word':'';
 if(err){const y=$('panel').scrollTop;cx.redraw();$('panel').scrollTop=y;const i=$('o'+err);i.focus({preventScroll:true});i.closest('label').scrollIntoView({block:'center'});return}
 document.activeElement?.blur();open_(next())});
/* 番号は日本時間の日ごとに001から(試作版では、この端末の中だけで数える) */
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date);
const next=()=>{const d=day();let n=1;try{const o=JSON.parse(localStorage.getItem('pokeboo-order-trial'));if(o?.d===d)n=o.n+1;localStorage.setItem('pokeboo-order-trial',JSON.stringify({d,n}))}catch{}return String(n).padStart(3,'0')};
const when=l=>new Intl.DateTimeFormat(l,{timeZone:'Asia/Tokyo',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date);
const LN={ja:'',en:'英語',ko:'韓国語',zh:'中国語（簡体字）',tw:'中国語（繁体字）'},LC={ja:'ja-JP',en:'en-GB',ko:'ko-KR',zh:'zh-CN',tw:'zh-TW'};
function open_(no){const{s,c,MENU,ja}=cx,by=(k,id)=>MENU[k].find(x=>x.id===id),J=(k,id)=>esc(ja(by(k,id)));
 const so=by('sauce',s.sauce),G=[];s.tops.forEach(t=>{const g=G.find(x=>x.id===t.id);g?g.n++:G.push({id:t.id,n:1})});
 const row=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`,nm=esc(F.name);
 /* 厨房用:お客さんが何語で注文しても、いつも日本語 */
 const kit=`<section class="pp" lang="ja" aria-label="厨房用の伝票"><div class="k"><i>厨房用</i><span>${when('ja-JP')}</span></div><div class="no">${no}</div><div class="nm">${nm} 様</div>${LN[L.cur]?`<div class="c">お客様の言葉：${LN[L.cur]}</div>`:''}<hr><table>
${row('サイズ',`${s.size} <small>ごはん・魚 各${c.z.g}g</small>`)}${row('ごはん',J('rice',s.rice))}${row('魚',s.fish.map(f=>`<div>${J('fish',f)}</div>`).join(''))}${row('ソース',J('sauce',s.sauce))}${row('薬味',so.noYaku?'<small>なし（選択のないソース）</small>':MENU.yaku.map(y=>`<div><span>${J('yaku',y.id)}</span>${s.yaku.includes(y.id)?'<span>あり</span>':'<span class="x">抜き</span>'}</div>`).join(''))}${row('トッピング',G.map(g=>`<div><span>□ ${J('tops',g.id)}</span>${g.n>1?`<span class="x">×${g.n}</span>`:''}</div>`).join('')||'なし')}</table><hr>
<div class="al">アレルギー（口頭で確認して記入）</div><div class="sum"><span>合計 ${yen(c.total)}</span><u>未払い</u></div></section>`;
 const N=x=>esc(x.name),sep=T('・');
 const sv=`<section class="pp sv" aria-label="記念用の伝票"><svg class="lg" viewBox="5 34 1282 397" role="img" aria-label="POKEBOO">${$('logo').innerHTML}</svg><div class="c">${T('宮古島・伊良部島のポキ専門店')}</div><hr><div class="nm">${T('{0}さんのボウル',nm)}</div><div class="c" style="margin-top:4px">${when(LC[L.cur])}<br>${T('注文番号')} ${no}</div><hr><table>
${row(T('サイズ'),s.size)}${row(T('ごはん'),N(by('rice',s.rice)))}${row(T('魚'),s.fish.map(f=>N(by('fish',f))).join(sep))}${row(T('ソース'),N(so))}${so.noYaku?'':row(T('薬味'),MENU.yaku.filter(y=>s.yaku.includes(y.id)).map(N).join(sep)||T('なし'))}${row(T('トッピング'),G.map(g=>N(by('tops',g.id))+(g.n>1?' ×'+g.n:'')).join('<br>')||T('なし'))}</table><hr>
<div class="c" style="font-size:18px;font-weight:900">${T('ご来店ありがとうございました！')}</div><div class="c">${T('また宮古島で会いましょう')}</div><hr><div class="c">${T('ご感想をお聞かせください')}</div><div class="qr" lang="ja">口コミQRが<br>ここに入ります</div></section>`;
 const o=document.createElement('div');o.id='slip';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','sh');
 o.innerHTML=`<div class="tr">${T('試作版：注文は送られません')}</div><div class="wrap"><h2 id="sh" lang="ja" tabindex="-1" style="outline:0">お客さんのスマホに出る画面</h2><div class="me"><p>${T('注文番号')}</p><b>${no}</b><p>${nm}</p><p>${T('お会計はレジでお願いします。')}</p></div>
<div class="two"><div><h2 lang="ja">厨房用の伝票</h2><p class="nt" lang="ja">お客さんが外国語で注文しても、日本語で出ます。</p>${kit}</div><div><h2 lang="ja">記念用の伝票</h2><p class="nt" lang="ja">お客さんが選んだ言葉で出ます。</p>${sv}</div></div>
<div class="bt"><button class="go sec" id="oback" lang="ja">注文画面に戻る</button></div></div>`;
 document.body.append(o);$('app').inert=true;$('sh').focus();
 const close=()=>{o.remove();$('app').inert=false;removeEventListener('keydown',k);$('osend')?.focus({preventScroll:true})},k=e=>{if(e.key==='Escape')close()};addEventListener('keydown',k);$('oback').onclick=close}
window.Order={draw};
}
