/* ===== BIỂU 01 (QĐ 358): tính 96 dòng từ sổ thụ lý ===== */
const NHOM = { '':'Tự phân loại', tn:'Tham nhũng', kt:'Kinh tế', cv:'Chức vụ khác', khac:'Tội phạm khác' };
const CQG = { ca:'Cơ quan điều tra Công an trực tiếp tiếp nhận', caxa:'Cơ quan điều tra Công an, do Công an xã, phường, Đồn, Trạm chuyển đến', bp:'Bộ đội Biên phòng', hq:'Hải quan', kl:'Kiểm lâm', cb:'Cảnh sát biển', kn:'Kiểm ngư', qd:'Cơ quan điều tra trong Quân đội', vks:'Viện kiểm sát trực tiếp giải quyết', khac:'Cơ quan khác' };
/* căn cứ tại khoản 1 Điều 148 BLTTHS 2015, đúng thứ tự dòng 55 đến 58 của biểu */
const LYDO = { gd:'Điểm a: đã trưng cầu giám định, yêu cầu định giá tài sản, yêu cầu nước ngoài tương trợ tư pháp nhưng chưa có kết quả', tl:'Điểm b: đã yêu cầu cung cấp tài liệu, đồ vật quan trọng nhưng chưa có kết quả', bkk:'Điểm c: không thể kết thúc xác minh vì bất khả kháng do thiên tai, dịch bệnh', khac:'Lý do khác' };
const LYDO_N = { gd:'a. Giám định, định giá', tl:'b. Tài liệu, đồ vật', bkk:'c. Thiên tai, dịch bệnh', khac:'Lý do khác' };
const CQG_N = { ca:'Công an', caxa:'Công an xã chuyển đến', bp:'Bộ đội Biên phòng', hq:'Hải quan', kl:'Kiểm lâm', cb:'Cảnh sát biển', kn:'Kiểm ngư', qd:'Quân đội', vks:'Viện kiểm sát', khac:'Cơ quan khác' };
/* nhật ký kiểm sát: loại → dòng biểu; kn: [dòng chấp nhận, dòng không chấp nhận] */
const KSL = {
  tt:{ten:'Trực tiếp kiểm sát việc tiếp nhận, giải quyết tin báo',d:86,kl:1},
  kncq:{ten:'Kiến nghị Cơ quan điều tra, cơ quan được giao nhiệm vụ điều tra',d:87,kn:[88,89]},
  knxa:{ten:'Kiến nghị Công an xã, phường, Đồn Công an',d:90,kn:[91,92]},
  knpn:{ten:'Kiến nghị phòng ngừa vi phạm, tội phạm (cơ quan, tổ chức, cá nhân)',d:93,kn:[94,95]},
  kt:{ten:'Kiểm tra việc thực hiện kiến nghị, yêu cầu',d:96,kl:2},
  ycxm:{ten:'Văn bản yêu cầu kiểm tra xác minh, giải quyết',d:84,sl:1},
  ycbc:{ten:'Văn bản yêu cầu báo cáo, kiểm tra việc tiếp nhận, giải quyết',d:85,sl:1},
  huy:{ten:'Quyết định hủy bỏ quyết định tạm đình chỉ',d:83}
};
/* dòng tính theo công thức của biểu, không gõ tay */
const B01_CT = [1,28,29,30,31,32,33,34,35,60,61,62,63,64,65,70,71,72,73];
/* quy tắc logic lấy từ Hệ thống báo cáo thống kê (D60[b] là dòng 60 kỳ trước) */
const B01_QT = 'D2>=D3+D4+D5|D6>=D7+D8+D9|D6>=D10|D6>=D11|D12>=D13+D14+D15|D16>=D17+D18+D19|D20>=D21+D22+D23|D24>=D25+D26+D27|D28=D1+D2+D6+D12-D16+D20-D24|D32>=D33|D32<=D28|D34>=D35|D34>=D36|D34=D38+D45|D38>=D39+D40+D41|D38>=D42|D42>=D43|D44<=D38|D45>=D46+D47+D48|D45>=D49|D49>=D50|D51>=D52+D53+D54|D51=D55+D56+D57+D58|D59<=D38+D45+D51|D60=D28-D34-D51|D60>=D61+D62+D63|D60>=D64|D61=D29-D39-D46-D52|D62=D30-D40-D47-D53|D63=D31-D41-D48-D54|D64>=D65|D66<=D60|D66>=D67|D74<=D70|D75>=D76+D77+D78|D81>=D82|D37<=D36|D1=D60[b]|D70=D70[b]-D2+D51-D69'.split('|');
function kiemQuyTac(v, b){
  const tinh=s=>s.split(/(?=[+-])/).reduce((a,x)=>{ const m=x.match(/^([+-]?)D(\d+)(\[b\])?$/); return a+(m[1]==='-'?-1:1)*((m[3]?b:v)?.[m[2]]||0); },0);
  return B01_QT.filter(q=>{ if(q.includes('[b]')&&!b) return false; const [,l,o,r]=q.match(/^(.*?)(>=|<=|=)(.*)$/), x=tinh(l), y=tinh(r); return !(o==='='?x===y:o==='>='?x>=y:x<=y); });
}
const thangTruoc=m=>edate(m+'-01',-1).slice(0,7), thangSau=m=>edate(m+'-01',1).slice(0,7);

