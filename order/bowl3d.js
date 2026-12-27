/* 3Dの丼。Bowl3D(canvas) が {sync, mix, skip, spin} を返す。three.min.js (r147) が先に必要。 */
window.Bowl3D=function(cv,onTouch){
THREE.ColorManagement.legacyMode=false;
const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,60),V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
{ // 映り込み用の環境
 const e=new THREE.Scene();e.background=new THREE.Color('#8d8378');
 for(const[x,y,z,w,h,i]of[[0,8,0,9,9,5],[-8,4,4,3,6,4],[8,3,-3,2,6,3],[0,2,9,8,2,1.5]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i*.97,i*.9),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
 const p=new THREE.PMREMGenerator(R);scene.environment=p.fromScene(e,.04).texture;p.dispose()}
const sun=new THREE.DirectionalLight('#fff1dc',.95);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=4;scene.add(sun,sun.target);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:.32}));floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);

/* ---- 道具 ---- */
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.5,envMapIntensity:.42,...o});
const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o};
const tex=(w,f)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
const inst=(g,m,list)=>{const o=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D;list.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.rotation.set(p[3]||0,p[4]||0,p[5]||0);d.scale.setScalar(p[6]||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(p[7])o.setColorAt(i,new THREE.Color(p[7]))});o.castShadow=o.receiveShadow=true;return o};
const kill=g=>{g.traverse(o=>{if(o.isMesh){o.geometry.userData.keep||o.geometry.dispose()}});g.parent?.remove(g)};
const round=(w,h,d,r)=>{const g=new THREE.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=v.map((a,k)=>Math.max(-(H[k]-r),Math.min(H[k]-r,a))),e=V(v[0]-q[0],v[1]-q[1],v[2]-q[2]).normalize();p.setXYZ(i,q[0]+e.x*r,q[1]+e.y*r,q[2]+e.z*r);n.setXYZ(i,e.x,e.y,e.z)}g.userData.keep=1;return g};

