/* ===== DANH SÁCH TẠM ĐÌNH CHỈ và NHẬT KÝ KIỂM SÁT ===== */
const timTdc=id=>tinGoc(id)||(D.tdc||[]).find(t=>t.id===id);
const dsTdc=(ngay=todayISO())=>tdcTai(dsChuoi(),D.tdc,ngay);
const ngayTdc=t=>t.cu?t.ngay:t.ngayKq||'';
/* báo thời hiệu: hết (đỏ), còn dưới 6 tháng (vàng), chưa tính được */
/* tin phục hồi thụ lý trong tháng: đúng tập tin tính vào dòng 2 Biểu 01 của tháng đó */
const soTT=p=>{ for(const k of D.ky){ const i=k.ds.findIndex(t=>t.id===p.id); if(i>=0) return (i+1)+(D.ky.length>1?' ('+k.ten+')':''); } return '?'; };
const phThang=m=>{ const ids=new Set(tinhThang(m).nhom?.[2]||[]); return dsChuoi().filter(t=>ids.has(t.id)).sort((a,b)=>a.ngay.localeCompare(b.ngay)); };
const chonGoc=p=>{ const co=new Set(dsChuoi().filter(t=>t.loai==='ph'&&t.goc&&t.id!==p.id).map(t=>t.goc)), a=dsTdc(addDays(p.ngay,-1)).filter(t=>!co.has(t.id));
  return `<label class="gangoc khongin">Gắn với tin tạm đình chỉ gốc <select data-gangoc="${p.id}"><option value="">Chọn tin tạm đình chỉ…</option>${a.map(t=>`<option value="${t.id}">${esc(t.nd.slice(0,90))}${ngayTdc(t)?' ('+vn(ngayTdc(t))+')':''}</option>`).join('')}</select></label>`; };
const loaiTH=(t,h=todayISO())=>{ const th=hanThoiHieu(t); return !th?'chua':th<=h?'het':th<=edate(h,6)?'sap':'con'; };
const demTH=()=>{ const r={het:[],sap:[],chua:[],con:[]}; for(const t of dsTdc()) r[loaiTH(t)].push(t); return r; };
const baoHetTH=n=>`<div class="baodo khongin" role="alert"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 1 18h18L10 2Zm0 5v5m0 2.5v.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>${n} tin báo tạm đình chỉ đã hết thời hiệu truy cứu trách nhiệm hình sự.</b> Cần yêu cầu Cơ quan điều tra ra quyết định không khởi tố vụ án (dòng 69 Biểu 01).</span><button class="phu nho2" data-a="xemHetTH">Xem các tin này</button></div>`;
const tuKhoa=s=>new Set(fold(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(tai|xay|vao|ngay|tinh|quang|tri|thang|nam|phuong)$/.test(w)));
const giong=(a,b)=>{ const x=tuKhoa(a), y=tuKhoa(b); return Math.min(x.size,y.size)>3?[...x].filter(w=>y.has(w)).length/Math.max(x.size,y.size):0; };