/* danh sách đang tạm đình chỉ tại một ngày: tin trong sổ và tin cũ, trừ tin đã phục hồi hoặc hết thời hiệu */
function tdcTai(ds, cu, ngay){
  const ph=new Set(ds.filter(t=>t.loai==='ph'&&t.goc&&(t.nTk||t.ngay)<=ngay).map(t=>t.goc));
  return [...ds.filter(t=>t.kq==='tdc'&&(t.kTk||t.ngayKq||t.ngay)<=ngay),...(cu||[]).filter(t=>!t.ngay||t.ngay<=ngay)].filter(t=>!ph.has(t.id)&&!(t.hetHieu&&t.hetHieu<=ngay));
}
/* ds: các tin (loai là nguồn thụ lý gốc); b: số liệu kỳ trước; tay: các dòng gõ tay */
function tinhB01(ds, tu, den, b, tay, caidat, moc=den, cu=[], ks=[]){ /* moc: ngày xét quá hạn, kỳ chưa hết thì là hôm nay */
  /* tin hoặc kết quả bị sót ở biểu đã chốt thì tính vào tháng ghi ở thangTk / kqTk */
  const day=(d,m)=>d&&m&&d<m+'-01'?m+'-01':d;
  ds=ds.map(t=>({...t,nTk:day(t.ngay,t.thangTk),kTk:day(t.ngayKq,t.kqTk)}));
  const v={}, nhom={}, them=(d,t,n=1)=>{ v[d]=(v[d]||0)+n; (nhom[d]??=[]).push(t.id); };
  const trong=d=>!!d&&d>=tu&&d<=den, canhbao={thieuNgay:[],caXa:[],lyDo:[],ngayGh:[],toi:[],phGoc:[]}, ky=[];
  for(const t of cu) if(trong(t.hetHieu)) them(69,t);
  for(const t of ds){
    if(!t.ngay||t.nTk>den) continue;
    const moi=t.nTk>=tu, chuaRoNgay=!!t.kq&&!t.ngayKq;
    if(t.hetHieu&&trong(t.hetHieu)) them(69,t);
    /* đã giải quyết từ trước kỳ, hoặc không rõ ngày mà nhận từ trước kỳ: không thuộc kỳ này */
    if(!moi&&t.kq&&(chuaRoNgay||t.kTk<tu)) continue;
    const xong=!!t.kq&&(chuaRoNgay||t.kTk<=den), ca=!t.cqg||t.cqg==='ca'||t.cqg==='caxa', xa=t.cqg==='caxa', k=({tn:0,kt:1,cv:2})[nhomCua(t)]??-1;
    const nh=(goc)=>{ if(k>=0) them(goc+k,t); };
    const vao=!moi?'dau':t.tach?'tach':t.loai==='ph'?'ph':t.loai==='nkcd'?'nkcd':'moi';
    ky.push({t,vao,xong});
    if(chuaRoNgay) canhbao.thieuNgay.push(t.id);
    if(!t.cqg) canhbao.caXa.push(t.id);
    if(!t.nhom&&!phanLoai(t.nd).toi.length) canhbao.toi.push(t.id);
    if(vao==='ph'&&!t.goc) canhbao.phGoc.push(t.id);
    if((Number(t.ghThang)||Number(t.ghNgay))&&!t.ngayGh) canhbao.ngayGh.push(t.id);
    if(!moi){ them('dau',t); if(ca) them('dauCA',t); if(xa) them('dauXa',t); nh('dauN'); if(k>=0) them('dauN'+k,t); }
    else {
      if(vao==='ph'){ them(2,t); nh(3); } else if(vao==='nkcd'){ them(12,t); nh(13); } else if(vao==='tach'){ them(20,t); nh(21); }
      else { them(6,t); nh(7); if(xa) them(10,t); if(t.knkt) them(11,t); }
      if(ca) them('vaoCA',t); if(xa) them('vaoXa',t);
    }
    if(xong&&t.kq==='cd'){ if(t.nhap){ them(24,t); nh(25); } else { them(16,t); nh(17); } if(ca) them('raCA',t); if(xa) them('raXa',t); continue; }
    if(t.cqg==='vks'){ them(75,t); if(xong) them({kt:76,kkt:77,tdc:78}[t.kq],t); }
    if(trong(t.ngayGh)) them(68,t);
    if(xong&&(t.kq==='kt'||t.kq==='kkt')){
      them(35,t);
      if(t.thatThoat){ them(36,t); if(t.keBien) them(37,t); }
      const o=t.kq==='kt'?38:45; them(o,t); nh(o+1);
      if(ca){ them(o+4,t); if(xa) them(o+5,t); }
      if(t.kq==='kt'&&t.ktVks) them(44,t);
    }
    if(xong&&t.kq==='tdc'){ them(51,t); nh(52); if(LYDO[t.lyDo]) them({gd:55,tl:56,bkk:57,khac:58}[t.lyDo],t); else canhbao.lyDo.push(t.id); if(ca) them('tdcCA',t); if(xa) them('tdcXa',t); }
    if(xong&&t.ngayKq&&t.ngayKq>tinhHan(t,caidat)) them(59,t);
    if(!xong&&tinhHan(t,caidat)<moc){ them(66,t); if(t.ycXuLy) them(67,t); }
  }
  for(const x of ks){ const L=KSL[x.loai]; if(!L) continue;
    if(L.kl===2?trong(x.klNgay):trong(x.ngay)) them(L.d,x,L.sl?Number(x.sl)||1:1);
    if(L.kn&&x.tl&&trong(x.tlNgay)) them(L.kn[x.tl==='cn'?0:1],x); }
  const dsCuoi=tdcTai(ds,cu,den); for(const t of dsCuoi){ const h=hanThoiHieu(t); if(h&&h<=den) them(74,t); }
  const tuDong={...v}, g=d=>v[d]||0;
  for(const [d,x] of Object.entries(tay||{})) if(!B01_CT.includes(+d)) v[d]=x;
  const tdcDau=tdcTai(ds,cu,addDays(tu,-1)), demN=n=>tdcDau.filter(t=>nhomCua(t)===n).length;
  const B=b||{60:g('dau'),61:g('dauN0'),62:g('dauN1'),63:g('dauN2'),64:g('dauCA'),65:g('dauXa'),70:tdcDau.length,71:demN('tn'),72:demN('kt'),73:demN('cv')}, B_=d=>B[d]||0;
  v[1]=B_(60); v[28]=g(1)+g(2)+g(6)+g(12)-g(16)+g(20)-g(24);
  for(const i of [0,1,2]) v[29+i]=B_(61+i)+g(3+i)+g(7+i)+g(13+i)-g(17+i)+g(21+i)-g(25+i);
  v[32]=Math.min(v[28],B_(64)+g('vaoCA')-g('raCA')); v[33]=B_(65)+g('vaoXa')-g('raXa');
  v[34]=g(38)+g(45); v[35]=v[34]; v[60]=g(28)-g(34)-g(51);
  for(const i of [0,1,2]) v[61+i]=g(29+i)-g(39+i)-g(46+i)-g(52+i);
  v[64]=v[32]-g(42)-g(49)-g('tdcCA'); v[65]=v[33]-g(43)-g(50)-g('tdcXa');
  v[70]=B_(70)-g(2)+g(51)-g(69);
  for(const i of [0,1,2]) v[71+i]=B_(71+i)-g(3+i)+g(52+i)-[...ds,...cu].filter(t=>trong(t.hetHieu)&&nhomCua(t)===['tn','kt','cv'][i]).length;
  const so={}; for(let d=1;d<=96;d++) if(v[d]) so[d]=v[d];
  return {so,tuDong,nhom,ky,canhbao,B,dsCuoi,coKyTruoc:!!b,dau:g('dau'),dauXa:g('dauXa'),loi:kiemQuyTac(so,b)};
}