/* ---- うつわ:お店の容器と調理ボウル ---- */
const lathe=(pts,m)=>{const o=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(60),72),m);return o};
/* お店の四角いふた付き容器。角丸の四角を積み重ねて形を作る */
const PN=96,ring=(a,rr,bump=0)=>{const o=[],s=a-rr,q=PN/4;for(let c=0;c<4;c++)for(let i=0;i<q;i++){const t=i/q;let x,z;/* 辺→角 */ if(t<.5){const u=t*2;x=a-bump*Math.exp(-((((u-.5)*s*2)/.26)**2));z=-s+2*s*u}else{const h=(t-.5)*2*PI/2;x=s+rr*Math.cos(h);z=s+rr*Math.sin(h)}const C=[1,0,-1,0][c],N=[0,1,0,-1][c];o.push([x*C-z*N,x*N+z*C])}return o};
const loft=(L,m)=>{const p=[],uv=[],ix=[];L.forEach(([a,y,rr,bm])=>{const q=ring(Math.max(a,.001),Math.min(rr,a),bm);q.push(q[0]);q.forEach(([x,z],i)=>{p.push(x,y,z);uv.push((x+z*.02)*.5,(z+y)*.5)})});const n=PN+1;for(let k=0;k<L.length-1;k++)for(let i=0;i<PN;i++){const A=k*n+i;ix.push(A,A+n,A+1,A+1,A+n,A+n+1)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const N=g.attributes.normal;for(let k=0;k<L.length;k++){const A=k*n,B=A+PN,v=V(N.getX(A)+N.getX(B),N.getY(A)+N.getY(B),N.getZ(A)+N.getZ(B)).normalize();N.setXYZ(A,v.x,v.y,v.z);N.setXYZ(B,v.x,v.y,v.z)}return mesh(g,m)};
const pulp=tex(256,(c,W)=>{c.fillStyle='#888';c.fillRect(0,0,W,W);const r=rng(17);for(let y=0;y<W;y+=8)for(let x=0;x<W;x+=8){c.fillStyle=((x+y)/8)%2?'#a4a4a4':'#6e6e6e';c.fillRect(x,y,7,4)}for(let i=0;i<900;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.25)':'rgba(0,0,0,.2)';c.fillRect(r()*W,r()*W,1+r()*5,1)}});pulp.wrapS=pulp.wrapT=THREE.RepeatWrapping;pulp.repeat.set(1.6,1.6);
const paper=mat('#e5ddcf',{roughness:.86,envMapIntensity:.36,side:2,bumpMap:pulp,bumpScale:.004});
const plate=new THREE.Group,mixG=new THREE.Group,MX=5.4;mixG.position.x=MX;scene.add(plate,mixG);
plate.add(loft([[0,.03,.1],[1.02,.03,.36],[1.14,.05,.4],[1.2,.13,.42],[1.76,.98,.58,.08],[1.84,1.04,.62],[2.18,1.05,.7],[2.22,1.075,.72],[2.18,1.1,.7],[1.99,1.1,.64],[1.95,1.15,.62],[1.88,1.16,.6],[1.82,1.1,.58],[1.77,1.02,.56,.05],[1.68,.92,.54,.09],[1.25,.3,.44,.09],[1.13,.18,.42,.04],[1.03,.12,.36],[.62,.11,.2],[.58,.135,.18],[.54,.11,.17],[0,.11,.05]],paper));
for(const x of[-.78,.78])plate.add(mesh(new THREE.BoxGeometry(.7,.012,.03),mat('#4a3a2c',{roughness:1}),x,1.103,2.1));
const lid=new THREE.Group;lid.position.set(0,1.12,-2.27);plate.add(lid);
{const q=loft([[1.98,0,.64],[2,.015,.65],[1.98,.03,.64],[1.84,.04,.6],[1.78,.1,.58,.04],[1.68,.24,.54,.1],[1.32,.9,.46,.1],[1.22,1.02,.44,.04],[1.1,1.07,.4],[.66,1.08,.22],[.62,1.1,.2],[.56,1.1,.19],[0,1.1,.05]],paper);q.position.z=2.27;lid.add(q);
 lid.add(mesh(new THREE.BoxGeometry(2.5,.02,.32),paper,0,0,.13));for(const x of[-.78,.78])lid.add(mesh(round(.5,.05,.3,.02),paper,x,.02,4.33));
 const st=tex(512,(c,W)=>{c.clearRect(0,0,W,W);c.fillStyle='#e2436f';c.textAlign='center';c.font='900 82px "Arial Black",Impact,sans-serif';[90,320].forEach(y=>{c.fillText('POKEBOO',W/2,y+40,470);c.fillText('MIYAKO',W/2,y+122,350)});c.globalCompositeOperation='destination-out';const r=rng(77);for(let i=0;i<1500;i++){c.globalAlpha=r()*.8;c.fillRect(r()*W,r()*W,2+r()*7,2)}});
 const s=mesh(new THREE.PlaneGeometry(1.12,1.12),mat('#fff',{map:st,transparent:true,roughness:.9}),0,1.108,2.27,-PI/2);s.castShadow=false;lid.add(s)}
/* フタの左奥の角に貼る、サイズの丸いシール */
const szT={},szM=mat('#fff',{transparent:true,roughness:.85}),szS=mesh(new THREE.CircleGeometry(.27,40),szM,-.74,1.109,1.53,-PI/2);szS.castShadow=false;szS.visible=false;lid.add(szS);
const setSize=z=>{szS.visible=!!z;if(!z)return;szM.map=szT[z]??=tex(256,(c,W)=>{const o=W/2;c.fillStyle='#fff';c.fillRect(0,0,W,W);c.fillStyle='#111';c.beginPath();c.arc(o,o,W*.445,0,7);c.fill();c.fillStyle='#fff';c.font=`900 ${W*.62}px "Arial Black",Arial,"Hiragino Sans",sans-serif`;c.textAlign='center';const m=c.measureText(z);c.fillText(z,o,o+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)});szM.needsUpdate=true};
let lidT=0;const setLid=t=>{lidT=t;lid.rotation.x=-PI*(1-t)};setLid(0);
const steel=mat('#d9dcdf',{metalness:.95,roughness:.24,envMapIntensity:1.15,side:2}),pan=new THREE.Group;mixG.add(pan);
pan.add(lathe([[0,0],[.9,0],[1.35,.2],[1.85,.75],[2.1,1.4],[2.26,1.44],[2.27,1.48],[2.1,1.47],[1.8,.78],[1.3,.24],[.85,.05],[0,.05]],steel));
const spoon=new THREE.Group;{const k=mat('#1b1b1d',{roughness:.45});const h=mesh(new THREE.SphereGeometry(.42,20,12,0,2*PI,PI/2,PI/2),k);h.material.side=2;h.scale.set(1,.5,1.3);spoon.add(h,mesh(new THREE.CylinderGeometry(.055,.075,3,10),k,0,1.32,-1.15,-.62));spoon.visible=false;mixG.add(spoon)}

/* ---- ごはん ---- */
let HY=0;
/* 容器の内側の壁。高さyでの壁までの距離(マイナスなら内側)。中身はここからはみ出さないように置く */
const wall=(x,y,z)=>{const t=Math.max(0,(y-.3)/.62),a=1.25+.43*t-.09,rr=.44+.1*t,X=Math.abs(x)-a+rr,Z=Math.abs(z)-a+rr;return Math.hypot(Math.max(X,0),Math.max(Z,0))+Math.min(Math.max(X,Z),0)-rr};
const HY_OF={S:-.14,M:-.07,L:0},HALF=1.56,dome=r=>.72+.17*(1-(r/2.1)**2);
const riceG=new THREE.Group;plate.add(riceG);
{const r=rng(2),L=[];for(let i=0;L.length<2300;i++){const x=((i*.7548776662)%1*2-1)*HALF,z=((i*.5698402910)%1*2-1)*HALF;if(wall(x,dome(Math.hypot(x,z))-.05,z)>-.07)continue;L.push([x,dome(Math.hypot(x,z))+(r()-.4)*.05,z,(r()-.5)*1.1,r()*6.3,PI/2+(r()-.5)*.9,.85+r()*.35])}
 const g=new THREE.SphereGeometry(.038,7,6);g.scale(1,2.1,1);riceG.add(inst(g,mat('#fff',{roughness:.38}),L));
 const b=loft(Array.from({length:9},(_,i)=>{const a=1.46*(1-i/8)+.005;return[a,dome(a*1.1)-.015,a*.36]}),mat('#fff',{roughness:.8,side:2}));b.castShadow=false;riceG.add(b)}
const setRice=k=>{riceG.visible=!!k;const b=k==='brown';riceG.children[0].material.color.set(b?'#c08f4e':'#f3ecdd');riceG.children[1].material.color.set(b?'#8d6430':'#cfc3aa')};

/* ---- 魚 ---- */
const stripes=(base,line,w,n)=>tex(128,(c,W)=>{c.fillStyle=base;c.fillRect(0,0,W,W);c.strokeStyle=line;c.lineCap='round';for(let i=0;i<n;i++){c.lineWidth=w;c.beginPath();c.moveTo(-10,i*W/n-10);c.bezierCurveTo(W*.3,i*W/n+22,W*.6,i*W/n-14,W+10,i*W/n+26);c.stroke()}});
const wet={roughness:.28,envMapIntensity:.7};
const cubeG=round(.5,.42,.46,.07),tofuG=round(.52,.44,.5,.05),TX=-.15,/* タコ:輪切りをさらに半分にした半月形。切り口は白い身 */
 takoG=(()=>{const R=.34,Q=.36,h=.085,g=new THREE.CylinderGeometry(R,Q,h*2,20,1,false,0,PI).toNonIndexed(),add=(n,s,v)=>g.setAttribute(n,new THREE.Float32BufferAttribute([...g.attributes[n].array,...v],s)),n=g.attributes.position.count,a=[0,h,-R],b=[0,h,R],c=[0,-h,Q],d=[0,-h,-Q];
  add('position',3,[a,d,c,a,c,b].flat());add('normal',3,Array(6).fill([-1,0,0]).flat());add('uv',2,[.5,.1,.5,.1,.5,.9,.5,.1,.5,.9,.5,.9]);g.addGroup(n,6,3);g.translate(TX,0,0);return g})();takoG.userData.keep=1;
const brown=mat('#b9772b',{roughness:.75}),tofu=mat('#fff4da',{roughness:.7}),skin=mat('#8e2f49',wet);
const flesh=mat('#fff',{...wet,map:tex(128,(c,W)=>{c.fillStyle='#a13a55';c.fillRect(0,0,W,W);c.fillStyle='#fff3ec';c.beginPath();c.arc(64,64,52,0,7);c.fill();c.strokeStyle='#f3d3cd';c.lineWidth=3;for(const r of[20,36]){c.beginPath();c.arc(64,64,r,0,7);c.stroke()}})});
const FISH={maguro:[cubeG,mat('#fff',{...wet,map:stripes('#b3203f','#d04a62',5,5)})],salmon:[cubeG,mat('#fff',{...wet,map:stripes('#f25a16','#ffb27c',5,5)})],tako:[takoG,[skin,flesh,flesh,mat('#fff3ec',{roughness:.45,shadowSide:1})]],atsuage:[tofuG,[tofu,tofu,brown,brown,tofu,tofu]]};
const suck=new THREE.TorusGeometry(.055,.025,6,12);suck.userData.keep=1;const suckM=mat('#f0b9bd',wet);

/* ---- ソース(衣のように魚を包む膜) ---- */
const SC={shoyu:['#4b2107',.6,[['#ffe3a0',26,5]]],ginger:['#d3da92',.13,[['#f3f2d0',60,2],['#4d8f36',26,2]]],chili:['#b91f0a',.62,[['#fff0c4',8,3]]],mentai:['#ff7a30',.56,[['#e23a22',230,2],['#f2694a',150,1.6]]],salt:['#fff2c0',.15,[['#ffffff',80,4],['#e8d3a0',24,5],['#2a2416',14,3]]],ethnic:['#dca63f',.2,[['#6fb84a',46,3],['#fff4d2',36,3],['#d11c0c',10,3]]]};
const coatT={},coatM=new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.16,envMapIntensity:.9}),blobM=mat('#fff',{roughness:.16,envMapIntensity:.9,transparent:true});
const setSauce=id=>{if(!id)return;const[c,a,sp]=SC[id];coatT[id]??=tex(256,(x,W)=>{const r=rng(9),col=new THREE.Color(c).getStyle(THREE.SRGBColorSpace).slice(4,-1);x.fillStyle=`rgba(${col},${a*.62})`;x.fillRect(0,0,W,W);for(let i=0;i<34;i++){x.fillStyle=`rgba(${col},${a*.5})`;x.beginPath();x.ellipse(r()*W,r()*W,14+r()*34,10+r()*22,r()*3,0,7);x.fill()}for(const[k,n,s]of sp){x.fillStyle=k;for(let i=0;i<n;i++){x.beginPath();x.ellipse(r()*W,r()*W,s*(.7+r()*.6),s*.75,r()*3,0,7);x.fill()}}});coatM.map=coatT[id];coatM.needsUpdate=true;blobM.color.set(c);blobM.opacity=Math.min(1,a+.3)};
const blobs=new THREE.Group;mixG.add(blobs);{const r=rng(21),g=new THREE.SphereGeometry(.3,18,12);for(let i=0;i<9;i++){const a=i*2.39996,d=.85*Math.sqrt(i/9),m=mesh(g,blobM,Math.cos(a)*d,1.62-.42*d*d,Math.sin(a)*d);m.scale.set(1+r()*.5,.4,1+r()*.5);m.userData.s=m.scale.clone();blobs.add(m)}}
const stream=mesh(new THREE.CylinderGeometry(.07,.05,3,12),blobM,0,2.8,0);stream.visible=false;mixG.add(stream);

/* ---- 魚の置き場所 ---- */
/* 魚はごはんが隠れるように容器いっぱいに敷き詰め、手前の中央を山盛りにする。
   奥のトッピングが置かれる場所(S)だけ空ける */
const MOUND={S:[9,3],M:[12,5],L:[15,7]};
/* 切り身の8つの角が壁の内側に入るまで中央へ寄せる */
const eu=new THREE.Euler,cn=V(0,0,0),fit=(a,hy)=>{eu.set(a[3],a[4],a[5]);for(let k=0;k<60;k++){let w=-9;for(let i=0;i<8;i++){cn.set(i&1?.29:-.29,i&2?.24:-.24,i&4?.27:-.27).applyEuler(eu);const y=a[1]+hy+cn.y;if(y<1.02)w=Math.max(w,wall(a[0]+cn.x,y,a[2]+cn.z))}if(w<-.02)break;const d=Math.hypot(a[0],a[2])||1;a[0]*=1-.02/d;a[2]*=1-.02/d}return a};
const spots=(size,S)=>{const r=rng(31),p=[],m=[],cz=S.length?.42:.08,N=5,hy=HY_OF[size];
 for(let a=0;a<N;a++)for(let c=0;c<N;c++){const e=1.25,x=-e+c*2*e/(N-1)+(r()-.5)*.1,z=-e+a*2*e/(N-1)+(r()-.5)*.1,q=[r(),r(),r(),r()];if(S.some(s=>Math.hypot(s[0]-x,s[1]-z)<.3*s[2]+.2))continue;p.push(fit([x,dome(Math.hypot(x,z))+.15+q[0]*.06,z,(q[1]-.5)*.4,(q[2]-.5)*.9,(q[0]-.5)*.4,(a*2+c*3+(q[3]*3|0))],hy))}
 MOUND[size].forEach((n,k)=>{for(let i=0;i<n;i++){const a=i*2.39996+k,d=Math.sqrt((i+.4)/n),x=Math.cos(a)*d*[.95,.5][k],z=cz+Math.sin(a)*d*[S.length?.66:.88,.34][k];p.push(fit([x,dome(Math.hypot(x,z))+.44+k*.28-d*.06,z,(r()-.5)*.8,r()*6.3,(r()-.5)*.8,i+k],hy))}});
 const n=p.length,Q=[17,15,13,60];for(let i=0;i<n;i++){let k=0,j=i;while(j>=Q[k]){j-=Q[k];k++}const c=Math.min(Q[k],n),a=j*2.39996+k,d=[1.3,1.12,.85,.5][k]*Math.sqrt((j+.35)/Math.min(c,k===3?14:c))*1.02;m.push([MX+Math.cos(a)*d,.27+.3*d*d+k*.33,Math.sin(a)*d,(r()-.5)*.8,r()*6.3,(r()-.5)*.8])}return{p,m}};
let cubes=[],sig='',SP=spots('M',[]),k0=1;
const lerpTo=(o,a)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(a[3],a[4],a[5])};
const onPlate=i=>{const a=SP.p[i];return[a[0],a[1]+HY,a[2],a[3],a[4],a[5]]};
/* 薬味:青ネギの輪切りと玉ねぎのスライス。魚に付けて一緒に和える */
const negiG=new THREE.TorusGeometry(.036,.015,6,12),tamaG=new THREE.TorusGeometry(.13,.017,5,14,2.3);tamaG.scale(1,1,1.7);negiG.userData.keep=tamaG.userData.keep=1;
const negiM=mat('#fff',{roughness:.35}),tamaM=mat('#fff',{roughness:.22,transparent:true,opacity:.9});
/* 魚に付いて一緒に和える細かい具。n=切り身1つあたりの数、heap=和える前の山の数 */
const KIND={negi:{g:negiG,m:negiM,n:7,heap:60,x:-.38,c:['#2f8f35','#58b63f','#a6d86a']},tama:{g:tamaG,m:tamaM,n:2,heap:20,x:.38,c:['#fff8ee','#f7ecf0','#efd9e6']},
 /* 塩昆布:黒くて細い短冊 */
 konbu:{g:new THREE.BoxGeometry(.21,.034,.012),m:mat('#fff',{roughness:.5}),n:5,heap:46,x:0,c:['#17150e','#262114','#39331f']},
 /* パクチーの茎のみじん切りと、細かいにんにく */
 mince:{g:new THREE.CylinderGeometry(.021,.021,.048,7),m:mat('#fff',{roughness:.35}),n:15,heap:120,x:0,c:['#5da83a','#86c95a','#3f8a2c','#fff4d2','#f4e2ab']},
 /* コールドジンジャー:ミキサーでつぶれた青ネギ(濃い緑のかけら)と生姜(白〜薄緑の粒)。cl は、かたまって付く具 */
 leaf:{g:(()=>{const g=new THREE.PlaneGeometry(.185,.08,5,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x,y*(.55+.45*Math.sin(i*2.7))+.018*Math.sin(x*40),.02*Math.sin(x*28)+.012*Math.cos(i*1.9))}g.computeVertexNormals();return g})(),m:mat('#fff',{side:2,roughness:.3}),n:17,heap:210,x:0,cl:1,c:['#1d5a22','#2b7328','#17491d','#418a33','#6ea544','#9cc065']},
 crumb:{g:(()=>{const g=new THREE.IcosahedronGeometry(.031,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.38*Math.sin(x*190+y*130+z*160);p.setXYZ(i,x*k*1.15,y*k,z*k*.75)}g.computeVertexNormals();return g})(),m:mat('#fff',{roughness:.4}),n:24,heap:300,x:0,cl:1,c:['#e9e5bd','#dfe2ae','#cbd592','#efebcf','#b5c573']},
 /* 明太子の細かい粒。cl:2 は、半分はかたまり、半分は全体に散る */
 tarako:{sh:1,g:(()=>{const g=new THREE.IcosahedronGeometry(.0105,0),p=g.attributes.position;g.setAttribute('normal',p.clone());g.normalizeNormals();return g})(),m:mat('#fff',{roughness:.16,envMapIntensity:.9}),n:125,heap:800,x:0,cl:2,c:['#e8402f','#f0604a','#d92c22','#f78468','#ee5038']},
 /* 白いいりごま:しずく形で、ところどころ香ばしい焼き色 */
 goma:{g:(()=>{const g=new THREE.SphereGeometry(.026,7,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=y/.026;p.setXYZ(i,p.getX(i)*(.72-.26*t),y*1.45,p.getZ(i)*(.42-.1*t))}g.computeVertexNormals();return g})(),m:mat('#fff',{roughness:.38}),n:22,heap:170,x:0,c:['#fff3d6','#f9e6bd','#fdeccb','#f1d49c','#e3b877']},
 /* 赤唐辛子の輪切り */
 aka:{g:new THREE.TorusGeometry(.03,.012,6,12),m:mat('#fff',{roughness:.25}),n:3,heap:22,x:0,c:['#d11c0c','#ee3a1a','#b81408']}};
