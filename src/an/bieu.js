/* ===== LẬP BIỂU 02, 03, 04, 10, 13, 13.2, 14 TỪ SỔ ===== */
const DONG={'02':null,'03':null}; /* tên dòng nạp ở cuối tệp */
const bcCua=(V,id)=>V.bc.find(b=>b.id===id)||{};
const dieuB=(V,id)=>gon(bcCua(V,id).dieu)||gon(V.dieu)||'?';
const ltpB=(V,id)=>+(bcCua(V,id).ltp||V.ltp||0);
/* ngày sinh: dd/mm/yyyy hoặc chỉ năm */
const tuoiLuc=(ns,ngay)=>{ if(!ns||!ngay) return null; const m=String(ns).match(/^(\d{4})(?:-(\d\d)-(\d\d))?$/); if(!m) return null; let t=+ngay.slice(0,4)-+m[1]; if(m[2]&&ngay.slice(5)<m[2]+'-'+m[3]) t--; return t; };
const ngayPt=V=>V.ngayPt||V.ngayKt||V.sk[0]?.ngay||'';
const tuoiB=(V,id)=>tuoiLuc(bcCua(V,id).ns,bcCua(V,id).ngayPt||ngayPt(V));
const NAMTH={1:5,2:10,3:15,4:20}, hetThoiHieu=V=>V.ngayPt&&V.ltp?edate(V.ngayPt,NAMTH[V.ltp]*12):'';
const fB=(p,f=F0)=>({v:f.v,b:(V,id)=>f.b(V,id)&&p(bcCua(V,id),V,id)}), fV=(p,f=F0)=>({v:V=>f.v(V)&&p(V),b:f.b});
const coBc=b=>!!b.bchua, laMoi=n=>[n,n+'_L'];
const dVu=L=>new Set(L.filter(d=>d.vu||d.bc.length).map(d=>d.V)).size;
/* số vụ/bị can theo căn cứ ở một cột của bảng DCC, TDL, TRL */
function theoMa(L,bang,cot,laVu,ma=s=>s.can){ const o={}; for(const d of L){ const x=bang[ma(d.sk)]?.[cot]; if(!x) continue; o[x]=(o[x]||0)+(laVu?d.vu:d.bc.length); } return o; }

