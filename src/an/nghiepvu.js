/* ===== NGHIỆP VỤ ÁN HÌNH SỰ =====
   Mỗi vụ án là một chuỗi sự kiện theo ngày. Trạng thái hiện tại và mọi số liệu thống kê đều tính lại từ chuỗi này. */
const GD={DT:'Điều tra',TT:'Truy tố',XX:'Xét xử'}, LTP={1:'Ít nghiêm trọng',2:'Nghiêm trọng',3:'Rất nghiêm trọng',4:'Đặc biệt nghiêm trọng'};
/* cách vụ án vào sổ: [tên, giai đoạn được chọn, nhóm thống kê] */
const VAO={M:['Mới khởi tố',['DT']],CD:['Nơi khác chuyển đến',['DT','TT']],DTL:['Hủy án để điều tra lại',['DT']],TC:['Viện kiểm sát cấp trên phân công xét xử',['XX']],HX:['Hủy án để xét xử lại',['XX']],TON:['Đang có từ trước khi dùng phần mềm',['DT','TT','XX']]};
/* căn cứ đình chỉ: mã → [tên, dòng B02 điều tra vụ/bị can, dòng B02 truy tố vụ/bị can, dòng B03 vụ/bị cáo] */
const DCC={
 '155K2':['Bị hại rút yêu cầu (khoản 2 Điều 155 BLTTHS)',102,119,302,312,53,62],
 '157K12':['Không có sự việc phạm tội hoặc hành vi không cấu thành tội phạm (khoản 1, 2 Điều 157)',103,120,303,313,0,0],
 '157K3':['Chưa đến tuổi chịu trách nhiệm hình sự (khoản 3 Điều 157)',104,121,304,314,54,63],
 '157K4':['Đã có bản án hoặc quyết định đình chỉ có hiệu lực (khoản 4 Điều 157)',0,0,0,322,55,64],
 '157K5':['Hết thời hiệu truy cứu trách nhiệm hình sự (khoản 5 Điều 157)',105,122,0,315,56,65],
 '157K6':['Tội phạm đã được đại xá (khoản 6 Điều 157)',0,0,0,322,57,66],
 '157K7':['Bị can chết (khoản 7 Điều 157)',106,123,0,316,58,67],
 'TT':['Bị can mắc bệnh tâm thần',107,125,0,317,0,0],
 '230B':['Hết thời hạn điều tra, không chứng minh được (điểm b khoản 1 Điều 230)',108,124,0,322,0,0],
 '91K2':['Người dưới 18 tuổi, xử lý chuyển hướng (khoản 2 Điều 91 BLHS)',109,126,0,318,0,0],
 '29K1':['Miễn trách nhiệm hình sự (khoản 1 Điều 29 BLHS)',110,127,305,319,0,0],
 '29K2':['Miễn trách nhiệm hình sự (khoản 2 Điều 29 BLHS)',112,129,306,320,0,0],
 '29K3':['Miễn trách nhiệm hình sự (khoản 3 Điều 29 BLHS)',114,131,307,321,0,0],
 'NQ':['Theo nghị quyết của Quốc hội (NQ 29, 37, 54/2026/QH16)',0,0,0,322,0,0],
 'RUT':['Viện kiểm sát rút toàn bộ quyết định truy tố',0,0,0,322,59,68],
 'KHAC':['Lý do khác',0,0,0,322,59,68]};
const DC_GD={DT:['155K2','157K12','157K3','157K5','157K7','TT','230B','91K2','29K1','29K2','29K3','NQ','KHAC'],TT:['155K2','157K12','157K3','157K4','157K5','157K6','157K7','TT','91K2','29K1','29K2','29K3','NQ','KHAC'],XX:['155K2','157K3','157K4','157K5','157K6','157K7','91K2','RUT','KHAC']};
const MIEN=['91K2','29K1','29K2','29K3','NQ'];
/* lý do tạm đình chỉ: [tên, DT vụ/bc, TT vụ/bc, XX vụ/bc] */
const TDL={
 'CXD':['Chưa xác định được bị can',135,0,0,0,0,0],
 'A':['Không biết rõ bị can đang ở đâu, đã hết thời hạn',136,142,327,333,71,77],
 'B':['Bị can bị tâm thần hoặc bệnh hiểm nghèo, có kết luận giám định',137,143,328,334,72,78],
 'C':['Chờ kết quả giám định, định giá, tương trợ tư pháp',138,144,329,335,73,79],
 'BKK':['Bất khả kháng do thiên tai, dịch bệnh',139,145,330,336,75,81],
 'VB':['Chờ kết quả xử lý văn bản pháp luật Tòa án kiến nghị',140,146,331,337,74,80],
 'KHAC':['Lý do khác',140,146,331,337,75,81]};