for(const k in KIND)KIND[k].g.userData.keep=1;
const EXTRA={ginger:['leaf','crumb'],salt:['konbu'],ethnic:['mince','aka'],mentai:['tarako'],chili:['goma']};
const bit=(k,L)=>{const o=inst(KIND[k].g,KIND[k].m,L);if(KIND[k].sh)o.castShadow=false;return o},hue=(k,r)=>{const c=KIND[k].c;return c[r()*c.length|0]};
const bitsOn=(id,yaku,seed)=>{const g=new THREE.Group,r=rng(seed*97+5),hy=id==='tako'?.095:.225,tk=id==='tako'?.75:1;for(const k of yaku){const L=[],n=KIND[k].n;if(KIND[k].cl){/* 切り身ごとに3か所のかたまりを決めて、葉と生姜を同じ場所に寄せる */
  const q=rng(seed*31+3),C=[0,1,2].map(()=>[q()*5|0,(q()-.5)*.34*tk,(q()-.5)*.3*tk,q()<.85?1:-1]);for(let i=0;i<n;i++){const w=KIND[k].cl>1&&i%4,[a,x,y,s]=w?[r()*5|0,0,0,r()<.85?1:-1]:C[i%3],f=id==='tako'?0:a,lim=id==='tako'?.15:.21,d=()=>w?(r()*2-1)*lim:(r()+r()-1)*.13,u=Math.max(-lim,Math.min(lim,x+d())),v=Math.max(-lim,Math.min(lim,y+d())),h=KIND[k].cl>1?r()*.013:.004+r()*.028,t=()=>(r()-.5)*.9,z=.6+r()*.75;L.push(f<3?[u,s*(hy+h-.006),v,PI/2+t(),t(),r()*6,z,hue(k,r)]:f===3?[u,v,s*(.24+h),t(),t(),r()*6,z,hue(k,r)]:[s*(.26+h),u,v,t(),PI/2+t(),r()*6,z,hue(k,r)])}g.add(bit(k,L));continue}
  for(let i=0;i<n;i++){const f=id==='tako'?0:r()*5|0,u=(r()-.5)*.36*tk,v=(r()-.5)*.32,s=r()<.8?1:-1;L.push(f<3?[u,s*hy,v,PI/2,0,r()*6,.8+r()*.4,hue(k,r)]:f===3?[u,v,s*.245,0,0,r()*6,.8+r()*.4,hue(k,r)]:[s*.265,u,v,0,PI/2,r()*6,.8+r()*.4,hue(k,r)])}g.add(bit(k,L))}return g};
