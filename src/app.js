/* ===== GIAO DIỆN ===== */
const KEY='thulytinbao.v1', VER='2.4', WEB=location.protocol.startsWith('http'), KEYLS=KEY+'.lichsu';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let PHAN=(()=>{ try{ return localStorage.getItem('thulytinbao.phan')==='an'?'an':'tin'; }catch(e){ return 'tin'; } })();
const datPhan=p=>{ PHAN=p; try{ localStorage.setItem('thulytinbao.phan',p); }catch(e){} };
const trongAn=e=>!!e?.closest?.('#anMan,#anTabs,#anBen,#anHop,#anBao');
const fmtPct=x=>(x*100).toFixed(2).replace('.',',')+'%';
const MACDINH={thang:2,thangPH:1,canhbao:5,nghi:NGHI};

let D, luuDuoc=true, UNDO=[], REDO=[]; /* mỗi mục: {s: dữ liệu, ten: tên việc} */
/* đưa dữ liệu của bản cũ về quy tắc mới: bỏ cộng thêm 1 ngày, thêm lịch nghỉ, tin phục hồi còn 1 tháng */
function chuan(o){
  o.caidat={...JSON.parse(JSON.stringify(MACDINH)),...o.caidat}; delete o.caidat.cong1; delete o.caidat.ngayChot;
  if((o.ver||1)<2){ for(const k of o.ky) for(const t of k.ds) if(t.loai==='ph'&&!t.kq&&t.thang===2) t.thang=o.caidat.thangPH; o.ver=2; }
  /* bản 1.6: gộp nguồn chuyển đến và thẩm quyền thành một mục cơ quan thụ lý giải quyết */
  if(o.ver<3){ for(const k of o.ky) for(const t of k.ds) if(!t.cqg) t.cqg=t.cq==='vks'?'vks':t.cq==='khac'?'khac':t.caXa===true?'caxa':t.caXa===false?'ca':''; o.ver=3; }
  o.tdc??=[]; o.ks??=[];
  return o;
}
const trong=()=>({ver:3,donvi:'VKSND khu vực 3 – Quảng Trị',caidat:JSON.parse(JSON.stringify(MACDINH)),ksv:[],ky:[{id:uid(),ten:'Năm '+new Date().getFullYear(),ds:[]}],kyId:null,saoluu:null,sua:0});
function nap(){
  let s=null; try{ s=localStorage.getItem(KEY); }catch(e){ luuDuoc=false; }
  if(s){ try{ D=JSON.parse(s); }catch(e){ D=null; } }
  if(!D){ const seed=$('#seed').textContent.trim(); D=seed?JSON.parse(seed):trong(); }
  chuan(D);
  if(!D.ky.some(k=>k.id===D.kyId)) D.kyId=D.ky.at(-1).id;
}
function luu(){ if(chiXem()) return; AN.khop(); try{ localStorage.setItem(KEY,JSON.stringify(D)); luuDuoc=true; }catch(e){ luuDuoc=false; } }
const ky=()=>D.ky.find(k=>k.id===D.kyId), ds=()=>ky().ds;
/* Lịch sử hoàn tác / làm lại được lưu kèm, đóng mở lại phần mềm vẫn dùng được */
function luuLS(){
  let n=0; const cat=a=>{ const o=[]; for(let i=a.length-1;i>=0&&o.length<30;i--){ n+=a[i].s.length; if(n>1200000) break; o.unshift(a[i]); } return o; };
  UNDO=cat(UNDO); REDO=cat(REDO);
  try{ localStorage.setItem(KEYLS,JSON.stringify({UNDO,REDO})); }catch(e){ try{ localStorage.removeItem(KEYLS); }catch(_){} }
}
function napLS(){ try{ const o=JSON.parse(localStorage.getItem(KEYLS)); UNDO=o?.UNDO||[]; REDO=o?.REDO||[]; }catch(e){ UNDO=[]; REDO=[]; } }
const tenViec=s=>{ s=String(s||'thay đổi').replace(/^Đã /,'').replace(/, hết hạn.*$/,'').replace(/\.$/,''); return s[0].toLowerCase()+s.slice(1); };
/* mọi thay đổi đi qua đây: lưu, vẽ lại, cho hoàn tác */
/* sổ án (D.an) có lịch sử hoàn tác riêng, không nằm trong lịch sử của sổ tin báo */
const chup=()=>JSON.stringify({...D,an:undefined});
function doi(viec,fn,ten){ if(chiXem()){ ve(); return bao('Tài khoản này chỉ được xem, không sửa được.'); } const s=chup(); AN.vuaTao(); fn(); UNDO.push({s,ten:tenViec(ten||viec)}); REDO=[]; D.sua=(D.sua||0)+1; luuLS(); luu(); henGui(); ve(); const n=AN.vuaTao(); if(viec||n) bao(((viec||'')+(n?` Đã chuyển ${n>1?n+' vụ án':'vụ án'} sang Sổ thụ lý án hình sự (Điều tra).`:'')).trim(),'undo'); }
function buoc(tu,den,chu,nut){
  if(chiXem()) return; const m=tu.pop(); if(!m) return; const {saoluu,sua}=D;
  den.push({s:chup(),ten:m.ten}); const an=D.an; D=chuan(JSON.parse(m.s)); if(an) D.an=an; D.saoluu=saoluu; D.sua=(sua||0)+1;
  luuLS(); luu(); henGui(); ve(); bao(`${chu}: ${m.ten}.`,nut);
}
const hoantac=()=>buoc(UNDO,REDO,'Đã hoàn tác','redo'), lamlai=()=>buoc(REDO,UNDO,'Đã làm lại','undo');
let hen; function bao(t,undo){ const b=$('#bao'); b.innerHTML=`<span>${esc(t)}</span>${undo?`<button data-a="${undo}">${undo==='redo'?'Làm lại':'Hoàn tác'}</button>`:''}`; b.classList.add('hien'); clearTimeout(hen); hen=setTimeout(()=>b.classList.remove('hien'),undo?8000:4500); }

const V={tab:'con', so:{q:'',ksv:'',loai:'',kq:'',thang:'',giam:true}, con:{q:'',ksv:'',mau:''}, kq:{q:'',ksv:'',kq:'kt'}, td:{q:'',xem:'dang',th:''}, ks:{loai:'',nam:''}};
const TABS=[['con','Đang giải quyết'],['so','Sổ thụ lý'],['kq','Kết quả'],['td','Tạm đình chỉ'],['ks','Kiểm sát, kiến nghị'],['tk','Thống kê'],['b1','Biểu 01'],['cd','Dữ liệu và cài đặt']];
const han=t=>tinhHan(t,D.caidat), con=t=>conLai(t,D.caidat,todayISO()), mauT=t=>mau(t,D.caidat,todayISO());
const viSao=t=>{ const g=hanGoc(t,D.caidat); return g&&g!==han(t)?`hạn gốc ${vn(g)} là ${tenNghi(g,D.caidat.nghi)}`:''; };
const namThieu=()=>[...new Set(ds().filter(t=>!t.kq&&t.ngay).map(t=>hanGoc(t,D.caidat).slice(0,4)))].filter(y=>!D.caidat.nghi.some(n=>n.tu.startsWith(y)||n.den.startsWith(y)));
const loc=(t,f)=>(!f.q||fold([t.nd,t.ksv,t.soQd,t.ghichu,vn(t.ngay)].join(' ')).includes(fold(f.q)))&&(!f.ksv||fold(t.ksv)===fold(f.ksv));
const canSaoLuu=()=>D.sua>0&&(!D.saoluu||diffDays(todayISO(),D.saoluu.ngay)>=7&&D.saoluu.sua!==D.sua);

