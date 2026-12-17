/* ===== GIAO DIỆN BIỂU 01 ===== */
/* các tin của sổ đang mở và các sổ trước đó mà nó nối tiếp */
function dsChuoi(){
  const out=[], bo=new Set(); let k=ky(), n=0;
  while(k&&n++<20){ for(const t of k.ds){ if(bo.has(t.id)) continue; if(t.tuId) bo.add(t.tuId); out.push({...t,loai:t.loaiGoc||(t.loai==='cu'?'moi':t.loai)}); } k=D.ky.find(x=>x.id===k.truoc); }
  for(const t of out) if(t.goc) t.goc=out.find(u=>u.id===t.goc||u.tuId===t.goc)?.id||t.goc;
  return out;
}
const thangMD=()=>{ const h=todayISO(); return +h.slice(8)<=10?thangTruoc(h.slice(0,7)):h.slice(0,7); };
const kyB=m=>(D.b01||{})[m];
/* kỳ thống kê là trọn tháng: ngày 1 đến ngày cuối tháng */
const khoangB=m=>({tu:m+'-01',den:addDays(edate(m+'-01',1),-1)});
/* số liệu tháng m: đã chốt thì lấy bản chốt, chưa thì tính; nối về tháng gần nhất đã chốt */
function tinhThang(m, sau=0){
  const k=khoangB(m), x=kyB(m);
  let coChot=false; for(let i=0,p=thangTruoc(m);i<14&&!coChot;i++,p=thangTruoc(p)) coChot=!!kyB(p)?.so;
  const p=thangTruoc(m), b=coChot&&sau<14?(kyB(p)?.so||tinhThang(p,sau+1).so):null;
  const r=tinhB01(dsChuoi(),k.tu,k.den,b,x?.tay,D.caidat,k.den>todayISO()?todayISO():k.den,D.tdc,D.ks);
  return {...r,...k,chot:x?.so?x:null,so:x?.so||r.so,moiTinh:r.so,kyTruoc:p};
}
const B={thang:null,xem:'so'};
const chonO=(n,o,v,id)=>`<select data-b="${n}" ${id?`data-bid="${id}"`:''} aria-label="${n}">${Object.entries(o).map(([k,t])=>`<option value="${k}" ${String(v??'')===k?'selected':''}>${t}</option>`).join('')}</select>`;
const thamCQ=t=>({'':'Chưa chọn',...CQG_N});
const nhomChon=t=>{ const n=phanLoai(t.nd).nhom; return {...NHOM,'':'Tự động: '+(n?NHOM[n]:'Tội phạm khác')}; };
const tenThang=m=>`tháng ${+m.slice(5)}/${m.slice(0,4)}`;