const yakuG=new THREE.Group;mixG.add(yakuG);
function heapYaku(yaku){while(yakuG.children.length)yakuG.remove(yakuG.children[0]);for(const k of yaku){const r=rng(k==='negi'?41:k==='tama'?52:60+k.length),L=[];for(let i=0;i<KIND[k].heap;i++){const a=r()*6.3,d=Math.sqrt(r())*(KIND[k].x?.55:.8),q=KIND[k].x;L.push([Math.cos(a)*d+q,1.76-d*.3+r()*.05,Math.sin(a)*d+.1,PI/2+(r()-.5)*1.2,(r()-.5)*1.2,r()*6,1+r()*.4,hue(k,r)])}const o=bit(k,L);o.userData.k=k;yakuG.add(o)}}
function build(fish,size,coated,home,S,yaku){cubes.forEach(c=>scene.remove(c));cubes=[];SP=spots(size,S);if(!fish.length)return;const n=SP.p.length;
 for(let i=0;i<n;i++){const id=fish[SP.p[i][6]%fish.length],[g,m]=FISH[id],o=new THREE.Group;o.add(mesh(g,m));if(id==='tako')for(let j=0;j<4;j++){const a=j*.5-.7;o.children[0].add(mesh(suck,suckM,Math.cos(a)*.35+TX,0,Math.sin(a)*.35,0,PI/2-a,0))}
  const w=new THREE.Mesh(g,coatM);w.scale.setScalar(1.07);w.visible=coated;o.add(w);const bits=bitsOn(id,yaku,i+1);bits.visible=coated;o.add(bits);o.userData={id,w,bits};lerpTo(o,home==='plate'?onPlate(i):SP.m[i]);o.scale.setScalar(k0);scene.add(o);cubes.push(o)}}

