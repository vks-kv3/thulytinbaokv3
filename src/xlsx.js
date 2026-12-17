/* ===== ĐỌC / GHI EXCEL (.xlsx) – tự viết, không dùng thư viện, không cần mạng ===== */
const Zip = (()=>{
  const T=new Uint32Array(256).map((_,n)=>{ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; return c>>>0; });
  const crc=b=>{ let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=T[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
  async function read(buf){
    const dv=new DataView(buf), u8=new Uint8Array(buf); let e=-1;
    for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--) if(dv.getUint32(i,true)===0x06054b50){ e=i; break; }
    if(e<0) throw Error('Đây không phải tệp Excel .xlsx.');
    const n=dv.getUint16(e+10,true); let p=dv.getUint32(e+16,true); const out={};
    for(let i=0;i<n;i++){
      const method=dv.getUint16(p+10,true), cs=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), off=dv.getUint32(p+42,true);
      const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
      out[name]={method,start:off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),cs};
      p+=46+nl+xl+cl;
    }
    return async name=>{
      const f=out[name]; if(!f) return null;
      const raw=u8.subarray(f.start,f.start+f.cs);
      if(f.method===0) return new TextDecoder().decode(raw);
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
  }
  function write(files){
    const enc=new TextEncoder(), parts=[], cen=[]; let off=0;
    for(const [name,txt] of Object.entries(files)){
      const nb=enc.encode(name), d=enc.encode(txt), c=crc(d);
      const h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);
      h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nb.length,true);
      parts.push(h.buffer,nb,d);
      const z=new DataView(new ArrayBuffer(46));
      z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x800,true);z.setUint16(14,0x21,true);
      z.setUint32(16,c,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nb.length,true);z.setUint32(42,off,true);
      cen.push(z.buffer,nb); off+=30+nb.length+d.length;
    }
    const cs=cen.reduce((a,b)=>a+b.byteLength,0), e=new DataView(new ArrayBuffer(22)), n=Object.keys(files).length;
    e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
    return new Blob([...parts,...cen,e.buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  return {read,write};
})();

const colNum = s => [...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0);
const colName = n => { let s=''; while(n){ s=String.fromCharCode(65+(n-1)%26)+s; n=Math.floor((n-1)/26); } return s; };