function ve(){
  document.body.classList.toggle('phan-an',PHAN==='an'); $$('[data-phan]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.phan===PHAN));
  $('h1').textContent=PHAN==='an'?'Sổ thụ lý án hình sự':'Sổ thụ lý tin báo'; document.title=$('h1').textContent;
  if(PHAN==='an'){ $('#donvi').textContent=D.donvi; $('#canhluu').hidden=luuDuoc; return AN.ve(); }
  const tk=thongKe(ds()), dem={con:tk.con,so:tk.tong,kq:tk.gq,td:dsTdc().length,ks:(D.ks||[]).length}, hetTH=demTH().het.length;
  $('#donvi').textContent=D.donvi;
  $('#ky').innerHTML=D.ky.map(k=>`<option value="${k.id}" ${k.id===D.kyId?'selected':''}>${esc(k.ten)}</option>`).join('');
  $('#tabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" aria-selected="${V.tab===k}" data-tab="${k}">${n}${k in dem?` <b>${dem[k]}</b>`:''}${k==='td'&&hetTH?` <em class="tabdo" title="${hetTH} tin đã hết thời hiệu">${hetTH} hết thời hiệu</em>`:''}${k==='cd'&&canSaoLuu()?' <i class="cham" title="Nên sao lưu"></i>':''}</button>`).join('');
  for(const [id,a,n,p] of [['#undo',UNDO,'Hoàn tác','Ctrl+Z'],['#redo',REDO,'Làm lại','Ctrl+Y']]){ const b=$(id), m=a.at(-1); b.disabled=!m; b.title=m?`${n}: ${m.ten} (${p})`:`Chưa có gì để ${n.toLowerCase()}`; }
  $('#canhluu').hidden=luuDuoc;
  ({con:veCon,so:veSo,kq:veKq,td:veTd,ks:veKs,tk:veTk,b1:veB01,cd:veCd})[V.tab]();
  if(hetTH&&V.tab!=='td') $('#man').insertAdjacentHTML('afterbegin',baoHetTH(hetTH));
  document.body.dataset.tab=V.tab;
}
const chonKSV=(v,all='Tất cả Kiểm sát viên')=>{ const co=thongKeKSV(ds(),D.ksv).filter(k=>k.tong); return `<option value="">${all}</option>`+co.map(k=>`<option ${k.ten===v?'selected':''}>${esc(k.ten)}</option>`).join(''); };
const oTim=(v,ph)=>`<label class="tim"><span class="an">Tìm</span><input type="search" data-f="q" value="${esc(v)}" placeholder="${ph}"></label>`;
const inDau=(t,n)=>`<div class="indau"><p>VIỆN KIỂM SÁT NHÂN DÂN<br><b>${esc(D.donvi.replace(/^VKSND\s*/i,'').toUpperCase())}</b></p><h2>${esc(t)}</h2><p>${esc(ky().ten)} – tính đến ngày ${vn(todayISO())}${n!=null?`, gồm <span id="sl">${n}</span> tin`:''}</p></div>`;
const rong=(t,nut='')=>`<div class="rong"><p>${t}</p>${nut}</div>`;

/* ---------- Đang giải quyết (dsconlai) ---------- */
function veCon(){
  if(chiXem()&&!ds().length||DB.quyen==='cam'){ $('#man').innerHTML=`<div class="rong dau0"><h2>${DB.quyen==='cam'?'Tài khoản chưa được cấp quyền':DB.khoa?'Sổ chưa có tin báo':'Sổ đang khóa'}</h2><p>${DB.quyen==='cam'?`${esc(DB.nguoi.email)} chưa có trong danh sách được xem. Liên hệ người quản lý sổ.`:DB.khoa?'Khi có tin báo, danh sách sẽ hiện ở đây.':'Nhập mật khẩu đơn vị để xem.'}</p><div class="nutn">${DB.quyen!=='cam'&&!DB.khoa&&DB.doc?'<button class="chinh" data-a="moKhoa">Nhập mật khẩu</button>':''}<button class="phu" data-a="dxGoogle">Đăng xuất</button></div></div>`; return; }
  if(!ds().length){ $('#man').innerHTML=batDau(); return; }
  const tk=thongKe(ds()), c=ds().filter(t=>!t.kq), d=m=>c.filter(t=>mauT(t)===m).length, f=V.con;
  $('#man').innerHTML=`
  <section class="phep" aria-label="Cân đối số tin báo">
    ${[['cu',tk.cu,'Số cũ'],['+',0],['moi',tk.moi,'Số mới'],['+',0],['ph',tk.ph,'Phục hồi'],['+',0],['nkcd',tk.nkcd,'Nơi khác chuyển đến'],['=',0],['tong',tk.tong,'Tổng thụ lý'],['−',0],['gq',tk.gq,'Đã giải quyết'],['=',0],['con',tk.con,'Hiện còn']]
      .map(([k,v,n])=>n?`<div class="so ${k}"><strong>${v}</strong><span>${n}</span></div>`:`<i>${k}</i>`).join('')}
    <div class="so tyle"><strong>${fmtPct(tk.tyle)}</strong><span>Tỷ lệ giải quyết</span></div>
  </section>
  <div class="thanh">
    <div class="nhom" role="group" aria-label="Lọc theo thời hạn">
      ${[['','Tất cả',c.length],['den','Quá hạn',d('den')],['do','Sắp hết hạn',d('do')],['xanh','Đã gia hạn',d('xanh')]].map(([k,n,s])=>`<button data-mau="${k}" aria-pressed="${f.mau===k}" class="${k}">${k?'<u></u>':''}${n} <b>${s}</b></button>`).join('')}
    </div>
    ${oTim(f.q,'Tìm nội dung, Kiểm sát viên…')}
    <select data-f="ksv" aria-label="Kiểm sát viên">${chonKSV(f.ksv)}</select>
    <button class="phu" data-a="in">In danh sách</button>
  </div>
  ${namThieu().length?`<p class="nhac khongin">Chưa có lịch nghỉ lễ năm ${namThieu().join(', ')}. Hãy bổ sung ở Dữ liệu và cài đặt để hạn rơi vào ngày nghỉ được tính đúng.</p>`:''}
  ${inDau('Danh sách tin báo, tố giác về tội phạm đang giải quyết',c.length)}
  <div class="bang"><table class="con"><thead><tr><th>STT</th><th>Tin báo</th><th>Tiếp nhận</th><th>Kiểm sát viên</th><th title="Thời hạn giải quyết">Thời hạn<br><small>tháng</small></th><th>Gia hạn<br><small>ngày</small></th><th>Gia hạn<br><small>tháng</small></th><th>Hết hạn</th><th>Còn lại</th><th class="khongin"></th></tr></thead><tbody id="than"></tbody></table></div>`;
  thanCon();
}
const batDau=()=>`<div class="rong dau0"><h2>Bắt đầu sổ thụ lý</h2><p>Đưa dữ liệu đang có vào, hoặc thụ lý tin báo đầu tiên. Dữ liệu chỉ lưu trong trình duyệt của máy này, không gửi lên mạng.</p><div class="nutn"><button class="chinh" data-a="nhap">Nhập từ Excel</button><button class="phu" data-a="khoiphuc">Khôi phục từ tệp sao lưu</button><button class="phu" data-a="them">Thụ lý tin báo</button></div>${DB.bat&&!DB.nguoi?'<p class="dnn">Cán bộ của đơn vị: <button class="lk" data-a="dnGoogle">Đăng nhập Google để mở sổ chung</button></p>':''}</div>`;
function thanCon(){
  const f=V.con, c=ds().filter(t=>!t.kq&&loc(t,f)&&(!f.mau||mauT(t)===f.mau)).sort((a,b)=>con(a)-con(b)||a.ngay.localeCompare(b.ngay));
  $('#sl').textContent=c.length;
  $('#than').innerHTML=c.map((t,i)=>{
    const n=con(t), m=mauT(t), h=han(t), vs=viSao(t), goc=hanDau(t,D.caidat), tu=tuGiaHan(t,D.caidat), tong=Math.max(1,diffDays(h,t.ngay)), qua=Math.min(100,Math.max(0,diffDays(todayISO(),t.ngay)/tong*100)), moc=tu?diffDays(goc,t.ngay)/tong*100:null;
    const nhan=m==='den'?`Quá hạn ${1-n} ngày`:n+' ngày';
    return `<tr data-id="${t.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="sua">${esc(t.nd)}</button>${t.loai!=='moi'?`<em class="nhan">${LOAI[t.loai]}</em>`:''}${t.ghichu?`<small>${esc(t.ghichu)}</small>`:''}</td>
    <td class="g" data-l="Tiếp nhận">${vn(t.ngay)}</td><td data-l="Kiểm sát viên">${esc(t.ksv)}</td>
    ${[['thang','Thời hạn (tháng)',t.thang??macThang(t.loai,D.caidat)],['ghNgay','Gia hạn (ngày)',t.ghNgay||''],['ghThang','Gia hạn (tháng)',t.ghThang||'']].map(([k,l,v])=>`<td class="g" data-l="${l}"><input class="nho" type="number" min="0" max="365" step="1" data-gh="${k}" value="${v}" aria-label="${l}"></td>`).join('')}
    <td class="g han" data-l="Hết hạn">${vn(h)}${vs?`<small title="${esc(vs)}">gốc ${vn(hanGoc(t,D.caidat))}<br>${esc(tenNghi(hanGoc(t,D.caidat),D.caidat.nghi))}</small>`:''}${tu?`<small>gia hạn từ ${vn(tu)}</small>`:''}</td>
    <td class="cl" data-l="Còn lại"><span class="the ${m}">${nhan}</span><span class="tien ${m}" aria-hidden="true"><i style="width:${qua}%"></i>${moc!=null?`<s style="left:${moc}%"></s>`:''}</span></td>
    <td class="khongin"><button class="chinh nho2" data-a="giaiquyet">Giải quyết</button></td></tr>`; }).join('')
    ||`<tr><td colspan="10">${rong(ds().some(t=>!t.kq)?'Không có tin báo nào khớp bộ lọc.':'Không còn tin báo nào đang giải quyết.')}</td></tr>`;
}

/* ---------- Sổ thụ lý (dstinbao) ---------- */
function veSo(){
  const f=V.so, th=[...new Set(ds().map(t=>t.ngay.slice(0,7)).filter(Boolean))].sort();
  $('#man').innerHTML=`<div class="thanh">
    ${oTim(f.q,'Tìm nội dung, Kiểm sát viên, ngày, số quyết định…')}
    <select data-f="ksv" aria-label="Kiểm sát viên">${chonKSV(f.ksv)}</select>
    <select data-f="loai" aria-label="Nguồn thụ lý"><option value="">Mọi nguồn thụ lý</option>${Object.entries(LOAI).map(([k,n])=>`<option value="${k}" ${f.loai===k?'selected':''}>${n}</option>`).join('')}</select>
    <select data-f="kq" aria-label="Kết quả"><option value="">Mọi kết quả</option><option value="dang" ${f.kq==='dang'?'selected':''}>Đang giải quyết</option>${Object.entries(KQ).map(([k,n])=>`<option value="${k}" ${f.kq===k?'selected':''}>${n}</option>`).join('')}</select>
    <select data-f="thang" aria-label="Tháng tiếp nhận"><option value="">Mọi tháng</option>${th.map(m=>`<option value="${m}" ${f.thang===m?'selected':''}>Tháng ${m.slice(5)}/${m.slice(0,4)}</option>`).join('')}</select>
    <button class="phu" data-a="in">In sổ</button><button class="phu" data-a="xuat">Xuất Excel</button>
  </div>
  <p class="dem" id="dem"></p>${inDau('Sổ thụ lý tin báo, tố giác về tội phạm',0)}
  <div class="bang"><table class="soso"><thead><tr><th><button data-a="chieu" title="Đổi chiều sắp xếp">STT ${f.giam?'▼':'▲'}</button></th><th>Tin báo</th><th>Tiếp nhận</th><th>Kiểm sát viên</th>${Object.values(KQ).map(n=>`<th class="kqh">${n}</th>`).join('')}<th class="kqh">Đang giải quyết</th></tr></thead><tbody id="than"></tbody></table></div>`;
  thanSo();
}
function thanSo(){
  const f=V.so; let a=ds().map((t,i)=>({t,i:i+1})).filter(({t})=>loc(t,f)&&(!f.loai||t.loai===f.loai)&&(!f.kq||(f.kq==='dang'?!t.kq:t.kq===f.kq))&&(!f.thang||t.ngay.startsWith(f.thang)));
  if(f.giam) a.reverse();
  $('#sl').textContent=a.length;
  $('#dem').textContent=a.length===ds().length?'':`Đang hiện ${a.length} trên ${ds().length} tin báo`;
  $('#than').innerHTML=a.map(({t,i})=>`<tr data-id="${t.id}"><td class="g" data-l="STT">${i}</td><td class="nd"><button class="ten" data-a="sua">${esc(t.nd)}</button>${t.loai!=='moi'?`<em class="nhan">${LOAI[t.loai]}</em>`:''}</td><td class="g" data-l="Tiếp nhận">${vn(t.ngay)}</td><td data-l="Kiểm sát viên">${esc(t.ksv)}</td>
    ${Object.entries(KQ).map(([k,n])=>`<td class="g x ${t.kq===k?'co':''}" data-l="${n}"><button data-x="${k}" aria-label="${t.kq===k?'Kết quả: '+n:'Đánh dấu: '+n}" title="${n}">${t.kq===k?'x':''}</button></td>`).join('')}
    <td class="g x ${t.kq?'':'co dang'}" data-l="Đang giải quyết">${t.kq?'':'x'}</td></tr>`).join('')
    ||`<tr><td colspan="9">${ds().length?rong('Không có tin báo nào khớp bộ lọc.'):rong('Kỳ này chưa có tin báo nào.','<button class="chinh" data-a="them">Thụ lý tin báo đầu tiên</button> <button class="phu" data-a="nhap">Nhập từ Excel</button>')}</td></tr>`;
}

/* ---------- Kết quả giải quyết (dsgiaiquyet) ---------- */
function veKq(){
  const f=V.kq, tk=thongKe(ds());
  $('#man').innerHTML=`<div class="thanh"><div class="nhom" role="group" aria-label="Tình trạng giải quyết">${[...Object.entries(KQ)].map(([k,n])=>`<button data-kq="${k}" aria-pressed="${f.kq===k}">${n} <b>${tk[k]}</b></button>`).join('')}</div>
  ${oTim(f.q,'Tìm nội dung, số quyết định…')}<select data-f="ksv" aria-label="Kiểm sát viên">${chonKSV(f.ksv)}</select><button class="phu" data-a="in">In danh sách</button></div>
  ${inDau('Danh sách tin báo đã giải quyết: '+KQ[f.kq],tk[f.kq])}
  <div class="bang"><table class="kqt"><thead><tr><th>STT</th><th>Tin báo</th><th>Tiếp nhận</th><th>Kiểm sát viên</th><th>Ngày giải quyết</th><th>Số quyết định</th><th>Ghi chú</th><th class="khongin"></th></tr></thead><tbody id="than"></tbody></table></div>`;
  thanKq();
}
function thanKq(){
  const f=V.kq, a=ds().filter(t=>t.kq===f.kq&&loc(t,f));
  $('#sl').textContent=a.length;
  $('#than').innerHTML=a.map((t,i)=>{ const ph=t.kq==='tdc'&&ds().some(u=>u.goc===t.id);
    return `<tr data-id="${t.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="sua">${esc(t.nd)}</button>${t.kq==='kt'?AN.nhanTin(t.id):''}</td><td class="g" data-l="Tiếp nhận">${vn(t.ngay)}</td><td data-l="Kiểm sát viên">${esc(t.ksv)}</td><td class="g" data-l="Ngày giải quyết">${vn(t.ngayKq)||'–'}</td><td data-l="Số quyết định">${esc(t.soQd)||'–'}</td><td data-l="Ghi chú">${esc(t.ghichu)||'–'}</td><td class="khongin">${t.kq==='tdc'?(ph?'<em class="nhan">Đã phục hồi</em>':t.hetHieu?`<em class="nhan">Hết thời hiệu ${vn(t.hetHieu)}</em>`:'<button class="phu nho2" data-a="phuchoi">Phục hồi</button> <button class="phu nho2" data-a="hethieu" title="Hết thời hiệu, ra quyết định không khởi tố mà không phục hồi">Hết thời hiệu</button>'):''}</td></tr>`; }).join('')
    ||`<tr><td colspan="8">${rong(`Không có tin báo nào ở mục “${KQ[f.kq]}”${f.q||f.ksv?' khớp bộ lọc':''}.`)}</td></tr>`;
}

/* ---------- Thống kê ---------- */
function veTk(){
  const tk=thongKe(ds()), a=thongKeKSV(ds(),D.ksv).filter(k=>k.tong||k.nhan).sort((x,y)=>(y.nhan-x.nhan)||y.con-x.con||y.tong-x.tong), mx=Math.max(1,...a.map(k=>k.tong));
  const R=(n,v,c='')=>`<tr class="${c}"><th scope="row">${n}</th><td>${v}</td></tr>`;
  $('#man').innerHTML=`${inDau('Thống kê thụ lý, giải quyết tin báo, tố giác về tội phạm')}
  <div class="hai"><section class="the2"><h2>Thụ lý</h2><table class="tk">${R('Số cũ',tk.cu)}${R('Số mới',tk.moi)}${R('Phục hồi',tk.ph)}${R('Nơi khác chuyển đến',tk.nkcd)}${R('Tổng thụ lý',tk.tong,'tong')}</table></section>
  <section class="the2"><h2>Giải quyết</h2><table class="tk">${R('Khởi tố',tk.kt)}${R('Không khởi tố',tk.kkt)}${R('Tạm đình chỉ',tk.tdc)}${R('Chuyển đi nơi khác',tk.cd)}${R('Tổng giải quyết',tk.gq,'tong')}${R('Hiện còn',tk.con,'tong')}${R('Tỷ lệ giải quyết',fmtPct(tk.tyle),'tong')}</table></section></div>
  <section class="the2"><div class="dau"><h2>Theo Kiểm sát viên</h2><button class="phu khongin" data-a="in">In thống kê</button></div>
  <div class="bang"><table class="ksvt"><thead><tr><th>Kiểm sát viên</th><th>Thụ lý</th><th class="khongin"></th><th>Khởi tố</th><th>Không khởi tố</th><th>Tạm đình chỉ</th><th>Chuyển đi</th><th>Hiện còn</th></tr></thead><tbody>
  ${a.map(k=>`<tr class="${k.nhan?'':'mo'}"><td class="nd"><button class="ten" data-ksv="${esc(k.ten)}" title="Mở sổ thụ lý của Kiểm sát viên này">${esc(k.ten)}</button></td><td class="g" data-l="Thụ lý">${k.tong}</td><td class="khongin thanhk"><i style="width:${k.gq/mx*100}%"></i><i class="c" style="width:${k.con/mx*100}%"></i></td><td class="g" data-l="Khởi tố">${k.kt}</td><td class="g" data-l="Không khởi tố">${k.kkt}</td><td class="g" data-l="Tạm đình chỉ">${k.tdc}</td><td class="g" data-l="Chuyển đi">${k.cd}</td><td class="g dam" data-l="Hiện còn">${k.con}</td></tr>`).join('')}
  </tbody><tfoot><tr><td class="nd">Tổng</td><td class="g" data-l="Thụ lý">${tk.tong}</td><td class="khongin"></td><td class="g" data-l="Khởi tố">${tk.kt}</td><td class="g" data-l="Không khởi tố">${tk.kkt}</td><td class="g" data-l="Tạm đình chỉ">${tk.tdc}</td><td class="g" data-l="Chuyển đi">${tk.cd}</td><td class="g" data-l="Hiện còn">${tk.con}</td></tr></tfoot></table></div></section>`;
}

/* ---------- Dữ liệu và cài đặt ---------- */
function veCd(){
  const c=D.caidat, sl=D.saoluu;
  $('#man').innerHTML=`<div class="hai">${mucDongBo()}
  <section class="the2 chiSua"><h2>Sao lưu</h2><p>${DB.nguoi&&DB.khoa?'Sổ đang được đồng bộ, nhưng vẫn nên sao lưu ra tệp hằng tuần để phòng khi quên mật khẩu đơn vị hoặc xóa nhầm.':'Dữ liệu chỉ nằm trong trình duyệt của máy này, mở ở máy khác sẽ không thấy. Xóa dữ liệu duyệt web sẽ mất sổ, nên hãy sao lưu thường xuyên. Muốn dùng ở máy khác thì sao lưu rồi khôi phục ở máy đó.'}</p><p class="${canSaoLuu()?'nhac':''}">Lần sao lưu gần nhất: <b>${sl?vn(sl.ngay):'chưa có'}</b></p><div class="nutn"><button class="chinh" data-a="saoluu">Sao lưu ra tệp</button><button class="phu" data-a="khoiphuc">Khôi phục từ tệp</button></div></section>
  <section class="the2 chiSua"><h2>Excel</h2><p>Nhập đọc sheet <code>dstinbao</code> và phần gia hạn ở <code>dsconlai</code>. Xuất ra 3 sheet như file gốc, thêm sheet <code>ngaynghi</code> để công thức tính đúng hạn.</p><div class="nutn"><button class="phu" data-a="nhap">Nhập từ Excel</button><button class="phu" data-a="xuat">Xuất Excel</button></div></section>
  <section class="the2"><h2>Kỳ theo dõi</h2><p>Khi sang năm mới, tin báo đang giải quyết được chuyển sang kỳ mới thành “Số cũ”. Kỳ cũ giữ nguyên để tra cứu.</p><div class="dong"><label>Tên kỳ đang mở<input id="tenky" value="${esc(ky().ten)}"></label></div><div class="nutn"><button class="phu" data-a="chuyenky">Chuyển sang kỳ mới</button>${D.ky.length>1?'<button class="xoa" data-a="xoaky">Xóa kỳ đang mở</button>':''}</div></section>
  <section class="the2"><h2>Cách tính thời hạn</h2>
    <div class="dong ba"><label>Thời hạn (tháng)<input type="number" min="0" max="24" data-cd="thang" value="${c.thang}"></label><label>Tin phục hồi (tháng)<input type="number" min="0" max="24" data-cd="thangPH" value="${c.thangPH}"></label><label>Báo đỏ khi còn (ngày)<input type="number" min="0" max="60" data-cd="canhbao" value="${c.canhbao}"></label></div>
    <ul class="cach"><li>Hạn gốc = ngày tiếp nhận + thời hạn, hết vào ngày trùng của tháng cuối. Tháng không có ngày trùng thì lấy ngày cuối tháng.</li><li>Gia hạn bắt đầu từ ngày liền sau ngày hết hạn. Ví dụ hết hạn ngày 14/01 thì gia hạn từ ngày 15/01: thêm 2 tháng hết ngày 15/3, thêm 10 ngày hết ngày 24/01.</li><li>Hạn gốc rơi vào thứ Bảy, Chủ nhật hoặc ngày nghỉ lễ thì hết hạn vào ngày làm việc đầu tiên tiếp theo.</li><li>Còn lại = ngày hết hạn − hôm nay + 1. Đúng ngày hết hạn là còn 1 ngày, hôm sau chuyển đen.</li><li>Báo đỏ tính theo hạn gốc, nên vẫn báo trước khi vào kỳ nghỉ dài.</li></ul></section>
  <section class="the2 rongca"><h2>Ngày nghỉ lễ, Tết</h2><p>Thứ Bảy, Chủ nhật tự tính. Mỗi năm bổ sung lịch nghỉ theo thông báo của cơ quan có thẩm quyền, gồm cả ngày nghỉ bù.</p>
    <ul class="nghi">${c.nghi.map((n,i)=>({n,i})).sort((a,b)=>a.n.tu.localeCompare(b.n.tu)).map(({n,i})=>`<li><b>${vn(n.tu)}${n.den!==n.tu?' – '+vn(n.den):''}</b> <span>${esc(n.ten)}</span><button data-nghi="${i}" aria-label="Xóa ngày nghỉ ${esc(n.ten)} ${vn(n.tu)}">Xóa</button></li>`).join('')}</ul>
    <form class="themksv rong3" data-form="nghi"><input name="tu" placeholder="Từ ngày, ví dụ 01/01/2028" aria-label="Từ ngày" required><input name="den" placeholder="Đến ngày (nếu nhiều ngày)" aria-label="Đến ngày"><input name="ten" placeholder="Dịp nghỉ" aria-label="Dịp nghỉ" required><button class="phu">Thêm</button></form></section>
  <section class="the2 rongca"><h2>Kiểm sát viên</h2><p>Người được tích sẽ hiện trong ô phân công. Bỏ tích khi người đó thôi nhận tin báo, số liệu cũ vẫn giữ.</p><div class="dsksv">${D.ksv.map((k,i)=>`<label class="tich"><input type="checkbox" data-nhan="${i}" ${k.nhan?'checked':''}> ${esc(k.ten)}</label>`).join('')}</div><form class="themksv" data-form="ksv"><input name="ten" placeholder="Họ và tên Kiểm sát viên" aria-label="Họ và tên Kiểm sát viên" required><button class="phu">Thêm</button></form></section>
  <section class="the2"><h2>Đơn vị</h2><div class="dong"><label>Tên đơn vị<input id="tendv" value="${esc(D.donvi)}"></label></div></section>
  </div><p class="phienban">Sổ thụ lý tin báo ${VER}. ${!WEB?'Phần mềm không kết nối mạng.':DB.nguoi?'Dữ liệu được mã hóa trước khi gửi lên mạng.':'Dữ liệu không rời khỏi máy này.'}</p>`;
}

/* ---------- Hộp thoại ---------- */
const H=$('#hop');
function mo(html,ok){ H.innerHTML=html; if(chiXem()&&H.querySelector('[name=nd],[name=kq]')) H.querySelectorAll('input,select,textarea,.chinh,.xoa').forEach(e=>e.matches('button')?e.hidden=true:e.disabled=true); H._ok=ok; H._sau=null; H.dataset.kq=$('[name=kq]:checked',H)?.value||''; H.showModal(); const a=$('[autofocus]',H); if(a) a.focus(); }
const dong=()=>H.close();
const oNgay=(n,v,l,bb)=>`<label>${l}<span class="ngay"><input name="${n}" inputmode="numeric" autocomplete="off" placeholder="ngày/tháng/năm" value="${vn(v)}" ${bb?'required':''}><button type="button" data-a="lich" aria-label="Chọn trên lịch">Lịch</button><input type="date" tabindex="-1" aria-hidden="true" value="${v||''}"></span></label>`;
const dau=(t,p='')=>`<header><h2>${t}</h2>${p?`<p>${p}</p>`:''}</header>`;
const chan=(ok,x='')=>`<p class="loi" role="alert"></p><footer>${x}<span></span><button type="button" class="phu" data-a="dong">Đóng</button><button class="chinh">${ok}</button></footer>`;

function formTin(t,moi,goc){
  const tk=thongKeKSV(ds(),D.ksv), chon=tk.filter(k=>k.nhan||fold(k.ten)===fold(t.ksv)).filter(k=>k.ten!==KPC).sort((a,b)=>a.con-b.con||a.tong-b.tong);
  const dsPh=dsTdc(), gocCu=t.goc&&!dsPh.some(x=>x.id===t.goc)&&timTdc(t.goc); if(gocCu) dsPh.unshift(gocCu);
  mo(`<form method="dialog">${dau(moi?(goc?'Phục hồi tin báo':'Thụ lý tin báo'):'Sửa tin báo',moi?`Số thứ tự trong sổ: ${ds().length+1}`:`Số thứ tự trong sổ: ${ds().indexOf(t)+1}`)}
  <label>Nội dung tin báo<textarea name="nd" rows="3" required ${moi&&!goc?'autofocus':''} placeholder="Hành vi, nơi xảy ra, ngày xảy ra">${esc(t.nd)}</textarea></label>
  <div class="dong">${oNgay('ngay',t.ngay,goc?'Ngày phục hồi':'Ngày tiếp nhận',true)}
  <label>Nguồn thụ lý<select name="loai">${Object.entries(LOAI).map(([k,n])=>`<option value="${k}" ${t.loai===k?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <label>Kiểm sát viên<select name="ksv"><option value="">${chon.length?'Chọn Kiểm sát viên (người còn ít tin đứng trước)':'Chưa có tên. Thêm ở Dữ liệu và cài đặt'}</option>${chon.map(k=>`<option value="${esc(k.ten)}" ${fold(k.ten)===fold(t.ksv)?'selected':''}>${esc(k.ten)} – còn ${k.con}, đã nhận ${k.tong}</option>`).join('')}<option ${t.ksv===KPC?'selected':''}>${KPC}</option></select></label>
  <label class="chonPh" hidden>Phục hồi từ tin tạm đình chỉ nào<select name="gocPh"><option value="">Chưa chọn trong danh sách tạm đình chỉ</option>${dsPh.map(x=>`<option value="${x.id}" ${x.id===(goc?.id||t.goc)?'selected':''}>${esc(x.nd.slice(0,110))}${ngayTdc(x)?` (tạm đình chỉ ${vn(ngayTdc(x))})`:''}</option>`).join('')}</select></label>
  <div class="dong ba"><label>Thời hạn (tháng)<input type="number" name="thang" min="0" max="24" value="${t.thang??macThang(t.loai,D.caidat)}"></label><label>Gia hạn (tháng)<input type="number" name="ghThang" min="0" max="24" value="${t.ghThang||''}"></label><label>Gia hạn (ngày)<input type="number" name="ghNgay" min="0" max="365" value="${t.ghNgay||''}"></label></div>
  <p class="tinh" id="tinh"></p><p class="goiy" id="goiy"></p>
  ${moi?'':`<div class="dong ba"><label>Kết quả<select name="kq"><option value="">Đang giải quyết</option>${Object.entries(KQ).map(([k,n])=>`<option value="${k}" ${t.kq===k?'selected':''}>${n}</option>`).join('')}</select></label>${oNgay('ngayKq',t.ngayKq,'Ngày giải quyết')}<label>Số quyết định<input name="soQd" value="${esc(t.soQd)}"></label></div>`}
  <label>Cơ quan thụ lý giải quyết<select name="cqg"><option value="">Chọn cơ quan</option>${Object.entries(CQG).map(([k,n])=>`<option value="${k}" ${t.cqg===k?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>Nhóm tội phạm (Biểu 01)<select name="nhom">${Object.entries(NHOM).map(([k,n])=>`<option value="${k}" ${(t.nhom||'')===k?'selected':''}>${n}</option>`).join('')}</select></label><p class="goiy" id="goiyToi"></p>
  <div class="chiKq" data-khi="tdc"><label>Căn cứ, lý do tạm đình chỉ<select name="lyDo"><option value="">Chọn căn cứ</option>${Object.entries(LYDO).map(([k,n])=>`<option value="${k}" ${t.lyDo===k?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <details class="them1"><summary>Thông tin khác cho Biểu 01</summary>${oNgay('ngayGh',t.ngayGh,'Ngày Viện kiểm sát gia hạn')}
  ${[['knkt','Kiến nghị khởi tố của cơ quan nhà nước, Thanh tra, Kiểm toán',t.knkt],['tach','Tách ra từ tin báo khác',t.tach],['nhap','Kết quả là nhập vào tin báo khác (chọn kết quả Chuyển đi nơi khác)',t.nhap],['ktVks','Khởi tố theo yêu cầu của Viện kiểm sát',t.ktVks],['thatThoat','Tham nhũng, kinh tế làm thất thoát, chiếm đoạt tài sản Nhà nước',t.thatThoat],['keBien','Đã yêu cầu xác minh để kê biên tài sản, phong tỏa tài khoản',t.keBien],['ycXuLy','Quá hạn, Viện kiểm sát đã yêu cầu ra quyết định giải quyết',t.ycXuLy]].map(([k,n,v])=>`<label class="tich"><input type="checkbox" name="${k}" ${v?'checked':''}> ${n}</label>`).join('')}</details>
  <label>Ghi chú<input name="ghichu" value="${esc(t.ghichu)}"></label>
  ${chan(moi?'Thụ lý':'Lưu',moi?'':'<button type="button" class="xoa" data-a="xoatin">Xóa tin báo</button>')}</form>`,
  fd=>{
    const ngay=parseDate(fd.ngay); if(!gon(fd.nd)) return 'Chưa nhập nội dung tin báo.'; if(!ngay) return 'Ngày chưa đúng. Nhập theo dạng ngày/tháng/năm, ví dụ 17/12/2026.';
    if(ngay>todayISO()) return 'Ngày tiếp nhận đang sau ngày hôm nay.'; if(!fd.ksv) return `Chưa chọn Kiểm sát viên. Nếu chưa phân công, chọn “${KPC}”.`;
    if(moi&&!fd.cqg) return 'Chưa chọn cơ quan thụ lý giải quyết.';
    let ngayKq=''; if(fd.ngayKq){ ngayKq=parseDate(fd.ngayKq); if(!ngayKq) return 'Ngày giải quyết chưa đúng.'; if(ngayKq<ngay) return 'Ngày giải quyết đang trước ngày tiếp nhận.'; }
    if(!fd.kq&&!moi&&(ngayKq||fd.soQd)) return 'Đã nhập ngày giải quyết hoặc số quyết định nhưng chưa chọn kết quả.';
    if(moi&&!H._trung&&ds().some(u=>u.ngay===ngay&&fold(u.nd)===fold(fd.nd))){ H._trung=true; return 'Sổ đã có tin báo cùng nội dung, cùng ngày. Bấm Thụ lý lần nữa nếu vẫn muốn thêm.'; }
    const m={nd:gon(fd.nd),ngay,loai:fd.loai,ksv:fd.ksv,thang:fd.thang===''?macThang(fd.loai,D.caidat):+fd.thang,ghThang:+fd.ghThang||null,ghNgay:+fd.ghNgay||null,ghichu:gon(fd.ghichu)};
    let ngayGh=''; if(fd.ngayGh){ ngayGh=parseDate(fd.ngayGh); if(!ngayGh) return 'Ngày gia hạn chưa đúng.'; if(ngayGh<ngay) return 'Ngày gia hạn đang trước ngày tiếp nhận.'; }
    Object.assign(m,{cqg:fd.cqg,nhom:fd.nhom,lyDo:fd.kq==='tdc'?fd.lyDo:'',ngayGh,goc:fd.loai==='ph'?fd.gocPh||undefined:undefined}); for(const k of ['knkt','tach','nhap','ktVks','thatThoat','keBien','ycXuLy']) m[k]=!!fd[k];
    if(fd.kq==='tdc'&&!fd.lyDo&&t.kq!=='tdc') return 'Chưa chọn căn cứ, lý do tạm đình chỉ.';
    if(!moi) Object.assign(m,{kq:fd.kq,ngayKq,soQd:gon(fd.soQd)});
    doi(moi?`Đã thụ lý tin báo số ${ds().length+1}, hết hạn ${vn(tinhHan(m,D.caidat))}.`:'Đã lưu tin báo.',()=>{ if(moi) ds().push({...t,...m,id:uid()}); else Object.assign(tinGoc(t.id),m); });
  });
  H._trung=false; H._id=t.id; H._loai=t.loai; H.dataset.kq=t.kq||''; tinhThu(); goiyToi();
}
function tinhThu(){ const p=$('#tinh',H); if(!p) return; const f=$('form',H).elements;
  if(H._loai!==f.loai.value){ if(+f.thang.value===macThang(H._loai,D.caidat)) f.thang.value=macThang(f.loai.value,D.caidat); H._loai=f.loai.value; }
  $('.chonPh',H).hidden=f.loai.value!=='ph';
  $('#goiy',H).textContent=f.loai.value==='ph'?'Tin phục hồi: không quá 01 tháng kể từ ngày ra quyết định phục hồi. Từ 01/3/2027, vụ phức tạp được không quá 02 tháng.':'';
  const ngay=parseDate(f.ngay.value); if(!ngay){ p.textContent='Nhập ngày tiếp nhận để tính hạn giải quyết.'; p.className='tinh'; return; }
  const t={ngay,loai:f.loai.value,thang:f.thang.value===''?null:+f.thang.value,ghThang:+f.ghThang.value||0,ghNgay:+f.ghNgay.value||0}, n=con(t), tu=tuGiaHan(t,D.caidat); p.className='tinh '+(f.kq&&f.kq.value?'':mauT(t)); p.innerHTML=`${tu?`Hết hạn ban đầu ${vn(hanDau(t,D.caidat))}, gia hạn từ <b>${vn(tu)}</b>.<br>`:''}Hết hạn giải quyết: <b>${vn(han(t))}</b>${viSao(t)?` (${esc(viSao(t))})`:''}${f.kq&&f.kq.value?'':n<1?`, quá hạn ${1-n} ngày`:`, còn ${n} ngày`}`; }
function formKq(t,kq=''){
  mo(`<form method="dialog">${dau('Kết quả giải quyết',esc(t.nd))}
  <fieldset class="chonkq"><legend>Kết quả</legend>${Object.entries(KQ).map(([k,n])=>`<label><input type="radio" name="kq" value="${k}" ${k===kq?'checked':''} required><span>${n}</span></label>`).join('')}</fieldset>
  <div class="dong">${oNgay('ngayKq',todayISO(),'Ngày giải quyết',true)}<label>Số quyết định<input name="soQd" value="${esc(t.soQd)}" placeholder="Không bắt buộc"></label></div>
  <div class="chiKq" data-khi="kt"><label class="tich"><input type="checkbox" name="ktVks" ${t.ktVks?'checked':''}> Khởi tố theo yêu cầu của Viện kiểm sát</label></div>
  <div class="chiKq" data-khi="tdc"><label>Căn cứ, lý do tạm đình chỉ<select name="lyDo"><option value="">Chọn căn cứ</option>${Object.entries(LYDO).map(([k,n])=>`<option value="${k}" ${t.lyDo===k?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <div class="chiKq" data-khi="cd"><label class="tich"><input type="checkbox" name="nhap" ${t.nhap?'checked':''}> Nhập vào tin báo khác, không phải chuyển đi</label></div>
  <label>Ghi chú<input name="ghichu" value="${esc(t.ghichu)}"></label>${chan('Lưu kết quả')}</form>`,
  fd=>{ if(!fd.kq) return 'Chưa chọn kết quả.'; const n=parseDate(fd.ngayKq); if(!n) return 'Ngày giải quyết chưa đúng.'; if(n<t.ngay) return 'Ngày giải quyết đang trước ngày tiếp nhận.'; if(n>todayISO()) return 'Ngày giải quyết đang sau ngày hôm nay.'; if(fd.kq==='tdc'&&!fd.lyDo) return 'Chưa chọn căn cứ, lý do tạm đình chỉ.';
    doi(`Đã chuyển sang mục ${KQ[fd.kq]}.`,()=>Object.assign(ds().find(u=>u.id===t.id),{kq:fd.kq,ngayKq:n,soQd:gon(fd.soQd),ghichu:gon(fd.ghichu),lyDo:fd.kq==='tdc'?fd.lyDo:'',kqTk:'',ktVks:fd.kq==='kt'&&!!fd.ktVks,nhap:fd.kq==='cd'&&!!fd.nhap})); H._sau=()=>hoiKq(t.id); });
}
const hoi=(t,p,ok,fn,nguy)=>{ mo(`<form method="dialog">${dau(t,p)}${chan(ok)}</form>`,()=>{ fn(); }); if(nguy) $('.chinh',H).classList.add('nguy'); };

/* ---------- Tệp ---------- */
function tai(blob,ten){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=ten; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),30000); }
const tenTep=s=>s.replace(/[\\/:*?"<>|]/g,'-');
const ngayTen=()=>vn(todayISO()).replace(/\//g,'.');
function saoLuu(){ const sua=D.sua; D.saoluu={ngay:todayISO(),sua}; luu(); tai(new Blob([JSON.stringify({app:'thulytinbao',...D})],{type:'application/json'}),tenTep(`Sao lưu sổ thụ lý tin báo ${ngayTen()}.json`)); ve(); bao('Đã tạo tệp sao lưu trong thư mục Tải xuống.'); }
function xuat(){ if(!ds().length) return bao('Kỳ này chưa có tin báo để xuất.'); tai(xuatExcel(ds(),D.caidat,D.ksv,todayISO(),ky().ten),tenTep(`Danh sách tin báo ${ky().ten.replace(/^Năm/,'năm')} - ${ngayTen()}.xlsx`)); bao('Đã xuất file Excel vào thư mục Tải xuống.'); }
async function nhapExcel(file){
  let k; try{ k=docSoTinBao(await docWorkbook(await file.arrayBuffer()),D.caidat); }catch(e){ return bao('Không nhập được: '+(e.message||e)); }
  const tk=thongKe(k.ds);
  mo(`<form method="dialog">${dau('Nhập từ Excel',esc(file.name))}<p>Đọc được <b>${tk.tong}</b> tin báo: ${tk.gq} đã giải quyết, ${tk.con} đang giải quyết.</p>
  ${k.luuy.length?`<details open><summary>${k.luuy.length} chỗ cần xem lại trong file</summary><ul>${k.luuy.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}
  <fieldset class="chonkq doc"><legend>Đưa vào đâu</legend><label><input type="radio" name="cach" value="moi" ${ds().length?'checked':''}><span>Thành một kỳ mới</span></label><label><input type="radio" name="cach" value="thay" ${ds().length?'':'checked'}><span>Thay toàn bộ ${ds().length} tin báo của kỳ “${esc(ky().ten)}”</span></label></fieldset>
  <label>Tên kỳ<input name="ten" value="${esc(ds().length?'Nhập ngày '+vn(todayISO()):ky().ten)}"></label>${chan('Nhập')}</form>`,
  fd=>doi(`Đã nhập ${tk.tong} tin báo.`,()=>{ for(const x of k.ksv) if(!D.ksv.some(y=>fold(y.ten)===fold(x.ten))) D.ksv.push(x);
    if(fd.cach==='thay') ky().ds=k.ds; else { const id=uid(); D.ky.push({id,ten:gon(fd.ten)||'Kỳ mới',ds:k.ds}); D.kyId=id; } V.tab='con'; }));
}
async function khoiPhuc(file){
  let o; try{ o=JSON.parse(await file.text()); if(o.app!=='thulytinbao'||!Array.isArray(o.ky)||!o.ky.length||!o.ky.every(k=>Array.isArray(k.ds))) throw 0; }catch(e){ return bao('Tệp này không phải bản sao lưu của phần mềm.'); }
  delete o.app; hoi('Khôi phục dữ liệu',`Bản sao lưu có ${o.ky.length} kỳ, ${o.ky.reduce((a,k)=>a+k.ds.length,0)} tin báo${o.an?`, ${o.an.vu.length} vụ án`:''}. Toàn bộ dữ liệu ${o.an?'':'tin báo '}hiện tại sẽ được thay bằng bản này${o.an?'':' (bản sao lưu cũ, chưa có sổ án: sổ án hiện tại được giữ nguyên)'}.`,'Khôi phục',()=>doi('Đã khôi phục dữ liệu.',()=>{ const an=D.an; D=chuan({...trong(),...o,ver:o.ver||1}); if(!o.an&&an) D.an=an; if(!D.ky.some(k=>k.id===D.kyId)) D.kyId=D.ky.at(-1).id; }),true);
}
function chonTep(accept,fn){ const i=$('#tep'); i.accept=accept; i.value=''; i.onchange=()=>i.files[0]&&fn(i.files[0]); i.click(); }
function chuyenKy(){
  const c=ds().filter(t=>!t.kq), so=ky().ten.match(/\d{4}/), ten=so?ky().ten.replace(so[0],+so[0]+1):'Năm '+(new Date().getFullYear()+1);
  mo(`<form method="dialog">${dau('Chuyển sang kỳ mới',`${c.length} tin báo đang giải quyết của “${esc(ky().ten)}” sẽ thành Số cũ của kỳ mới, giữ nguyên ngày tiếp nhận và gia hạn.`)}<label>Tên kỳ mới<input name="ten" value="${esc(ten)}" required autofocus></label>${chan('Chuyển kỳ')}</form>`,
  fd=>{ if(!gon(fd.ten)) return 'Chưa nhập tên kỳ.'; if(D.ky.some(k=>fold(k.ten)===fold(fd.ten))) return 'Đã có kỳ trùng tên.'; doi(`Đã mở kỳ ${gon(fd.ten)}.`,()=>{ const id=uid(); D.ky.push({id,truoc:D.kyId,ten:gon(fd.ten),ds:c.map(t=>({...t,id:uid(),tuId:t.id,loaiGoc:t.loaiGoc||(t.loai==='cu'?'moi':t.loai),loai:'cu',goc:undefined}))}); D.kyId=id; V.tab='con'; }); });
}

/* ---------- Sự kiện ---------- */
const tin=el=>{ const r=el.closest('[data-id]'); return r&&timTdc(r.dataset.id); };
const A={
  them:()=>formTin({nd:'',ngay:todayISO(),loai:'moi',ksv:'',kq:'',ngayKq:'',soQd:'',ghichu:'',thang:D.caidat.thang,ghNgay:null,ghThang:null},true),
  sua:e=>formTin(tin(e),false), giaiquyet:e=>formKq(tin(e)),
  phuchoi:e=>{ const t=tin(e); formTin({nd:t.nd,ngay:todayISO(),loai:'ph',ksv:t.ksv,nhom:t.nhom,cqg:t.cqg,ngayPt:t.ngayPt,loaiTp:t.loaiTp,kq:'',ngayKq:'',soQd:'',ghichu:'',thang:D.caidat.thangPH,ghNgay:null,ghThang:null},true,t); },
  xoatin:()=>{ const id=H._id, t=ds().find(u=>u.id===id); dong(); hoi('Xóa tin báo',`“${esc(t.nd)}” sẽ bị xóa khỏi sổ, các số thứ tự phía sau dồn lên.`,'Xóa tin báo',()=>doi('Đã xóa tin báo.',()=>{ ky().ds=ds().filter(u=>u.id!==id); }),true); },
  dong, undo:hoantac, redo:lamlai, in:()=>print(), xuat, saoluu:saoLuu,
  nhap:()=>chonTep('.xlsx',nhapExcel), khoiphuc:()=>chonTep('.json',khoiPhuc), chuyenky:chuyenKy, napB01:()=>chonTep('.xlsx',napB01), xuatB01, sotB01, hethieu:e=>hetHieu(tin(e)), themTdc:()=>formTdc({nd:'',ngay:'',ksv:KPC}), suaTdc:e=>formTdc(tin(e)), thoihieu:e=>formThoiHieu(tin(e)), danTdc,
  boHet:e=>{ const id=tin2(e); doi('Đã đưa lại vào danh sách tạm đình chỉ.',()=>Object.assign(timTdc(id),{hetHieu:'',hhSo:''})); },
  xoaTdc:()=>{ const id=H._id; dong(); hoi('Xóa khỏi danh sách','Tin này sẽ bị xóa khỏi danh sách tạm đình chỉ. Nếu tin đã phục hồi hoặc hết thời hiệu thì dùng nút tương ứng, không xóa.','Xóa',()=>doi('Đã xóa khỏi danh sách.',()=>{ D.tdc=D.tdc.filter(t=>t.id!==id); }),true); },
  themKs:()=>formKs({loai:V.ks.loai||'tt',ngay:todayISO()}), suaKs:e=>formKs(D.ks.find(k=>k.id===e.closest('[data-ks]').dataset.ks)),
  knTu:e=>{ const k=D.ks.find(x=>x.id===e.closest('[data-ks]').dataset.ks); formKs({loai:'kncq',ngay:todayISO(),coquan:k.coquan,nd:`Từ cuộc trực tiếp kiểm sát ngày ${vn(k.ngay)}${k.klSo?`, kết luận số ${k.klSo}`:''}`}); },
  xoaKs:()=>{ const id=H._id; dong(); hoi('Xóa hoạt động kiểm sát','Mục này sẽ bị xóa khỏi nhật ký.','Xóa',()=>doi('Đã xóa.',()=>{ D.ks=D.ks.filter(k=>k.id!==id); }),true); },
  chotB01:()=>{ const r=tinhThang(B.thang), f=()=>suaB(`Đã chốt số liệu ${tenThang(B.thang)}.`,x=>{ x.so=r.so; x.ngay=todayISO(); delete x.nhap; }); r.loi.length||r.canhbao.caXa.length||r.canhbao.thieuNgay.length||r.coKyTruoc&&(r.B[60]||0)!==r.dau?hoi('Chốt số liệu','Còn mục cần xem lại. Số liệu chốt sẽ được dùng làm số kỳ trước của tháng sau.','Vẫn chốt',f):f(); },
  boChot:()=>suaB('Đã bỏ chốt.',x=>{ delete x.so; delete x.nhap; delete x.ngay; }),
  xoaky:()=>hoi('Xóa kỳ đang mở',`“${esc(ky().ten)}” và ${ds().length} tin báo trong đó sẽ bị xóa.`,'Xóa kỳ',()=>doi('Đã xóa kỳ.',()=>{ D.ky=D.ky.filter(k=>k.id!==D.kyId); D.kyId=D.ky.at(-1).id; }),true),
  chieu:()=>{ V.so.giam=!V.so.giam; veSo(); },
  lich:e=>{ const i=e.nextElementSibling; i.value=parseDate(e.previousElementSibling.value)||todayISO(); try{ i.showPicker(); }catch(_){ i.focus(); } }
};
document.addEventListener('click',ev=>{
  if(trongAn(ev.target)) return; const b=ev.target.closest('button'); if(!b) return; const d=b.dataset;
  if(d.phan){ if(H.open) return; datPhan(d.phan); ve(); scrollTo(0,0); return; }
  if(d.a==='sangVu'){ datPhan('an'); ve(); AN.moVuTin(d.tin); return; }
  if(d.a==='xemHetTH'){ V.tab='td'; V.td.xem='dang'; V.td.th='het'; V.td.q=''; ve(); scrollTo(0,0); return; }
  if(d.a) return (A[d.a]||AD[d.a])(b);
  if('quyen' in d&&d.mail) return suaQuyen(m=>{ m.sua=m.sua.filter(x=>x!==d.mail); m.xem=m.xem.filter(x=>x!==d.mail); if(d.quyen) m[d.quyen].push(d.mail); },d.quyen?`Đã đổi quyền của ${d.mail}.`:`Đã bỏ quyền của ${d.mail}. Nên đổi mật khẩu đơn vị.`);
  if(d.tdx){ V.td.xem=d.tdx; return veTd(); }
  if('th' in d){ V.td.xem='dang'; V.td.th=d.th; return veTd(); }
  if(d.bogan) return doi('Đã bỏ gắn tin phục hồi khỏi tin tạm đình chỉ.',()=>{ delete tinGoc(d.bogan).goc; });
  if(d.gan){ const id=tin2(b); return doi('Đã gắn tin phục hồi với tin tạm đình chỉ.',()=>{ tinGoc(d.gan).goc=id; }); }
  if(bamB(d,b)) return;
  if(d.tab){ V.tab=d.tab; ve(); scrollTo(0,0); }
  else if('mau' in d){ V.con.mau=d.mau; veCon(); }
  else if(d.kq){ V.kq.kq=d.kq; veKq(); }
  else if(d.nghi) doi('Đã xóa ngày nghỉ.',()=>{ D.caidat.nghi.splice(+d.nghi,1); });
  else if(d.ksv){ V.so={...V.so,q:'',loai:'',kq:'',thang:'',ksv:d.ksv}; V.tab='so'; ve(); scrollTo(0,0); }
  else if(d.x){ const t=tin(b); t.kq?formTin(t,false):formKq(t,d.x); }
});
const than=()=>({con:thanCon,so:thanSo,kq:thanKq,td:thanTd,ks:veKs})[V.tab]?.();
document.addEventListener('input',ev=>{ const e=ev.target; if(trongAn(e)) return; if(e.dataset.f==='q'){ V[V.tab].q=e.value; than(); } else if(H.contains(e)){ if(e.type==='date'){ const a=e.parentNode.firstElementChild; a.value=vn(e.value); }
  if(e.name==='gocPh'&&e.value){ const f=$('form',H).elements, g=timTdc(e.value); if(!gon(f.nd.value)) f.nd.value=g.nd; if(!f.ksv.value&&[...f.ksv.options].some(o=>o.value===g.ksv)) f.ksv.value=g.ksv; if(!f.cqg.value) f.cqg.value=g.cqg||''; if(!f.nhom.value) f.nhom.value=g.nhom||''; }
  if(e.name==='kq'&&e.tagName==='SELECT') H.dataset.kq=e.value;
  if(e.name==='ds'){ const n=docDan(e.value); $('#demDan',H).textContent=n.length?`Đọc được ${n.length} tin, ${n.filter(t=>t.ngay).length} tin có ngày, ${n.filter(t=>t.lyDo).length} tin có lý do.`:'Chưa có dòng nào.'; }
  tinhThu(); tinhTh(); goiyToi(); hienKs(); } });
document.addEventListener('change',ev=>{
  const e=ev.target, d=e.dataset; if(trongAn(e)) return;
  if(H.contains(e)){ if(e.name==='kq'&&e.type==='radio') H.dataset.kq=e.value; return; }
  if(doiB(e,d)) return;
  if('tdthang' in d){ if(/^\d{4}-\d{2}$/.test(e.value)){ V.td.thang=e.value; veTd(); } return; }
  if(d.gangoc){ if(e.value) doi('Đã gắn tin phục hồi với tin tạm đình chỉ gốc.',()=>{ tinGoc(d.gangoc).goc=e.value; }); return; }
  if(e.id==='ky'){ D.kyId=e.value; luu(); ve(); }
  else if(d.f&&d.f!=='q'){ V[V.tab][d.f]=e.value; than(); }
  else if(d.gh){ const t=tin(e), v=e.value===''?null:Math.max(0,Math.trunc(+e.value)); doi(null,()=>{ t[d.gh]=d.gh==='thang'?(v??macThang(t.loai,D.caidat)):(v||null); if(d.gh!=='thang'){ if(Number(t.ghThang)||Number(t.ghNgay)) t.ngayGh=t.ngayGh||todayISO(); else t.ngayGh=''; } },d.gh==='thang'?'sửa thời hạn giải quyết':'sửa gia hạn'); bao(`Hết hạn ${vn(han(t))}${viSao(t)?`, ${viSao(t)}`:''}.`,'undo'); }
  else if(d.cd){ doi('Đã lưu cài đặt.',()=>{ D.caidat[d.cd]=e.type==='checkbox'?e.checked:Math.max(0,Math.trunc(+e.value||0)); }); }
  else if(d.nhan){ doi(null,()=>{ D.ksv[+d.nhan].nhan=e.checked; },'sửa danh sách Kiểm sát viên'); }
  else if(e.id==='tenky'&&gon(e.value)) doi('Đã đổi tên kỳ.',()=>{ ky().ten=gon(e.value); });
  else if(e.id==='tendv'&&gon(e.value)) doi('Đã đổi tên đơn vị.',()=>{ D.donvi=gon(e.value); });
});
document.addEventListener('submit',ev=>{
  if(trongAn(ev.target)) return; ev.preventDefault(); const f=ev.target;
  if(f.dataset.form==='ksv'){ const ten=gon(f.ten.value); if(!ten) return; if(D.ksv.some(k=>fold(k.ten)===fold(ten))) return bao('Kiểm sát viên này đã có trong danh sách.'); return doi(`Đã thêm ${ten}.`,()=>D.ksv.push({ten,nhan:true})); }
  if(f.dataset.form==='quyen') return themNguoi(f);
  if(f.dataset.form==='nghi'){ const tu=parseDate(f.tu.value), den=f.den.value.trim()?parseDate(f.den.value):tu;
    if(!tu||!den) return bao('Ngày chưa đúng. Nhập theo dạng ngày/tháng/năm.'); if(den<tu) return bao('Đến ngày đang trước Từ ngày.'); if(diffDays(den,tu)>15) return bao('Kỳ nghỉ dài quá 15 ngày, hãy kiểm tra lại.');
    return doi('Đã thêm ngày nghỉ.',()=>D.caidat.nghi.push({tu,den,ten:gon(f.ten.value)})); }
  const ok=H._ok, loi=ok(Object.fromEntries(new FormData(f))); if(loi) $('.loi',H).textContent=loi; else if(H._ok===ok){ dong(); if(H._sau){ const s=H._sau; H._sau=null; s(); } }
});
H.addEventListener('click',e=>{ if(e.target===H&&!$('textarea',H)) dong(); });
addEventListener('storage',e=>{ if(e.key===KEY&&e.newValue&&!chiXem()){ D=chuan(JSON.parse(e.newValue)); napLS(); ve(); } });
/* sang ngày mới thì tính lại số ngày còn lại */
let ngayVe=todayISO(); const kiemNgay=()=>{ if(todayISO()!==ngayVe&&!H.open&&!AN.mo()){ ngayVe=todayISO(); ve(); } }; setInterval(kiemNgay,60000); document.addEventListener('visibilitychange',kiemNgay);

document.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey||H.open||AN.mo()||e.target.matches('input:not([type=checkbox]),textarea')) return;
  const k=e.key.toLowerCase(), u=PHAN==='an'?AN.hoantac:hoantac, r=PHAN==='an'?AN.lamlai:lamlai; if(k==='z'&&!e.shiftKey){ e.preventDefault(); u(); } else if(k==='y'||(k==='z'&&e.shiftKey)){ e.preventDefault(); r(); }
});