function veB01(){
  B.thang??=thangMD(); const m=B.thang, r=tinhThang(m), cb=r.canhbao, w=[];
  const thieuDau=r.coKyTruoc?(r.B[60]||0)-r.dau:0;
  /* biểu kỳ trước đã chốt ghi ít tin mới nhận hơn sổ: có tin bị sót */
  const soT=kyB(r.kyTruoc)?.so, kt=khoangB(r.kyTruoc), moiT=soT?dsChuoi().filter(t=>!['ph','nkcd'].includes(t.loai)&&!t.tach&&(t.thangTk?t.thangTk===r.kyTruoc:t.ngay>=kt.tu&&t.ngay<=kt.den)).sort((a,b)=>a.ngay.localeCompare(b.ngay)):[], sot=Math.max(0,moiT.length-(soT?.[6]||0));
  B.sot=sot?moiT.slice(-sot).map(t=>t.id):[];
  const unMd=dsChuoi().filter(t=>t.kq&&!t.ngayKq&&t.ngay<r.tu).sort((a,b)=>b.ngay.localeCompare(a.ngay));
  if(!r.chot){
    if(!r.coKyTruoc) w.push(['Chưa có số liệu kỳ trước, nên dòng 1 và dòng 70 đang tính tạm từ sổ.',`<button class="phu nho2" data-a="napB01">Nạp Biểu 01 ${tenThang(r.kyTruoc)}</button>`]);
    if(sot) w.push([`Biểu ${tenThang(r.kyTruoc)} ghi <b>${soT[6]||0}</b> tin mới nhận, sổ có <b>${moiT.length}</b>. Có <b>${sot}</b> tin chưa được tính vào biểu.`,`<button class="phu nho2" data-a="sotB01">Xem và xử lý</button>`]);
    if(thieuDau>0) w.push([`Kỳ trước còn <b>${r.B[60]}</b> tin chưa giải quyết, sổ chỉ thấy <b>${r.dau}</b>. Thiếu ngày giải quyết của <b>${thieuDau}</b> tin đã giải quyết trong kỳ này.`,`<button class="phu nho2" data-bx="ngay">Ghi ngày giải quyết</button>`]);
    if(thieuDau<0&&!sot) w.push([`Kỳ trước còn <b>${r.B[60]||0}</b> tin chưa giải quyết, sổ lại thấy <b>${r.dau}</b>. Kiểm tra lại ngày tiếp nhận, ngày giải quyết.`,`<button class="phu nho2" data-bx="tin">Xem tin trong kỳ</button>`]);
    if(cb.thieuNgay.length) w.push([`<b>${cb.thieuNgay.length}</b> tin nhận trong kỳ đã có kết quả nhưng chưa ghi ngày giải quyết.`,`<button class="phu nho2" data-bx="tin">Ghi ngày</button>`]);
    if(cb.caXa.length) w.push([`<b>${cb.caXa.length}</b> tin chưa chọn cơ quan thụ lý giải quyết (dòng 10, 32, 33, 42, 43, 49, 50, 64, 65).`,`<button class="phu nho2" data-bx="tin">Bổ sung</button>`]);
    else if(r.coKyTruoc&&(r.B[65]||0)!==r.dauXa) w.push([`Kỳ trước có <b>${r.B[65]||0}</b> tin từ Công an xã còn lại, sổ ghi <b>${r.dauXa}</b>.`,`<button class="phu nho2" data-bx="tin">Xem lại</button>`]);
    if(cb.toi.length) w.push([`<b>${cb.toi.length}</b> tin chưa nhận ra tội danh, đang xếp vào tội phạm khác.`,`<button class="phu nho2" data-bx="tin">Chọn nhóm tội</button>`]);
    if(cb.phGoc.length) w.push([`<b>${cb.phGoc.length}</b> tin phục hồi chưa gắn với tin nào trong danh sách tạm đình chỉ.`,`<button class="phu nho2" data-bx="tin">Xem tin</button>`]);
    if((r.so[70]||0)!==r.dsCuoi.length) w.push([`Dòng 70 tính còn <b>${r.so[70]||0}</b> tin tạm đình chỉ cuối kỳ, danh sách có <b>${r.dsCuoi.length}</b>.`,`<button class="phu nho2" data-tab="td">Mở danh sách</button>`]);
    if(cb.lyDo.length) w.push([`<b>${cb.lyDo.length}</b> tin tạm đình chỉ chưa ghi lý do (dòng 55 đến 58).`,`<button class="phu nho2" data-bx="tin">Bổ sung</button>`]);
    if(cb.ngayGh.length) w.push([`<b>${cb.ngayGh.length}</b> tin đã gia hạn nhưng chưa ghi ngày Viện kiểm sát gia hạn (dòng 68).`,`<button class="phu nho2" data-bx="tin">Bổ sung</button>`]);
    for(const q of r.loi) w.push([`Chưa đúng quy tắc của hệ thống: <b>${esc(q.replace(/D(\d+)\[b\]/g,'dòng $1 kỳ trước').replace(/D(\d+)/g,'dòng $1').replace('>=',' ≥ ').replace('<=',' ≤ ').replace(/(?<![≥≤ ])=/,' = ').replace(/\+/g,' + ').replace(/-/g,' − '))}</b>`,'']);
  }
  const chuaHet=!r.chot&&r.den>todayISO()?`<p class="dem">Kỳ này kết thúc ngày ${vn(r.den)}. Số dưới đây mới tính đến hôm nay, ${vn(todayISO())}.</p>`:'';
  const khac=r.chot&&!r.chot.nhap&&JSON.stringify(r.moiTinh)!==JSON.stringify(r.so);
  $('#man').innerHTML=`<div class="khongin">
  <div class="thanh b1t"><div class="nhom"><button data-bt="-1" aria-label="Tháng trước">‹</button><button class="tb" disabled>Tháng ${+m.slice(5)}/${m.slice(0,4)}</button><button data-bt="1" aria-label="Tháng sau">›</button></div>
   <span class="kc">Số liệu từ ${vn(r.tu)} đến ${vn(r.den)}</span>
   <span class="day"></span><button class="phu" data-a="napB01">Nạp biểu kỳ trước</button><button class="phu" data-a="xuatB01">Xuất Excel</button><button class="chinh" data-a="in">In biểu</button></div>${chuaHet}
  ${r.chot?`<div class="vl xong"><p>${r.chot.nhap?'Số liệu lấy từ biểu đã nạp':'Đã chốt số liệu'} ngày ${vn(r.chot.ngay)}.${khac?' Sổ đã thay đổi sau khi chốt, số tính lại khác với bản chốt.':''}</p><button class="phu nho2" data-a="boChot">Bỏ chốt</button></div>`
   :w.length?`<div class="vl"><h2>Cần xem trước khi in</h2><ul>${w.map(([t,n])=>`<li><span>${t}</span>${n}</li>`).join('')}</ul></div>`
   :`<div class="vl xong"><p>Số liệu khớp các quy tắc của hệ thống. In hoặc xuất xong thì chốt để kỳ sau lấy làm số kỳ trước.</p><button class="chinh nho2" data-a="chotB01">Chốt số liệu</button></div>`}
  <div class="thanh"><div class="nhom" role="group">${[['so','Số liệu biểu'],['tin',`Tin trong kỳ <b>${r.ky.length}</b>`],['ngay','Tin chưa ghi ngày giải quyết <b>'+unMd.length+'</b>']].map(([k,n])=>`<button data-bx="${k}" aria-pressed="${B.xem===k}">${n}</button>`).join('')}</div>${!r.chot&&w.length?'<span class="day"></span><button class="phu" data-a="chotB01">Chốt số liệu</button>':''}</div>
  ${B.xem==='so'?bangSo(r):B.xem==='tin'?bangTin(r):bangNgay(unMd,r,thieuDau)}</div>${inB01(r,m)}`;
}
function bangSo(r){
  return `<p class="dem">Bấm vào số ở cột Tự tính để xem là những tin nào. Các dòng còn trống có thể gõ số vào; dòng nền xanh là công thức của biểu.</p><div class="bang"><table class="b1"><thead><tr><th>Mã dòng</th><th>Tiêu chí</th><th>Tự tính</th><th>Số liệu</th></tr></thead><tbody>${B01_DONG.map(([d,t,i,k])=>{
    const ct=B01_CT.includes(d), tay=kyB(B.thang)?.tay?.[d], td=r.tuDong[d]||0, id=r.nhom[d];
    return `<tr class="${ct?'ct':''} ${k&1?'dam2':''}"><td class="g" data-l="Mã dòng">${d}</td><td class="nd" style="--i:${i}">${esc(t)}</td><td class="g" data-l="Tự tính">${r.chot?'':id?.length?`<button class="ten" data-bd="${d}">${td}</button>`:ct?(r.so[d]||''):td||''}</td>
    <td class="g" data-l="Số liệu">${ct||r.chot?`<b>${r.so[d]||''}</b>`:`<input class="nho ${tay!=null?'tay':''}" type="number" min="0" step="1" data-bl="${d}" value="${r.so[d]||(tay===0&&td?0:'')}" aria-label="Dòng ${d}">${tay!=null&&tay!==td?`<button class="ve" data-bv="${d}" title="Trở về số tự tính (${td})" aria-label="Dòng ${d}: trở về số tự tính">↺</button>`:''}`}</td></tr>`; }).join('')}</tbody></table></div>`;
}
const VAO={dau:'Kỳ trước chuyển sang',moi:'Mới nhận',ph:'Phục hồi',nkcd:'Nơi khác chuyển đến',tach:'Tách ra từ tin khác'};
function bangTin(r){
  if(!r.ky.length) return `<div class="bang">${rong('Kỳ này chưa có tin báo nào.')}</div>`;
  const tt={dau:0,moi:1,nkcd:2,tach:3,ph:4};
  return `<p class="dem">Bổ sung thông tin để phần mềm xếp đúng dòng. Bấm vào nội dung tin để sửa đầy đủ.${r.chot?' Kỳ này đã chốt nên sửa ở đây không làm đổi số liệu biểu.':''}</p><div class="bang"><table class="b1tin"><thead><tr><th>STT</th><th>Tin báo</th><th>Cơ quan thụ lý giải quyết</th><th>Nhóm tội phạm</th><th>Ngày VKS gia hạn</th><th>Kết quả</th><th>Ngày giải quyết</th></tr></thead><tbody>${[...r.ky].sort((a,b)=>tt[a.vao]-tt[b.vao]||a.t.ngay.localeCompare(b.t.ngay)).map(({t,vao,xong},i)=>{ const gh=Number(t.ghThang)||Number(t.ghNgay);
    return `<tr data-id="${t.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="sua">${esc(t.nd)}</button><small>${VAO[vao]}, nhận ${vn(t.ngay)}${t.thangTk===B.thang?`. Chưa có trong biểu tháng trước nên tính vào tháng này. <button class="lk" data-bm="">Trả về tháng trước</button>`:vao==='dau'&&!r.chot&&t.ngay>=thangTruoc(B.thang)+'-01'?` <button class="lk" data-bm="1">Tính là mới nhận tháng này</button>`:''}</small></td><td data-l="Cơ quan thụ lý giải quyết" class="${t.cqg?'':'thieu'}">${chonO('cqg',thamCQ(t),t.cqg)}</td><td data-l="Nhóm tội phạm" class="${!t.nhom&&!phanLoai(t.nd).toi.length?'thieu':''}">${chonO('nhom',nhomChon(t),t.nhom)}<small class="toi">${esc(tenToi(t.nd))||'Chưa nhận ra tội danh'}</small></td>
    <td class="g ${gh&&!t.ngayGh?'thieu':''}" data-l="Ngày VKS gia hạn">${gh?`<input class="ngayo" data-b="ngayGh" value="${vn(t.ngayGh)}" placeholder="ngày/tháng/năm" aria-label="Ngày VKS gia hạn">`:'–'}</td>
    <td data-l="Kết quả" class="${t.kq==='tdc'&&!t.lyDo?'thieu':''}">${t.kq?KQ[t.kq]+(xong?'':' (sau kỳ)'):'Đang giải quyết'}${t.kq==='tdc'?chonO('lyDo',{'':'Chưa ghi lý do',...LYDO_N},t.lyDo):''}</td><td class="g ${t.kq&&!t.ngayKq?'thieu':''}" data-l="Ngày giải quyết">${t.kq?`<input class="ngayo" data-b="ngayKq" value="${vn(t.ngayKq)}" placeholder="ngày/tháng/năm" aria-label="Ngày giải quyết">`:'–'}</td></tr>`; }).join('')}</tbody></table></div>`;
}
function bangNgay(a,r,thieu){
  if(!a.length) return `<div class="bang">${rong('Mọi tin đã giải quyết đều có ngày giải quyết.')}</div>`;
  return `<p class="dem">${thieu>0?`Tìm <b>${thieu}</b> tin được giải quyết từ ${vn(r.tu)} đến ${vn(r.den)} và ghi ngày giải quyết.`:'Các tin này được hiểu là đã giải quyết từ trước kỳ.'} Tin giải quyết trước ${vn(r.tu)} không cần ghi.</p><div class="bang"><table class="b1tin"><thead><tr><th>STT</th><th>Tin báo</th><th>Tiếp nhận</th><th>Kiểm sát viên</th><th>Kết quả</th><th>Ngày giải quyết</th></tr></thead><tbody>${a.slice(0,60).map((t,i)=>`<tr data-id="${t.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="sua">${esc(t.nd)}</button></td><td class="g" data-l="Tiếp nhận">${vn(t.ngay)}</td><td data-l="Kiểm sát viên">${esc(t.ksv)}</td><td data-l="Kết quả">${KQ[t.kq]}</td><td class="g" data-l="Ngày giải quyết"><input class="ngayo" data-b="ngayKq" value="" placeholder="ngày/tháng/năm" aria-label="Ngày giải quyết"></td></tr>`).join('')}</tbody></table></div>${a.length>60?`<p class="dem">Còn ${a.length-60} tin cũ hơn không hiện ở đây.</p>`:''}`;
}
/* bản in A4 dọc đúng bố cục biểu */
function inB01(r,m){
  const [y,mm,d]=todayISO().split('-'), td=tieuDeB01(m).split('\n').filter(Boolean);
  return `<div class="inb01"><div class="dau1"><p><b>VIỆN KIỂM SÁT NHÂN DÂN<br>${esc(D.donvi.replace(/^VKSND\s*/i,'').toUpperCase())}</b></p><p><b>Biểu số 01/2025</b><br>(Ban hành theo QĐ số 358<br>ngày 23/9/2025 của Viện<br>trưởng VKSNDTC)</p></div>
  <h2>${esc(td[0])}<br>${esc(td[1])}</h2><p class="ky1"><b>${esc(td[2])}<br>${esc(td[3])}</b></p><p>Thông tin đơn vị: ${esc(D.donvi)}</p>
  <table><thead><tr><th>Tiêu chí</th><th>Mã dòng</th><th>Số liệu</th></tr></thead><tbody>${B01_DONG.map(([n,t,i,k])=>`<tr class="${k&1?'d':''}${k&2?' n':''}"><td style="padding-left:${2+i*6}px">${esc(t)}</td><td>${n}</td><td>${r.so[n]||''}</td></tr>`).join('')}</tbody></table>
  <div class="ky2"><div><p>&nbsp;</p><b>NGƯỜI LẬP BIỂU</b><br><i>(Ký, ghi rõ họ tên)</i></div><div><p><i>........, ngày ${d} tháng ${mm} năm ${y}</i></p><b>VIỆN TRƯỞNG</b><br><i>(Ký, ghi rõ họ tên và đóng dấu)</i></div></div></div>`;
}
const suaB=(viec,fn,ten)=>doi(viec,()=>{ D.b01??={}; D.b01[B.thang]??={}; fn(D.b01[B.thang]); },ten);
const tinGoc=id=>{ for(const k of D.ky){ const t=k.ds.find(u=>u.id===id); if(t) return t; } };
async function napB01(file){
  let o; try{ o=docB01(await docWorkbook(await file.arrayBuffer())); }catch(e){ return bao('Không nạp được: '+(e.message||e)); }
  const loi=kiemQuyTac(o.so,null);
  hoi(`Nạp Biểu 01 ${tenThang(o.thang)}`,`Còn lại cuối kỳ: ${o.so[60]||0} tin. Tạm đình chỉ cuối kỳ: ${o.so[70]||0} tin. Số này sẽ là số kỳ trước của ${tenThang(thangSau(o.thang))}.${loi.length?` Biểu có ${loi.length} chỗ không khớp quy tắc, nên xem lại.`:''}${kyB(o.thang)?.so?' Bản đang lưu của tháng này sẽ được thay.':''}`,'Nạp số liệu',
   ()=>doi(`Đã nạp Biểu 01 ${tenThang(o.thang)}.`,()=>{ D.b01??={}; D.b01[o.thang]={...D.b01[o.thang],so:o.so,nhap:true,ngay:todayISO()}; B.thang=thangSau(o.thang); V.tab='b1'; B.xem='so'; }));
}
async function xuatB01(){ const r=tinhThang(B.thang); tai(await excelB01(r.so,B.thang,D.donvi,todayISO()),tenTep(`Biểu 01 tháng ${B.thang.slice(5)} năm ${B.thang.slice(0,4)}.xlsx`)); bao('Đã xuất Biểu 01 vào thư mục Tải xuống.'); }
function xemDong(d){
  const r=tinhThang(B.thang), a=(r.nhom[d]||[]).map(i=>timTdc(i)||(D.ks||[]).find(k=>k.id===i)).filter(Boolean);
  mo(`<form method="dialog">${dau(`Dòng ${d}: ${a.length} ${KSL[a[0]?.loai]?'mục':'tin'}`,esc(B01_DONG[d-1][1]))}<ol class="dstin">${a.map(t=>`<li>${esc(t.nd||KSL[t.loai]?.ten||'')}<small>${KSL[t.loai]?`Ngày ${vn(t.ngay)}${t.so?', số '+esc(t.so):''}${t.coquan?', '+esc(t.coquan):''}${t.sl>1?`, ${t.sl} văn bản`:''}`:`${t.cu?'Tạm đình chỉ':'Nhận'} ${vn(t.ngay)}, ${esc(t.ksv)}`}${t.kq?`, ${KQ[t.kq].toLowerCase()} ${vn(t.ngayKq)}`:''}</small></li>`).join('')}</ol><footer><span></span><button type="button" class="phu" data-a="dong">Đóng</button></footer></form>`,()=>{});
}
function sotB01(){
  const a=B.sot.map(tinGoc), m=B.thang;
  mo(`<form method="dialog">${dau(`${a.length} tin chưa có trong biểu ${tenThang(thangTruoc(m))}`,'Đây là các tin nhận sau cùng của tháng trước. Nếu đúng là chưa báo cáo thì tính vào mục mới nhận của tháng này, ngày tiếp nhận và thời hạn giữ nguyên.')}<div>${a.map(t=>`<label class="tich"><input type="checkbox" name="t_${t.id}" checked> <span>${esc(t.nd)} (nhận ${vn(t.ngay)})</span></label>`).join('')}</div><p>Nếu tin bị sót là tin khác, đóng cửa sổ này rồi chọn ở mục Tin trong kỳ.</p>${chan('Tính vào '+tenThang(m))}</form>`,
  fd=>{ const c=a.filter(t=>fd['t_'+t.id]); if(!c.length) return 'Chưa chọn tin nào.'; doi(`Đã tính ${c.length} tin vào ${tenThang(m)}.`,()=>{ for(const t of c) tinGoc(t.id).thangTk=m; }); });
}
/* ghi kết quả vào tháng đã chốt mà biểu tháng đó còn coi là chưa giải quyết: hỏi tính vào tháng nào */
function hoiKq(id){
  const t=tinGoc(id), mk=t?.ngayKq?.slice(0,7); if(!mk||t.kqTk||!kyB(mk)?.so) return;
  const m=thangSau(mk); if(kyB(m)?.so) return; const r=tinhThang(m); if((r.B[60]||0)<=r.dau) return;
  mo(`<form method="dialog">${dau(`Biểu ${tenThang(mk)} đã chốt`,`Tin này giải quyết ngày ${vn(t.ngayKq)}. Biểu ${tenThang(mk)} đã tính tin này là đã giải quyết chưa?`)}<footer><span></span><button type="button" class="phu" data-a="dong">Đã tính rồi</button><button class="chinh">Chưa, tính vào ${tenThang(m)}</button></footer></form>`,
  ()=>doi(`Đã tính kết quả vào ${tenThang(m)}.`,()=>{ tinGoc(id).kqTk=m; }));
}
function bamB(d,b){
  if('bm' in d){ const id=tin2(b); doi(d.bm?`Đã tính vào mục mới nhận ${tenThang(B.thang)}.`:'Đã trả về tháng trước.',()=>{ tinGoc(id).thangTk=d.bm?B.thang:''; }); return true; }
  if('bt' in d){ B.thang=d.bt<0?thangTruoc(B.thang):thangSau(B.thang); veB01(); }
  else if('bx' in d){ B.xem=d.bx; veB01(); }
  else if('bd' in d) xemDong(+d.bd);
  else if('bv' in d) suaB(null,x=>{ delete x.tay?.[d.bv]; },`trả dòng ${d.bv} về số tự tính`);
  else return false; return true;
}
function doiB(e,d){
  if(d.bl){ const n=e.value===''?null:Math.max(0,Math.trunc(+e.value)); suaB(null,x=>{ x.tay??={}; const td=tinhThang(B.thang).tuDong[d.bl]||0; if(n==null&&!td||n===td) delete x.tay[d.bl]; else x.tay[d.bl]=n??0; },`sửa dòng ${d.bl} Biểu 01`); $(`[data-bl="${+d.bl+1}"]`)?.focus(); }
  else if(d.b&&V.tab==='td'){ doi(null,()=>{ timTdc(tin2(e))[d.b]=e.value; },'sửa lý do tạm đình chỉ'); }
  else if(d.b){ const id=tin2(e); let v=e.type==='checkbox'?e.checked:e.value, n=v;
    if(d.b==='ngayKq'||d.b==='ngayGh'){ n=v.trim()?parseDate(v):''; const t=tinGoc(id); if(n===null||n&&n<t.ngay||n>todayISO()){ veB01(); return bao(n===null?'Ngày chưa đúng. Nhập theo dạng ngày/tháng/năm.':n<t.ngay?'Ngày này đang trước ngày tiếp nhận.':'Ngày này đang sau hôm nay.'),true; } }
    doi(null,()=>{ const t=tinGoc(id); t[d.b]=n; if(d.b==='ngayKq') t.kqTk=''; },'bổ sung thông tin Biểu 01'); if(d.b==='ngayKq'&&n) hoiKq(id); }
  else return false; return true;
}
const tin2=el=>el.closest('[data-id]').dataset.id;