async function docWorkbook(buf){
  const get=await Zip.read(buf), P=new DOMParser(), xml=async n=>{ const t=await get(n); return t?P.parseFromString(t,'application/xml'):null; };
  const tag=(el,n)=>[...el.getElementsByTagNameNS('*',n)];
  const wb=await xml('xl/workbook.xml'); if(!wb) throw Error('Không đọc được nội dung tệp Excel.');
  const rel=await xml('xl/_rels/workbook.xml.rels'), R={};
  for(const r of tag(rel,'Relationship')) R[r.getAttribute('Id')]=r.getAttribute('Target');
  const ss=await xml('xl/sharedStrings.xml');
  const S=ss?tag(ss,'si').map(si=>tag(si,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('')):[];
  const sheets={};
  for(const s of tag(wb,'sheet')){
    const id=s.getAttribute('r:id')||s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
    let t=R[id]||''; t=t.startsWith('/')?t.slice(1):'xl/'+t;
    const x=await xml(t); if(!x) continue; const rows=[];
    for(const c of tag(x,'c')){
      const m=(c.getAttribute('r')||'').match(/^([A-Z]+)(\d+)$/); if(!m) continue;
      const ty=c.getAttribute('t'), ve=tag(c,'v')[0]; let v=null;
      if(ty==='inlineStr') v=tag(c,'t').map(e=>e.textContent).join('');
      else if(ve){ v=ve.textContent; if(ty==='s') v=S[+v]; else if(ty!=='str'&&ty!=='e'&&ty!=='b') v=Number(v); }
      if(v==null||v==='') continue;
      (rows[+m[2]]??=[])[colNum(m[1])]=v;
    }
    sheets[s.getAttribute('name')]=rows;
  }
  return sheets;
}

/* Đọc đúng cấu trúc file "Danh sách tin báo": sheet dstinbao + thời hạn, gia hạn ở sheet dsconlai */
function docSoTinBao(sheets, caidat){
  let rows=sheets.dstinbao;
  if(!rows) rows=Object.values(sheets).find(r=>r.some(c=>c&&fold(c[3])==='tin bao'&&fold(c[5])==='ksv'));
  if(!rows) throw Error('Không tìm thấy sheet "dstinbao" (cột C là Tin báo, cột E là KSV) trong tệp này.');
  const ds=[], luuy=[], ksv=[]; let phan='';
  const ngayO=v=>typeof v==='number'?serial2iso(v):parseDate(v);
  const coPhan=rows.some(r=>r&&/^so (cu|moi)/.test(fold(r[1])));
  const soCu=coPhan?0:Number(rows[2]?.[12])||0;
  rows.forEach((r,i)=>{
    if(!r||i<2) return;
    const a=fold(r[1]); if(/^so cu/.test(a)) phan='cu'; else if(/^so moi/.test(a)) phan='moi';
    const nd=gon(r[3]); if(!nd) return;
    const b=fold(r[2]);
    const loai=b==='ph'?'ph':b==='nkcd'?'nkcd':coPhan?(phan||'moi'):(ds.length<soCu?'cu':'moi');
    const ks=['kt','kkt','tdc','cd'].filter((k,j)=>fold(r[6+j])==='x');
    const la=[6,7,8,9].filter(j=>r[j]!=null&&fold(r[j])!=='x');
    const ngay=ngayO(r[4]);
    if(ks.length>1) luuy.push(`Dòng ${i}: đánh dấu x ở ${ks.length} cột kết quả, phần mềm lấy "${KQ[ks[0]]}".`);
    if(la.length&&!ks.length) luuy.push(`Dòng ${i}: cột kết quả có ký tự khác "x" nên Excel bỏ sót tin này; phần mềm tính là đang giải quyết.`);
    if(!ngay) luuy.push(`Dòng ${i}: không đọc được ngày tiếp nhận.`);
    ds.push({id:uid(),loai,nd,ngay:ngay||'',ksv:gon(r[5])||KPC,kq:ks[0]||'',ngayKq:'',soQd:'',ghichu:'',thang:macThang(loai,caidat),ghNgay:null,ghThang:null});
  });
  if(!ds.length) throw Error('Sheet "dstinbao" chưa có tin báo nào.');
  const cl=sheets.dsconlai||[], da=new Set();
  cl.forEach((r,i)=>{
    if(!r||i<5||!r[2]) return;
    const t=ds.find(t=>!t.kq&&!da.has(t)&&fold(t.nd)===fold(r[2])&&t.ngay===ngayO(r[3])); if(!t) return;
    da.add(t);
    if(typeof r[5]==='number'){ if(t.loai==='ph'&&r[5]>t.thang) luuy.push(`Tin phục hồi “${t.nd}”: file ghi thời hạn ${r[5]} tháng, phần mềm đặt ${t.thang} tháng. Nếu được tính dài hơn thì sửa lại ở mục Đang giải quyết.`); else t.thang=r[5]; }
    t.ghNgay=Number(r[6])||null; t.ghThang=Number(r[7])||null;
  });
  const dang=new Set(cl.slice(5).map(r=>r&&r[10]).filter(x=>x&&typeof x==='string').map(fold));
  const them=(ten,nhan)=>{ ten=gon(ten); if(!ten||['tong',fold(KPC)].includes(fold(ten))) return; const c=ksv.find(k=>fold(k.ten)===fold(ten)); if(!c) ksv.push({ten,nhan}); };
  cl.slice(5).forEach(r=>r&&r[11]!=null&&typeof r[10]==='string'&&them(r[10],true));
  ds.forEach(t=>them(t.ksv,dang.size?dang.has(fold(t.ksv)):true));
  for(const t of ds){ const k=ksv.find(k=>fold(k.ten)===fold(t.ksv)); if(k) t.ksv=k.ten; }
  return {ds,ksv,luuy};
}

/* Xuất lại 3 sheet như file gốc, thêm sheet ngaynghi cho công thức tính hạn */
function xuatExcel(ds, caidat, dsKSV, homnay, tieude){
  const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // kiểu: 0 thường,1 đầu bảng,2 chữ,3 giữa,4 ngày,5 đậm giữa,6 phần trăm,7 tiêu đề,8 số
  const mk=()=>{ const R=new Map(); return {
    set(ref,v,s=0,f){ const m=ref.match(/([A-Z]+)(\d+)/), r=+m[2]; if(!R.has(r)) R.set(r,new Map());
      const a=`r="${ref}" s="${s}"`; let x;
      const fx=f?`<f>${X(f)}</f>`:'';
      if(v==null||v==='') x=f?`<c ${a} t="str">${fx}<v></v></c>`:`<c ${a}/>`;
      else if(typeof v==='number') x=`<c ${a}>${fx}<v>${v}</v></c>`;
      else if(f) x=`<c ${a} t="str">${fx}<v>${X(v)}</v></c>`;
      else x=`<c ${a} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
      R.get(r).set(colNum(m[1]),x); },
    xml(cols,extra='',freeze=1,land=true){
      const rows=[...R].sort((a,b)=>a[0]-b[0]).map(([n,c])=>`<row r="${n}">${[...c].sort((a,b)=>a[0]-b[0]).map(e=>e[1]).join('')}</row>`).join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="${freeze}" topLeftCell="A${freeze+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData>${extra}<pageMargins left="0.5" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${land?'landscape':'portrait'}" fitToHeight="0"/></worksheet>`; } }; };
  const tk=thongKe(ds), n=ds.length, last=Math.max(2,n+1);
  // 1. dstinbao
  const a=mk();
  ['','STT','Tin báo','Ngày tiếp nhận tin báo','KSV','Khởi tố','Không khởi tố','Tạm đình chỉ','Chuyển đi nơi khác','Đang giải quyết'].forEach((h,i)=>a.set(colName(i+1)+1,h,1));
  let pc=false,pm=false;
  ds.forEach((t,i)=>{ const r=i+2;
    let m=''; if(t.loai==='cu'&&!pc){m='Số cũ';pc=true;} if(t.loai!=='cu'&&!pm){m='Số mới, phục hồi, NKCĐ';pm=true;}
    a.set('A'+r,m,3); a.set('B'+r,t.loai==='ph'?'PH':t.loai==='nkcd'?'NKCD':i+1,3); a.set('C'+r,t.nd,2);
    a.set('D'+r,t.ngay?iso2serial(t.ngay):'',4); a.set('E'+r,t.ksv,2);
    ['kt','kkt','tdc','cd'].forEach((k,j)=>a.set('FGHI'[j]+r,t.kq===k?'x':'',3));
    a.set('J'+r,t.kq?'':'x',3,`IF(AND(ISTEXT(C${r}),F${r}&G${r}&H${r}&I${r}=""),"x","")`);
  });
  a.set('K1','Thống kê số tin báo',1); for(const c of 'LMNOP') a.set(c+1,'',1);
  const F=(ref,v,f,s=8)=>a.set(ref,v,s,f), L=(ref,v)=>a.set(ref,v,2), e=c=>`${c}$2:${c}$${last}`;
  L('K2','Số cũ');F('L2',tk.cu,null);L('M2','Số khởi tố');F('N2',tk.kt,`COUNTIF(${e('F')},"x")`);
  L('K3','Số mới');F('L3',tk.moi,'L6-L2-L4-L5');L('M3','Số không khởi tố');F('N3',tk.kkt,`COUNTIF(${e('G')},"x")`);
  L('K4','Phục hồi');F('L4',tk.ph,`COUNTIF(${e('B')},"PH")`);L('M4','Số tạm đình chỉ');F('N4',tk.tdc,`COUNTIF(${e('H')},"x")`);
  L('K5','Nơi khác chuyển đến');F('L5',tk.nkcd,`COUNTIF(${e('B')},"NKCD")`);L('M5','Số chuyển đi nơi khác');F('N5',tk.cd,`COUNTIF(${e('I')},"x")`);
  L('K6','Tổng thụ lý');F('L6',tk.tong,`COUNTA(${e('C')})`);L('M6','Tổng giải quyết');F('N6',tk.gq,'SUM(N2:N5)');L('O6','Hiện còn');F('P6',tk.con,'L6-N6');
  L('K7','Tỷ lệ giải quyết');a.set('L7',tk.tyle,6,'IF(L6=0,0,N6/L6)');
  a.set('K8','Thống kê số tin theo Kiểm sát viên',1);a.set('L8','Thụ lý',1);a.set('M8','Hiện còn',1);
  const kk=thongKeKSV(ds,dsKSV).filter(k=>k.tong); let r=9;
  for(const k of kk){ L('K'+r,k.ten);F('L'+r,k.tong,`COUNTIF(${e('E')},K${r})`);F('M'+r,k.con,`COUNTIFS(${e('E')},K${r},${e('J')},"x")`);r++; }
  if(kk.length){ a.set('K'+r,'Tổng',5);a.set('L'+r,tk.tong,5,`SUM(L9:L${r-1})`);a.set('M'+r,tk.con,5,`SUM(M9:M${r-1})`); }
  // ngày nghỉ lễ, mỗi ngày một dòng để hàm WORKDAY dùng
  const dsNghi=[]; for(const n of [...(caidat.nghi||[])].sort((x,y)=>x.tu.localeCompare(y.tu))) for(let d=n.tu;d<=n.den;d=addDays(d,1)) if(!dsNghi.some(x=>x[0]===d)) dsNghi.push([d,n.ten]);
  const g=mk(); g.set('A1','Ngày nghỉ',1); g.set('B1','Dịp nghỉ',1); dsNghi.forEach(([d,t],i)=>{ g.set('A'+(i+2),iso2serial(d),4); g.set('B'+(i+2),t,2); });
  // 2. dsconlai
  const b=mk(), con=ds.filter(t=>!t.kq); b.set('A1',`Bảng theo dõi việc giải quyết tin báo, tố giác tội phạm còn tồn – ${tieude}`,7);
  b.set('I1','Màu đen: Quá hạn',0);b.set('I2',`Màu đỏ: Sắp hết hạn (còn ${caidat.canhbao} ngày trở xuống, tính theo hạn gốc)`,0);b.set('I3','Màu xanh da trời: Đã gia hạn',0);
  ['STT','Tin báo','Ngày tiếp nhận','Kiểm sát viên','Thời hạn giải quyết (tháng)','Gia hạn giải quyết tin báo (ngày)','Gia hạn giải quyết tin báo (tháng)','Ngày hết hạn giải quyết','Thời hạn giải quyết còn lại','Gia hạn từ ngày'].forEach((h,i)=>b.set(colName(i+1)+4,h,1));
  const nghiF=dsNghi.length?`,ngaynghi!$A$2:$A$${dsNghi.length+1}`:'', hanF=r=>`IF(J${r}="",EDATE(C${r},E${r}),IF(N(G${r})>0,EDATE(J${r},G${r}),J${r}-1)+N(F${r}))`;
  con.forEach((t,i)=>{ const r=i+5,h=t.ngay?tinhHan(t,caidat):'';
    b.set('A'+r,i+1,3);b.set('B'+r,t.nd,2);b.set('C'+r,t.ngay?iso2serial(t.ngay):'',4);b.set('D'+r,t.ksv,2);b.set('E'+r,Number(t.thang??macThang(t.loai,caidat)),3);
    b.set('F'+r,Number(t.ghNgay)||'',3);b.set('G'+r,Number(t.ghThang)||'',3);
    b.set('H'+r,h?iso2serial(h):'',4,`IF(C${r}="","",WORKDAY(${hanF(r)}-1,1${nghiF}))`);
    const tu=tuGiaHan(t,caidat); b.set('J'+r,tu?iso2serial(tu):'',4,`IF(OR(C${r}="",N(F${r})+N(G${r})=0),"",WORKDAY(EDATE(C${r},E${r})-1,1${nghiF})+1)`);
    b.set('I'+r,h?conLai(t,caidat,homnay):'',3,`IF(C${r}="","",H${r}-TODAY()+1)`); });
  const cf=con.length?`<conditionalFormatting sqref="I5:I${con.length+4}"><cfRule type="expression" dxfId="0" priority="1" stopIfTrue="1"><formula>AND(ISNUMBER(I5),I5&lt;1)</formula></cfRule><cfRule type="expression" dxfId="1" priority="2" stopIfTrue="1"><formula>AND(ISNUMBER(I5),${hanF(5).replace(/>/g,'&gt;')}-TODAY()+1&lt;=${caidat.canhbao})</formula></cfRule><cfRule type="expression" dxfId="2" priority="3"><formula>N(F5)+N(G5)&gt;0</formula></cfRule></conditionalFormatting>`:'';
  // 3. dsgiaiquyet
  const c=mk(), xong=ds.filter(t=>t.kq);
  c.set('A1','Tình trạng giải quyết – '+tieude,7);
  ['STT','Tin báo','Ngày tiếp nhận','Kiểm sát viên','Tình trạng','Ngày giải quyết','Số quyết định','Ghi chú'].forEach((h,i)=>c.set(colName(i+1)+2,h,1));
  xong.forEach((t,i)=>{ const r=i+3; c.set('A'+r,i+1,3);c.set('B'+r,t.nd,2);c.set('C'+r,t.ngay?iso2serial(t.ngay):'',4);c.set('D'+r,t.ksv,2);c.set('E'+r,KQ[t.kq],2);c.set('F'+r,t.ngayKq?iso2serial(t.ngayKq):'',4);c.set('G'+r,t.soQd,2);c.set('H'+r,t.ghichu,2); });
  const bd='<border><left style="thin"><color rgb="FF9AA5A0"/></left><right style="thin"><color rgb="FF9AA5A0"/></right><top style="thin"><color rgb="FF9AA5A0"/></top><bottom style="thin"><color rgb="FF9AA5A0"/></bottom><diagonal/></border>';
  const f=(x='')=>`<font>${x}<sz val="12"/><name val="Times New Roman"/></font>`, al=(h,w=1)=>`<alignment horizontal="${h}" vertical="center"${w?' wrapText="1"':''}/>`;
  const xf=(nf,fo,fi,bo,al)=>`<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${bo}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${al}</xf>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2">${f()}${f('<b/>')}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE8E2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">${xf(0,0,0,0,al('left',0))}${xf(0,1,2,1,al('center'))}${xf(0,0,0,1,al('left'))}${xf(0,0,0,1,al('center'))}${xf(164,0,0,1,al('center'))}${xf(0,1,0,1,al('center'))}${xf(10,1,0,1,al('center'))}${xf(0,1,0,0,al('left',0))}${xf(0,0,0,1,al('center'))}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="3">${[['FFFFFFFF','FF000000'],['FFFFFFFF','FFFF0000'],['FF000000','FF00B0F0']].map(([x,y])=>`<dxf><font><b/><color rgb="${x}"/></font><fill><patternFill patternType="solid"><fgColor rgb="${y}"/><bgColor rgb="${y}"/></patternFill></fill></dxf>`).join('')}</dxfs></styleSheet>`;
  const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O='http://schemas.openxmlformats.org/officeDocument/2006/relationships', N=['dstinbao','dsconlai','dsgiaiquyet','ngaynghi'];
  return Zip.write({
    '[Content_Types].xml':`${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${N.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels':`${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml':`${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${O}"><sheets>${N.map((s,i)=>`<sheet name="${s}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
    'xl/_rels/workbook.xml.rels':`${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${N.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${O}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId9" Type="${O}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml':styles,
    'xl/worksheets/sheet1.xml':a.xml([13,7,60,14,21,9,9,9,10,10,30,9,22,8,11,8]),
    'xl/worksheets/sheet2.xml':b.xml([6,62,14,22,12,12,12,14,14,14],cf,4),
    'xl/worksheets/sheet3.xml':c.xml([6,62,14,22,18,14,20,30],'',2),
    'xl/worksheets/sheet4.xml':g.xml([16,36],'',1,false)
  });
}