function lapB02(R){
  const D_=R.DT, T_=R.TT, a=soGd(D_), t=soGd(T_), L={};
  const g=(o,dv,db)=>{ if(dv) L[dv]=o.v; if(db) L[db]=o.b; };
  /* điều tra */
  g(a.cu,57,64); g(a.DTL,58,65); g(a.DTBS,59,66); g(a.TACH,60,67); g(a.NHAP,61,68); g(a.PH,62,69);
  g(dem(loc(D_,d=>d.nhom==='PH'&&d.sk.ycVks)),63,70);
  L[71]=a.M.v; L[72]=a.M.b+a.M_BC.b; g(a.CD,73,74); g(a.CDI,75,76); g(a.ts,77,79);
  L[78]=soGd(D_,fV(V=>V.td)).ts.v;
  g(a.gq,83,86); L[84]=soGd(D_,fV(V=>V.rg)).gq.v; L[85]=soGd(D_,fV(V=>V.td)).gq.v;
  const gqD=loc(D_,['KTDT','KTDT_L','DC']), bchua=(L0,d0)=>['','ls','bcv','tgv'].forEach((k,i)=>L[d0+i]=dem(L0,fB(b=>k?b.bchua===k:!!b.bchua)).b);
  bchua(gqD,87);
  const dn=loc(D_,['KTDT','KTDT_L']); g(dem(dn),92,95); g(dem(loc(D_,['KTDT_L'])),93,96); g(dem(dn.filter(d=>d.qua)),94,99);
  L[97]=dem(dn,fB(b=>b.dv)).b; L[98]=dem(dn,fB(b=>b.dv&&b.ql)).b;
  const dc=loc(D_,['DC']); g(dem(dc),100,117); g(dem(dc.filter(d=>d.sauTra)),101,118);
  Object.assign(L,theoMa(dc,DCC,1,1),theoMa(dc,DCC,2,0));
  for(const [k,lv,lb] of [['29K1',111,128],['29K2',113,130]]){ const x=dc.filter(d=>d.sk.can===k); L[lv]=dem(x,fV(V=>V.tn)).v; L[lb]=dem(x,fV(V=>V.tn)).b; }
  const dct=loc(D_,['DCT']); g(dem(dct),115,132); g(dem(dct.filter(d=>d.sk.can==='157K5')),116,133);
  const td=loc(D_,['TDC']); g(dem(td),134,141); Object.assign(L,theoMa(td,TDL,1,1),theoMa(td,TDL,2,0)); bchua(td,147);
  g(a.tdcCuoi,151,153); L[152]=D_.tdc.filter(d=>d.vu&&hetThoiHieu(d.V)&&hetThoiHieu(d.V)<=R.den).length;
  g(a.con,154,156); L[155]=D_.hc.filter(d=>d.vu&&tinhHanVu(d.V,d.r)<R.den).length; bchua(D_.hc,157);
  const gh=loc(D_,['GH']); L[249]=dVu(gh); [250,251,252].forEach((k,i)=>L[k]=dVu(gh.filter(d=>i<2?d.lan===i+1:d.lan>=3)));
  /* truy tố */
  g(t.cu,260,265); g(t.PH,261,266); g(t.DTBS_TA,262,267); g(t.TACH,263,268); g(t.NHAP,264,269); g(t.M,270,271); g(t.HL,272,273); g(t.CD,274,275); g(t.CDI,276,277); g(t.traChua,278,279); g(t.ts,280,281);
  g(t.gq,282,285); L[283]=soGd(T_,fV(V=>V.rg)).gq.v; L[284]=soGd(T_,fV(V=>V.td)).gq.v; bchua(loc(T_,['TT','TT_L','DC']),286);
  const tt=loc(T_,['TT','TT_L']); g(dem(tt),292,296); g(dem(loc(T_,['TT_L'])),293,297); g(dem(tt.filter(d=>d.qua)),295,299);
  const dc2=loc(T_,['DC']); g(dem(dc2),300,310); g(dem(dc2.filter(d=>d.sauTra)),301,311);
  Object.assign(L,theoMa(dc2,DCC,3,1),theoMa(dc2,DCC,4,0)); L[323]=dem(dc2.filter(d=>MIEN.includes(d.sk.can)),fV(V=>V.tn)).b;
  const dct2=loc(T_,['DCT']); g(dem(dct2),308,324); g(dem(dct2.filter(d=>d.sk.can==='157K5')),309,325);
  const td2=loc(T_,['TDC']); g(dem(td2),326,332); Object.assign(L,theoMa(td2,TDL,3,1),theoMa(td2,TDL,4,0)); bchua(td2,338);
  g(t.tdcCuoi,342,343); g(t.con,344,346); L[345]=T_.hc.filter(d=>d.vu&&tinhHanVu(d.V,d.r)<R.den).length; bchua(T_.hc,347);
  L[351]=dVu(loc(T_,['GH']));
  const tra=loc(T_,d=>['TRA_DT','TRA_KCN'].includes(d.nhom)&&!d.ta), nhan=tra.filter(d=>d.nhom==='TRA_DT');
  g(dem(tra),352,367); L[353]=dem(tra,fV(V=>V.tn)).v; Object.assign(L,theoMa(tra,TRL,1,1,s=>s.lyDo));
  g(dem(nhan),361,368); Object.assign(L,theoMa(nhan,TRL,2,1,s=>s.lyDo)); L[369]=dem(tra.filter(d=>d.nhom==='TRA_KCN')).v;
  L[370]=dVu(tra.filter(d=>d.lan===2)); L[371]=dVu(tra.filter(d=>d.lan>2));
  return L;
}
function lapB03(R){
  const X=R.XX, a=soGd(X), L={}, g=(o,dv,db)=>{ if(dv) L[dv]=o.v; if(db) L[db]=o.b; };
  g(a.cu,1,5); g(a.HX,2,6); g(a.DTBS,3,7); g(a.PH,4,8); g(cong(a.M,a.TC),9,12); g(a.TC,10,13); g(a.traChua,15,16); g(a.ts,17,18);
  L[19]=dVu(loc(X,['NGUNG'])); L[21]=dVu(loc(X,['HOAN']));
  const xx=loc(X,['XX']), cv=p=>xx.filter(d=>p(d.V,d.sk)).length;
  L[22]=xx.length; L[23]=xx.filter(d=>d.bc.some(i=>bcCua(d.V,i).bchua)).length; L[24]=xx.filter(d=>d.bc.some(i=>bcCua(d.V,i).bchua==='ls')).length;
  L[27]=cv((V,s)=>s.lanhDao); L[28]=cv(V=>V.rg); L[29]=cv(V=>V.td); L[30]=cv((V,s)=>s.trucTuyen); L[31]=cv((V,s)=>s.soHoa); L[32]=cv((V,s)=>s.rkn); L[33]=cv((V,s)=>s.rkn&&s.trucTuyen); L[34]=xx.filter(d=>d.lai).length;
  const kq=(p)=>xx.reduce((n,d)=>n+d.bc.filter(i=>p(d.sk.kq?.[i]||{},bcCua(d.V,i))).length,0);
  L[35]=kq(()=>1); ['','ls','bcv','tgv'].forEach((k,i)=>L[36+i]=kq((q,b)=>k?b.bchua===k:!!b.bchua));
  L[40]=kq(q=>q.hp==='KPT'); L[42]=kq(q=>!!q.khac); L[43]=kq(q=>q.khac==='nang'); L[44]=kq(q=>q.khac==='bang'); L[45]=kq(q=>q.khac==='nhe');
  L[46]=kq(q=>!!q.khoan); L[47]=kq(q=>q.khoan==='nhe'); L[48]=kq(q=>q.khoan==='nang'); L[49]=kq(q=>!!q.hpKhac); L[50]=kq(q=>q.hpKhac==='nang'); L[51]=kq(q=>q.hpKhac==='nhe');
  const dc=loc(X,['DC']); g(dem(dc),52,61); Object.assign(L,theoMa(dc,DCC,5,1),theoMa(dc,DCC,6,0)); g(dem(loc(X,['DCT'])),60,69);
  const td=loc(X,['TDC']); g(dem(td),70,76); Object.assign(L,theoMa(td,TDL,5,1),theoMa(td,TDL,6,0));
  g(a.tdcCuoi,82,83); g(a.con,84,86); L[85]=X.hc.filter(d=>d.vu&&tinhHanVu(d.V,d.r)<R.den).length;
  const tra=loc(X,['TA_TRA','TA_KCN']), nhan=loc(X,['TA_TRA']);
  g(dem(tra),88,111); Object.assign(L,theoMa(tra,TRL,3,1,s=>s.lyDo)); g(dem(nhan),98,113); Object.assign(L,theoMa(nhan,TRL,4,1,s=>s.lyDo));
  L[109]=dem(loc(X,['TA_KCN'])).v; L[112]=dem(tra,fV(V=>V.tn)).b; L[114]=dVu(tra.filter(d=>d.lan===2)); L[115]=dVu(tra.filter(d=>d.lan>2));
  const rut=dc.filter(d=>d.sk.can==='RUT'); g(dem(rut),116,120);
  return L;
}
/* các ràng buộc phải đúng giữa các dòng */
const RANG={'02':[[77,[83,134,154],'vụ án điều tra'],[79,[86,141,156],'bị can điều tra'],[280,[282,326,344],'vụ án truy tố'],[281,[285,332,346],'bị can truy tố'],[83,[92,100],'vụ án CQĐT giải quyết'],[86,[95,117],'bị can CQĐT giải quyết'],[282,[292,300],'vụ án VKS giải quyết'],[285,[296,310],'bị can VKS giải quyết']],
 '03':[[17,[22,52,70,84],'vụ án xét xử'],[18,[35,61,76,86],'bị cáo xét xử']]};