const TDL_GD={DT:['CXD','A','B','C','BKK','KHAC'],TT:['A','B','C','BKK','KHAC'],XX:['A','B','C','VB','KHAC']};
/* lý do trả hồ sơ: [tên, B02 VKS trả, B02 CQĐT chấp nhận, B03 Tòa trả, B03 VKS chấp nhận] */
const TRL={CC:['Thiếu chứng cứ',354,362,89,99],TK:['Có căn cứ bị can phạm tội khác',355,363,90,100],DP:['Có đồng phạm hoặc người phạm tội khác chưa khởi tố',356,364,91,101],TTG:['Vi phạm nghiêm trọng thủ tục tố tụng',357,365,92,102],NH:['Phạm tội khác nặng hơn tội danh đã truy tố (khoản 3 Điều 298)',358,366,93,103],KHAC:['Tình tiết mới hoặc lý do khác',358,366,94,104]};
const HP={TGD:'Đưa vào trường giáo dưỡng',CC:'Cảnh cáo',PT:'Phạt tiền',CTKGG:'Cải tạo không giam giữ',TX:'Trục xuất',TREO:'Phạt tù cho hưởng án treo',TU:'Phạt tù',CT:'Tù chung thân',TH:'Tử hình',MHP:'Miễn hình phạt',MTNHS:'Miễn trách nhiệm hình sự',KPT:'Tuyên không phạm tội',PNPT:'Pháp nhân: phạt tiền',PNDC:'Pháp nhân: đình chỉ hoạt động có thời hạn',PNDV:'Pháp nhân: đình chỉ hoạt động vĩnh viễn'};
const HPBS={'+CAM':'Cấm đảm nhiệm chức vụ, hành nghề','+CUTRU':'Cấm cư trú','+QC':'Quản chế','+TUOC':'Tước một số quyền công dân','+TT':'Tịch thu tài sản','+PT':'Phạt tiền','+TX':'Trục xuất','+PNCAM':'Pháp nhân: cấm kinh doanh, hoạt động','+PNHDV':'Pháp nhân: cấm huy động vốn','+PNPT':'Pháp nhân: phạt tiền'};
/* sự kiện được phép theo giai đoạn khi vụ án đang giải quyết */
const SK={
 KTBC:'Khởi tố bổ sung bị can',GH:'Gia hạn',KTDT:'Kết thúc điều tra, đề nghị truy tố',TT:'Truy tố, chuyển Tòa án',XX:'Xét xử sơ thẩm',TRA:'Trả hồ sơ để điều tra bổ sung',DC:'Đình chỉ',TDC:'Tạm đình chỉ',PH:'Phục hồi',DCT:'Đình chỉ khi đang tạm đình chỉ',TACH:'Tách vụ án',NHAP:'Nhập vào vụ án khác',CDI:'Chuyển đi nơi khác',NHAN:'Nhận nhập vụ án khác',DI:'Tách bị can sang vụ án mới',HOAN:'Hoãn phiên tòa',NGUNG:'Tạm ngừng phiên tòa',KHAC:'Xử lý khác'};
const SK_GD={DT:['KTDT','GH','KTBC','DC','TDC','TACH','NHAP','CDI'],TT:['TT','GH','TRA','DC','TDC','TACH','NHAP','CDI'],XX:['XX','GH','TRA','HOAN','NGUNG','DC','TDC','CDI']};
const tenSk=(s,g)=>s==='TRA'?(g==='XX'?'Tòa án trả hồ sơ để điều tra bổ sung':'Viện kiểm sát trả hồ sơ để điều tra bổ sung'):s==='GH'?{DT:'Gia hạn điều tra',TT:'Gia hạn thời hạn truy tố',XX:'Gia hạn chuẩn bị xét xử'}[g]:s==='KTBC'&&g!=='DT'?'Khởi tố bổ sung bị can':VAO[s]?.[0]||SK[s]||s;

