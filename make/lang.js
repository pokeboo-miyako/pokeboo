/* 言葉の切り替え。左の日本語がカギで、右が [英語, 韓国語, 中国語(簡体字), 中国語(繁体字・台湾の言い方)]。
   index.html の日本語を変えたら、ここの左側も同じ文字に直す(ないものは日本語のまま出る)。{0} には数字や名前が入る。 */
{
const D={
/* メニュー */
'白米':['White rice','흰쌀밥','白米饭','白飯'],
'新潟県産。ふっくらとした甘みとツヤ':['From Niigata. Plump, glossy and gently sweet','니가타산. 통통하고 윤기 있는 은은한 단맛','新潟县产。饱满有光泽，微微甘甜','新潟縣產。飽滿有光澤，微微甘甜'],
'玄米':['Brown rice','현미밥','糙米饭','糙米飯'],
'佐賀県産・酵素栽培。食物繊維やビタミン・ミネラルが豊富':['From Saga, grown with enzymes. Rich in fiber, vitamins and minerals','사가산 효소 재배. 식이섬유·비타민·미네랄이 풍부','佐贺县产，酵素栽培。富含膳食纤维、维生素和矿物质','佐賀縣產，酵素栽培。富含膳食纖維、維生素與礦物質'],
'マグロ':['Tuna','참치','金枪鱼','鮪魚'],'サーモン':['Salmon','연어','三文鱼','鮭魚'],'タコ':['Octopus','문어','章鱼','章魚'],'厚揚げ豆腐':['Fried tofu','튀긴 두부','炸豆腐','炸豆腐'],
'しょうゆガーリック':['Soy Garlic','간장 마늘','蒜香酱油','蒜香醬油'],'ニンニクの効いた、王道ソース':['The classic, with plenty of garlic','마늘 풍미 가득한 기본 소스','蒜香浓郁的经典酱汁','蒜香濃郁的經典醬汁'],
'コールドジンジャー':['Cold Ginger','콜드 진저','葱姜冷酱','蔥薑冷醬'],'ねぎとしょうがたっぷりの香味オイル':['Fragrant oil packed with green onion and ginger','파와 생강이 듬뿍 든 향미 오일','加入大量葱和姜的香味油','加入大量蔥和薑的香味油'],'人気No.1':['No.1 pick','인기 No.1','人气No.1','人氣No.1'],
'コリアンチリ':['Korean Chili','코리안 칠리','韩式辣酱','韓式辣醬'],'コチュジャン入りの甘辛ソース':['Sweet and spicy, made with gochujang','고추장이 들어간 매콤달콤 소스','加入韩式辣椒酱的甜辣酱汁','加入韓式辣椒醬的甜辣醬汁'],
'明太マヨ':['Mentai Mayo','명란 마요','明太子蛋黄酱','明太子美乃滋'],'ハイサイソース入りのピリ辛マヨ':['Spicy cod roe mayo with Haisai hot sauce','하이사이 소스가 들어간 매콤한 명란 마요','加入Haisai辣酱的微辣明太子蛋黄酱','加入Haisai辣醬的微辣明太子美乃滋'],
'アイランドソルト':['Island Salt','아일랜드 솔트','海岛盐味','海島鹽味'],'雪塩とごま油のシンプルソース':['Simple sauce of Miyako’s Yukishio salt and sesame oil','미야코섬 소금 "유키시오"와 참기름의 심플한 소스','宫古岛“雪盐”与芝麻油的简单酱汁','宮古島「雪鹽」與芝麻油的簡單醬汁'],'雪塩入り！':['Yukishio salt!','유키시오 소금!','含雪盐！','含雪鹽！'],
'エスニック':['Southeast Asian','에스닉','东南亚风味','東南亞風味'],'レモン感じるナンプラーのさっぱりソース':['Light and lemony fish sauce','레몬 향이 나는 산뜻한 피시소스','带柠檬香的清爽鱼露酱汁','帶檸檬香的清爽魚露醬汁'],'パクチー・にんにく・赤唐辛子入り':['With cilantro, garlic and red chili','고수·마늘·홍고추 포함','含香菜、大蒜、红辣椒','含香菜、大蒜、紅辣椒'],'パクチー入り':['Cilantro','고수 포함','含香菜','含香菜'],
'青ネギ':['Green onion','쪽파','青葱','青蔥'],'玉ねぎ':['Onion','양파','洋葱','洋蔥'],
'きゅうりナムル':['Cucumber namul','오이나물','凉拌黄瓜','韓式涼拌小黃瓜'],'たくあん':['Pickled radish','단무지','腌黄萝卜','醃黃蘿蔔'],'韓国たくあん':['Korean radish','치킨무','韩式白萝卜','韓式白蘿蔔'],'甘酢漬け':['Sweet pickle','새콤달콤','甜醋腌','甜醋醃'],'もずくキムチ':['Mozuku seaweed kimchi','모즈쿠 해초 김치','海蕴泡菜','海蘊泡菜'],'大葉':['Shiso leaf','시소 잎','紫苏叶','紫蘇葉'],'パイン':['Pineapple','파인애플','菠萝','鳳梨'],
'カニマヨ':['Crab stick mayo','게맛살 마요','蟹棒蛋黄酱','蟹味棒美乃滋'],'パクチー':['Cilantro','고수','香菜','香菜'],'えだ豆':['Edamame','풋콩','毛豆','毛豆'],
'なまり節マヨ':['Bonito mayo','가다랑어 마요','鲣鱼蛋黄酱','鰹魚美乃滋'],'ガリ':['Pickled ginger','초생강','腌姜','醃薑'],'カリカリ梅':['Crunchy plum','아삭한 매실','脆梅','脆梅'],'とびこ':['Flying fish roe','날치알','飞鱼籽','飛魚卵'],'海ぶどう':['Sea grapes','바다포도','海葡萄','海葡萄'],'海苔＆あげ玉':['Nori & tempura bits','김 & 튀김 알갱이','海苔＆天妇罗碎','海苔＆天婦羅酥'],
'宮古島特産':['Miyako local','미야코 특산','宫古特产','宮古特產'],'辛い':['Spicy','매움','辣','辣'],
/* シミュレーター */
'ポキボウルシミュレーター':['Poke Bowl Simulator','포케볼 시뮬레이터','波奇饭模拟器','夏威夷蓋飯模擬器'],
'サイズ':['Size','사이즈','份量','份量'],'ごはん':['Rice','밥','米饭','米飯'],'魚':['Fish','생선','鱼','魚'],'ソース':['Sauce','소스','酱汁','醬汁'],'トッピング':['Toppings','토핑','配料','配料'],'薬味':['Garnish','고명','葱类','蔥類'],
'手順':['Steps','순서','步骤','步驟'],'{0}サイズ':['Size {0}','{0} 사이즈','{0}号','{0}號'],'・':[', ',', ','、','、'],'。':['. ','. ','。','。'],'／':[' × ',' × ',' × ',' × '],
'辛さ':['Heat','맵기','辣度','辣度'],'辛さ 星3つ中{0}':['Heat: {0} out of 3 stars','맵기: 별 3개 중 {0}개','辣度：3颗星中的{0}颗','辣度：3顆星中的{0}顆'],
'自分だけのボウルをつくろう！':['Build your own bowl!','나만의 볼을 만들어 보세요!','来做一碗专属你的波奇饭！','做一碗專屬你的夏威夷蓋飯！'],'まずはサイズを選んでください。':['First, choose a size.','먼저 사이즈를 고르세요.','请先选择份量。','請先選擇份量。'],
'ごはん {0}g':['Rice {0}g','밥 {0}g','米饭 {0}g','米飯 {0}g'],'魚 {0}g':['Fish {0}g','생선 {0}g','鱼 {0}g','魚 {0}g'],'ごはん・魚 {0}g':['Rice, fish {0}g','밥·생선 {0}g','饭、鱼 各{0}g','飯、魚 各{0}g'],'{0}種 無料':['{0} free','{0}가지 무료','{0}种免费','{0}種免費'],
'ごはんを選ぶ':['Choose your rice','밥 고르기','选择米饭','選擇米飯'],'どちらでも同じ値段です。':['Both are the same price.','어느 쪽이든 가격은 같습니다.','两种价格相同。','兩種價格相同。'],
'魚を選ぶ':['Choose your fish','생선 고르기','选择鱼','選擇魚'],'組み合わせ自由。何種類選んでも同じ値段です。':['Mix as many as you like. The price stays the same.','자유롭게 조합하세요. 몇 가지를 골라도 가격은 같습니다.','自由搭配，选几种价格都一样。','自由搭配，選幾種價格都一樣。'],
'薬味とソースを選ぶ':['Choose garnish and sauce','고명과 소스 고르기','选择葱类和酱汁','選擇蔥類和醬汁'],'薬味とソースは無料です。':['Garnish and sauce are free.','고명과 소스는 무료입니다.','葱类和酱汁免费。','蔥類和醬汁免費。'],'{0}は薬味の選択なし':['No garnish choice with {0}','{0}는 고명을 고를 수 없습니다','{0}不可选葱类','{0}不可選蔥類'],'薬味は無料です。いらない方はタップで抜けます。':['Garnish is free. Tap to remove it.','고명은 무료입니다. 필요 없으면 눌러서 빼세요.','葱类免费。不需要的话点一下即可去掉。','蔥類免費。不需要的話點一下即可去掉。'],'入り（タップで抜く）':['Added (tap to remove)','포함 (눌러서 빼기)','已加（点击去掉）','已加（點一下去掉）'],'抜き':['Removed','뺌','不加','不加'],'ソース（1種類）':['Sauce (choose 1)','소스 (1가지)','酱汁（选1种）','醬汁（選1種）'],
'品切れ':['Sold out','품절','售罄','售完'],
'トッピングを選ぶ':['Choose toppings','토핑 고르기','选择配料','選擇配料'],'あと{0}種は無料で選べます。':['Free toppings left: {0}','무료로 {0}가지 더 고를 수 있습니다.','还可免费选{0}种。','還可免費選{0}種。'],'無料の{0}種を選びました。ここからは追加料金です。':['Free toppings used: {0}. Extra charge from here.','무료 {0}가지를 골랐습니다. 이제부터는 추가 요금입니다.','免费的{0}种已选完，之后需加收费用。','免費的{0}種已選完，之後需加收費用。'],'先にサイズを選ぶと、無料の数が決まります。':['Choose a size first to see how many are free.','사이즈를 먼저 고르면 무료 개수가 정해집니다.','先选份量，即可知道免费的数量。','先選份量，即可知道免費的數量。'],
'オプション {0}（無料の数には入りません）':['Option {0} (not part of the free toppings)','옵션 {0} (무료 개수에 포함되지 않음)','加选 {0}（不计入免费数量）','加選 {0}（不計入免費數量）'],'{0}（{1}）':['{0} ({1})','{0} ({1})','{0}（{1}）','{0}（{1}）'],'{0}を追加':['Add {0}','{0} 추가','添加{0}','加入{0}'],'{0}を減らす':['Remove one {0}','{0} 하나 빼기','减少{0}','減少{0}'],'{0}個':['×{0}','{0}개','{0}份','{0}份'],
'完成！':['Your bowl is ready!','완성!','完成！','完成！'],'シミュレーションです。絵と量はイメージです。':['This is a simulation. Look and amounts are for illustration.','시뮬레이션입니다. 그림과 양은 실제와 다를 수 있습니다.','此为模拟效果，图像和份量仅供参考。','此為模擬效果，圖像和份量僅供參考。'],'合計（税込）':['Total (tax incl.)','합계 (세금 포함)','合计（含税）','合計（含稅）'],'{0}（合計{1}g）':['{0} ({1}g in total)','{0} (총 {1}g)','{0}（共{1}g）','{0}（共{1}g）'],'{0} 抜き':['No {0}','{0} 빼기','不加{0}','不加{0}'],'無料':['Free','무료','免费','免費'],'なし':['None','없음','无','無'],
'▼ 続きあり':['▼ More','▼ 더 보기','▼ 还有','▼ 還有'],'ソースを押すと、説明が出ます':['Tap a sauce to read about it','소스를 누르면 설명이 나옵니다','点击酱汁可查看说明','點選醬汁可查看說明'],'ふたを開ける':['Open the lid','뚜껑 열기','打开盖子','打開蓋子'],'ふたを閉める':['Close the lid','뚜껑 닫기','盖上盖子','蓋上蓋子'],
'魚とソースを和えています':['Tossing the fish in sauce','생선과 소스를 버무리는 중','正在拌鱼和酱汁','正在拌魚和醬汁'],'ごはんに盛り付けています':['Plating it on the rice','밥 위에 담는 중','正在盛到米饭上','正在盛到米飯上'],'スキップ':['Skip','건너뛰기','跳过','略過'],
'本当に最初から？':['Really start over?','정말 처음부터?','确定重新开始？','確定重新開始？'],'最初から':['Start over','처음부터','重新开始','重新開始'],'選び直す':['Change','다시 고르기','重新选择','重新選擇'],'サイズを選ぶと<br>金額が出ます':['Choose a size<br>to see the price','사이즈를 고르면<br>금액이 나옵니다','选择份量后<br>显示金额','選擇份量後<br>顯示金額'],'戻る':['Back','뒤로','返回','返回'],'完成':['Finish','완성','完成','完成'],'和える':['Toss it','버무리기','开始拌','開始拌'],'次へ':['Next','다음','下一步','下一步'],
'もう一度和える':['Toss again','다시 버무리기','再拌一次','再拌一次'],'トッピングを<br>リセット':['Reset<br>toppings','토핑<br>초기화','重置<br>配料','重設<br>配料'],'指で回して360°見られます':['Drag to see it 360°','손가락으로 돌려 360° 보기','用手指转动，360°查看','用手指轉動，360°查看'],'効果音':['Sound','효과음','音效','音效'],'ボウルの盛り付け':['Your bowl','볼 모습','碗的样子','碗的樣子'],'3Dのボウル。ドラッグか矢印キーで回せます':['3D bowl. Drag or use the arrow keys to turn it','3D 볼. 드래그하거나 화살표 키로 돌릴 수 있습니다','3D碗。拖动或用方向键可转动','3D碗。拖曳或用方向鍵可轉動'],
/* 動くページ */
'POKEBOO｜宮古島・伊良部島のポキ専門店':['POKEBOO | Poke bowls on Miyako & Irabu Island','POKEBOO | 미야코섬·이라부섬 포케 전문점','POKEBOO｜宫古岛・伊良部岛波奇饭专门店','POKEBOO｜宮古島・伊良部島夏威夷蓋飯專賣店'],
'自分だけの':['Build','나만의','来做一碗','做一碗'],'ボウルを':['your own','포케볼을','专属你的','專屬你的'],'つくろう！':['poke bowl!','만들자!','波奇饭！','夏威夷蓋飯！'],'ボウルをつくる':['Make my bowl','볼 만들기','开始制作','開始製作'],
'スマホで選んで、<br>見た目と金額がわかる。':['Choose on your phone.<br>See the bowl and the price.','스마트폰으로 고르고,<br>모습과 금액을 확인.','用手机选择，<br>外观和价格一目了然。','用手機選擇，<br>外觀和價格一目了然。'],
'サイズとごはん':['Size and rice','사이즈와 밥','份量和米饭','份量和米飯'],'S・M・Lと、白米か玄米。':['S, M or L, with white or brown rice.','S·M·L, 그리고 흰쌀밥 또는 현미밥.','S、M、L，白米饭或糙米饭。','S、M、L，白飯或糙米飯。'],
'マグロ、サーモン、タコ、厚揚げ豆腐。組み合わせは自由。':['Tuna, salmon, octopus, fried tofu. Mix them any way you like.','참치, 연어, 문어, 튀긴 두부. 자유롭게 조합하세요.','金枪鱼、三文鱼、章鱼、炸豆腐，自由搭配。','鮪魚、鮭魚、章魚、炸豆腐，自由搭配。'],
'6種類から1つ。魚と和えて、ごはんに盛り付けます。':['Pick one of six. We toss it with the fish and serve it over rice.','6가지 중 하나. 생선과 버무려 밥 위에 담습니다.','6种选1种。与鱼拌匀后盛在米饭上。','6種選1種。與魚拌勻後盛在米飯上。'],
'宮古島特産の海ぶどう、もずくキムチ、なまり節マヨも。':['Try Miyako’s own sea grapes, mozuku seaweed kimchi and bonito mayo.','미야코섬 특산 바다포도, 모즈쿠 해초 김치, 가다랑어 마요도 있습니다.','还有宫古岛特产海葡萄、海蕴泡菜和鲣鱼蛋黄酱。','還有宮古島特產海葡萄、海蘊泡菜和鰹魚美乃滋。'],
'とびこ、カニマヨ、えだ豆がのったポキボウル「アロハ」':['“Aloha” poke bowl topped with flying fish roe, crab stick mayo and edamame','날치알, 게맛살 마요, 풋콩을 올린 포케볼 "알로하"','“阿罗哈”波奇饭，配飞鱼籽、蟹棒蛋黄酱和毛豆','「阿羅哈」夏威夷蓋飯，配飛魚卵、蟹味棒美乃滋和毛豆']
};
const IDS=['ja','en','ko','zh','tw'],NAME=['日本語','English','한국어','简体中文','繁體中文'],HTML=['ja','en','ko','zh-Hans','zh-Hant'],KEY='pokeboo-lang',cbs=[];
/* 最初の言葉:URLの ?lang= → 前に選んだもの → スマホの設定(対応していない言葉なら英語) */
const get=()=>{try{return localStorage.getItem(KEY)}catch{}},url=new URLSearchParams(location.search).get('lang'),ok=x=>IDS.includes(x);
const phone=()=>{for(const l of navigator.languages?.length?navigator.languages:[navigator.language||'ja']){const c=/^zh.*(hant|tw|hk|mo)/i.test(l)?'tw':l.slice(0,2).toLowerCase();if(ok(c)&&(c!=='tw'||/^zh/i.test(l)))return c}return'en'};
let cur=ok(url)?url:ok(get())?get():phone();
const T=(k,...a)=>{const i=IDS.indexOf(cur)-1,t=i<0?k:D[k]?.[i]??k;return a.length?t.replace(/\{(\d)\}/g,(_,n)=>a[n]):t};
const fonts=new Set,sels=[];
const apply=()=>{const i=IDS.indexOf(cur);document.documentElement.lang=HTML[i];const f={ko:'Noto+Sans+KR',zh:'Noto+Sans+SC',tw:'Noto+Sans+TC'}[cur];if(f&&!fonts.has(f)){fonts.add(f);const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${f}:wght@500;700;900&display=swap`;document.head.append(l)}
 document.querySelectorAll('[data-t]').forEach(e=>{e._t??=e.innerHTML.replace(/&amp;/g,'&');e.innerHTML=T(e._t)});document.querySelectorAll('[data-alt]').forEach(e=>{e._a??=e.alt;e.alt=T(e._a)});
 document.querySelectorAll('[data-al]').forEach(e=>{e._l??=e.getAttribute('aria-label');e.setAttribute('aria-label',T(e._l))});
 sels.forEach(([s,n])=>{s.value=cur;n.textContent=NAME[i]});cbs.forEach(f=>f())};
const set=l=>{if(!ok(l))return;cur=l;try{localStorage.setItem(KEY,l)}catch{}apply()};
if(ok(url))try{localStorage.setItem(KEY,url)}catch{}
document.head.insertAdjacentHTML('beforeend',`<style>.lang{position:absolute;z-index:3;display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:0 9px 0 7px;border-radius:99px;border:2px solid #1c1512;background:#fff;color:#1c1512;font-size:13px;font-weight:900;line-height:1}.lang svg{width:18px;height:18px;flex:none}.lang .ar{width:9px;height:9px}.lang select{position:absolute;inset:-6px 0;width:100%;height:calc(100% + 12px);margin:0;opacity:0;font-size:16px;cursor:pointer;color:#1c1512;background:#fff}.lang:focus-within{outline:3px solid #c4182b;outline-offset:2px}
:root:lang(ko) body{font-family:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}:root:lang(ko) :is(p,small,b,h1,h2){word-break:keep-all!important}:root:lang(zh) body{font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif}:root:lang(zh-Hant) body{font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif}:root:lang(en) :is(p,small,b,h1,h2,#say>div){word-break:normal!important;overflow-wrap:break-word}</style>`);
/* 切り替えボタンを置く。中身はスマホ標準の選択リスト */
const mount=el=>{el.className='lang';el.innerHTML=`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.700" aria-hidden="true"><circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.500" ry="8"/><path d="M2.500 7.300h15M2.500 12.700h15"/></svg><span aria-hidden="true"></span><svg class="ar" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4.500L9 3" fill="none" stroke="currentColor" stroke-width="2"/></svg><select aria-label="Language / 言語">${IDS.map((d,i)=>`<option value="${d}" lang="${HTML[i]}">${NAME[i]}</option>`).join('')}</select>`;const s=el.querySelector('select');s.onchange=()=>set(s.value);sels.push([s,el.querySelector('span')])};
/* 戻るボタンで前のページに戻ったときも、選んだ言葉に合わせる */
addEventListener('pageshow',e=>{if(e.persisted&&ok(get())&&get()!==cur){cur=get();apply()}});
window.Lang={T,set,mount,apply,on:f=>cbs.push(f),get cur(){return cur},D};
}