function kiemRang(k,L){ return (RANG[k]||[]).filter(([a,bs])=>(L[a]||0)!==bs.reduce((s,b)=>s+(L[b]||0),0)).map(([a,bs,t])=>`Dòng ${a} (${t}) = ${L[a]||0} nhưng ${bs.join(' + ')} = ${bs.reduce((s,b)=>s+(L[b]||0),0)}`); }
/* dòng tự tính của mỗi biểu: mọi dòng phép tính có ghi, kể cả khi bằng 0 */
const RONG=()=>{ const G=g=>({g,dong:[],cu:[],hc:[],tdc:[]}); return {tu:'2000-01-01',den:'2000-01-31',DT:G('DT'),TT:G('TT'),XX:G('XX')}; };
const cot=(bang,ds)=>Object.values(bang).flatMap(x=>ds.map(i=>x[i])).filter(Boolean);
let _tu=null; const TU=k=>(_tu??={'02':new Set([...Object.keys(lapB02(RONG())).map(Number),...cot(DCC,[1,2,3,4]),...cot(TDL,[1,2,3,4]),...cot(TRL,[1,2])]),'03':new Set([...Object.keys(lapB03(RONG())).map(Number),...cot(DCC,[5,6]),...cot(TDL,[5,6]),...cot(TRL,[3,4])])})[k];