/* Chạy lại chuỗi sự kiện tới hết ngày `den`.
   r.v: vị trí vụ án {st, tt}; r.b[id]: vị trí từng bị can; tt: dang | tdc | xong | di
   r.dong: các dòng thống kê {ngay, st, nhom, vu (0/1), bc:[id], sk} */
function chayVu(V,den){
  const r={v:null,b:{},dong:[],vaoGd:{},gh:[],traTT:0,traXX:0,daKT:false,daTT:false,nguonTra:''};
  const them=(s,st,nhom,vu,bc,x={})=>r.dong.push({ngay:s.ngay,st,nhom,vu,bc,sk:s,V,...x});
  const dang=st=>V.bc.filter(b=>r.b[b.id]?.tt==='dang'&&r.b[b.id].st===st).map(b=>b.id);
  const datHan=(ngay,k)=>{ r.vaoGd={ngay,st:r.v.st,k}; r.gh=[]; };
  const dat=(ids,x)=>ids.forEach(i=>r.b[i]={...r.b[i],...x});
  const bcCua=s=>V.bc.filter(b=>b.sk===s.id).map(b=>b.id);
  for(const s of V.sk){
    if(den&&s.ngay>den) break;
    if(!r.v){ /* sự kiện vào sổ */
      const st=s.st, tt=s.tt||'dang', bc=bcCua(s);
      r.v={st,tt}; bc.forEach(i=>r.b[i]={st,tt}); if(st!=='DT') r.daKT=true; if(st==='XX') r.daTT=true;
      const nhom=s.loai==='TON'?(tt==='tdc'?'TONTDC':'TON'):s.loai;
      them(s,st,nhom,1,s.loai==='TACH'?[]:bc);
      datHan(s.ngayGd||(s.loai==='CD'&&st==='DT'?V.ngayKt:'')||s.ngay,s.loai==='PHT'?'PH':s.loai);
      continue; }
    const st=r.v.st, hang=dang(st), ca=s.ca!==false, chon=(s.bc||hang).filter(i=>r.b[i]?.tt==='dang');
    switch(s.loai){
      case 'KTBC': { const bc=bcCua(s); bc.forEach(i=>r.b[i]={st,tt:'dang'}); them(s,st,'M_BC',0,bc); break; }
      case 'GH': r.gh.push(s); them(s,st,'GH',0,[],{lan:r.gh.length}); break;
      case 'KTDT': them(s,'DT',r.daKT?'KTDT_L':'KTDT',1,hang,{qua:quaHan(V,r,s.ngay)}); r.v={st:'TT',tt:'dang'}; dat(hang,{st:'TT'}); them(s,'TT',r.daKT?'HL':'M',1,hang); r.daKT=true; datHan(s.ngay,'M'); break;
      case 'TT': them(s,'TT',r.daTT?'TT_L':'TT',1,hang,{qua:quaHan(V,r,s.ngay)}); r.v={st:'XX',tt:'dang'}; dat(hang,{st:'XX'}); them(s,'XX',r.daTT?'DTBS':'M',1,hang); r.daTT=true; datHan(s.ngay,r.nguonTra==='TA'?'DTBS':'M'); r.nguonTra=''; break;
      case 'TRA':
        if(st==='XX'){ r.traXX++; if(s.khongCN){ them(s,'XX','TA_KCN',1,hang,{lan:r.traXX}); break; }
          them(s,'XX','TA_TRA',1,hang,{lan:r.traXX}); r.v={st:'TT',tt:'dang'}; dat(hang,{st:'TT'}); them(s,'TT','DTBS_TA',1,hang); r.nguonTra='TA'; datHan(s.ngay,'DTBS_TA'); }
        else if(st==='TT'){ r.traTT++; const ta=r.nguonTra==='TA'; if(s.khongCN){ them(s,'TT','TRA_KCN',1,hang,{ta,lan:r.traTT}); break; }
          them(s,'TT','TRA_DT',1,hang,{ta,lan:r.traTT}); r.v={st:'DT',tt:'dang'}; dat(hang,{st:'DT'}); them(s,'DT','DTBS',1,hang,{ta}); datHan(s.ngay,ta?'DTBS1':'DTBS2'); }
        break;
      case 'XX': them(s,'XX','XX',1,hang,{lai:r.nguonTra==='TA'||V.sk.some(x=>x.loai==='TRA'&&x.ngay<s.ngay&&!x.khongCN)}); r.v={st,tt:'xong'}; dat(hang,{tt:'xong'}); break;
      case 'DC': { const toan=ca&&chon.length===hang.length; them(s,st,'DC',toan?1:0,chon,{sauTra:st==='DT'?r.traTT>0:r.traXX>0}); dat(chon,{tt:'xong'}); if(toan) r.v={st,tt:'xong'}; break; }
      case 'TDC': { const toan=ca&&chon.length===hang.length; them(s,st,'TDC',toan?1:0,chon); dat(chon,{tt:'tdc'}); if(toan) r.v={st,tt:'tdc'}; break; }
      case 'PH': case 'DCT': {
        const ids=V.bc.filter(b=>r.b[b.id]?.tt==='tdc'&&(!s.bc||s.bc.includes(b.id))).map(b=>b.id); if(!ids.length) break;
        const st0=r.b[ids[0]].st, vu=r.v.tt==='tdc'&&V.bc.filter(b=>r.b[b.id]?.tt==='tdc').length===ids.length?1:r.v.tt==='dang'?0:(s.loai==='PH'?1:0);
        them(s,st0,s.loai,vu,ids);
        if(s.loai==='PH'){ dat(ids,{tt:'dang'}); if(r.v.tt!=='dang'){ r.v={st:st0,tt:'dang'}; datHan(s.ngay,'PH'); } }
        else { dat(ids,{tt:'xong'}); if(r.v.tt==='tdc'&&!V.bc.some(b=>r.b[b.id]?.tt==='tdc')) r.v={st,tt:'xong'}; }
        break; }
      case 'DI': dat(s.bc||[],{tt:'di'}); break; /* bị can sang vụ tách ra */
      case 'NHAP': them(s,st,'NHAP',1,[]); r.v={st,tt:'di'}; dat(hang,{tt:'di'}); break;
      case 'NHAN': bcCua(s).forEach(i=>r.b[i]={st,tt:'dang'}); break; /* nhận bị can từ vụ nhập vào */
      case 'CDI': them(s,st,'CDI',1,hang); r.v={st,tt:'di'}; dat(hang,{tt:'di'}); break;
      default: them(s,st,s.loai,0,[]);
    }
  }
  return r;
}
/* ---- thời hạn: Điều 172, 174, 240, 277 BLTTHS 2015; các mức này giữ nguyên ở Điều 189, 191, 257, 294 BLTTHS 2026 ---- */
const HAN={DT:{1:[2,'t'],2:[3,'t'],3:[4,'t'],4:[4,'t']},TT:{1:[20,'n'],2:[20,'n'],3:[30,'n'],4:[30,'n']},XX:{1:[30,'n'],2:[45,'n'],3:[2,'t'],4:[3,'t']},PH:{1:[2,'t'],2:[2,'t'],3:[3,'t'],4:[3,'t']}};
const GH_MAX={DT:{1:1,2:2,3:2,4:3},TT:{1:1,2:1,3:1,4:1},XX:{1:1,2:1,3:1,4:1}};
const lamViec=h=>{ for(let i=0;i<60&&tenNghi(h,G.goc().caidat.nghi);i++) h=addDays(h,1); return h; };
function hanDau(V,r){
  if(!r.v||!r.vaoGd.ngay) return '';
  const l=V.ltp||1, k=r.vaoGd.k, st=r.v.st;
  const [n,dv]=st==='DT'?(k==='DTBS2'?[2,'t']:k==='DTBS1'?[1,'t']:k==='PH'?HAN.PH[l]:HAN.DT[l]):st==='XX'&&k==='DTBS'?[15,'n']:HAN[st][l];
  return lamViec(dv==='t'?edate(r.vaoGd.ngay,n):addDays(r.vaoGd.ngay,n));
}
function tinhHanVu(V,r){
  if(!r.v||r.v.tt!=='dang') return '';
  let h=hanDau(V,r); if(!h) return '';
  /* gia hạn bắt đầu từ ngày liền sau ngày hết hạn */
  for(const g of r.gh) h=lamViec(+g.thang?addDays(edate(addDays(h,1),+g.thang),+g.songay||0):addDays(h,+g.songay||0));
  return h;
}
const quaHan=(V,r,ngay)=>{ const h=tinhHanVu(V,r); return !!h&&ngay>h; };