/* ---- トッピング ---- */
const G=(f)=>{const g=new THREE.Group;f(g,(...a)=>{const m=mesh(...a);g.add(m);return m});return g};
const ell=(r,x,y,z)=>{const g=new THREE.SphereGeometry(r,16,12);g.scale(x,y,z);return g};
const ext=(pts,d,b=.015)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});
const half=ext(Array.from({length:17},(_,i)=>[Math.cos(i*PI/16)*.27,Math.sin(i*PI/16)*.27]),.05);half.userData.keep=1;
const leafS=(()=>{const p=[],n=11;p.push([0,-.42]);for(let i=0;i<=n;i++){const t=i/n,w=.34*Math.sin(PI*Math.min(1,t*.86+.13))**.8;p.push([w,-.36+t*.72]);p.push([w*.86,-.33+t*.72])}p.push([0,.46]);return p.concat(p.slice(1,-1).reverse().map(([x,y])=>[-x,y]))})();
const lobes=(()=>{const p=[];for(let i=0;i<40;i++){const a=i/40*2*PI,r=.13*(1+.35*Math.cos(a*5));p.push([Math.cos(a)*r,Math.sin(a)*r])}return p})();
/* 角切りの山 */
const dice=(cols,s,seed)=>G((g,a)=>{const r=rng(seed),b=round(s,s,s,.02),m=cols.map(c=>mat(c,{roughness:.22}));[[-.21,0,-.17],[.02,0,-.23],[.23,0,-.12],[-.24,0,.06],[0,0,0],[.22,0,.11],[-.13,0,.25],[.09,0,.24],[-.12,1,-.08],[.11,1,-.09],[-.08,1,.12],[.13,1,.1],[0,2,.01]].forEach(([x,y,z],i)=>a(b,m[i%3],x,.09+y*s*.93,z,(r()-.5)*.35,r()*6,(r()-.5)*.35))});
/* マヨで和えたものの、しっとりデコボコした山。R=半径 H=高さ b=デコボコの深さ cols=[くぼみ,ふつう,出っぱり] */
const clump=(R,H,b,f,cols,seed,rough,N=120)=>{const h=(x,y,z)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7+seed*13.7)*43758.5453;return q-Math.floor(q)},sm=t=>t*t*(3-2*t),mx=(a,b,t)=>a+(b-a)*t,vn=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z),e=k=>mx(mx(h(X,Y,Z+k),h(X+1,Y,Z+k),u),mx(h(X,Y+1,Z+k),h(X+1,Y+1,Z+k),u),v);return mx(e(0),e(1),w)};
 const g=new THREE.SphereGeometry(1,N,N/2,0,2*PI,0,PI*.56),P=g.attributes.position,c=new Float32Array(P.count*3),C=cols.map(k=>new THREE.Color(k)),t=new THREE.Color;
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),big=vn(x*2.2+9,y*2.2,z*2.2+4)-.5,a=vn(x*f,y*f,z*f),d=Math.abs(vn(x*f*2.1+5,y*f*2.1,z*f*2.1)*2-1),e=vn(x*f*4.5,y*f*4.5+7,z*f*4.5),n=(a*.34+d*.46+e*.2),k=1+big*.5+(n-.5)*b;P.setXYZ(i,x*R*k,y*H*k,z*R*k);const q=Math.max(0,Math.min(1,(n-.16)/.42));q<.5?t.copy(C[0]).lerp(C[1],q*2):t.copy(C[1]).lerp(C[2],q*2-1);const m=.9+.16*vn(x*11+3,y*11,z*11);c.set([t.r*m,t.g*m,t.b*m],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return mesh(g,mat('#fff',{vertexColors:true,roughness:rough}))};
const TOP={
 kyuri:()=>G((g,a)=>{const face=mat('#fff',{map:tex(128,(c,W)=>{c.fillStyle='#d4efab';c.fillRect(0,0,W,W);c.fillStyle='#a9d678';c.beginPath();c.arc(64,64,34,0,7);c.fill();c.fillStyle='#f1fbd0';for(let i=0;i<9;i++){c.beginPath();c.ellipse(64+Math.cos(i*.7)*24,64+Math.sin(i*.7)*24,3,6,i*.7+1.57,0,7);c.fill()}}),roughness:.3}),s=mat('#2f7d32',{roughness:.35});const cy=new THREE.CylinderGeometry(.18,.18,.026,28);[[-.2,.06,-.2,.35,.1],[.02,.07,-.24,.4,-.1],[.22,.06,-.16,.35,-.25],[-.24,.08,.03,.45,.2],[-.02,.13,-.03,.5,0],[.21,.1,.05,.45,-.2],[-.17,.12,.21,.55,.15],[.06,.16,.18,.6,-.1],[.25,.1,.24,.5,-.3]].forEach(([x,y,z,r,q])=>a(cy,[s,face,face],x,y,z,r,0,q))}),
 /* たくあん:千切りだけをふんわり積む(土台の玉は置かない) */
 takuan:()=>G(g=>{const r=rng(23),n=a=>r()*a-a/2,L=[];for(let i=0;i<190;i++){const lay=i<80?0:i<145?1:2,t=i*2.39996,d=[.34,.29,.19][lay]*Math.sqrt(r()*.97+.03)*(1+.12*Math.sin(t*3)),h=Math.sqrt(Math.max(0,1-(d/.42)**2));L.push([Math.cos(t)*d,.03+h*[.07,.17,.25][lay]+r()*.04,Math.sin(t)*d,n(.45),r()*6.3,n(.45),.8+r()*.4,['#f7b90a','#ffc60f','#ffd22e','#ffdd55'][r()*4|0]])}g.add(inst(round(.3,.034,.034,.008),mat('#fff',{roughness:.28}),L))}),
 /* 韓国たくあん:甘酢に漬かって透き通った白い角切り。白い芯+透明な外側+甘酢のしずく */
 ktakuan:()=>G((g,a)=>{const s=.185,r=rng(31),o=round(s,s,s,.022),c=round(s*.9,s*.9,s*.9,.02),out=mat('#eee9a6',{roughness:.03,envMapIntensity:1.6,transparent:true,opacity:.42}),core=['#efecd0','#e6e3bd'].map(k=>mat(k,{roughness:.5})),wet=mat('#efe07a',{roughness:.02,envMapIntensity:1.6,transparent:true,opacity:.6}),dr=new THREE.SphereGeometry(.02,10,8);
  const pool=mesh(ell(.42,1,.09,.95),wet,0,.035,0);pool.castShadow=false;g.add(pool);
  [[-.21,0,-.17],[.02,0,-.23],[.23,0,-.12],[-.24,0,.06],[0,0,0],[.22,0,.11],[-.13,0,.25],[.09,0,.24],[-.12,1,-.08],[.11,1,-.09],[-.08,1,.12],[.13,1,.1],[0,2,.01]].forEach(([x,y,z],i)=>{const e=[x,.09+y*s*.93,z,(r()-.5)*.35,r()*6,(r()-.5)*.35];a(c,core[i%2],...e);a(o,out,...e);if(y||i>4)for(let k=0;k<2;k++){const d=mesh(dr,wet,x+(r()-.5)*.11,e[1]+s*.52,z+(r()-.5)*.11);d.scale.set(1+r()*.6,.45,1+r()*.6);d.castShadow=false;g.add(d)}})}),
 mozuku:()=>G((g,a)=>{const r=rng(6),M=['#4a3a18','#5f4c22','#7a6330'].map(c=>mat(c,{roughness:.1,envMapIntensity:1})),e=mat('#d42a1c',{roughness:.2}),w=mat('#f0a080',{roughness:.25});
  /* 34本目からは、すき間と足もとを埋める内側のもずく */for(let i=0;i<78;i++){const lo=i>=34,k=lo?.25+(i%4)*.22:1,t0=r()*6.3,d0=lo?.03+r()*.31:.12+r()*.24,q=(r()<.5?-1:1)*(.55+r()*.5),c=new THREE.CatmullRomCurve3(Array.from({length:7},(_,j)=>{const t=t0+j*q,d=Math.min(.38,d0*(.7+r()*.6));return V(Math.cos(t)*d,(lo?.015:.05)+Math.sqrt(Math.max(0,.15-d*d))*.62*k+r()*.06,Math.sin(t)*d)}));a(new THREE.TubeGeometry(c,lo?22:30,.011+r()*.005+(lo?.004:0),lo?4:5),M[i%3])}
  for(let i=0;i<5;i++){const t=i*2.4+.6,d=.27*Math.sqrt((i+.3)/5);a(round(.15,.035,.11,.012),i%3?e:w,Math.cos(t)*d,.37-d*.35,Math.sin(t)*d,r()-.5,r()*6,r()-.5)}}),
 ooba:()=>G((g,a)=>{const m=mat('#2f8a3b',{side:2,roughness:.55}),v=mat('#8cc873',{roughness:.6});const one=(ry,x,z,t)=>{const q=new THREE.Group,s=new THREE.ShapeGeometry(new THREE.Shape(leafS.map(p=>new THREE.Vector2(...p)))),b=x=>-.9*x*x;const p=s.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.abs(p.getX(i))*.35);s.computeVertexNormals();q.add(mesh(s,m));q.add(mesh(new THREE.CylinderGeometry(.008,.014,.85,5),v,0,0,.012));for(let i=0;i<4;i++)for(const k of[-1,1])q.add(mesh(new THREE.CylinderGeometry(.005,.007,.24,4),v,k*.1,-.17+i*.15,.05,0,k*-.33,k*-1));q.rotation.set(-PI/2+t,0,0);const o=new THREE.Group;o.add(q);o.rotation.y=ry;o.position.set(x,.2,z);g.add(o)};one(.4,-.08,0,.35);one(-.9,.14,.05,.5)}),
 pine:()=>G((g,a)=>{const w=ext([[-.08,-.13],[.08,-.13],[.17,.12],[.06,.16],[-.06,.16],[-.17,.12]],.13,.02),m=mat('#ffc21a',{roughness:.3});[[-.17,.12,-.12,.1],[.16,.12,-.16,1.4],[-.02,.12,.17,2.8],[.24,.12,.13,4],[0,.28,0,.7]].forEach(([x,y,z,r])=>a(w,m,x,y,z,-PI/2,0,r))}),
 /* カニマヨ:細くさいたカニカマをマヨで和えた、ふんわりした山(アロハの写真が手本) */
 kani:()=>G((g,a)=>{const r=rng(3),n=a=>r()*a-a/2,map=tex(128,(c,W)=>{c.fillStyle='#fff6e6';c.fillRect(0,0,W,W);for(let i=0;i<26;i++){c.fillStyle=['rgba(240,205,170,.4)','rgba(255,255,255,.7)','rgba(246,190,160,.35)'][i%3];c.fillRect(0,r()*W,W,1+r()*4)}for(let i=0;i<8;i++){c.fillStyle=['#e2492f','#ea6a4c','#f2a189'][i%3];c.beginPath();c.ellipse(r()*W,r()*W,3+r()*6,6+r()*13,r()*3,0,7);c.fill()}}),m=mat('#fff',{map,roughness:.34});
  const strip=(l,w,h,b,tw)=>{const q=round(l,h,w,h*.42),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),t=x/l*2,k=1-.22*t*t,an=tw*t,y=p.getY(i)*k,z=p.getZ(i)*k;p.setXYZ(i,x,y*Math.cos(an)-z*Math.sin(an)-b*t*t,y*Math.sin(an)+z*Math.cos(an)+b*.7*t*t)}q.computeVertexNormals();return q};
  const S=[strip(.34,.066,.036,.045,.3),strip(.26,.08,.04,.02,-.4),strip(.4,.056,.034,.075,.5),strip(.18,.066,.042,.01,.2)],Q=[[],[],[],[]];
  g.add(clump(.33,.22,.5,5,['#e9c39c','#fbe6c8','#fff6e4'],5,.3));
  for(let i=0;i<120;i++){const e=Math.sqrt((i+.5)/120),t=i*2.39996,d=.36*e*(1+.13*Math.sin(t*3+1)+.07*Math.sin(t*2)),h=Math.sqrt(Math.max(0,1-(d/.45)**2)),sl=Math.min(1,d/.45/Math.max(h,.3)*.65);Q[i%4].push([Math.cos(t)*d,.02+h*(.24+.04*Math.sin(d*17+t*2))+r()*.05,Math.sin(t)*d,Math.sin(t)*sl*.55+n(.3),-(t+PI/2)+n(e<.45?6:1.7),-Math.cos(t)*sl*.55+n(.3),.8+r()*.3,r()<.1?'#f8b59c':r()<.32?'#ffe6d3':'#fffaf0'])}
  Q.forEach((l,i)=>g.add(inst(S[i],m,l)));}),
 eda:()=>G((g,a)=>{const e=ell(.115,1.3,.85,.95),m=mat('#7cc43c',{roughness:.3}),r=rng(4);[[-.2,.09,-.15],[.05,.09,-.22],[.25,.09,-.04],[-.25,.09,.1],[0,.09,.03],[.17,.09,.2],[-.08,.09,.25],[.3,.08,.12],[-.3,.08,-.03],[-.12,.24,-.09],[.1,.24,-.05],[.05,.24,.13],[-.13,.24,.1],[0,.36,.02]].forEach(p=>a(e,m,...p,r()*.5,r()*6,r()*.5))}),
 /* なまり節マヨ:ほぐした身をマヨで和えた、ツナマヨのような山 */
 namari:()=>G(g=>{const r=rng(12),n=a=>r()*a-a/2;
  const col=[['#a5744c','#dcb58a','#f3e0c2'],['#b58560','#e6c8a0','#f8ead0'],['#9c6b46','#cfa379','#ecd3b0']];g.add(clump(.35,.27,.3,6.5,col[0],3,.33));
  [[-.2,.1,-.1],[.17,.11,-.14],[.02,.19,-.02],[-.16,.1,.16],[.18,.09,.13],[.02,.09,.24],[-.02,.12,-.24],[-.08,.2,.09],[.1,.2,.05]].forEach(([x,y,z],i)=>{const c=clump(.15+r()*.04,.12+r()*.03,.42,3.6,col[i%3],5+i,.33,48);c.position.set(x,y,z);c.rotation.set(z*1.6+n(.4),r()*6,-x*1.6+n(.4));g.add(c)});}),
 gari:()=>dice(['#ffb4c2','#ffc6cf','#ff9fb2'],.17,37),
 ume:()=>G((g,a)=>{const m=mat('#c9163f',{roughness:.22}),e=ell(.13,1,.92,1);[[-.18,.1,-.13],[.1,.1,-.19],[.22,.1,.07],[-.02,.1,.06],[-.22,.1,.15],[.04,.1,.27],[-.03,.28,-.03]].forEach(p=>a(e,m,...p))}),
};
/* 真上から見た一番高い面の高さ(魚があれば魚の上、なければごはんの上) */
const ray=new THREE.Raycaster,down=V(0,-1,0),base=(x,z,rice)=>rice?dome(Math.hypot(x,z))+HY:.14;
const surf=(x,z,rice)=>{ray.set(V(x,5,z),down);const h=ray.intersectObjects(cubes.map(c=>c.children[0]),false)[0];return h?h.point.y:base(x,z,rice)};
/* とびこ・海ぶどう・パクチーは魚の山の中央にのせる。1つなら真ん中、2つ・3つなら中央で寄せ合う。p=[x,z,大きさ] */
const midAt=(i,m,z)=>m<2?[0,z,1]:m<3?[i?.36:-.36,z+(i?.06:-.06),.8]:[[-.4,-.16],[.4,-.16],[0,.36],[0,-.5],[-.5,.4],[.5,.4]].map(([x,y])=>[x,z+y,.68])[i%6];
const OVER={
 tobiko:(q,p,i)=>G(g=>{const r=rng(5+i),L=[],ox=p[0],oz=p[1],K=p[2];const N=Math.round(620*K),H=[];for(let j=0;j<N;j++){const a=j*2.39996,e=.72*Math.sqrt(j/N)*(.9+r()*.25),d=e*K,x=ox+Math.cos(a)*d,z=oz+Math.sin(a)*d,y=surf(x,z,q.rice);H.push(y);const c=()=>['#e8500a','#f56a10','#ff8420'][r()*3|0];L.push([x,y+.025,z,0,0,0,.9+r()*.3,c()]);if(e<.58)L.push([x+.02,y+.07,z+.02,0,0,0,.9+r()*.3,c()]);if(e<.44)L.push([x-.02,y+.115,z,0,0,0,.9+r()*.3,c()]);if(e<.3)L.push([x,y+.16,z-.02,0,0,0,.9+r()*.3,c()])}g.add(inst(new THREE.SphereGeometry(.031,7,5),mat('#fff',{roughness:.14,envMapIntensity:.8}),L))}),
 budo:(q,p,i)=>G(g=>{const L=[],r=rng(14+i),st=mat('#4f9a3a'),ox=p[0],oz=p[1],W=1.2*p[2];for(let s=0;s<13;s++){const t=s*.8+i,P=[];for(let k=0;k<5;k++){const u=k/4-.5,x=ox+Math.cos(t)*u*W+Math.sin(t)*(.12*Math.sin(k*1.6+s)),z=oz+Math.sin(t)*u*W-Math.cos(t)*(.12*Math.sin(k*1.6+s));P.push(V(x,surf(x,z,q.rice)+.06+s*.012+.12*(1-2*Math.abs(u)),z))}const c=new THREE.CatmullRomCurve3(P);g.add(mesh(new THREE.TubeGeometry(c,20,.013,5),st));for(let j=0;j<30;j++){const P=c.getPoint(j/29),u=j*2.4;L.push([P.x+Math.cos(u)*.045,P.y+Math.sin(u)*.045,P.z+Math.cos(u*1.7)*.045,0,0,0,.8+r()*.45,['#5fb23c','#76c74a','#93da62'][r()*3|0]])}}g.add(inst(new THREE.SphereGeometry(.042,9,7),mat('#fff',{roughness:.08,envMapIntensity:.9}),L))}),
 /* パクチーは魚の上にふわっとのせる */
 paku:(q,p,i)=>G(g=>{const r=rng(8+i),ox=p[0],oz=p[1],W=.6*p[2],N=p[2]===1?30:22,sg=ext(lobes,.004,.004),l=[mat('#3d9c3a',{side:2,roughness:.5}),mat('#55b34a',{side:2,roughness:.5}),mat('#2c7f31',{side:2,roughness:.5})],s=mat('#7fbf55');for(let j=0;j<N;j++){const t=j*2.39996,d=W*Math.sqrt(j/N),x=ox+Math.cos(t)*d,z=oz+Math.sin(t)*d,y=surf(x,z,q.rice)+.05+(1-d/W)*.16+r()*.05;const o=mesh(sg,l[j%3],x,y,z,-PI/2+(r()-.5)*.8,(r()-.5)*.8,r()*6);o.scale.setScalar(.95+r()*.4);g.add(o);if(j%2)g.add(mesh(new THREE.CylinderGeometry(.01,.013,.34,5),s,x,y-.02,z,PI/2+(r()-.5)*.4,0,r()*6))}}),
 /* 海苔(正方形)とあげ玉。中央や奥のトッピングを隠さないよう、空いている魚の上に散らす */
 nori:(q,p,i,side,mids)=>G(g=>{const r=rng(77+i*13),B=[],P=[],free=(x,z,m)=>!side.some(s=>Math.hypot(s[0]-x,s[1]-z)<.36*s[2]+m)&&!mids.some(s=>Math.hypot(s[0]-x,s[1]-z)<.5*s[2]+m)&&wall(x,Math.min(surf(x,z,q.rice),.95)-.05,z)<-.2;
  for(let t=0;t<900&&B.length<46;t++){const x=(r()-.5)*2.7,z=(r()-.5)*2.7;if(!free(x,z,0))continue;B.push([x,surf(x,z,q.rice)+.045,z,r()*3,r()*3,r()*3,.8+r()*.6,['#e9bd6c','#f3d08a','#dba850'][r()*3|0]])}
  const ball=ell(.075,1.2,.72,.95);g.add(inst(ball,mat('#fff',{roughness:.75}),B));
  const sq=new THREE.PlaneGeometry(.29,.29,4,4),v=sq.attributes.position;for(let k=0;k<v.count;k++)v.setZ(k,.9*v.getX(k)**2-.5*v.getY(k)**2);sq.computeVertexNormals();const m=[mat('#12201a',{side:2,roughness:.42}),mat('#1a2b20',{side:2,roughness:.5})];
  for(let t=0;t<900&&P.length<12;t++){const x=(r()-.5)*2.5,z=(r()-.5)*2.5;if(!free(x,z,.1)||P.some(o=>Math.hypot(o[0]-x,o[1]-z)<.36))continue;P.push([x,z]);g.add(mesh(sq,m[P.length%2],x,surf(x,z,q.rice)+.1,z,-PI/2+(r()-.5)*.5,(r()-.5)*.5,r()*6.3))}}),
 /* 大葉はちぎって全体に散らす(ごはんが魚で隠れるので、見える面に置く) */
 ooba:(q,cx,i,side)=>G(g=>{const r=rng(61+i*7),ms=[mat('#2f8a3b',{side:2}),mat('#43a04a',{side:2}),mat('#1f7031',{side:2})];let n=0;for(let t=0;t<500&&n<34;t++){const x=(r()-.5)*2.8,z=(r()-.5)*2.8,Y=surf(x,z,q.rice);if(wall(x,Math.min(Y,.95)-.05,z)>-.17)continue;if(side.some(s=>Math.hypot(s[0]-x,s[1]-z)<.38*s[2]))continue;const s=.07+r()*.07,m=5+(r()*3|0),pts=Array.from({length:m},(_,k)=>{const a=k/m*2*PI,d=s*(.65+r()*.6);return new THREE.Vector2(Math.cos(a)*d*1.25,Math.sin(a)*d)});g.add(mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)),ms[n%3],x,Y+.035,z,-PI/2+(r()-.5)*.7,(r()-.5)*.7,r()*6.3));n++}})};