/* ---- biểu theo điều luật ---- */
const TUOI=(t,ds)=>t==null?'':t<16?ds[0]:t<18?ds[1]:t<=30?ds[2]:t<=70?ds[3]:ds[4];
function dsDieu(R){ const s=new Set(); for(const g of ['DT','TT','XX']) for(const L of [R[g].dong,R[g].cu,R[g].hc,R[g].tdc]) for(const d of L){ if(d.vu) s.add(gon(d.V.dieu)||'?'); d.bc.forEach(i=>s.add(dieuB(d.V,i))); } return [...s].sort((a,b)=>parseInt(a)-parseInt(b)||a.localeCompare(b)); }
const tenDieu=(d,dsV)=>{ for(const V of dsV){ if(gon(V.dieu)===d&&V.toi) return V.toi; for(const b of V.bc) if(gon(b.dieu)===d&&b.toi) return b.toi; } return TOIDANH.find(t=>String(t[1])===d)?.[2]||''; };
function bangTheoDieu(k,R,dsV){
  const {ma}=traiMau(MAU[k]), hang=[], f=d=>({v:V=>(gon(V.dieu)||'?')===d,b:(V,id)=>dieuB(V,id)===d});
  const dieu=k==='04'?[...new Set(loc(R.XX,['XX']).flatMap(x=>x.bc.map(i=>gon(x.sk.kq?.[i]?.dieu)||dieuB(x.V,i))))].sort((a,b)=>parseInt(a)-parseInt(b))
    :k==='14'?[...new Set(loc(R.DT,['M']).filter(d=>(d.V.bh||[]).length).map(d=>gon(d.V.dieu)||'?'))]:dsDieu(R);
  for(const d of dieu){ const o=(k==='04'?b04:k==='10'?b10:k==='13'?b13:k==='13.2'?b132:b14)(R,f(d),d); if(ma.some(m=>o[m])) hang.push({dieu:d,ten:tenDieu(d,dsV),o}); }
  const tong={}; ma.forEach(m=>tong[m]=hang.reduce((s,h)=>s+(h.o[m]||0),0));
  return {ma,hang,tong};
}
const lamVBP=(o,p,x,pn)=>{ o[p+'v']=x.v; o[p+'b']=x.b; if(pn!=null) o[p+'p']=pn; };
function b10(R,f){
  const o={}, pn=f2=>fB(b=>b.pn,f2), cn=f2=>fB(b=>!b.pn,f2);
  for(const [p,G,ds] of [['D',R.DT],['T',R.TT],['X',R.XX]]){
    const s=soGd(G,f), sp=soGd(G,pn(f)); lamVBP(o,p+'ts',s.ts,sp.ts.b);
    const n=(ks,ff=f)=>dem(loc(G,ks),ff);
    if(p==='D'){ lamVBP(o,'Dm',{v:s.M.v,b:s.M.b+s.M_BC.b},sp.M.b+sp.M_BC.b); lamVBP(o,'Dk',n(['KTDT','KTDT_L']),n(['KTDT','KTDT_L'],pn(f)).b); lamVBP(o,'Dd',n(['DC','DCT']),n(['DC','DCT'],pn(f)).b); lamVBP(o,'Dc',n(['TDC']));
      const m=loc(G,['M','M_BC']), c=q=>dem(m,fB(q,cn(f))).b;
      ['Dt1','Dt2','Dt3','Dt4','Dt5'].forEach(x=>o[x]=0); m.forEach(d=>d.bc.filter(i=>f.b(d.V,i)&&!bcCua(d.V,i).pn).forEach(i=>{ const k=TUOI(tuoiB(d.V,i),['Dt1','Dt2','Dt3','Dt4','Dt5']); if(k) o[k]++; }));
      [0,1,2,3,4].forEach(h=>o['Dh'+h]=c(b=>b.hv!==''&&b.hv!=null&&+b.hv===h)); o.D_nu=c(b=>b.gt==='nu'); o.D_dt=c(b=>b.dt); o.D_dv=c(b=>b.dv); o.D_ql=c(b=>b.dv&&b.ql); o.D_nn=c(b=>b.nn); o.Dtp=c(b=>!!b.tp); }
    if(p==='T'){ const t=loc(G,['TT','TT_L']); lamVBP(o,'Tt',dem(t,f),dem(t,pn(f)).b); lamVBP(o,'Td',n(['DC','DCT']),n(['DC','DCT'],pn(f)).b); lamVBP(o,'Tc',n(['TDC'])); lamVBP(o,'Tr',n(['TRA_DT']));
      [1,2,3,4].forEach(l=>o['Tl'+l]=dem(t,{v:f.v,b:(V,id)=>f.b(V,id)&&ltpB(V,id)===l}).b);
      const c=q=>dem(t,fB(q,cn(f))).b; ['Tu1','Tu2','Tu3','Tu4','Tu5'].forEach(x=>o[x]=0); t.forEach(d=>d.bc.filter(i=>f.b(d.V,i)&&!bcCua(d.V,i).pn).forEach(i=>{ const k=TUOI(tuoiB(d.V,i),['Tu1','Tu2','Tu3','Tu4','Tu5']); if(k) o[k]++; }));
      o.T_nu=c(b=>b.gt==='nu'); o.T_dt=c(b=>b.dt); o.T_dv=c(b=>b.dv); o.T_ql=c(b=>b.dv&&b.ql); o.T_nn=c(b=>b.nn); }
    if(p==='X'){ lamVBP(o,'Xx',n(['XX']),n(['XX'],pn(f)).b); lamVBP(o,'Xd',n(['DC','DCT']),n(['DC','DCT'],pn(f)).b); lamVBP(o,'Xc',n(['TDC'])); lamVBP(o,'Xr',n(['TA_TRA'])); }
  }
  return o;
}
function b04(R,f,dieu){
  const o={}; for(const d of loc(R.XX,['XX'])) for(const i of d.bc){ const q=d.sk.kq?.[i]||{}, b=bcCua(d.V,i); if((gon(q.dieu)||dieuB(d.V,i))!==dieu) continue;
    o.tong=(o.tong||0)+1; if(b.pn) o.pn=(o.pn||0)+1;
    let h=q.hp; if(h==='TU'){ const m=+q.tu||0; h=m<=36?'T3':m<=84?'T7':m<=180?'T15':'T15P'; } if(h) o[h]=(o[h]||0)+1;
    for(const x of q.hpbs||[]) o[x]=(o[x]||0)+1; }
  return o;
}
function b13(R,f0){
  const f=fB((b,V,id)=>{ const t=tuoiB(V,id); return t!=null&&t<18; },f0), o={}, c=(L,q)=>dem(L,fB(q,f)).b;
  const D_=R.DT, T_=R.TT, X=R.XX, sD=soGd(D_,f), sT=soGd(T_,f), sX=soGd(X,f);
  o.Dts=sD.ts.b; o.Dtg=soGd(D_,fB(b=>b.tg,f)).ts.b; const m=loc(D_,['M','M_BC']); o.Dm=c(m,()=>1);
  const t14=(b,V,id)=>tuoiB(V,id)<16;
  o.D14=dem(m,fB(t14,f)).b; o.Dnu=c(m,b=>b.gt==='nu'); o.Dnn=c(m,b=>b.nn); o.Ddt=c(m,b=>b.dt); o.Dlt=c(m,b=>b.lt); o.Dlh=c(m,b=>b.lh); o.Dmc=c(m,b=>b.mc); o.Dkt=c(m,b=>b.kt); o.Dng=c(m,b=>b.ng); o.Ddp=c(m,b=>b.dp); o.Dxg=c(m,b=>b.dp&&b.xg);
  [0,1,2,3].forEach(h=>o['Dh'+h]=c(m,b=>b.hv!==''&&b.hv!=null&&+b.hv===h));
  o.Dk=c(loc(D_,['KTDT','KTDT_L']),()=>1); const dc=loc(D_,['DC','DCT']); o.Dd=c(dc,()=>1);
  const dcl=(L,p)=>dem(L.filter(d=>p(d.sk)),f).b;
  o.Ddm=dcl(dc,s=>MIEN.includes(s.can)); o.Ddk=dcl(dc,s=>s.can==='157K12'); o.Ddh=dcl(dc,s=>s.hc);
  o.Tts=sT.ts.b; o.Ttg=soGd(T_,fB(b=>b.tg,f)).ts.b; const t=loc(T_,['TT','TT_L']); o.Tt=c(t,()=>1);
  o.T14=dem(t,fB(t14,f)).b; o.Tnu=c(t,b=>b.gt==='nu'); o.Tnn=c(t,b=>b.nn); o.Tdt=c(t,b=>b.dt); [0,1,2,3].forEach(h=>o['Th'+h]=c(t,b=>b.hv!==''&&b.hv!=null&&+b.hv===h));
  const dc2=loc(T_,['DC','DCT']); o.Td=c(dc2,()=>1); o.Tdm=dcl(dc2,s=>MIEN.includes(s.can)); o.Tdk=dcl(dc2,s=>s.can==='157K12'); o.Tdh=dcl(dc2,s=>s.hc);
  o.Xts=sX.ts.b; o.Xtg=soGd(X,fB(b=>b.tg,f)).ts.b; const xx=loc(X,['XX']); o.Xx=c(xx,()=>1);
  o.X16=dem(xx,fB((b,V,id)=>tuoiB(V,id)>=16,f)).b; o.Xld=c(xx,b=>!b.tp); o.Xtp=c(xx,b=>b.tp==='tp'); o.Xtn=c(xx,b=>b.tp==='tpnh');
  for(const d of xx) for(const i of d.bc){ if(!f.b(d.V,i)) continue; const q=d.sk.kq?.[i]||{}; let h=q.hp; if(h==='TU'){ const mo=+q.tu||0; h=mo<=36?'T3':mo<84?'T7':'T9'; }
    const k={KPT:'XKPT',MHP:'XMHP',CC:'XCC',PT:'XPT',CTKGG:'XCTKGG',TREO:'XTREO',T3:'XT3',T7:'XT7',T9:'XT9',TGD:'XTGD'}[h]; if(k) o[k]=(o[k]||0)+1; if((q.ch||[]).includes('gdx')) o.Xgdx=(o.Xgdx||0)+1; }
  const dc3=loc(X,['DC','DCT']); o.Xd=c(dc3,()=>1); o.Xdm=dcl(dc3,s=>MIEN.includes(s.can)); o.Xdr=dcl(dc3,s=>s.can==='RUT'&&s.mien);
  return o;
}
function b132(R,f0){
  const f=fB((b,V,id)=>{ const t=tuoiB(V,id); return t!=null&&t<18; },f0), o={};
  const ghi=(p,d,i,ch)=>{ if(!f.b(d.V,i)||!ch.length) return; o[p+'n']=(o[p+'n']||0)+1; for(const m of ch) o[p+m]=(o[p+m]||0)+1; };
  for(const [p,G] of [['D',R.DT],['T',R.TT]]) for(const d of loc(G,['DC'])) if(d.sk.can==='91K2') d.bc.forEach(i=>ghi(p,d,i,d.sk.ch?.[i]||d.sk.chChung||[]));
  for(const d of loc(R.XX,['XX'])) d.bc.forEach(i=>{ const q=d.sk.kq?.[i]||{}; ghi('X',d,i,[...(q.ch||[]),...(q.hp==='TGD'?['tgd']:[])]); });
  o.tong=(o.Dn||0)+(o.Tn||0)+(o.Xn||0); return o;
}
function b14(R,f0,dieu){
  const o={}, c=k=>o[k]=(o[k]||0)+1;
  for(const d of loc(R.DT,['M'])){ if((gon(d.V.dieu)||'?')!==dieu) continue;
    for(const h of d.V.bh||[]){ const t=tuoiLuc(h.ns,ngayPt(d.V)); if(t==null||t>=18) continue; c('tong'); c(h.gt==='nu'?'nu':'nam'); c(t<6?'t1':t<10?'t2':t<13?'t3':t<16?'t4':'t5'); c(h.dt?'dtts':'kinh'); if(h.kt) c('kt'); if(h.lt) c('lt'); if(h.qh) c('q'+h.qh); (h.hq||[]).forEach(x=>c(x)); } }
  return o;
}