/* ---- số liệu một kỳ ---- */
const CONG={DT:['M','CD','DTL','DTBS','PH','TACH'],TT:['M','HL','DTBS_TA','PH','TACH','CD'],XX:['M','TC','HX','DTBS','PH']};
const F0={v:()=>true,b:()=>true};
function tinhKy(dsV,tu,den){
  const R={tu,den,DT:{},TT:{},XX:{}}, truoc=addDays(tu,-1);
  for(const g of ['DT','TT','XX']) Object.assign(R[g],{g,dong:[],cu:[],hc:[],tdc:[]});
  for(const V of dsV){
    const a=chayVu(V,truoc), z=chayVu(V,den); if(!z.v) continue;
    const ghi=(o,r,loc)=>{ for(const g of ['DT','TT','XX']){ const bc=V.bc.filter(b=>r.b[b.id]&&r.b[b.id].st===g&&r.b[b.id].tt===loc).map(b=>b.id), vu=r.v.st===g&&r.v.tt===loc?1:0; if(vu||bc.length) R[g][o].push({V,vu,bc,r}); } };
    if(a.v) ghi('cu',a,'dang');
    ghi('hc',z,'dang'); ghi('tdc',z,'tdc');
    for(const d of z.dong) if(d.ngay>=tu){ if(d.nhom==='TON') R[d.st].cu.push({...d,r:a}); else if(d.nhom!=='TONTDC') R[d.st].dong.push(d); }
  }
  /* trả hồ sơ rồi nhận lại ngay trong kỳ */
  for(const [g,tra,nhan] of [['TT','TRA_DT','HL'],['XX','TA_TRA','DTBS']]){ const L=R[g].dong; L.forEach((d,i)=>{ if(d.nhom!==tra) return; const l=L.find((x,j)=>j>i&&x.nhom===nhan&&!x.ghep&&x.V===d.V); if(l){ d.nhanLai=true; l.ghep=d; } }); }
  return R;
}
/* đếm vụ và bị can của các dòng, theo bộ lọc f = {v: V=>bool, b: (V,id)=>bool} */
const dem=(L,f=F0)=>L.reduce((x,d)=>({v:x.v+(d.vu&&f.v(d.V)?1:0),b:x.b+d.bc.filter(i=>f.b(d.V,i)).length}),{v:0,b:0});
const cong=(...a)=>a.reduce((x,y)=>({v:x.v+y.v,b:x.b+y.b}),{v:0,b:0}), tru=(x,y)=>({v:x.v-y.v,b:x.b-y.b});
const loc=(G,p)=>G.dong.filter(d=>(Array.isArray(p)?p.includes(d.nhom):p(d)));
/* các con số chính của một giai đoạn */
function soGd(G,f=F0){
  const g=G.g, n=k=>dem(loc(G,[k]),f), o={cu:dem(G.cu,f),hc:dem(G.hc,f),tdcCuoi:dem(G.tdc,f)};
  for(const k of [...CONG[g],'M_BC','KTDT','KTDT_L','TT','TT_L','TRA_DT','TA_TRA','TRA_KCN','TA_KCN','XX','DC','DCT','TDC','NHAP','CDI','HOAN','NGUNG']) o[k]=n(k);
  const tra=g==='TT'?'TRA_DT':'TA_TRA', nhan=g==='TT'?'HL':'DTBS';
  if(g!=='DT'){ const gh=loc(G,d=>d.ghep&&d.nhom===nhan); o.cungKy=dem(gh.map(d=>({...d,bc:d.ghep.bc})),f); o[nhan]=tru(o[nhan],o.cungKy); o.traChua=dem(loc(G,d=>d.nhom===tra&&!d.nhanLai),f); }
  else o.traChua={v:0,b:0};
  o.vao=cong(...CONG[g].map(k=>o[k]),g==='DT'?{v:0,b:o.M_BC.b}:{v:0,b:0});
  o.ts=tru(tru(cong(o.cu,o.vao),cong(o.CDI,o.NHAP)),o.traChua);
  o.gq=g==='DT'?cong(o.KTDT,o.KTDT_L,o.DC):g==='TT'?cong(o.TT,o.TT_L,o.DC):cong(o.XX,o.DC);
  o.con=tru(tru(o.ts,o.gq),o.TDC);
  return o;
}