const topG=new THREE.Group;scene.add(topG);const tops=new Map;
/* 奥の並べ方:1つ目は右奥の角、2・3つ目はその左へ横一列。4つ目からは手前に列を増やす */
const sideAt=(i,m)=>{const c=m<=3?1:m<=6?2:3,per=c<3?3:Math.max(3,Math.ceil(m/3)),gap=c<3?.9:1.9/(per-1),k=[1.34,.96,Math.min(.68,gap*1.05)][c-1],row=Math.floor(i/per);return[gap*(per-1)/2-(i%per)*gap,[-.9,-1.05+row*.62,-1.12+row*.45][c-1],k]};

/* ---- 動き ---- */
let T=[],raf=0,last=0;const ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2,out=t=>1-(1-t)**3,bounce=t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984};
const tw=(d,f,delay=0,end)=>{if(calm){f(1);end?.();return}T.push({s:performance.now()+delay*1000,d:d*1000,f,end});f(0);wake()};
let az=0,el=.86,zoom=1,vaz=0,vel=0,auto=false,foc=V(0,.75,0),view='plate',busy=false,cancel=null,drag=false;
const D=()=>{const a=cam.aspect;return 9.3*zoom*Math.max(1,1.06/a)};
const place=()=>{const d=D();cam.position.set(foc.x+Math.sin(az)*Math.cos(el)*d,foc.y+Math.sin(el)*d,foc.z+Math.cos(az)*Math.cos(el)*d);cam.lookAt(foc);sun.target.position.copy(foc);sun.position.set(foc.x-3.5,8,foc.z+3.5)};
const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
function loop(now){raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;
 const L=T;T=[];const ends=[];for(const t of L){const p=(now-t.s)/t.d;if(p>=1){t.f(1);t.end&&ends.push(t.end)}else{if(p>0)t.f(p);T.push(t)}}ends.forEach(e=>e());
 if(!drag){if(auto&&!calm)az+=dt*.45;az+=vaz*dt;el+=vel*dt;const k=Math.exp(-dt*4);vaz*=k;vel*=k}el=Math.max(.12,Math.min(1.5,el));
 place();R.render(scene,cam);
 if(T.length||drag||(auto&&!calm)||Math.abs(vaz)+Math.abs(vel)>.01)if(!document.hidden)raf=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',()=>document.hidden||wake());
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();wake()};
const ro=new ResizeObserver(size);ro.observe(cv);
{const P=new Map;let pinch=0,lt=0;const gap=()=>{const[a,b]=[...P.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;auto=false;vaz=vel=0;lt=e.timeStamp;if(P.size===2)pinch=gap()/zoom*zoom*zoom;onTouch?.();wake()});
 cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(P.size===1){const s=5.2/cv.clientHeight,dt=Math.max(.008,(e.timeStamp-lt)/1000);lt=e.timeStamp;az-=dx*s;el+=dy*s*.7;vaz=-dx*s/dt*.5;vel=dy*s*.7/dt*.4}else if(P.size===2){const g=gap();if(g>0){zoom=Math.max(.55,Math.min(1.4,pinch/g))}}});
 const up=e=>{P.delete(e.pointerId);if(P.size===1)pinch=0;if(!P.size){drag=false;if(e.timeStamp-lt>90)vaz=vel=0}wake()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(1.4,zoom*Math.exp(e.deltaY*.001)));wake()},{passive:false});
 cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];if(k){e.preventDefault();auto=false;az+=k[0];el+=k[1];onTouch?.();wake()}})}
