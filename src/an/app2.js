/* ---- biểu thống kê ---- */
const DSB=[['02','Biểu 02 – Khởi tố, điều tra, truy tố'],['03','Biểu 03 – Xét xử sơ thẩm'],['04','Biểu 04 – Kết quả xét xử đối với bị cáo'],['10','Biểu 10 – Điều tra, truy tố, xét xử theo điều luật'],['13','Biểu 13 – Người dưới 18 tuổi phạm tội'],['13.2','Biểu 13.2 – Xử lý chuyển hướng'],['14','Biểu 14 – Người dưới 18 tuổi là bị hại']];
const TENB={'02':'THỐNG KÊ KẾT QUẢ CÔNG TỐ VÀ KIỂM SÁT VIỆC KHỞI TỐ, ĐIỀU TRA, TRUY TỐ CÁC VỤ ÁN HÌNH SỰ','03':'THỐNG KÊ KẾT QUẢ CÔNG TỐ VÀ KIỂM SÁT XÉT XỬ SƠ THẨM CÁC VỤ ÁN HÌNH SỰ'};
const cuoiThang=m=>addDays(edate(m+'-01',1),-1);
const kyHt=()=>V0.kieu==='thang'?{tu:V0.thang+'-01',den:cuoiThang(V0.thang),ten:`Tháng ${+V0.thang.slice(5)}/${V0.thang.slice(0,4)}`}:{tu:V0.tu,den:V0.den,ten:`Từ ${vn(V0.tu)} đến ${vn(V0.den)}`};
const khoaKy=k=>k.tu+'_'+k.den;
function soLieuDong(b,R){
  const L=b==='02'?lapB02(R):lapB03(R), tu=TU(b), tay=D.tay[b]?.[khoaKy(R)]||{}, ds=DONG[b], o={};
  ds.forEach((_,i)=>{ const n=i+1; o[n]={tu:tu.has(n),auto:tu.has(n)?(L[n]||0):null,tay:tay[n]}; o[n].v=o[n].tay??o[n].auto; });
  return o;
}
function canBoSung(R){
  const s=new Set(); for(const g of ['DT','TT','XX']) for(const L of [R[g].dong,R[g].cu,R[g].hc,R[g].tdc]) L.forEach(d=>s.add(d.V));
  const o=[]; for(const V of s){ const m=[]; if(!V.dieu) m.push('điều luật'); if(!V.ltp) m.push('loại tội phạm'); const ns=V.bc.filter(b=>!b.ns).length; if(ns) m.push(`ngày sinh của ${ns} bị can`); if(!V.ngayPt) m.push('ngày phạm tội'); if(m.length) o.push({V,m}); }
  return o;
}
function veBieu(){
  const k=kyHt(), b=V0.bieu, coKy=k.tu&&k.den&&k.tu<=k.den;
  const thanh=`<div class="thanh khongin"><select data-f="bieu" aria-label="Biểu">${DSB.map(([x,t])=>`<option value="${x}" ${x===b?'selected':''}>${t}</option>`).join('')}</select>
   <select data-f="kieu" aria-label="Kỳ thống kê"><option value="thang" ${V0.kieu==='thang'?'selected':''}>Theo tháng</option><option value="khoang" ${V0.kieu==='khoang'?'selected':''}>Từ ngày đến ngày</option></select>
   ${V0.kieu==='thang'?`<label class="kc">Tháng <input type="month" data-f="thang" value="${V0.thang}"></label>`:`<label class="kc">Từ <input type="date" data-f="tu" value="${V0.tu}"></label><label class="kc">đến <input type="date" data-f="den" value="${V0.den}"></label>`}
   <span class="day"></span>${['02','03'].includes(b)?`<label class="tich"><input type="checkbox" data-f="chiCo" ${V0.chiCo?'checked':''}> Chỉ hiện dòng có số liệu</label>`:''}<button class="phu" data-a="in">In biểu</button><button class="chinh" data-a="xuatBieu" ${coKy?'':'disabled'}>Xuất Excel</button></div>`;
  if(!coKy){ $('#anMan').innerHTML=thanh+'<div class="rong">Chọn kỳ thống kê.</div>'; return; }
  const R=tinhKy(D.vu,k.tu,k.den), thieu=canBoSung(R);
  const dauIn=`<div class="inbieu"><div class="dau1"><p>VIỆN KIỂM SÁT NHÂN DÂN<br><b>${esc(DV().replace(/^VKSND\s*/i,'').toUpperCase())}</b></p><p>Biểu ${b}<br>(QĐ 358)</p></div><h2>${esc(TENB[b]||MAU[b].ten)}</h2><p class="ky1">${esc(k.ten)} (từ ${vn(k.tu)} đến ${vn(k.den)})</p></div>`;
  const vl=thieu.length?`<details class="vl khongin"><summary><b>${thieu.length} vụ án thiếu thông tin</b>, số liệu theo tuổi, loại tội phạm, điều luật có thể chưa đủ</summary><ul>${thieu.map(x=>`<li data-vu="${x.V.id}"><span>${esc(x.V.ten)}: thiếu ${x.m.join(', ')}</span><button class="phu nho2" data-a="suaVu2">Bổ sung</button></li>`).join('')}</ul></details>`:'';
  if(['02','03'].includes(b)){
    const o=soLieuDong(b,R), L=Object.fromEntries(Object.entries(o).map(([n,x])=>[n,x.v])), sai=kiemRang(b,L), suaTay=Object.values(o).filter(x=>x.tu&&x.tay!=null).length;
    const tieuDe=t=>/^(\d\.|\d\.\d|I{1,3}\.|2\.2)/.test(t);
    $('#anMan').innerHTML=thanh+vl+(sai.length?`<div class="vl khongin"><b>Số liệu chưa cân đối</b><ul>${sai.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'')
    +`<p class="nhac2 khongin">Ô nền xanh do phần mềm tự tính từ sổ; ô trắng nhập tay. Sửa ô tự tính thì số nhập tay được dùng${suaTay?` (đang có ${suaTay} ô sửa tay, <button class="lk" data-a="boTay">trả lại số tự tính</button>)`:''}.</p>${dauIn}
    <div class="bang"><table class="b1"><thead><tr><th>Mã dòng</th><th>Tiêu chí</th><th>Số liệu</th></tr></thead><tbody>
    ${DONG[b].map((t,i)=>{ const n=i+1, x=o[n]; if(V0.chiCo&&!x.v&&!tieuDe(t)) return ''; return `<tr class="${tieuDe(t)?'dam2':''} ${x.tu?'ct':''}"><td class="g">${n}</td><td class="nd">${esc(t)}</td><td class="g"><input class="nho ${x.tu&&x.tay!=null?'tay':''}" data-dong="${n}" inputmode="numeric" value="${x.v??''}" ${x.tu?`title="Tự tính: ${x.auto}"`:''} aria-label="Dòng ${n}"></td></tr>`; }).join('')}</tbody></table></div>`;
  } else {
    const t=bangTheoDieu(b,R,D.vu), m=traiMau(MAU[b]), hang=[...Array(m.H)].map(()=>[]);
    m.o.forEach(([h,c,rs,cs,ten])=>hang[h].push(`<th rowspan="${rs}" colspan="${cs}">${esc(ten)}</th>`));
    $('#anMan').innerHTML=thanh+vl+dauIn+`<div class="bang cuon"><table class="bd"><thead>${hang.map(r=>`<tr>${r.join('')}</tr>`).join('')}<tr class="so0">${['1','2',...m.ma.map((_,i)=>i+3)].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>
    ${t.hang.map(h=>`<tr><td class="g">${esc(h.dieu)}</td><td class="nd">${esc(h.ten)}</td>${t.ma.map(c=>`<td class="g">${h.o[c]||''}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${t.ma.length+2}"><div class="rong">Kỳ này chưa có số liệu.</div></td></tr>`}</tbody>
    ${t.hang.length?`<tfoot><tr><td></td><td class="nd">Tổng cộng</td>${t.ma.map(c=>`<td class="g">${t.tong[c]||''}</td>`).join('')}</tr></tfoot>`:''}</table></div>`;
  }
}

/* ---- Excel ---- */
const XE=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* sheets: [{ten, rows:[[ô]], merge:['A1:C1'], cot:[độ rộng], dong:số hàng cố định, ngang}] ; ô: giá trị hoặc {v, s}
   kiểu: 0 thường, 1 đầu bảng, 2 chữ có viền, 3 số có viền, 4 tiêu đề, 5 nghiêng giữa, 6 chữ đậm có viền, 7 ngày có viền, 8 số đậm có viền, 9 đậm giữa không viền */
function taoXlsx(sheets){
  const sh=sheets.map(S=>{ const rows=S.rows.map((r,i)=>`<row r="${i+1}">${r.map((c,j)=>{ if(c==null||c==='') return ''; const o=typeof c==='object'?c:{v:c}, ref=colName(j+1)+(i+1), s=o.s??(typeof o.v==='number'?3:2);
      if(o.v===''||o.v==null) return `<c r="${ref}" s="${s}"/>`; return typeof o.v==='number'?`<c r="${ref}" s="${s}"><v>${o.v}</v></c>`:`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${XE(o.v)}</t></is></c>`; }).join('')}</row>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0">${S.dong?`<pane ySplit="${S.dong}" topLeftCell="A${S.dong+1}" activePane="bottomLeft" state="frozen"/>`:''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${S.cot?`<cols>${S.cot.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`:''}<sheetData>${rows}</sheetData>${S.merge?.length?`<mergeCells count="${S.merge.length}">${S.merge.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}<pageMargins left="0.5" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${S.ngang?'landscape':'portrait'}" fitToHeight="0"/></worksheet>`; });
  const bd='<border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>';
  const al=(h,w=1)=>`<alignment horizontal="${h}" vertical="center" wrapText="${w}"/>`, xf=(nf,fo,fi,b,a)=>`<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${a}</xf>`;
  const font=x=>`<font>${x}<sz val="12"/><name val="Times New Roman"/><family val="1"/></font>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="4">${font('')}${font('<b/>')}${font('<i/>')}<font><b/><sz val="13"/><name val="Times New Roman"/><family val="1"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE8E2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">${xf(0,0,0,0,al('left',0))}${xf(0,1,2,1,al('center'))}${xf(0,0,0,1,al('left'))}${xf(0,0,0,1,al('center'))}${xf(0,3,0,0,al('center'))}${xf(0,2,0,0,al('center'))}${xf(0,1,0,1,al('left'))}${xf(164,0,0,1,al('center'))}${xf(0,1,0,1,al('center'))}${xf(0,1,0,0,al('center'))}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const f={'[Content_Types].xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sh.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((S,i)=>`<sheet name="${XE(S.ten.slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sh.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sh.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml':styles};
  sh.forEach((x,i)=>f[`xl/worksheets/sheet${i+1}.xml`]=x);
  return Zip.write(f);
}
const tai=(blob,ten)=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=ten; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); };
const tenTep=s=>s.replace(/[\/\\:*?"<>|#&']/g,'-');
function xuatBieu(){
  const k=kyHt(), b=V0.bieu, R=tinhKy(D.vu,k.tu,k.den), dv=DV().replace(/^VKSND\s*/i,'').toUpperCase();
  let S;
  if(['02','03'].includes(b)){ const o=soLieuDong(b,R);
    S={ten:'Biểu '+b,cot:[90,10,12],dong:6,merge:['A3:C3','A4:C4'],rows:[[{v:'VIỆN KIỂM SÁT NHÂN DÂN',s:9},'',{v:'Biểu '+b+' (QĐ 358)',s:9}],[{v:dv,s:9}],[{v:TENB[b],s:4}],[{v:`${k.ten} (từ ${vn(k.tu)} đến ${vn(k.den)})`,s:5}],[],[{v:'Tiêu chí',s:1},{v:'Mã dòng',s:1},{v:'Số liệu',s:1}],...DONG[b].map((t,i)=>[{v:t,s:/^(\d\.|I{1,3}\.)/.test(t)?6:2},{v:i+1,s:3},{v:o[i+1].v??'',s:3}])]}; }
  else { const t=bangTheoDieu(b,R,D.vu), m=traiMau(MAU[b]), n=m.ma.length+2, h0=5, rows=[[{v:'VIỆN KIỂM SÁT NHÂN DÂN',s:9}],[{v:dv,s:9}],[{v:MAU[b].ten,s:4}],[{v:`${k.ten} (từ ${vn(k.tu)} đến ${vn(k.den)})`,s:5}],[]], merge=[`A3:${colName(n)}3`,`A4:${colName(n)}4`];
    for(let i=0;i<m.H;i++) rows.push(Array(n).fill({v:'',s:1}));
    for(const [h,c,rs,cs,ten] of m.o){ rows[h0+h][c]={v:ten,s:1}; if(rs>1||cs>1) merge.push(`${colName(c+1)}${h0+h+1}:${colName(c+cs)}${h0+h+rs}`); }
    rows.push([...Array(n)].map((_,i)=>({v:i+1,s:1})));
    t.hang.forEach(x=>rows.push([{v:x.dieu,s:3},{v:x.ten,s:2},...t.ma.map(c=>({v:x.o[c]||'',s:3}))]));
    rows.push([{v:'',s:8},{v:'Tổng cộng',s:6},...t.ma.map(c=>({v:t.tong[c]||'',s:8}))]);
    S={ten:'Biểu '+b,cot:[9,32,...t.ma.map(()=>9)],dong:h0+m.H+1,merge,rows,ngang:true}; }
  tai(taoXlsx([S]),tenTep(`Biểu ${b} ${k.ten.replace('/','-')}.xlsx`));
}
function xuatSo(){
  const a=tinhAll(), r1=[['STT','Tên vụ án','Điều luật','Tội danh','Loại tội phạm','Ngày khởi tố','Số QĐ khởi tố','Ngày phạm tội','Cơ quan điều tra','Kiểm sát viên','Giai đoạn','Tình trạng','Hết hạn','Số bị can'].map(v=>({v,s:1}))], r2=[['STT','Vụ án','Họ tên','Ngày sinh','Giới tính','Điều luật','Giai đoạn','Tình trạng','Tạm giam','Người bào chữa'].map(v=>({v,s:1}))], r3=[['Vụ án','Ngày','Việc','Số quyết định','Căn cứ, lý do','Ghi chú'].map(v=>({v,s:1}))];
  const d=s=>s?{v:iso2serial(s),s:7}:{v:'',s:3};
  a.forEach(({V,r},i)=>{ r1.push([{v:i+1,s:3},V.ten,V.dieu||'',V.toi||'',LTP[V.ltp]||'',d(V.ngayKt),V.soKt||'',d(V.ngayPt),V.cqdt||'',V.ksv||'',r.v?GD[r.v.st]:'',r.v?TTB[r.v.tt]:'',d(tinhHanVu(V,r)),{v:V.bc.length,s:3}]);
    V.bc.forEach(b=>r2.push([{v:r2.length,s:3},V.ten,b.ten,/^\d{4}$/.test(b.ns||'')?b.ns:d(b.ns),b.gt==='nu'?'Nữ':'Nam',b.dieu||V.dieu||'',r.b[b.id]?GD[r.b[b.id].st]:'',r.b[b.id]?TTB[r.b[b.id].tt]:'',b.tg?'x':'',{ls:'Luật sư',bcv:'Bào chữa viên nhân dân',tgv:'Trợ giúp viên pháp lý'}[b.bchua]||'']));
    V.sk.forEach((s,j)=>r3.push([V.ten,d(s.ngay),j?tenSk(s.loai,r.dong.find(x=>x.sk===s)?.st||s.st):tenDau(s),s.so||'',DCC[s.can]?.[0]||TDL[s.lyDo]?.[0]||TRL[s.lyDo]?.[0]||'',s.ghichu||''])); });
  tai(taoXlsx([{ten:'Vụ án',rows:r1,dong:1,cot:[6,50,9,30,16,12,14,12,26,20,11,16,12,9],ngang:true},{ten:'Bị can',rows:r2,dong:1,cot:[6,50,24,12,9,9,11,16,9,22],ngang:true},{ten:'Diễn biến',rows:r3,dong:1,cot:[50,12,36,16,40,30],ngang:true}]),tenTep(`Sổ thụ lý án hình sự ${vn(todayISO()).replace(/\//g,'-')}.xlsx`));
}

/* ---- dữ liệu, cài đặt, liên kết tin báo ---- */
function veCd(){
  lay(); const c=D.caidat, nLk=D.vu.filter(V=>V.tin).length, nCho=tinCho().length;
  $('#anMan').innerHTML=`<div class="hai">
  <section class="the2"><h2>Liên kết với tin báo</h2><p>Tin báo ghi kết quả Khởi tố, có ngày giải quyết từ ngày dưới đây trở đi, tự chuyển sang sổ án ở giai đoạn Điều tra. Hạn điều tra tính từ ngày giải quyết (ngày khởi tố) của tin báo. Sau đó bổ sung bị can và loại tội phạm cho vụ án.</p>
  <div class="dong"><label>Tự chuyển tin báo khởi tố từ ngày<input data-tungay value="${vn(D.tuNgay)}" placeholder="dd/mm/yyyy"></label></div>
  <p>Đang có <b>${nLk}</b> vụ án chuyển từ tin báo. ${nCho?`<b>${nCho}</b> tin báo đã khởi tố chưa có trong sổ án. <button class="lk" data-a="tinCho">Xem và đưa vào sổ</button>`:'Mọi tin báo đã khởi tố đều có trong sổ án.'}</p></section>
  <section class="the2"><h2>Cách tính thời hạn</h2><ul class="cach"><li>Điều tra: ít nghiêm trọng 2 tháng, nghiêm trọng 3 tháng, rất và đặc biệt nghiêm trọng 4 tháng, tính từ ngày khởi tố vụ án. Phục hồi điều tra 2 hoặc 3 tháng; điều tra bổ sung 2 tháng khi Viện kiểm sát trả, 1 tháng khi Tòa án trả.</li><li>Truy tố: 20 ngày (ít nghiêm trọng, nghiêm trọng), 30 ngày (rất và đặc biệt nghiêm trọng), tính từ ngày nhận hồ sơ.</li><li>Chuẩn bị xét xử: 30 ngày, 45 ngày, 2 tháng, 3 tháng; nhận lại hồ sơ sau điều tra bổ sung thì 15 ngày.</li><li>Thời hạn tháng hết vào ngày trùng của tháng cuối, thời hạn ngày không tính ngày bắt đầu. Hạn rơi vào ngày nghỉ thì dời sang ngày làm việc tiếp theo. Gia hạn bắt đầu từ ngày liền sau ngày hết hạn.</li><li>Các mức trên theo Điều 172, 174, 240, 277 BLTTHS 2015 và giữ nguyên ở Điều 189, 191, 257, 294 BLTTHS 2026.</li></ul>
  <div class="dong"><label>Báo đỏ khi còn (ngày)<input type="number" min="0" data-cd="canhbao" value="${c.canhbao}"></label></div></section>
  <section class="the2"><h2>Xuất, sao lưu</h2><p>Sổ án lưu chung với sổ tin báo. Sao lưu, khôi phục, đồng bộ tài khoản Google, tên đơn vị và ngày nghỉ lễ nằm ở mục Dữ liệu và cài đặt của phần Tin báo, dùng chung cho cả hai sổ.</p><div class="nutn"><button class="chinh" data-a="xuatSo">Xuất sổ án ra Excel</button></div><p>Kiểm sát viên đã nhập: ${D.ksv.map(esc).join(', ')||'chưa có'}.</p></section>
  </div>`;
}
const timTin=id=>G.tin().find(t=>t.id===id);
const tinCho=()=>{ lay(); const co=new Set(D.vu.map(V=>V.tin).filter(Boolean)); return G.tin().filter(t=>t.kq==='kt'&&!co.has(t.id)); };
function vuTuTin(t){ const p=G.phanLoai(t.nd).toi[0], ten=gon(t.nd);
  return {tin:t.id,ten:ten.length>220?ten.slice(0,220).replace(/\s+\S*$/,'')+'…':ten,dieu:p?String(p.dieu):'',toi:p?p.ten:'',ltp:'',ksv:t.ksv&&!/^Không phân công$/i.test(t.ksv)?t.ksv:'',soKt:t.soQd||'',ngayKt:t.ngayKq||'',bh:[]}; }
/* đưa tin báo khởi tố sang sổ án; gỡ vụ án tự tạo nếu tin báo không còn khởi tố và vụ án chưa được sửa */
let _vuaTao=0;
function khopTin(){
  if(G.chiXem()) return 0; lay(); D.tuNgay??=todayISO().slice(0,8)+'01';
  const kt=new Map(G.tin().filter(t=>t.kq==='kt').map(t=>[t.id,t])); let tao=0;
  for(const V of [...D.vu]) if(V.tin){ const t=kt.get(V.tin), tho=V.tuTin&&!V.daSua&&V.sk.length===1&&!V.bc.length;
    if(!t){ if(tho) D.vu.splice(D.vu.indexOf(V),1); else V.tinMat=true; continue; }
    delete V.tinMat;
    if(V.tuTin&&V.sk.length===1&&V.sk[0].loai==='M'){ const n=t.ngayKq||t.ngay; V.sk[0].ngay=n; V.ngayKt=n; if(!V.daSua) V.soKt=t.soQd||''; } }
  const co=new Set(D.vu.map(V=>V.tin).filter(Boolean));
  for(const t of kt.values()){ const n=t.ngayKq||t.ngay; if(!n||n<D.tuNgay||D.bo.includes(t.id)||co.has(t.id)) continue;
    D.vu.push({...vuTuTin(t),id:uid(),tuTin:true,ngayKt:n,bc:[],sk:[{id:uid(),ngay:n,loai:'M',st:'DT',tt:'dang'}]}); tao++; }
  _vuaTao+=tao; return tao;
}
function moTinCho(){
  const ds=tinCho().sort((a,b)=>(b.ngayKq||b.ngay).localeCompare(a.ngayKq||a.ngay));
  if(!ds.length){ if(H.open) dong(); return bao('Mọi tin báo đã khởi tố đều có trong sổ án.'); }
  mo(`<form method="dialog" class="rong2">${dau('Tin báo đã khởi tố chưa có trong sổ án',`Gồm tin báo khởi tố trước ngày ${vn(D.tuNgay)} và tin báo có vụ án đã bị xóa khỏi sổ án. Vụ án nay đang ở giai đoạn sau thì khi đưa vào sổ, chọn cách thụ lý “Đang có từ trước khi dùng phần mềm” và đúng giai đoạn.`)}
  <ul class="dstin cho2">${ds.map(t=>`<li data-tin="${t.id}"><div><b>${vn(t.ngayKq||t.ngay)}</b> ${esc(t.nd.slice(0,150))}${t.nd.length>150?'…':''}<small>${esc(t.ksv||'')}${t.soQd?' · QĐ '+esc(t.soQd):''}${D.bo.includes(t.id)?' · đã bỏ qua':''}</small></div><span class="nutd"><button type="button" class="phu nho2" data-a="duaVao">Đưa vào sổ</button>${D.bo.includes(t.id)?'':'<button type="button" class="phu nho2" data-a="boQua">Bỏ qua</button>'}</span></li>`).join('')}</ul>
  ${chan('',ds.some(t=>!D.bo.includes(t.id))?'<button type="button" class="phu" data-a="boQuaHet">Bỏ qua tất cả</button>':'')}</form>`,()=>{});
}
function nhanTin(id){ lay(); const V=D.vu.find(V=>V.tin===id);
  if(!V) return `<small class="an1">${D.bo.includes(id)?'Đã bỏ qua, không đưa sang sổ án':'Chưa có trong sổ án'}</small>`;
  const r=chayVu(V); return `<small class="an1"><button class="lk" data-a="sangVu" data-tin="${id}">Sổ án: ${r.v?esc(GD[r.v.st]+', '+TTB[r.v.tt].toLowerCase()):'xem vụ án'}</button></small>`; }
function moVuTin(id){ lay(); const V=D.vu.find(V=>V.tin===id); if(!V) return; const r=chayVu(V); V0.tab=r.v?.tt==='dang'?r.v.st:r.v?.tt==='tdc'?'TDC':'XONG'; V0.q=''; V0.loc=''; ve(); moTimVu(V); }
function hoi(tieu,noi,nut,fn){ mo(`<form method="dialog">${dau(tieu,noi)}${chan(nut)}</form>`,()=>{ setTimeout(fn); }); $('.chinh',H).classList.add('nguy'); }
function chonTep(accept,fn){ const i=$('#anTep'); i.accept=accept; i.value=''; i.onchange=()=>i.files[0]&&fn(i.files[0]); i.click(); }

/* ---- sự kiện ---- */
const vuCuaNut=e=>timVu(e.closest('[data-vu]')?.dataset.vu||H.dataset.vu);
const A={
  them:()=>formVu(null,true), xem:e=>moTimVu(vuCuaNut(e)), xuly:e=>formXuLy(vuCuaNut(e)), xuly2:()=>{ const V=timVu(H.dataset.vu); dong(); formXuLy(V); },
  ph:e=>formXuLy(vuCuaNut(e),'PH'), dct:e=>formXuLy(vuCuaNut(e),'DCT'),
  suaVu:()=>{ const V=timVu(H.dataset.vu); dong(); formVu(V,false); }, suaVu2:e=>formVu(vuCuaNut(e),false),
  xoaVu:()=>{ const V=timVu(H.dataset.vu); dong(); hoi('Xóa vụ án',`“${esc(V.ten)}” và toàn bộ diễn biến sẽ bị xóa khỏi sổ.${V.tin?' Tin báo nguồn sẽ không tự chuyển sang lại; muốn đưa lại thì dùng mục tin báo chờ ở tab Điều tra.':''}`,'Xóa vụ án',()=>doi('Đã xóa vụ án.',()=>{ D.vu=D.vu.filter(x=>x!==V); if(V.tin&&!D.bo.includes(V.tin)) D.bo.push(V.tin); })); },
  xoaSk:()=>{ const V=timVu(H.dataset.vu), s=V.sk.at(-1);
    if(s.tach){ const M=timVu(s.vuMoi); if(M&&M.sk.length>1) return bao('Vụ án tách ra đã có diễn biến mới, hãy xóa các việc đó trước.'); }
    if(s.loai==='NHAP'){ const T=timVu(s.den); if(T&&T.sk.at(-1).id!==s.nhan) return bao('Vụ án nhận nhập đã có diễn biến mới, hãy xóa các việc đó trước.'); }
    dong(); doi(`Đã xóa: ${tenSk(s.loai,'')}.`,()=>{ V.sk.pop(); V.bc=V.bc.filter(b=>b.sk!==s.id); if(s.tach) D.vu=D.vu.filter(x=>x.id!==s.vuMoi); if(s.loai==='NHAP'){ const T=timVu(s.den); if(T){ T.sk=T.sk.filter(x=>x.id!==s.nhan); T.bc=T.bc.filter(b=>b.sk!==s.nhan); } } }); },
  themBc:()=>{ const c=$('#dsBc',H); c.insertAdjacentHTML('beforeend',khoiBc({},c.children.length)); $('.bcb:last-child [data-k=ten]',c).focus(); },
  themBh:()=>{ const c=$('#dsBh',H); c.insertAdjacentHTML('beforeend',khoiBh({},c.children.length)); },
  boBc:e=>{ const f=e.closest('.bcb'); if(f.dataset.id&&chayVu(timVu(H.dataset.vu)||{bc:[],sk:[]}).dong.some(d=>d.bc.includes(f.dataset.id)&&d.sk.loai!=='KTBC'&&d.sk!==timVu(H.dataset.vu).sk[0])&&!confirm('Bị can này đã có quyết định trong diễn biến. Vẫn bỏ?')) return; f.remove(); },
  boBh:e=>e.closest('.bhb').remove(),
  dong, undo:hoantac, redo:lamlai, in:()=>print(), xuatBieu, xuatSo, tinCho:moTinCho,
  duaVao:e=>{ const t=timTin(e.closest('[data-tin]').dataset.tin); dong(); formVu({...vuTuTin(t),bc:[{}],sk:[],_loai:'TON',_ngay:todayISO().slice(0,8)+'01'},true); },
  boQua:e=>{ const id=e.closest('[data-tin]').dataset.tin; doi('Đã bỏ qua tin báo.',()=>{ if(!D.bo.includes(id)) D.bo.push(id); }); moTinCho(); },
  boQuaHet:()=>{ const ids=tinCho().map(t=>t.id); doi(`Đã bỏ qua ${ids.length} tin báo.`,()=>{ for(const id of ids) if(!D.bo.includes(id)) D.bo.push(id); }); dong(); },
  boTay:()=>{ const k=khoaKy(kyHt()); doi('Đã trả lại số tự tính.',()=>{ const t=D.tay[V0.bieu]?.[k]; if(t) for(const n of Object.keys(t)) if(TU(V0.bieu).has(+n)) delete t[n]; }); },
  lich:e=>{ const i=e.nextElementSibling; i.value=parseDate(e.previousElementSibling.value)||todayISO(); try{ i.showPicker(); }catch(_){ i.focus(); } }
};
document.addEventListener('click',ev=>{ if(!G.trongAn(ev.target)) return; lay();
  const b=ev.target.closest('button'); if(!b) return; const d=b.dataset;
  if(d.a) return A[d.a]?.(b);
  if(d.tab){ V0.tab=d.tab; V0.loc=''; ve(); scrollTo(0,0); }
  else if('loc' in d){ V0.loc=d.loc; ve(); }
});
document.addEventListener('input',ev=>{ const e=ev.target; if(!G.trongAn(e)) return; lay();
  if(e.dataset.f==='q'){ V0.q=e.value; const p=$('#anMan').scrollTop; ve(); const i=$('[data-f=q]'); i.focus(); i.setSelectionRange(e.value.length,e.value.length); return; }
  if(!H.contains(e)) return;
  if(e.type==='date'){ e.parentNode.firstElementChild.value=vn(e.value); }
  if(e.name==='loai'&&e.type==='radio'||e.name==='can'||e.dataset.k==='hp') doiSk();
  if(e.dataset.doi==='vao') doiVao();
  if(e.name==='dieu'&&!e.dataset.k){ const t=TOIDANH.find(x=>String(x[1])===e.value.trim()); const o=$('[name=toi]',H); if(t&&!o.value) o.value=t[2]; }
  if(e.name==='toi'){ const t=TOIDANH.find(x=>x[2]===e.value); const o=$('[name=dieu]',H); if(t&&!o.value) o.value=t[1]; }
});
document.addEventListener('change',ev=>{ const e=ev.target, d=e.dataset; if(!G.trongAn(e)||H.contains(e)) return; lay();
  if(d.f&&d.f!=='q'){ V0[d.f]=e.type==='checkbox'?e.checked:e.value; ve(); }
  else if(d.dong){ const n=+d.dong, k=khoaKy(kyHt()), v=e.value.trim()===''?null:Math.max(0,Math.trunc(+e.value||0)), tu=TU(V0.bieu).has(n), auto=tu?soLieuDong(V0.bieu,tinhKy(D.vu,kyHt().tu,kyHt().den))[n].auto:null;
    doi(null,()=>{ const t=((D.tay[V0.bieu]??={})[k]??={}); if(v==null||tu&&v===auto) delete t[n]; else t[n]=v; },`sửa dòng ${n} Biểu ${V0.bieu}`); }
  else if(d.cd) doi('Đã lưu cài đặt.',()=>{ D.caidat[d.cd]=Math.max(0,Math.trunc(+e.value||0)); });
  else if('tungay' in d){ const v=parseDate(e.value); if(!v) return bao('Ngày chưa đúng, nhập theo dạng ngày/tháng/năm.'); doi(`Đã đổi: tin báo khởi tố từ ${vn(v)} tự chuyển sang sổ án.`,()=>{ D.tuNgay=v; }); }
});
document.addEventListener('submit',ev=>{ const f=ev.target; if(!G.trongAn(f)) return; ev.preventDefault(); const ok=H._ok, D0=H._D; lay();
  if(D0&&D0!==D) return void($('.loi',H).textContent='Dữ liệu vừa được cập nhật từ máy khác. Hãy đóng hộp này và làm lại.');
  const loi=ok(Object.fromEntries(new FormData(f)),f); if(loi) $('.loi',H).textContent=loi; else if(H._ok===ok) dong();
});
H.addEventListener('click',e=>{ if(e.target===H&&!$('textarea,[name=loai]',H)) dong(); });
function khoiDong(){
  lay(); $('#dsToi').innerHTML=TOIDANH.map(t=>`<option value="${esc(t[2])}">`).join(''); $('#dsDieu').innerHTML=[...new Set(TOIDANH.map(t=>t[1]))].map(d=>`<option value="${d}">`).join('');
  $('#dsCq').innerHTML=['Cơ quan CSĐT Công an tỉnh Quảng Trị','Cơ quan An ninh điều tra Công an tỉnh Quảng Trị','Cơ quan điều tra Viện kiểm sát nhân dân tối cao'].map(k=>`<option value="${k}">`).join('');
}
const dsKsv=()=>{ const g=G.goc(), s=new Set([...(D.ksv||[]),...(g.ksv||[]).map(k=>k.ten||k)].filter(k=>k&&!/^Không phân công$/i.test(k))); $('#dsKsv').innerHTML=[...s].map(k=>`<option value="${esc(k)}">`).join(''); };
return {ve:()=>{ lay(); dsKsv(); ve(); }, khop:khopTin, vuaTao:()=>{ const n=_vuaTao; _vuaTao=0; return n; }, hoantac, lamlai, mo:()=>H.open, nhanTin, moVuTin, khoiDong, tinCho:()=>tinCho().length};