function veTd(){
  const f=V.td, m=f.thang||thangMD(), r=tinhThang(m), dang=dsTdc(), ch=dsChuoi(), ph=phThang(m), hh=[...ch,...(D.tdc||[])].filter(t=>t.hetHieu), so=r.so;
  const dau=(so[70]||0)+(so[2]||0)+(so[69]||0)-(so[51]||0), lech=(so[70]||0)-r.dsCuoi.length, th=demTH();
  $('#man').innerHTML=`<section class="phep khongin" aria-label="Cân đối tin tạm đình chỉ ${tenThang(m)}"><div class="so ten0"><strong>Tháng ${+m.slice(5)}</strong><span>theo Biểu 01</span></div>
   ${[[dau,'Kỳ trước chuyển sang'],['+'],[so[51]||0,'Tạm đình chỉ trong kỳ'],['−'],[so[2]||0,'Phục hồi trong kỳ'],['−'],[so[69]||0,'Hết thời hiệu, không khởi tố'],['='],[so[70]||0,'Còn cuối kỳ','con']].map(([v,n,c])=>n?`<div class="so ${c||''}"><strong>${v}</strong><span>${n}</span></div>`:`<i>${v}</i>`).join('')}</section>
  ${lech?`<div class="vl khongin"><ul><li><span>${lech>0?`Biểu 01 tính còn <b>${so[70]||0}</b> tin, danh sách mới có <b>${r.dsCuoi.length}</b>. Cần bổ sung <b>${lech}</b> tin tạm đình chỉ từ trước.`:`Danh sách có <b>${r.dsCuoi.length}</b> tin, nhiều hơn Biểu 01 (<b>${so[70]||0}</b>). Kiểm tra tin đã phục hồi hoặc hết thời hiệu mà chưa ghi.`}</span></li></ul></div>`:''}
  ${th.het.length?baoHetTH(th.het.length).replace(' data-a="xemHetTH">Xem các tin này',' data-th="het">Chỉ xem các tin này'):''}${th.sap.length?`<div class="vl khongin"><span><b>${th.sap.length} tin</b> còn dưới 6 tháng là hết thời hiệu.</span></div>`:''}
  ${f.xem==='dang'?`<div class="thanh khongin"><div class="nhom" role="group" aria-label="Lọc theo thời hiệu">${[['','Tất cả',dang.length],['het','Hết thời hiệu',th.het.length],['sap','Còn dưới 6 tháng',th.sap.length],['chua','Chưa tính thời hiệu',th.chua.length]].map(([k,n,c])=>`<button data-th="${k}" aria-pressed="${(f.th||'')===k}" class="${k==='het'?'do':k==='sap'?'vang':''}">${k&&k!=='chua'?'<u></u>':''}${n} <b>${c}</b></button>`).join('')}</div></div>`:''}
  <div class="thanh"><div class="nhom" role="group">${[['dang','Đang tạm đình chỉ',dang.length],['ph','Đã phục hồi',ph.length],['hh','Hết thời hiệu, không khởi tố',hh.length]].map(([k,n,c])=>`<button data-tdx="${k}" aria-pressed="${f.xem===k}">${n} <b>${c}</b></button>`).join('')}</div>${oTim(f.q,'Tìm nội dung, Kiểm sát viên…')}
   ${f.xem==='ph'?`<label class="kc">Tháng <input type="month" data-tdthang value="${m}"></label>`:''}<button class="chinh" data-a="themTdc">Thêm tin tạm đình chỉ cũ</button><button class="phu" data-a="danTdc">Dán từ Excel</button><button class="phu" data-a="in">In danh sách</button></div>
  ${inDau({dang:'Danh sách tin báo, tố giác về tội phạm đang tạm đình chỉ giải quyết',ph:'Danh sách tin báo tạm đình chỉ đã phục hồi giải quyết',hh:'Danh sách tin báo tạm đình chỉ không khởi tố do hết thời hiệu'}[f.xem],0)}
  <div class="bang"><table class="tdt"><thead><tr><th>STT</th><th>Tin báo</th><th>Ngày tạm đình chỉ</th><th>Kiểm sát viên</th><th>Căn cứ, lý do</th><th>${{dang:'Hết thời hiệu',ph:'Ngày phục hồi',hh:'Quyết định không khởi tố'}[f.xem]}</th><th class="khongin"></th></tr></thead><tbody id="than"></tbody></table></div>`;
  thanTd();
}
function thanTd(){
  const f=V.td, ch=dsChuoi(), h=todayISO(), phLe=ch.filter(t=>t.loai==='ph'&&!t.goc);
  const a=(f.xem==='dang'?dsTdc().filter(t=>!f.th||loaiTH(t)===f.th):f.xem==='hh'?[...ch,...(D.tdc||[])].filter(t=>t.hetHieu):phThang(f.thang||thangMD()).map(p=>{ const g=p.goc&&(ch.find(t=>t.id===p.goc)||(D.tdc||[]).find(t=>t.id===p.goc)); return g?{...g,_ph:p}:{id:p.id,nd:p.nd,ksv:p.ksv,_ph:p,_chua:true}; })).filter(t=>loc({...t,ngay:ngayTdc(t)},f)).sort((x,y)=>{ if(f.xem==='dang'){ const o={het:0,sap:1,chua:2,con:3}, d=o[loaiTH(x)]-o[loaiTH(y)]; if(d) return d; if(d===0&&loaiTH(x)!=='chua'&&loaiTH(x)!=='con') return hanThoiHieu(x).localeCompare(hanThoiHieu(y)); } if(f.xem==='ph') return x._ph.ngay.localeCompare(y._ph.ngay); return (ngayTdc(x)||'').localeCompare(ngayTdc(y)||''); });
  $('#sl').textContent=a.length;
  $('#than').innerHTML=a.map((t,i)=>{ const th=hanThoiHieu(t), het=th&&th<=h, gan=f.xem==='dang'&&phLe.filter(p=>p.ngay>=(ngayTdc(t)||t.ngay)).map(p=>[giong(p.nd,t.nd),p]).filter(x=>x[0]>=.65).sort((a,b)=>b[0]-a[0])[0]?.[1], so=t.cu?t.soQd:t.soQd;
   return `<tr data-id="${t.id}" class="${f.xem==='dang'&&het?'hetth':''}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="${t.cu?'suaTdc':'sua'}">${esc(t.nd)}</button><small>${esc(tenToi(t.nd)||'')}${nhomCua(t)?` <em class="nhan">${NHOM[nhomCua(t)]}</em>`:''}</small>${gan?`<small class="khongin goiyph">Sổ có tin phục hồi ngày ${vn(gan.ngay)} giống tin này. <button class="lk" data-gan="${gan.id}">Đúng, gắn lại</button></small>`:''}${f.xem==='ph'?(t._chua?`<small class="chuagoc"><b>Chưa xác định tin tạm đình chỉ gốc.</b> Tin phục hồi số ${soTT(t._ph)}.</small>${chonGoc(t._ph)}`:`<small>Phục hồi bằng tin số ${soTT(t._ph)}${t._ph.ksv?', Kiểm sát viên '+esc(t._ph.ksv):''}${t._ph.nd!==t.nd?': '+esc(t._ph.nd.slice(0,80)):''}</small>`):''}</td>
   <td class="g" data-l="Ngày tạm đình chỉ">${vn(ngayTdc(t))||'–'}${so?`<small>số ${esc(so)}</small>`:''}</td><td data-l="Kiểm sát viên">${esc(t.ksv)}</td>
   <td data-l="Căn cứ, lý do" class="${t.lyDo?'':'thieu'}">${f.xem==='dang'?`<span class="khongin">${chonO('lyDo',{'':'Chưa ghi',...LYDO_N},t.lyDo)}</span><span class="chiin">${esc(LYDO_N[t.lyDo]||'')}</span>`:esc(LYDO_N[t.lyDo]||'–')}</td>
   <td class="g" data-l="Thời hiệu">${f.xem==='ph'?vn(t._ph.ngay):f.xem==='hh'?`${vn(t.hetHieu)}${t.hhSo?`<small>số ${esc(t.hhSo)}</small>`:''}`:`<button class="lk" data-a="thoihieu">${th?vn(th):'Tính thời hiệu'}</button>${het?`<br><span class="the dodam">Đã hết ${diffDays(h,th)?diffDays(h,th)+' ngày':'hôm nay'}</span>`:th&&th<=edate(h,6)?`<br><span class="the sap">Còn ${diffDays(th,h)} ngày</span>`:''}`}</td>
   <td class="khongin nutd">${f.xem==='dang'?'<button class="phu nho2" data-a="phuchoi">Phục hồi</button><button class="phu nho2" data-a="hethieu" title="Ra quyết định không khởi tố do hết thời hiệu, không phục hồi">Hết thời hiệu</button>':f.xem==='hh'?'<button class="phu nho2" data-a="boHet">Bỏ ghi nhận</button>':f.xem==='ph'&&!t._chua?`<button class="phu nho2" data-bogan="${t._ph.id}" title="Tin phục hồi này không phải của tin tạm đình chỉ trên">Bỏ gắn</button>`:''}</td></tr>`; }).join('')
   ||`<tr><td colspan="7">${rong(f.q?'Không có tin nào khớp.':{dang:'Danh sách đang trống. Tin được ghi kết quả Tạm đình chỉ sẽ tự vào đây; tin tạm đình chỉ từ trước thì bấm Thêm hoặc Dán từ Excel.',ph:`Không có tin phục hồi nào thụ lý trong ${tenThang(f.thang||thangMD())}.`,hh:'Chưa có tin nào.'}[f.xem])}</td></tr>`;
}
const chonK=(v)=>`<select name="ksv"><option>${KPC}</option>${D.ksv.map(k=>`<option ${fold(k.ten)===fold(v)?'selected':''}>${esc(k.ten)}</option>`).join('')}</select>`;
const oThoiHieu=t=>`<div class="dong">${oNgay('ngayPt',t.ngayPt,'Ngày xảy ra hành vi')}<label>Loại tội phạm (Điều 9 Bộ luật Hình sự)<select name="loaiTp"><option value="">Chưa xác định</option>${Object.entries(LOAITP).map(([k,n])=>`<option value="${k}" ${String(t.loaiTp||'')===k?'selected':''}>${n}</option>`).join('')}</select></label></div><p class="tinh" id="tinhTh"></p>`;
function tinhTh(){ const p=$('#tinhTh',H); if(!p) return; const f=$('form',H).elements, h=hanThoiHieu({ngayPt:parseDate(f.ngayPt.value),loaiTp:f.loaiTp.value}); p.className='tinh '+(h&&h<=todayISO()?'do':''); p.innerHTML=h?`Hết thời hiệu: <b>${vn(h)}</b>${h<=todayISO()?', đã hết':''}`:'Nhập ngày xảy ra và loại tội phạm để tính thời hiệu. Không tính trường hợp phạm tội mới, trốn tránh và đã có quyết định truy nã.'; }
const docTh=fd=>{ if(!fd.ngayPt) return {ngayPt:'',loaiTp:fd.loaiTp}; const n=parseDate(fd.ngayPt); return n&&n<=todayISO()?{ngayPt:n,loaiTp:fd.loaiTp}:null; };
function formTdc(t){
  const moi=!t.id;
  mo(`<form method="dialog">${dau(moi?'Thêm tin tạm đình chỉ cũ':'Sửa tin tạm đình chỉ',moi?'Dùng cho tin đã tạm đình chỉ từ trước, không có trong sổ thụ lý. Tin này không làm tăng số thụ lý.':'')}
  <label>Nội dung tin báo<textarea name="nd" rows="3" required ${moi?'autofocus':''}>${esc(t.nd)}</textarea></label>
  <div class="dong">${oNgay('ngay',t.ngay,'Ngày tạm đình chỉ')}<label>Số quyết định<input name="soQd" value="${esc(t.soQd)}"></label></div>
  <label>Căn cứ, lý do tạm đình chỉ<select name="lyDo"><option value="">Chưa ghi</option>${Object.entries(LYDO).map(([k,n])=>`<option value="${k}" ${t.lyDo===k?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>Cơ quan thụ lý giải quyết<select name="cqg"><option value="">Chưa chọn</option>${Object.entries(CQG).map(([k,n])=>`<option value="${k}" ${t.cqg===k?'selected':''}>${n}</option>`).join('')}</select></label>
  <div class="dong"><label>Kiểm sát viên${chonK(t.ksv)}</label><label>Nhóm tội phạm<select name="nhom">${Object.entries(NHOM).map(([k,n])=>`<option value="${k}" ${(t.nhom||'')===k?'selected':''}>${n}</option>`).join('')}</select></label></div><p class="goiy" id="goiyToi"></p>
  ${oThoiHieu(t)}${chan(moi?'Thêm vào danh sách':'Lưu',moi?'':'<button type="button" class="xoa" data-a="xoaTdc">Xóa</button>')}</form>`,
  fd=>{ if(!gon(fd.nd)) return 'Chưa nhập nội dung tin báo.'; const ngay=fd.ngay?parseDate(fd.ngay):''; if(ngay===null) return 'Ngày tạm đình chỉ chưa đúng.'; if(ngay>todayISO()) return 'Ngày tạm đình chỉ đang sau hôm nay.'; const th=docTh(fd); if(!th) return 'Ngày xảy ra hành vi chưa đúng.';
    const m={cu:true,nd:gon(fd.nd),ngay,soQd:gon(fd.soQd),lyDo:fd.lyDo,cqg:fd.cqg,ksv:fd.ksv,nhom:fd.nhom,...th};
    doi(moi?'Đã thêm vào danh sách tạm đình chỉ.':'Đã lưu.',()=>{ D.tdc??=[]; if(moi) D.tdc.push({...m,id:uid()}); else Object.assign(D.tdc.find(x=>x.id===t.id),m); }); });
  H._id=t.id; tinhTh(); goiyToi();
}
function formThoiHieu(t){ mo(`<form method="dialog">${dau('Thời hiệu truy cứu trách nhiệm hình sự',esc(t.nd))}${oThoiHieu(t)}${chan('Lưu')}</form>`,fd=>{ const th=docTh(fd); if(!th) return 'Ngày xảy ra hành vi chưa đúng.'; doi('Đã lưu thời hiệu.',()=>Object.assign(timTdc(t.id),th)); }); tinhTh(); }
function hetHieu(t){
  const th=hanThoiHieu(t);
  mo(`<form method="dialog">${dau('Không khởi tố do hết thời hiệu',esc(t.nd))}<p>Cơ quan điều tra ra quyết định không khởi tố vụ án vì hết thời hiệu truy cứu trách nhiệm hình sự, không có quyết định phục hồi. Tin ra khỏi danh sách tạm đình chỉ và tính vào dòng 69 của Biểu 01.</p>${th&&th>todayISO()?`<p class="tinh do">Thời hiệu tính đến ${vn(th)} mới hết. Kiểm tra lại trước khi lưu.</p>`:''}<div class="dong">${oNgay('n',t.hetHieu||todayISO(),'Ngày quyết định không khởi tố',true)}<label>Số quyết định<input name="so" value="${esc(t.hhSo)}"></label></div>${chan('Lưu')}</form>`,
  fd=>{ const n=parseDate(fd.n); if(!n) return 'Ngày chưa đúng.'; if(n<(ngayTdc(t)||t.ngay)) return 'Ngày này đang trước ngày tạm đình chỉ.'; if(n>todayISO()) return 'Ngày này đang sau hôm nay.'; doi('Đã ghi không khởi tố do hết thời hiệu.',()=>Object.assign(timTdc(t.id),{hetHieu:n,hhSo:gon(fd.so)})); });
}
const doanLyDo=s=>{ s=fold(s); return /giam dinh|dinh gia|tuong tro/.test(s)||/^(diem )?a\b/.test(s)?'gd':/tai lieu|do vat/.test(s)||/^(diem )?b\b/.test(s)?'tl':/thien tai|dich benh|bat kha khang/.test(s)||/^(diem )?c\b/.test(s)?'bkk':/khac/.test(s)?'khac':''; };
function docDan(s){
  return s.split(/\r?\n/).map(l=>l.split('\t').map(gon)).filter(c=>c.some(x=>x)&&(c.some(parseDate)||!c.some(x=>/^(stt|tt|tin bao|noi dung|noi dung tin bao|kiem sat vien|ksv|ly do)$/.test(fold(x))))).map(c=>{
    if(c.length>1&&/^\d{1,4}$/.test(c[0])) c=c.slice(1);
    const nd=[...c].sort((a,b)=>b.length-a.length)[0], r=c.filter(x=>x!==nd), ng=r.map(parseDate).find(Boolean)||'', k=r.map(x=>D.ksv.find(k=>fold(k.ten)===fold(x))).find(Boolean);
    return {cu:true,nd,ngay:ng,ksv:k?.ten||KPC,lyDo:r.map(x=>parseDate(x)?'':doanLyDo(x)).find(Boolean)||'',soQd:r.find(x=>/\/Q[ĐD]/i.test(x))||'',nhom:'',cqg:''};
  }).filter(t=>t.nd.length>5&&!/^(tin bao|noi dung|noi dung tin bao|stt)$/.test(fold(t.nd)));
}
function danTdc(){
  mo(`<form method="dialog">${dau('Dán danh sách tạm đình chỉ','Chép các dòng trong Excel rồi dán vào đây. Mỗi dòng một tin. Phần mềm tự nhận nội dung, ngày tạm đình chỉ, Kiểm sát viên, lý do, số quyết định; cột nào thiếu thì bổ sung sau.')}<label>Danh sách<textarea name="ds" rows="9" autofocus required></textarea></label><p class="tinh" id="demDan">Chưa có dòng nào.</p>${chan('Thêm vào danh sách')}</form>`,
  fd=>{ const a=docDan(fd.ds), co=new Set((D.tdc||[]).map(t=>fold(t.nd))), m=a.filter(t=>!co.has(fold(t.nd))); if(!m.length) return a.length?'Các tin này đã có trong danh sách.':'Không đọc được tin nào.'; doi(`Đã thêm ${m.length} tin vào danh sách tạm đình chỉ${a.length>m.length?`, bỏ ${a.length-m.length} tin trùng`:''}.`,()=>{ (D.tdc??=[]).push(...m.map(t=>({...t,id:uid()}))); }); });
}

/* ---------- Nhật ký kiểm sát ---------- */
function veKs(){
  const f=V.ks, a=(D.ks||[]).filter(x=>(!f.loai||x.loai===f.loai)&&(!f.nam||x.ngay.startsWith(f.nam))).sort((x,y)=>y.ngay.localeCompare(x.ngay)), dem=l=>(D.ks||[]).filter(x=>l.includes(x.loai)).length, nam=[...new Set((D.ks||[]).map(x=>x.ngay.slice(0,4)))].sort().reverse();
  const kn=(D.ks||[]).filter(x=>KSL[x.loai].kn);
  $('#man').innerHTML=`<section class="phep khongin">${[[dem(['tt']),'Cuộc trực tiếp kiểm sát'],[(D.ks||[]).filter(x=>x.loai==='tt'&&x.klNgay).length,'Đã có kết luận'],[kn.length,'Bản kiến nghị'],[kn.filter(x=>x.tl==='cn').length,'Được chấp nhận'],[kn.filter(x=>!x.tl).length,'Chưa trả lời'],[dem(['ycxm','ycbc']),'Lần ban hành yêu cầu']].map(([v,n])=>`<div class="so"><strong>${v}</strong><span>${n}</span></div>`).join('')}</section>
  <div class="thanh"><select data-f="loai" aria-label="Loại"><option value="">Tất cả các loại</option>${Object.entries(KSL).map(([k,x])=>`<option value="${k}" ${f.loai===k?'selected':''}>${x.ten}</option>`).join('')}</select><select data-f="nam" aria-label="Năm"><option value="">Mọi năm</option>${nam.map(n=>`<option ${f.nam===n?'selected':''}>${n}</option>`).join('')}</select><span class="day"></span><button class="phu" data-a="in">In danh sách</button><button class="chinh" data-a="themKs">Thêm hoạt động kiểm sát</button></div>
  ${inDau('Danh sách kết luận, kiến nghị, yêu cầu trong kiểm sát giải quyết tin báo',a.length)}
  <div class="bang"><table class="kst"><thead><tr><th>STT</th><th>Hoạt động</th><th>Ngày</th><th>Số văn bản</th><th>Cơ quan, đơn vị</th><th>Kết luận</th><th>Trả lời kiến nghị</th><th>Dòng Biểu 01</th><th class="khongin"></th></tr></thead><tbody>${a.map((x,i)=>{ const L=KSL[x.loai];
   return `<tr data-ks="${x.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="suaKs">${L.ten}</button>${x.nd?`<small>${esc(x.nd)}</small>`:''}</td><td class="g" data-l="Ngày">${vn(x.ngay)}</td><td data-l="Số văn bản">${esc(x.so)||'–'}${L.sl&&x.sl>1?` <small>${x.sl} văn bản</small>`:''}</td><td data-l="Cơ quan, đơn vị">${esc(x.coquan)||'–'}</td><td data-l="Kết luận" class="${L.kl&&!x.klNgay?'chua':''}">${L.kl?(x.klNgay?`${esc(x.klSo)||'Có'}<small>${vn(x.klNgay)}</small>`:'Chưa có'):'–'}</td><td data-l="Trả lời kiến nghị" class="${L.kn&&!x.tl?'chua':''}">${L.kn?(x.tl?`${x.tl==='cn'?'Chấp nhận':'Không chấp nhận'}<small>${vn(x.tlNgay)}</small>`:'Chưa trả lời'):'–'}</td><td class="g" data-l="Dòng Biểu 01">${[L.d,...(L.kn&&x.tl?[L.kn[x.tl==='cn'?0:1]]:[])].join(', ')}</td><td class="khongin">${x.loai==='tt'?'<button class="phu nho2" data-a="knTu">Thêm kiến nghị</button>':''}</td></tr>`; }).join('')||`<tr><td colspan="9">${rong(f.loai||f.nam?'Không có mục nào khớp bộ lọc.':'Chưa có hoạt động nào. Thêm cuộc trực tiếp kiểm sát, kết luận, kiến nghị để phần mềm điền các dòng 83 đến 96.')}</td></tr>`}</tbody></table></div>`;
}
function formKs(x){
  const moi=!x.id;
  mo(`<form method="dialog">${dau(moi?'Thêm hoạt động kiểm sát':'Sửa hoạt động kiểm sát')}
  <label>Loại<select name="loai">${Object.entries(KSL).map(([k,v])=>`<option value="${k}" ${x.loai===k?'selected':''}>${v.ten} (dòng ${v.d})</option>`).join('')}</select></label>
  <div class="dong ba">${oNgay('ngay',x.ngay,'Ngày thực hiện, ban hành',true)}<label>Số văn bản<input name="so" value="${esc(x.so)}"></label><label class="kSl">Số lượng văn bản<input type="number" min="1" name="sl" value="${x.sl||1}"></label></div>
  <label>Cơ quan, đơn vị<input name="coquan" value="${esc(x.coquan)}" list="dscq"></label><datalist id="dscq">${[...new Set((D.ks||[]).map(k=>k.coquan).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
  <label>Nội dung<textarea name="nd" rows="2">${esc(x.nd)}</textarea></label>
  <div class="dong kKl"><label>Số kết luận<input name="klSo" value="${esc(x.klSo)}"></label>${oNgay('klNgay',x.klNgay,'Ngày kết luận')}</div>
  <div class="dong kKn"><label>Trả lời kiến nghị<select name="tl"><option value="">Chưa trả lời</option><option value="cn" ${x.tl==='cn'?'selected':''}>Chấp nhận (toàn bộ hoặc một phần)</option><option value="kcn" ${x.tl==='kcn'?'selected':''}>Không chấp nhận</option></select></label>${oNgay('tlNgay',x.tlNgay,'Ngày trả lời')}</div>
  ${chan(moi?'Thêm':'Lưu',moi?'':'<button type="button" class="xoa" data-a="xoaKs">Xóa</button>')}</form>`,
  fd=>{ const L=KSL[fd.loai], d=k=>fd[k]?parseDate(fd[k]):'', ngay=d('ngay'), kl=L.kl?d('klNgay'):'', tl=L.kn?d('tlNgay'):'', h=todayISO();
    if(!ngay||kl===null||tl===null) return 'Ngày chưa đúng. Nhập theo dạng ngày/tháng/năm.'; if([ngay,kl,tl].some(n=>n>h)) return 'Có ngày đang sau hôm nay.'; if(kl&&kl<ngay) return 'Ngày kết luận đang trước ngày thực hiện.'; if(tl&&tl<ngay) return 'Ngày trả lời đang trước ngày ban hành.';
    if(L.kl&&gon(fd.klSo)&&!kl) return 'Chưa nhập ngày kết luận.'; if(L.kn&&fd.tl&&!tl) return 'Chưa nhập ngày trả lời.'; if(L.kn&&!fd.tl&&tl) return 'Chưa chọn kết quả trả lời kiến nghị.';
    const m={loai:fd.loai,ngay,so:gon(fd.so),sl:L.sl?Math.max(1,+fd.sl||1):1,coquan:gon(fd.coquan),nd:gon(fd.nd),klSo:L.kl?gon(fd.klSo):'',klNgay:kl,tl:L.kn?fd.tl:'',tlNgay:tl};
    doi(moi?'Đã thêm hoạt động kiểm sát.':'Đã lưu.',()=>{ D.ks??=[]; if(moi) D.ks.push({...m,id:uid()}); else Object.assign(D.ks.find(k=>k.id===x.id),m); }); });
  H._id=x.id; hienKs();
}
const hienKs=()=>{ const s=$('[name=loai]',H); if(!$('.kKl',H)) return; const L=KSL[s.value]; $('.kKl',H).hidden=!L.kl; $('.kKn',H).hidden=!L.kn; $('.kSl',H).hidden=!L.sl; };
const goiyToi=()=>{ const p=$('#goiyToi',H); if(!p) return; const e=$('form',H).elements, nd=e.nd.value, r=phanLoai(nd), n=e.nhom.value||r.nhom; p.textContent=!gon(nd)?'':r.toi.length?`Nhận ra: ${tenToi(nd)}. Xếp vào: ${n&&n!=='khac'?NHOM[n]:'Tội phạm khác'}.`:`Chưa nhận ra tội danh, xếp vào: ${n&&n!=='khac'?NHOM[n]:'Tội phạm khác'}.`; };
