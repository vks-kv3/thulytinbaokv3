/* ===== ĐỒNG BỘ QUA TÀI KHOẢN GOOGLE =====
   Dữ liệu được nén, mã hóa AES-256 bằng mật khẩu chung của đơn vị ngay trên trình duyệt rồi mới gửi lên. */
const KEYDB=KEY+'.dongbo';
const DB={bat:false,nguoi:null,quyen:'',ds:null,khoa:null,salt:null,v:0,tt:'',luc:'',huy:null,hen:0};
const chiXem=()=>DB.quyen==='xem'||DB.quyen==='cam';
const b64=u=>{ let s=''; u=new Uint8Array(u); for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(s); }, ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const nen=async(x,K,k)=>new Uint8Array(await new Response(new Blob([x]).stream().pipeThrough(new K(k))).arrayBuffer());
async function taoKhoa(mk,salt){ const g=await crypto.subtle.importKey('raw',new TextEncoder().encode(mk.normalize('NFC')),'PBKDF2',false,['deriveKey']); return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},g,{name:'AES-GCM',length:256},false,['encrypt','decrypt']); }
async function maHoa(o,khoa,salt,v){ const iv=crypto.getRandomValues(new Uint8Array(12)), d=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('thulytinbao|'+v)},khoa,await nen(new TextEncoder().encode(JSON.stringify(o)),CompressionStream,'gzip')); return {v,iv:b64(iv),salt:b64(salt),data:b64(d)}; }
async function giaiMa(doc,khoa){ const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(doc.iv),additionalData:new TextEncoder().encode('thulytinbao|'+doc.v)},khoa,ub64(doc.data)); return JSON.parse(new TextDecoder().decode(await nen(d,DecompressionStream,'gzip'))); }
/* khóa ghi nhớ trên máy: lưu dạng không trích xuất được */
const idb=(che,f)=>new Promise((ok,loi)=>{ const r=indexedDB.open('thulytinbao',1); r.onupgradeneeded=()=>r.result.createObjectStore('khoa'); r.onerror=()=>loi(r.error); r.onsuccess=()=>{ const t=r.result.transaction('khoa',che), q=f(t.objectStore('khoa')); t.oncomplete=()=>{ r.result.close(); ok(q.result); }; t.onerror=()=>loi(t.error); }; });
const nhoKhoa=(khoa,salt)=>idb('readwrite',s=>s.put({khoa,salt},'chinh')).catch(()=>{}), layKhoa=()=>idb('readonly',s=>s.get('chinh')).catch(()=>null), quenKhoa=()=>idb('readwrite',s=>s.delete('chinh')).catch(()=>{});