/* Điền số vào đúng tệp Excel mẫu của biểu */
async function excelB01(so, thang, tendv, homnay){
  const gz=Uint8Array.from(atob(B01_TPL),c=>c.charCodeAt(0)), f=JSON.parse(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  const X=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])), S='xl/worksheets/sheet1.xml', G='xl/drawings/drawing1.xml', [y,m,d]=homnay.split('-');
  f[S]=f[S].replace('@@TIEUDE@@',()=>X(tieuDeB01(thang))).replace('@@DONVI@@',()=>X('Thông tin đơn vị: '+tendv)).replace(/<c r="C(\d+)" s="(\d+)"\/>/g,(a,r,s)=>so[r-5]?`<c r="C${r}" s="${s}"><v>${so[r-5]}</v></c>`:a);
  f[G]=f[G].replace('@@TENDV@@',()=>X(tendv.replace(/^VKSND\s*/i,'').toUpperCase())).replace('@@NGAY@@',d).replace('@@THANG@@',m).replace('@@NAM@@',y);
  return Zip.write(f);
}
const tieuDeB01=thang=>{ const [y,m]=thang.split('-').map(Number), c=new Date(Date.UTC(y,m,0)).getUTCDate(); return `THỐNG KÊ KẾT QUẢ CÔNG TỐ, KIỂM SÁT VIỆC TIẾP NHẬN, \nGIẢI QUYẾT TỐ GIÁC, TIN BÁO VỀ TỘI PHẠM, KIẾN NGHỊ KHỞI TỐ\n\nTừ ngày 1 tháng ${m} năm ${y} đến ngày ${c} tháng ${m} năm ${y}\n(Áp dụng cho kỳ thống kê tháng, 6 tháng và 12 tháng)`; };