const show=(p,m)=>{plate.visible=topG.visible=p;mixG.visible=m};
function look(v,quick){if(view===v&&!busy){show(v==='plate',v==='mix');return}view=v;const x0=foc.x,x1=v==='mix'?MX:0;show(true,true);if(quick){foc.x=x1;show(v==='plate',v==='mix');return}
 tw(.55,t=>{foc.x=x0+(x1-x0)*ease(t)},0,()=>{if(view===v&&!busy)show(v==='plate',v==='mix')})}
const drop=(o,y,h,delay=0,d=.55)=>{o.visible=false;tw(d,t=>{o.visible=true;o.position.y=y+h*(1-bounce(t))},delay)};
let prev={};
/* q:{size,rice,fish,sauce,tops,mixed} fresh:今選んだもの  v:'plate'|'mix' */
function sync(q,fresh,v){if(busy)return;const n=MOUND[q.size]?q.size:'M';
 T.forEach(t=>{t.f(1)});T=[];foc.x=view==='mix'?MX:0;HY=HY_OF[q.size]??-.07;riceG.position.y=HY;riceG.scale.set(1+HY*.4,1,1+HY*.4);setRice(q.rice);
 if(fresh==='rice'){const y=HY;tw(.5,t=>{riceG.position.y=y+1.6*(1-bounce(t))})}
 setSauce(q.sauce);const side=q.tops.filter(t=>!OVER[t.id]),S=side.map((_,i)=>sideAt(i,side.length)),yaku=(q.yaku||[]).concat(EXTRA[q.sauce]||[]),home=q.mixed?'plate':'mix',g=[q.fish,n,home,S.map(s=>s.join('/')),yaku].join();if(g!==sig){build(q.fish,n,q.mixed,home,S,yaku);sig=g;if(home==='mix')cubes.forEach((c,i)=>{if(c.userData.id===fresh)drop(c,SP.m[i][1],2.6,(i%12)*.03)})}
 cubes.forEach(c=>{c.userData.w.visible=c.userData.bits.visible=!!q.mixed;c.userData.bits.scale.setScalar(1)});
 heapYaku(q.fish.length&&!q.mixed&&v==='mix'&&q.step>=3?yaku:[]);yakuG.scale.setScalar(1);yakuG.children.forEach(o=>{if(o.userData.k===fresh||fresh==='sauce'&&!KIND[o.userData.k].x)drop(o,0,2)});
 setSize(q.size);const pour=!q.mixed&&q.sauce&&q.fish.length;blobs.visible=!!pour;blobs.children.forEach(b=>b.scale.copy(b.userData.s));stream.visible=false;
 if(pour&&fresh==='sauce'){tw(.9,t=>{stream.visible=t<1;stream.scale.set(1,Math.min(1,t*3),1);stream.position.y=t<.33?4.3-t*4.5:2.8+(t-.33)*(t>.7?3:0);stream.position.x=Math.cos(t*9)*.5*Math.min(1,t*2);stream.position.z=Math.sin(t*9)*.5});blobs.children.forEach((b,i)=>tw(.35,t=>b.scale.copy(b.userData.s).multiplyScalar(Math.max(.001,out(t))),.28+i*.06))}
 scene.updateMatrixWorld(true);const keep=new Set,cnt={},mid=q.tops.filter(t=>OVER[t.id]&&t.id!=='ooba'&&t.id!=='nori'),mz=side.length?.45:.12;
 q.tops.forEach(t=>{const c=cnt[t.id]=(cnt[t.id]??-1)+1,on=OVER[t.id],mp=on&&t.id!=='ooba'&&t.id!=='nori'?midAt(mid.indexOf(t),mid.length,mz):null,key=t.id+c+(on?[sig,q.rice,HY,mp||side.length+'/'+(t.id==='nori'?mid.length:'')].join():'');keep.add(key);let o=tops.get(key);
  if(!o){o=on?on(q,mp,c,S,mid.map((_,i)=>midAt(i,mid.length,mz))):TOP[t.id]();if(!on)o.rotation.y=t.id.length+c*1.9;topG.add(o);tops.set(key,o)}
  if(on)o.position.set(0,0,0);else{const[x,z,k]=S[side.indexOf(t)];o.position.set(x,base(x,z,q.rice)+(q.fish.length&&q.mixed?.1:-.03),z);o.scale.set(k,k*1.12,k)}
  if(t===fresh)drop(o,o.position.y,2.4)});
 tops.forEach((o,key)=>{if(!keep.has(key)){kill(o);tops.delete(key)}});
 look(v,prev.v===undefined);prev={v};wake()}