/* kết nối thật tới Firebase */
async function mayChu(){
  const G='https://www.gstatic.com/firebasejs/10.14.1/', [a,u,f]=await Promise.all(['app','auth','firestore'].map(n=>import(G+`firebase-${n}.js`)));
  const app=a.initializeApp(FB), au=u.getAuth(app), db=f.getFirestore(app), so=f.doc(db,'so','chinh'), q=f.doc(db,'quyen','ds'); au.languageCode='vi';
  return {
    dangNhap:()=>{ const p=new u.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'}); return u.signInWithPopup(au,p); },
    dangXuat:()=>u.signOut(au), nguoi:cb=>u.onAuthStateChanged(au,x=>cb(x&&{email:(x.email||'').toLowerCase(),ten:x.displayName||x.email})),
    docQuyen:async()=>{ const s=await f.getDocFromServer(q); return s.exists()?s.data():null; }, ghiQuyen:o=>f.setDoc(q,o),
    nghe:(cb,loi)=>f.onSnapshot(so,s=>{ if(!s.metadata.hasPendingWrites) cb(s.exists()?s.data():null); },loi),
    ghi:(cu,d)=>f.runTransaction(db,async t=>{ const s=await t.get(so); if((s.exists()?s.data().v:0)!==cu) throw Error('xungdot'); t.set(so,{...d,luc:f.serverTimestamp()}); }),
    lichSu:(ngay,d)=>f.setDoc(f.doc(db,'so','chinh','lichsu',ngay),{...d,luc:f.serverTimestamp()})
  };
}
let MC=null;
const metaDB=()=>{ try{ return JSON.parse(localStorage.getItem(KEYDB))||{}; }catch(e){ return {}; } }, ghiMeta=o=>{ try{ localStorage.setItem(KEYDB,JSON.stringify(o)); }catch(e){} };
const coDuLieu=o=>o.ky.some(k=>k.ds.length)||(o.tdc||[]).length||(o.ks||[]).length;
const chuaGui=()=>D.sua!==(metaDB().sua??null);
const tenQuyen={chinh:'Tài khoản chính',sua:'Được sửa',xem:'Chỉ xem'};
function datTT(tt){ DB.tt=tt; veTT(); }
function veTT(){
  document.body.dataset.quyen=DB.quyen||''; const e=$('#dongbo'); if(!e) return; e.hidden=!DB.bat||!DB.nguoi;
  e.innerHTML=DB.nguoi?`<b class="cham2 ${DB.tt}"></b>${{dang:'Đang kết nối…',luu:'Đang lưu…',xong:DB.quyen==='xem'?'Chỉ xem':'Đã đồng bộ',mat:'Mất mạng, chưa đồng bộ',khoa:'Cần mật khẩu đơn vị',cam:'Chưa được cấp quyền',xd:'Cần chọn bản dữ liệu'}[DB.tt]||''}`:'';
}
async function batDongBo(){
  if(!(WEB&&(window.__MAYCHU||FB))) return;
  DB.bat=true; try{ MC=window.__MAYCHU||await mayChu(); }catch(e){ DB.loi='Không tải được phần đồng bộ. Kiểm tra mạng rồi tải lại trang.'; if(V.tab==='cd') ve(); return; }
  MC.nguoi(async u=>{
    DB.huy?.(); DB.huy=null; const truoc=DB.quyen; Object.assign(DB,{nguoi:u,quyen:'',ds:null,khoa:null,v:0});
    if(!u){ if(truoc==='xem'||truoc==='cam'){ nap(); napLS(); } ve(); return veTT(); }
    datTT('dang');
    try{ DB.ds=await MC.docQuyen(); DB.quyen=!DB.ds||DB.ds.chinh===u.email?'chinh':(DB.ds.sua||[]).includes(u.email)?'sua':'xem'; }
    catch(e){ if(/permission|denied/i.test(e.code||e.message)){ DB.quyen='cam'; D=trong(); D.kyId=D.ky[0].id; UNDO=[]; REDO=[]; datTT('cam'); ve(); return; } DB.quyen=metaDB().quyen==='sua'||metaDB().quyen==='chinh'?metaDB().quyen:''; datTT('mat'); ve(); addEventListener('online',()=>location.reload(),{once:true}); return; }
    if(chiXem()){ D=trong(); D.kyId=D.ky[0].id; UNDO=[]; REDO=[]; }
    ve(); const k=await layKhoa(); if(k) Object.assign(DB,k);
    DB.huy=MC.nghe(nhanDoc,()=>datTT('mat'));
  });
}
/* hai bản có cùng nội dung sổ (bỏ qua kỳ đang xem, ngày sao lưu, số lần sửa) */
const noiDung=x=>{ const {kyId,saoluu,sua,...r}=chuan(JSON.parse(JSON.stringify(x))); return JSON.stringify(r); };
/* có bản mới trên mạng; cho: đã chờ xem thẻ khác có đang gửi không */
async function nhanDoc(doc,cho){
  DB.doc=doc;
  if(!doc){ if(DB.quyen==='chinh') { datTT('khoa'); if(!H.open) hoiMoSo(); } else datTT(chiXem()?'xong':'khoa'); return; }
  if(!DB.khoa||b64(DB.salt)!==doc.salt){ datTT('khoa'); if(!H.open) hoiMatKhau(); return; }
  if(doc.iv===DB.guiIv){ DB.v=doc.v; return; } /* bản do chính thẻ này vừa gửi */
  let o; try{ o=await giaiMa(doc,DB.khoa); }catch(e){ DB.khoa=null; quenKhoa(); datTT('khoa'); if(!H.open) hoiMatKhau('Mật khẩu đã đổi. Nhập mật khẩu mới.'); return; }
  if(doc!==DB.doc) return;
  if(doc.v===DB.v){ datTT('xong'); return; }
  if(!chiXem()&&noiDung(o)===noiDung(D)){ DB.v=doc.v; DB.cho=null; ghiMeta({v:doc.v,sua:D.sua,quyen:DB.quyen}); datTT('xong'); return; }
  const m=metaDB();
  if(!chiXem()&&DB.v===0&&m.v===doc.v&&!chuaGui()){ DB.v=doc.v; datTT('xong'); return; }
  if(!chiXem()&&m.v===doc.v&&chuaGui()){ DB.v=doc.v; return guiLen(); }
  if(!chiXem()&&coDuLieu(D)&&chuaGui()){
    if(!cho){ setTimeout(()=>{ if(DB.doc===doc&&DB.v!==doc.v) nhanDoc(doc,true); },3000); return; }
    DB.cho={o,v:doc.v}; datTT('xd'); return hoiXungDot(); }
  nhanBan(o,doc.v);
}
function nhanBan(o,v){
  const ky0=D.kyId, moi=DB.v!==0; D=chuan(o); if(D.ky.some(k=>k.id===ky0)) D.kyId=ky0; else if(!D.ky.some(k=>k.id===D.kyId)) D.kyId=D.ky.at(-1).id;
  UNDO=[]; REDO=[]; DB.v=v; DB.cho=null; if(!chiXem()){ luuLS(); luu(); ghiMeta({v,sua:D.sua,quyen:DB.quyen}); } datTT('xong'); if(!H.open&&!AN.mo()) ve(); else (H.open?H:$('#anHop')).addEventListener('close',()=>ve(),{once:true}); if(moi) bao('Đã cập nhật dữ liệu mới từ máy khác.');
}
/* gửi thay đổi lên, gom các lần sửa liền nhau */
function henGui(){ if(!DB.bat||!DB.nguoi||chiXem()||!DB.khoa||DB.tt==='xd') return; datTT('luu'); clearTimeout(DB.hen); DB.hen=setTimeout(guiLen,1200); }
async function guiLen(){
  if(DB.dangGui){ DB.lai=true; return; } if(!DB.khoa||chiXem()) return; DB.dangGui=true; datTT('luu'); const sua=D.sua, v=DB.v+1;
  try{ const d={...await maHoa(D,DB.khoa,DB.salt,v),boi:DB.nguoi.email}; const cu=DB.v; DB.guiIv=d.iv; await MC.ghi(cu,d); DB.v=v; ghiMeta({v,sua,quyen:DB.quyen}); datTT('xong'); MC.lichSu(todayISO(),d).catch(()=>{}); }
  catch(e){ if(e.message==='xungdot'){ DB.dangGui=false; DB.lai=false; if(DB.doc) nhanDoc(DB.doc); return; } datTT('mat'); clearTimeout(DB.hen); DB.hen=setTimeout(guiLen,20000); }
  DB.dangGui=false; if(DB.lai||D.sua!==sua&&DB.tt==='xong'){ DB.lai=false; henGui(); }
}
const oMK=(n,l,x='')=>`<label>${l}<input type="password" name="${n}" autocomplete="${n==='mk'?'current-password':'new-password'}" required ${x}></label>`;
const kiemMK=m=>m.length<10||!/\d/.test(m)||!/\p{L}/u.test(m)?'Mật khẩu cần ít nhất 10 ký tự, có cả chữ và số.':'';
function hoiMoSo(){
  const n=D.ky.reduce((a,k)=>a+k.ds.length,0);
  mo(`<form method="dialog">${dau('Đưa sổ lên tài khoản Google',`Dữ liệu trên máy này (${n} tin báo) sẽ được mã hóa rồi gửi lên. Đặt mật khẩu chung của đơn vị; người được cấp quyền cần mật khẩu này để mở.`)}${oMK('mk1','Mật khẩu đơn vị','autofocus')}${oMK('mk2','Nhập lại mật khẩu')}<p>Quên mật khẩu thì không ai mở được dữ liệu trên mạng. Hãy ghi lại và giữ tệp sao lưu.</p><label class="tich"><input type="checkbox" name="nho" checked> Ghi nhớ trên máy này</label>${chan('Mã hóa và đưa lên')}</form>`,
  fd=>{ const l=kiemMK(fd.mk1); if(l) return l; if(fd.mk1!==fd.mk2) return 'Hai lần nhập không giống nhau.'; (async()=>{ datTT('luu'); DB.salt=crypto.getRandomValues(new Uint8Array(16)); DB.khoa=await taoKhoa(fd.mk1,DB.salt); fd.nho?await nhoKhoa(DB.khoa,DB.salt):quenKhoa(); if(!DB.ds){ DB.ds={chinh:DB.nguoi.email,sua:[],xem:[]}; await MC.ghiQuyen(DB.ds).catch(()=>{}); } await guiLen(); ve(); if(DB.tt==='xong') bao('Đã đưa sổ lên tài khoản Google.'); })(); });
}
function hoiMatKhau(loi=''){
  mo(`<form method="dialog">${dau('Mở sổ của đơn vị',`Đăng nhập: ${esc(DB.nguoi.email)} (${tenQuyen[DB.quyen].toLowerCase()})`)}${oMK('mk','Mật khẩu đơn vị','autofocus')}<label class="tich"><input type="checkbox" name="nho"> Ghi nhớ trên máy này (chỉ chọn khi là máy riêng)</label>${chan('Mở sổ')}</form>`,
  fd=>{ if(H._kt) return; const doc=DB.doc; H._kt=true; $('.loi',H).textContent='Đang mở…'; (async()=>{ const s=ub64(doc.salt), k=await taoKhoa(fd.mk,s); try{ await giaiMa(doc,k); }catch(e){ H._kt=false; $('.loi',H).textContent='Mật khẩu chưa đúng.'; return; } H._kt=false; DB.khoa=k; DB.salt=s; fd.nho?await nhoKhoa(k,s):quenKhoa(); dong(); nhanDoc(DB.doc); })(); return 'Đang mở…'; });
  H._kt=false; if(loi) $('.loi',H).textContent=loi;
}
function hoiXungDot(){
  if(H.open) dong(); const a=x=>`${x.ky.reduce((s,k)=>s+k.ds.length,0)} tin báo, ${(x.tdc||[]).length} tin tạm đình chỉ cũ`;
  mo(`<form method="dialog">${dau('Chọn bản dữ liệu để dùng','Máy này có thay đổi chưa gửi, trong khi trên mạng đã có bản khác. Bản không chọn sẽ được tải về thành tệp sao lưu.')}<fieldset class="chonkq doc"><legend>Dùng bản nào</legend><label><input type="radio" name="b" value="mang" checked><span>Bản trên mạng: ${a(DB.cho.o)}</span></label><label><input type="radio" name="b" value="may"><span>Bản trên máy này: ${a(D)}</span></label></fieldset>${chan('Dùng bản này')}</form>`,
  fd=>{ const {o,v}=DB.cho, bo=fd.b==='mang'?D:o; tai(new Blob([JSON.stringify({app:'thulytinbao',...bo})],{type:'application/json'}),tenTep(`Bản không dùng ${fd.b==='mang'?'trên máy':'trên mạng'} ${ngayTen()}.json`)); if(fd.b==='mang') nhanBan(o,v); else { DB.v=v; DB.cho=null; DB.tt=''; guiLen(); } });
}
function doiMatKhau(){
  mo(`<form method="dialog">${dau('Đổi mật khẩu đơn vị','Dùng khi có người thôi theo dõi. Mọi người phải nhập mật khẩu mới ở lần mở sau.')}${oMK('mk1','Mật khẩu mới','autofocus')}${oMK('mk2','Nhập lại mật khẩu mới')}${chan('Đổi mật khẩu')}</form>`,
  fd=>{ const l=kiemMK(fd.mk1); if(l) return l; if(fd.mk1!==fd.mk2) return 'Hai lần nhập không giống nhau.'; (async()=>{ DB.salt=crypto.getRandomValues(new Uint8Array(16)); DB.khoa=await taoKhoa(fd.mk1,DB.salt); await nhoKhoa(DB.khoa,DB.salt); await guiLen(); bao('Đã đổi mật khẩu đơn vị.'); })(); });
}
async function suaQuyen(fn,viec){ const cu=DB.ds, m=JSON.parse(JSON.stringify(cu)); fn(m); try{ await MC.ghiQuyen(m); DB.ds=m; ve(); bao(viec); }catch(e){ bao('Không lưu được quyền. Kiểm tra mạng rồi thử lại.'); } }
function themNguoi(f){
  const m=f.email.value.trim().toLowerCase(), q=f.q.value; if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return bao('Địa chỉ email chưa đúng.'); if(m===DB.ds.chinh||DB.ds.sua.includes(m)||DB.ds.xem.includes(m)) return bao('Người này đã có trong danh sách.');
  suaQuyen(d=>d[q].push(m),`Đã cấp quyền cho ${m}. Gửi họ địa chỉ trang và mật khẩu đơn vị qua kênh riêng.`);
}
/* mục trong Dữ liệu và cài đặt */
function mucDongBo(){
  if(!DB.bat) return ''; if(DB.loi) return `<section class="the2 rongca"><h2>Đồng bộ qua Google</h2><p class="nhac">${DB.loi}</p></section>`;
  if(!DB.nguoi) return `<section class="the2 rongca"><h2>Đồng bộ qua Google</h2><p>Đăng nhập để dùng chung một sổ trên nhiều máy. Chỉ tài khoản được cấp quyền mới xem hoặc sửa được.</p><div class="nutn"><button class="chinh" data-a="dnGoogle">Đăng nhập Google</button></div></section>`;
  const c=DB.quyen==='chinh', ds=DB.ds||{sua:[],xem:[]}, hang=(m,q)=>`<li><b>${esc(m)}</b><span>${tenQuyen[q]}</span>${c&&q!=='chinh'?`<button data-quyen="${q==='sua'?'xem':'sua'}" data-mail="${esc(m)}">${q==='sua'?'Chuyển chỉ xem':'Cho sửa'}</button><button data-quyen="" data-mail="${esc(m)}">Bỏ</button>`:''}</li>`;
  return `<section class="the2 rongca"><div class="dau"><h2>Đồng bộ qua Google</h2><button class="phu nho2" data-a="dxGoogle">Đăng xuất</button></div><p>Đang đăng nhập <b>${esc(DB.nguoi.email)}</b>, ${DB.quyen==='cam'?'chưa được cấp quyền. Liên hệ người quản lý sổ để được thêm vào danh sách.':tenQuyen[DB.quyen]?.toLowerCase()+'.'}</p>
  ${DB.tt==='khoa'?`<div class="nutn"><button class="chinh" data-a="moKhoa">${DB.doc?'Nhập mật khẩu đơn vị':'Đưa sổ lên'}</button></div>`:''}
  ${DB.tt==='xd'&&DB.cho?'<p class="nhac">Máy này và trên mạng đang khác nhau, việc đồng bộ tạm dừng.</p><div class="nutn"><button class="chinh" data-a="chonBan">Chọn bản dữ liệu</button></div>':''}
  ${c&&DB.ds?`<ul class="nghi quyen">${hang(ds.chinh,'chinh')}${ds.sua.map(m=>hang(m,'sua')).join('')}${ds.xem.map(m=>hang(m,'xem')).join('')}</ul><form class="themksv rong3" data-form="quyen"><input name="email" type="email" placeholder="Địa chỉ Gmail của cán bộ" aria-label="Địa chỉ Gmail" required><select name="q" aria-label="Quyền"><option value="xem">Chỉ xem</option><option value="sua">Được sửa</option></select><button class="phu">Cấp quyền</button></form>${DB.khoa?'<div class="nutn cach"><button class="phu" data-a="doiMK">Đổi mật khẩu đơn vị</button></div>':''}`:''}</section>`;
}
const AD={
  dnGoogle:()=>{ if(!MC) return bao('Đang tải phần đồng bộ, thử lại sau vài giây.'); MC.dangNhap().catch(e=>{ if(!/popup-closed|cancelled/.test(e.code||'')) bao(/blocked/.test(e.code||'')?'Trình duyệt đã chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi thử lại.':'Không đăng nhập được: '+(e.code||e.message)); }); },
  dxGoogle:()=>hoi('Đăng xuất',chiXem()||DB.quyen==='cam'?'Dữ liệu đang xem sẽ được xóa khỏi máy này.':'Sổ vẫn còn trên máy này nhưng không đồng bộ nữa.','Đăng xuất',async()=>{ await quenKhoa(); MC.dangXuat(); }),
  chonBan:()=>hoiXungDot(), moKhoa:()=>DB.doc?hoiMatKhau():hoiMoSo(), doiMK:doiMatKhau
};
addEventListener('online',()=>{ if(DB.tt==='mat'&&DB.khoa) guiLen(); });