/* Đọc Biểu 01 đã kết xuất (dùng làm số liệu kỳ trước) */
function docB01(sheets){
  /* tìm cột "Mã dòng" ở bất kỳ vị trí nào (biểu kết xuất từ hệ thống hoặc biểu tự lập) */
  let c=-1; const r=Object.values(sheets).find(s=>s.some(x=>{ if(!x) return false; const i=x.findIndex(v=>fold(v)==='ma dong'); if(i>=0&&fold(x[i+1])==='so lieu'){ c=i; return true; } return false; }));
  const chu=r&&r.flat().filter(x=>typeof x==='string').join(' ').replace(/\s+/g,' '), k=chu&&chu.match(/Từ ngày 0?1 tháng 0?(\d+) năm (\d{4}) đến ngày \d+ tháng 0?(\d+) năm (\d{4})/i);
  if(!r||!/tố giác, tin báo/i.test(chu)) throw Error('Đây không phải Biểu 01 (QĐ 358).');
  if(!k) throw Error('Không đọc được kỳ thống kê trong biểu.');
  if(k[1]!==k[3]||k[2]!==k[4]) throw Error('Biểu này là kỳ nhiều tháng. Hãy dùng biểu của một tháng.');
  const so={}; r.forEach(x=>{ if(x&&typeof x[c]!=='undefined'&&+x[c]>=1&&+x[c]<=96&&Number(x[c+1])) so[+x[c]]=Number(x[c+1]); });
  if(!so[28]&&!so[60]) throw Error('Biểu chưa có số liệu.');
  return {thang:k[2]+'-'+pad(k[1]),so};
}