/* 和える → 盛り付ける */
const close=(on,quick)=>{const a=lidT,z=on?1:0;if(a===z)return;if(quick||calm){setLid(z);wake();return}const e0=el;tw(1.1,t=>{setLid(a+(z-a)*ease(t));if(!drag)el=e0+((on?.7:.86)-e0)*ease(t)})};
function mix(onPhase,done){if(busy||!cubes.length)return done?.();T.forEach(t=>t.f(1));T=[];busy=true;auto=false;vaz=vel=0;
 const from=view;view='mix';show(true,true);const a0=az,a1=Math.round(az/(2*PI))*2*PI,e0=el,z0=zoom,x0=foc.x;topG.visible=false;
 cubes.forEach((c,i)=>{lerpTo(c,SP.m[i]);c.userData.w.visible=c.userData.bits.visible=false});blobs.visible=true;blobs.children.forEach(b=>b.scale.copy(b.userData.s));coatM.opacity=0;
 const finish=()=>{T=[];cubes.forEach((c,i)=>{lerpTo(c,onPlate(i));c.userData.w.visible=c.userData.bits.visible=true;c.userData.bits.scale.setScalar(1)});coatM.opacity=1;heapYaku([]);blobs.visible=spoon.visible=false;pan.rotation.set(0,0,0);foc.x=0;zoom=Math.min(1,z0);view='plate';busy=false;cancel=null;sig='';show(true,false);wake();done?.()};cancel=finish;
 if(calm)return finish();
 const pre=from==='mix'?.35:.8,TT=3.6;onPhase?.('mix');
 tw(pre,t=>{const k=ease(t);foc.x=x0+(MX-x0)*k;az=a0+(a1-a0)*k;el=e0+(.8-e0)*k;zoom=z0+(.92-z0)*k});
 tw(TT,t=>{spoon.visible=t>0&&t<1;const s=t*TT,amp=Math.min(1,t*7,(1-t)*6),turn=ease(t)*2*PI*3;
  const sa=-turn*1.0+1;spoon.position.set(Math.cos(sa)*.85*amp,.62+(1-amp)*2.4+Math.sin(s*9)*.09,Math.sin(sa)*.85*amp);spoon.rotation.set(.12,-sa*.12+.5,.15*Math.sin(s*5));
  pan.rotation.z=Math.sin(s*7.5)*.05*amp;pan.rotation.x=Math.cos(s*7.5)*.05*amp;
  coatM.opacity=out(Math.max(0,Math.min(1,(t-.08)/.7)));
  cubes.forEach((c,i)=>{const h=SP.m[i],x=h[0]-MX,z=h[2],r=Math.min(1.26,Math.hypot(x,z)*(1+.12*amp*Math.sin(s*3.1+i))),a=Math.atan2(z,x)-turn*(i%3===2?1:1),hop=Math.max(0,Math.sin(s*6.2+i*1.7))**2*.75*amp;c.position.set(MX+Math.cos(a)*r,h[1]+hop,Math.sin(a)*r);c.rotation.set(h[3]+ease(t)*2*PI*(1+i%2),h[4]-turn,h[5]+ease(t)*2*PI*(i%3-1));c.userData.w.visible=true;c.userData.bits.visible=t>.12;c.userData.bits.scale.setScalar(.7+.3*Math.min(1,t*3))});yakuG.scale.setScalar(Math.max(.001,1-out(Math.min(1,t*4))));
  blobs.children.forEach(b=>b.scale.copy(b.userData.s).multiplyScalar(Math.max(.001,1-out(Math.min(1,t*3)))))},pre);
 const t2=pre+TT+.1;let said=false;
 tw(1.5,t=>{if(t>0&&!said){said=true;onPhase?.('plate')}const k=ease(t);foc.x=MX*(1-k);zoom=.92+(Math.min(1,z0)-.92)*k+.28*Math.sin(PI*k)},t2);
 cubes.forEach((c,i)=>{const n=cubes.length,A=SP.m[n-1-i<0?0:i],B=onPlate(i),o=.75;tw(o,t=>{if(t<=0)return;const k=ease(t);c.position.set(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k+2.1*Math.sin(PI*k),A[2]+(B[2]-A[2])*k);c.rotation.set(A[3]+(B[3]-A[3]+2*PI)*k,A[4]+(B[4]-A[4])*k,A[5]+(B[5]-A[5])*k)},t2+.15+i*.026)});
 tw(.25,()=>{},t2+.15+cubes.length*.026+.8,finish)}
size();
const shot=(w,h)=>{if(busy)return null;const o=[az,el,zoom,foc.x,lid.visible,R.getPixelRatio(),plate.visible,mixG.visible];T.forEach(t=>t.f(1));T=[];show(true,false);
 az=0;el=1.02;zoom=.66;foc.x=0;lid.visible=false;R.setPixelRatio(1);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();place();cam.position.sub(foc).setLength(7.65).add(foc);R.render(scene,cam);
 const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,0,0);
 [az,el,zoom,foc.x,lid.visible]=o;R.setPixelRatio(o[5]);show(o[6],o[7]);size();place();R.render(scene,cam);return c};
return{shot,sync,mix,close,skip:()=>cancel?.(),spin:b=>{auto=b;wake()},get busy(){return busy}}};
