/* ===== SỔ THỤ LÝ ÁN HÌNH SỰ: giao diện ===== */
const DV=()=>G.goc().donvi||'';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const trong=()=>({ver:1,caidat:{canhbao:7},ksv:[],vu:[],tay:{},bo:[]});
let D, UNDO=[], REDO=[];
const lay=()=>{ const g=G.goc(); D=g.an??=trong(); D.caidat??={canhbao:7}; D.caidat.canhbao??=7; D.tay??={}; D.ksv??=[]; D.bo??=[]; D.vu??=[]; return D; };
const thangNay=()=>todayISO().slice(0,7);
const V0={tab:'DT',q:'',ksv:'',loc:'',bieu:'02',kieu:'thang',thang:thangNay(),tu:'',den:'',chiCo:false};
const TABS=[['DT','Điều tra'],['TT','Truy tố'],['XX','Xét xử'],['TDC','Tạm đình chỉ'],['XONG','Đã kết thúc'],['BIEU','Biểu thống kê'],['CD','Dữ liệu và cài đặt']];
const tenDau=s=>(VAO[s.loai]?.[0]||TENVAO[s.loai]||s.loai)+(s.loai==='TON'||s.loai==='CD'||s.loai==='TACH'?` (${GD[s.st]})`:'');
const tenVao=(k,st)=>k==='M'?{DT:'Khởi tố',TT:'Nhận hồ sơ đề nghị truy tố',XX:'Nhận hồ sơ truy tố'}[st]:TENVAO[k]||'';
const TENVAO={M:'Khởi tố',HL:'Nhận lại sau điều tra bổ sung',DTBS:'Điều tra bổ sung',DTBS1:'Điều tra bổ sung (Tòa án trả)',DTBS2:'Điều tra bổ sung (VKS trả)',DTBS_TA:'Tòa án trả hồ sơ',PH:'Phục hồi',CD:'Nơi khác chuyển đến',DTL:'Điều tra lại',TC:'Cấp trên phân công',HX:'Xét xử lại',TON:'Đang giải quyết',TACH:'Tách từ vụ khác'};

function luu(){ G.luu(); }
function doi(viec,fn,ten){ if(G.chiXem()){ ve(); return bao('Tài khoản này chỉ được xem, không sửa được.'); } lay(); const s=JSON.stringify(D); fn(); UNDO.push({s,ten:ten||viec||'thay đổi'}); if(UNDO.length>60) UNDO.shift(); REDO=[]; luu(); ve(); if(viec) bao(viec,true); }
function buoc(tu,sang,chu){ if(G.chiXem()) return; lay(); const m=tu.pop(); if(!m) return; sang.push({s:JSON.stringify(D),ten:m.ten}); D=JSON.parse(m.s); G.goc().an=D; luu(); ve(); bao(`${chu}: ${m.ten.replace(/\.$/,'')}`); }
const hoantac=()=>buoc(UNDO,REDO,'Đã hoàn tác'), lamlai=()=>buoc(REDO,UNDO,'Đã làm lại');
let _bt; function bao(t,coUndo){ const b=$('#anBao'); b.innerHTML=`<span>${esc(t)}</span>${coUndo?'<button data-a="undo">Hoàn tác</button>':''}`; b.classList.add('hien'); clearTimeout(_bt); _bt=setTimeout(()=>b.classList.remove('hien'),5000); }

/* ---- trạng thái ---- */
const tinhAll=()=>D.vu.map(V=>({V,r:chayVu(V)}));
const conLai=h=>h?diffDays(h,todayISO())+1:null;
const mauHan=(c,r)=>c==null?'':c<1?'den':c<=D.caidat.canhbao?'do':r.gh.length?'xanh':'';
const tenToi=V=>[V.dieu?`Điều ${V.dieu}`:'',V.toi].filter(Boolean).join(' – ');
const tenBc=V=>V.bc.map(b=>b.ten).join(', ');
const vuCo=(r,tt)=>Object.values(r.b).some(x=>x.tt===tt);
function phan(){
  const a=tinhAll(), o={DT:[],TT:[],XX:[],TDC:[],XONG:[]};
  for(const x of a){ if(!x.r.v) continue; const {st,tt}=x.r.v; if(tt==='dang') o[st].push(x); if(tt==='tdc'||vuCo(x.r,'tdc')) o.TDC.push(x); if((tt==='xong'||tt==='di')&&!vuCo(x.r,'tdc')) o.XONG.push(x); }
  return o;
}
const timKsv=(x,f)=>(!f.q||fold([x.V.ten,x.V.dieu,x.V.toi,x.V.ksv,x.V.soKt,tenBc(x.V)].join(' ')).includes(fold(f.q)))&&(!f.ksv||fold(x.V.ksv)===fold(f.ksv));

/* ---- vẽ ---- */
function ve(){
  lay();
  const p=phan(), dem={DT:p.DT.length,TT:p.TT.length,XX:p.XX.length,TDC:p.TDC.length,XONG:p.XONG.length};
  $('#anTabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" aria-selected="${V0.tab===k}" data-tab="${k}">${n}${k in dem?` <b>${dem[k]}</b>`:''}</button>`).join('');
  for(const [id,a,n] of [['#anUndo',UNDO,'Hoàn tác'],['#anRedo',REDO,'Làm lại']]){ const b=$(id), m=a.at(-1); b.disabled=!m; b.title=m?`${n}: ${m.ten}`:`Chưa có gì để ${n.toLowerCase()}`; }
  document.body.dataset.antab=V0.tab;
  if(['DT','TT','XX'].includes(V0.tab)) veGd(V0.tab,p[V0.tab]); else if(V0.tab==='TDC') veTdc(p.TDC); else if(V0.tab==='XONG') veXong(p.XONG); else if(V0.tab==='BIEU') veBieu(); else veCd();
}
const oTim=()=>`<label class="tim"><span class="an">Tìm</span><input type="search" data-f="q" value="${esc(V0.q)}" placeholder="Tìm tên vụ án, bị can, điều luật, Kiểm sát viên…"></label>`;
const chonKsv=()=>{ const ds=[...new Set(D.vu.map(V=>V.ksv).filter(Boolean))].sort(); return ds.length?`<select data-f="ksv" aria-label="Kiểm sát viên"><option value="">Tất cả Kiểm sát viên</option>${ds.map(k=>`<option ${k===V0.ksv?'selected':''}>${esc(k)}</option>`).join('')}</select>`:''; };
const inDau=t=>`<div class="indau"><p>VIỆN KIỂM SÁT NHÂN DÂN<br><b>${esc(DV().replace(/^VKSND\s*/i,'').toUpperCase())}</b></p><h2>${esc(t)}</h2><p>Tính đến ngày ${vn(todayISO())}</p></div>`;
const batDau=()=>`<div class="rong dau0"><h2>Bắt đầu sổ thụ lý án hình sự</h2><p>Tin báo có kết quả khởi tố từ ngày ${vn(D.tuNgay)} sẽ tự chuyển sang đây. Vụ án đang giải quyết từ trước thì bấm Thụ lý vụ án, chọn cách thụ lý “Đang có từ trước khi dùng phần mềm” để đưa vào đúng giai đoạn.</p><div class="nutn"><button class="chinh" data-a="them">Thụ lý vụ án</button></div></div>`;

function veGd(st,ds){
  const cho=st==='DT'?tinCho().length:0, dai=cho?`<div class="vl khongin cho"><span><b>${cho} tin báo đã khởi tố</b> chưa có trong sổ án (khởi tố trước ngày ${vn(D.tuNgay)} hoặc đã bỏ qua).</span><button class="phu nho2" data-a="tinCho">Xem và đưa vào sổ</button></div>`:'';
  if(!D.vu.length){ $('#anMan').innerHTML=dai+batDau(); return; }
  const a=ds.map(x=>{ const h=tinhHanVu(x.V,x.r), c=conLai(h); return {...x,h,c,m:mauHan(c,x.r)}; }).sort((x,y)=>(x.h||'9')<(y.h||'9')?-1:1);
  const nb=a.reduce((s,x)=>s+Object.values(x.r.b).filter(b=>b.tt==='dang'&&b.st===st).length,0), d=m=>a.filter(x=>x.m===m).length;
  const f=a.filter(x=>timKsv(x,V0)&&(!V0.loc||x.m===V0.loc));
  $('#anMan').innerHTML=dai+`<section class="phep"><div class="so"><strong>${a.length}</strong><span>Vụ án đang ${GD[st].toLowerCase()}</span></div><div class="so"><strong>${nb}</strong><span>${st==='XX'?'Bị cáo':'Bị can'}</span></div><div class="so den"><strong>${d('den')}</strong><span>Quá hạn</span></div><div class="so do"><strong>${d('do')}</strong><span>Sắp hết hạn (≤ ${D.caidat.canhbao} ngày)</span></div><div class="so"><strong>${d('xanh')}</strong><span>Đã gia hạn</span></div></section>
  <div class="thanh"><div class="nhom" role="group" aria-label="Lọc theo thời hạn">${[['','Tất cả',a.length],['den','Quá hạn',d('den')],['do','Sắp hết hạn',d('do')],['xanh','Đã gia hạn',d('xanh')]].map(([k,n,s])=>`<button data-loc="${k}" aria-pressed="${V0.loc===k}" class="${k}">${k?'<u></u>':''}${n} <b>${s}</b></button>`).join('')}</div>${oTim()}${chonKsv()}<button class="phu" data-a="in">In danh sách</button></div>
  ${inDau(`Danh sách vụ án đang ${GD[st].toLowerCase()}`)}
  <div class="bang"><table class="ds"><thead><tr><th>STT</th><th>Vụ án</th><th>Nhận hồ sơ</th><th>Kiểm sát viên</th><th>Hết hạn</th><th>Còn lại</th><th class="khongin"></th></tr></thead><tbody>
  ${f.map((x,i)=>`<tr data-vu="${x.V.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="xem">${esc(x.V.ten)}</button><small>${x.V.tin?'<em class="nhan">Từ tin báo</em> ':''}${!x.V.ltp?'<em class="nhan do2">Chưa có loại tội phạm</em> ':''}${esc(tenToi(x.V))}${x.V.bc.length?` · ${x.V.bc.filter(b=>x.r.b[b.id]?.tt==='dang'&&x.r.b[b.id].st===st).map(b=>esc(b.ten)).join(', ')}`:' · chưa có bị can'}</small></td>
  <td class="g" data-l="Nhận hồ sơ">${vn(x.r.vaoGd.ngay)}<small>${tenVao(x.r.vaoGd.k,st)}</small></td><td data-l="Kiểm sát viên">${esc(x.V.ksv)||'–'}</td>
  <td class="g han" data-l="Hết hạn">${vn(x.h)||'–'}${x.r.gh.length?`<small>gia hạn ${x.r.gh.length} lần, hạn đầu ${vn(hanDau(x.V,x.r))}</small>`:''}</td>
  <td class="cl" data-l="Còn lại">${x.c==null?'–':`<span class="the ${x.m}">${x.c<1?`Quá ${1-x.c} ngày`:`${x.c} ngày`}</span>`}</td><td class="khongin"><button class="chinh nho2" data-a="xuly">Xử lý</button></td></tr>`).join('')
  ||`<tr><td colspan="7">${`<div class="rong">${a.length?'Không có vụ án nào khớp bộ lọc.':`Chưa có vụ án nào đang ${GD[st].toLowerCase()}.`}</div>`}</td></tr>`}</tbody></table></div>`;
}
function veTdc(ds){
  const f=ds.filter(x=>timKsv(x,V0));
  $('#anMan').innerHTML=`<div class="thanh">${oTim()}${chonKsv()}<button class="phu" data-a="in">In danh sách</button></div>${inDau('Danh sách vụ án, bị can tạm đình chỉ')}
  <div class="bang"><table class="ds"><thead><tr><th>STT</th><th>Vụ án</th><th>Giai đoạn</th><th>Tạm đình chỉ</th><th>Hết thời hiệu</th><th class="khongin"></th></tr></thead><tbody>
  ${f.map((x,i)=>{ const t=[...x.V.sk].reverse().find(s=>s.loai==='TDC'||s.loai==='TON'&&s.tt==='tdc'), bc=x.V.bc.filter(b=>x.r.b[b.id]?.tt==='tdc'), st=bc[0]?x.r.b[bc[0].id].st:x.r.v.st, hh=hetThoiHieu(x.V);
    return `<tr data-vu="${x.V.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="xem">${esc(x.V.ten)}</button><small>${esc(tenToi(x.V))}${bc.length?' · '+bc.map(b=>esc(b.ten)).join(', '):''}${x.r.v.tt==='dang'?' · vụ án vẫn đang giải quyết với bị can khác':''}</small></td><td data-l="Giai đoạn">${GD[st]}</td>
    <td data-l="Tạm đình chỉ">${vn(t?.ngay)}<small>${esc(TDL[t?.lyDo]?.[0]||'')}${t?.so?' · QĐ '+esc(t.so):''}</small></td><td class="g" data-l="Hết thời hiệu">${hh?`<span class="${hh<=todayISO()?'the den':''}">${vn(hh)}</span>`:'<small>Chưa có ngày phạm tội</small>'}</td>
    <td class="khongin nutd"><button class="phu nho2" data-a="ph">Phục hồi</button> <button class="phu nho2" data-a="dct">Đình chỉ</button></td></tr>`; }).join('')||`<tr><td colspan="6"><div class="rong">Không có vụ án nào đang tạm đình chỉ.</div></td></tr>`}</tbody></table></div>`;
}
const ketQua=(V,r)=>{ const s=[...V.sk].reverse().find(s=>['XX','DC','DCT','NHAP','CDI','TT'].includes(s.loai)); return s?`${tenSk(s.loai,r.v.st)} ${vn(s.ngay)}`:''; };
function veXong(ds){
  const f=ds.filter(x=>timKsv(x,V0)).sort((a,b)=>(b.V.sk.at(-1).ngay).localeCompare(a.V.sk.at(-1).ngay));
  $('#anMan').innerHTML=`<div class="thanh">${oTim()}${chonKsv()}<button class="phu" data-a="in">In danh sách</button></div>${inDau('Danh sách vụ án đã kết thúc')}
  <div class="bang"><table class="ds"><thead><tr><th>STT</th><th>Vụ án</th><th>Kết quả</th><th>Kiểm sát viên</th></tr></thead><tbody>
  ${f.map((x,i)=>`<tr data-vu="${x.V.id}"><td class="g" data-l="STT">${i+1}</td><td class="nd"><button class="ten" data-a="xem">${esc(x.V.ten)}</button><small>${x.V.tin?'<em class="nhan">Từ tin báo</em> ':''}${!x.V.ltp?'<em class="nhan do2">Chưa có loại tội phạm</em> ':''}${esc(tenToi(x.V))}${x.V.bc.length?' · '+esc(tenBc(x.V)):''}</small></td><td data-l="Kết quả">${esc(ketQua(x.V,x.r))}</td><td data-l="Kiểm sát viên">${esc(x.V.ksv)||'–'}</td></tr>`).join('')||`<tr><td colspan="4"><div class="rong">Chưa có vụ án nào kết thúc.</div></td></tr>`}</tbody></table></div>`;
}

/* ---- hộp thoại ---- */
const H=$('#anHop');
function mo(html,ok,dl){ lay(); H.innerHTML=html; H._ok=ok; H._D=D; Object.assign(H.dataset,{sk:''},dl||{}); if(!H.open) H.showModal(); $('[autofocus]',H)?.focus(); }
const dong=()=>H.close();
const dau=(t,p='')=>`<header><h2>${t}</h2>${p?`<p>${p}</p>`:''}</header>`;
const chan=(ok,x='')=>`<p class="loi" role="alert"></p><footer>${x}<span></span><button type="button" class="phu" data-a="dong">Đóng</button>${ok?`<button class="chinh">${ok}</button>`:''}</footer>`;
const oNgay=(n,v,l,bb)=>`<label><span>${l}</span><span class="ngay"><input name="${n}" inputmode="numeric" autocomplete="off" placeholder="ngày/tháng/năm" value="${vn(v)}" ${bb?'required':''}><button type="button" data-a="lich" aria-label="Chọn trên lịch">Lịch</button><input type="date" tabindex="-1" aria-hidden="true"></span></label>`;
const oChon=(n,l,ds,v,x="")=>`<label><span>${l}</span><select name="${n}" ${x}>${ds.map(([k,t])=>`<option value="${k}" ${String(v??'')===String(k)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const oTich=(n,l,v,x='')=>`<label class="tich"><input type="checkbox" name="${n}" ${v?'checked':''} ${x}> ${l}</label>`;
const oChu=(n,l,v,x="")=>`<label><span>${l}</span><input name="${n}" value="${esc(v??'')}" ${x}></label>`;
const nsVn=v=>/^\d{4}$/.test(v||'')?v:vn(v);
const docNs=v=>{ v=gon(v); return !v?'':/^\d{4}$/.test(v)?v:parseDate(v); };
const TDHV=[['','Chưa rõ'],[0,'Không biết chữ'],[1,'Tiểu học'],[2,'Trung học cơ sở'],[3,'Trung học phổ thông'],[4,'Đại học trở lên']];
/* khối nhập một bị can */
function khoiBc(b={},i){
  return `<fieldset class="bcb" data-i="${i}" data-id="${b.id||''}"><legend>Bị can ${i+1}</legend>
  <div class="dong ba">${oChu('','Họ tên',b.ten,'data-k="ten"')}<label>Ngày sinh <small>(hoặc năm sinh)</small><input data-k="ns" value="${nsVn(b.ns)}" placeholder="dd/mm/yyyy"></label>${oChon('','Giới tính',[['nam','Nam'],['nu','Nữ']],b.gt,'data-k="gt"')}</div>
  <div class="dong ba">${oChon('','Trình độ học vấn',TDHV,b.hv,'data-k="hv"')}${oChon('','Tiền án',[['','Không'],['tp','Tái phạm'],['tpnh','Tái phạm nguy hiểm']],b.tp,'data-k="tp"')}${oChon('','Người bào chữa',[['','Không có'],['ls','Luật sư'],['bcv','Bào chữa viên nhân dân'],['tgv','Trợ giúp viên pháp lý']],b.bchua,'data-k="bchua"')}</div>
  <div class="dong ba">${oChu('','Điều luật riêng <small>(nếu khác vụ án)</small>',b.dieu,'data-k="dieu" inputmode="numeric"')}${oChon('','Loại tội phạm riêng',[['','Như vụ án'],...Object.entries(LTP)],b.ltp,'data-k="ltp"')}${oChu('','Ngày phạm tội riêng',vn(b.ngayPt),'data-k="ngayPt" placeholder="dd/mm/yyyy"')}</div>
  <div class="tichs">${[['tg','Bị tạm giam'],['dt','Dân tộc thiểu số'],['dv','Đảng viên'],['ql','Đảng viên giữ chức vụ quản lý'],['nn','Người nước ngoài, không quốc tịch'],['pn','Là pháp nhân']].map(([k,t])=>oTich('',t,b[k],`data-k="${k}"`)).join('')}</div>
  <details class="them1"><summary>Nếu dưới 18 tuổi (Biểu 13)</summary><div class="tichs">${[['lt','Đi lang thang'],['lh','Bố mẹ đã ly hôn'],['mc','Mồ côi bố, mẹ'],['kt','Khuyết tật, tàn tật'],['ng','Nghiện ma túy'],['dp','Đồng phạm với người từ đủ 18 tuổi'],['xg','Do người từ đủ 18 tuổi xúi giục']].map(([k,t])=>oTich('',t,b[k],`data-k="${k}"`)).join('')}</div></details>
  <button type="button" class="lk xoa1" data-a="boBc">Bỏ bị can này</button></fieldset>`;
}
function docBc(el){
  const o={}, g=k=>$(`[data-k="${k}"]`,el);
  for(const k of ['ten','gt','hv','tp','bchua','dieu','ltp']) o[k]=gon(g(k).value);
  o.ns=docNs(g('ns').value); o.ngayPt=gon(g('ngayPt').value)?parseDate(g('ngayPt').value):'';
  for(const k of ['tg','dt','dv','ql','nn','pn','lt','lh','mc','kt','ng','dp','xg']) o[k]=g(k).checked||undefined;
  if(o.hv==='') delete o.hv; for(const k in o) if(o[k]===''||o[k]===undefined) delete o[k];
  return o;
}
function khoiBh(h={},i){
  return `<fieldset class="bhb" data-i="${i}"><legend>Bị hại ${i+1}</legend><div class="dong ba"><label>Ngày sinh<input data-k="ns" value="${nsVn(h.ns)}" placeholder="dd/mm/yyyy"></label>${oChon('','Giới tính',[['nam','Nam'],['nu','Nữ']],h.gt,'data-k="gt"')}${oChon('','Quan hệ với bị can',[['','Chưa rõ'],[1,'Người thân thích'],[2,'Người lệ thuộc'],[3,'Người quen biết'],[4,'Quen biết qua mạng'],[5,'Không quen biết']],h.qh,'data-k="qh"')}</div>
  <div class="tichs">${[['dt','Dân tộc thiểu số'],['kt','Người khuyết tật'],['lt','Sống lang thang']].map(([k,t])=>oTich('',t,h[k],`data-k="${k}"`)).join('')}${[['h1','Làm bị hại chết'],['h2','Làm bị hại tự sát'],['h3','Làm bị hại có thai']].map(([k,t])=>oTich('',t,(h.hq||[]).includes(k),`data-hq="${k}"`)).join('')}</div><button type="button" class="lk xoa1" data-a="boBh">Bỏ bị hại này</button></fieldset>`;
}
const docBh=el=>{ const g=k=>$(`[data-k="${k}"]`,el); return {ns:docNs(g('ns').value),gt:g('gt').value,qh:g('qh').value,dt:g('dt').checked||undefined,kt:g('kt').checked||undefined,lt:g('lt').checked||undefined,hq:$$('[data-hq]:checked',el).map(x=>x.dataset.hq)}; };

/* thụ lý, sửa vụ án */
function formVu(V,moi){
  V=V||{ten:'',dieu:'',toi:'',ltp:'',ksv:'',bc:[{}],bh:[],sk:[]};
  const vao=moi?`<fieldset class="khung"><legend>Thụ lý</legend><div class="dong ba">${oChon('loai','Cách thụ lý',Object.entries(VAO).map(([k,x])=>[k,x[0]]),V._loai||'M','data-doi="vao"')}${oChon('st','Giai đoạn',Object.entries(GD),'DT','data-doi="vao"')}${oChon('tt','Tình trạng',[['dang','Đang giải quyết'],['tdc','Đang tạm đình chỉ']],'dang','data-doi="vao"')}</div>
   <div class="dong">${oNgay('ngay',V._ngay||todayISO(),'<span id="tenNgay">Ngày khởi tố vụ án</span>',true)}<span id="oGd">${oNgay('ngayGd','','Ngày nhận hồ sơ ở giai đoạn này <small>(để tính hạn)</small>')}</span></div>
   <p class="goiy" id="goiyVao"></p></fieldset>`:'';
  mo(`<form method="dialog" class="rong2">${dau(moi?'Thụ lý vụ án':'Sửa thông tin vụ án')}${vao}
  <label>Tên vụ án<textarea name="ten" rows="2" required ${moi?'autofocus':''} placeholder="Ví dụ: Trộm cắp tài sản xảy ra tại phường Ba Đồn ngày 10/11/2026">${esc(V.ten)}</textarea></label>
  <div class="dong ba">${oChu('dieu','Điều luật (BLHS)',V.dieu,'inputmode="numeric" required list="dsDieu"')}${oChu('toi','Tội danh',V.toi,'list="dsToi"')}${oChon('ltp','Loại tội phạm',[['','Chọn…'],...Object.entries(LTP)],V.ltp,'required')}</div>
  <div class="dong ba">${oNgay('ngayKt',V.ngayKt,'Ngày khởi tố vụ án')}${oChu('soKt','Số quyết định khởi tố',V.soKt)}${oNgay('ngayPt',V.ngayPt,'Ngày phạm tội <small>(tính tuổi, thời hiệu)</small>')}</div>
  <div class="dong ba">${oChu('cqdt','Cơ quan điều tra',V.cqdt??'Cơ quan CSĐT Công an tỉnh Quảng Trị','list="dsCq"')}${oChu('ksv','Kiểm sát viên',V.ksv,'list="dsKsv"')}${oChu('ghichu','Ghi chú',V.ghichu)}</div>
  <div class="tichs">${oTich('td','Án trọng điểm',V.td)}${oTich('rg','Thủ tục rút gọn',V.rg)}${oTich('tn','Tham nhũng, chức vụ',V.tn)}</div>
  <div id="dsBc">${(V.bc.length?V.bc:[{}]).map(khoiBc).join('')}</div><button type="button" class="phu" data-a="themBc">Thêm bị can</button>
  <details class="them1" ${V.bh?.length?'open':''}><summary>Bị hại dưới 18 tuổi (Biểu 14)</summary><div id="dsBh">${(V.bh||[]).map(khoiBh).join('')}</div><button type="button" class="phu" data-a="themBh">Thêm bị hại dưới 18 tuổi</button></details>
  ${chan(moi?'Thụ lý':'Lưu')}</form>`,(fd,f)=>{
    const x={ten:gon(fd.ten),dieu:gon(fd.dieu),toi:gon(fd.toi),ltp:+fd.ltp||'',ngayKt:fd.ngayKt?parseDate(fd.ngayKt):'',soKt:gon(fd.soKt),ngayPt:fd.ngayPt?parseDate(fd.ngayPt):'',cqdt:gon(fd.cqdt),ksv:gon(fd.ksv),ghichu:gon(fd.ghichu),td:!!fd.td||undefined,rg:!!fd.rg||undefined,tn:!!fd.tn||undefined};
    for(const k of ['ngayKt','ngayPt']) if(fd[k]&&!x[k]) return 'Ngày chưa đúng, nhập theo dạng ngày/tháng/năm.';
    const bcs=$$('.bcb',H).map(el=>({el,o:docBc(el)})).filter(z=>z.o.ten);
    for(const z of bcs){ if($('[data-k=ns]',z.el).value&&!z.o.ns) return `Ngày sinh của ${z.o.ten} chưa đúng.`; }
    const bh=$$('.bhb',H).map(docBh).filter(h=>h.ns);
    if(moi){ const ngay=parseDate(fd.ngay); if(!ngay) return 'Chưa có ngày thụ lý.'; const ngayGd=fd.ngayGd?parseDate(fd.ngayGd):'';
      const s={id:uid(),ngay,loai:fd.loai,st:fd.loai==='TON'||fd.loai==='CD'?fd.st:VAO[fd.loai][1][0],tt:fd.loai==='TON'?fd.tt:'dang'}; if(ngayGd) s.ngayGd=ngayGd;
      if(fd.loai==='M'&&!x.ngayKt) x.ngayKt=ngay;
      const Vn={id:uid(),...(V.tin?{tin:V.tin}:{}),...x,bh,bc:bcs.map(z=>({id:uid(),sk:s.id,...z.o})),sk:[s]};
      doi(`Đã thụ lý vụ án ${x.ten}.`,()=>{ D.vu.push(Vn); if(V.tin) D.bo=D.bo.filter(i=>i!==V.tin); ghiKsv(x.ksv); V0.tab=s.tt==='tdc'?'TDC':s.st; }); return; }
    doi('Đã lưu thông tin vụ án.',()=>{ Object.assign(V,x,{bh}); V.daSua=true; const giu=new Set(bcs.map(z=>z.el.dataset.id).filter(Boolean));
      V.bc=V.bc.filter(b=>giu.has(b.id)).map(b=>{ const z=bcs.find(z=>z.el.dataset.id===b.id); return {id:b.id,sk:b.sk,...z.o}; });
      for(const z of bcs) if(!z.el.dataset.id) V.bc.push({id:uid(),sk:V.sk[0].id,...z.o}); ghiKsv(x.ksv); });
  });
  if(moi) doiVao();
}
const ghiKsv=k=>{ if(k&&!D.ksv.some(x=>fold(x)===fold(k))) D.ksv.push(k); };
function doiVao(){
  const f=$('form',H).elements; if(!f.loai) return; const l=f.loai.value, gd=VAO[l][1];
  [...f.st.options].forEach(o=>o.disabled=!gd.includes(o.value)); if(!gd.includes(f.st.value)) f.st.value=gd[0];
  f.st.closest('label').hidden=gd.length<2; f.tt.closest('label').hidden=l!=='TON'; $('#oGd',H).hidden=!(l==='TON'||l==='CD');
  $('#tenNgay',H).textContent={M:'Ngày khởi tố vụ án',CD:'Ngày nhận vụ án chuyển đến',DTL:'Ngày nhận hồ sơ điều tra lại',TC:'Ngày Tòa án thụ lý',HX:'Ngày nhận hồ sơ xét xử lại',TON:'Ngày đưa vào sổ (thường là ngày đầu kỳ thống kê)'}[l];
  $('#goiyVao',H).textContent=l==='TON'?'Vụ án sẽ được tính là số cũ (còn lại kỳ trước) từ tháng của ngày đưa vào sổ. Ngày nhận hồ sơ ở giai đoạn này dùng để tính hạn.':l==='M'?'Hạn điều tra tính từ ngày khởi tố vụ án.':'';
}

/* ---- chi tiết vụ án ---- */
const timVu=id=>D.vu.find(V=>V.id===id);
const TTB={dang:'Đang giải quyết',tdc:'Tạm đình chỉ',xong:'Đã giải quyết',di:'Chuyển, tách, nhập'};
function moTimVu(V){
  const r=chayVu(V), h=tinhHanVu(V,r), last=V.sk.length>1?V.sk.at(-1):null;
  const dsk=V.sk.map(s=>{ const st=r.dong.find(d=>d.sk===s)?.st||s.st; const bc=s.bc?s.bc.map(i=>bcCua(V,i).ten).filter(Boolean):s.loai==='KTBC'?V.bc.filter(b=>b.sk===s.id).map(b=>b.ten):[];
    const ct=[s.so&&`Số ${s.so}`,DCC[s.can]?.[0],TDL[s.lyDo]?.[0]||TRL[s.lyDo]?.[0],s.loai==='GH'&&[s.thang&&`${s.thang} tháng`,s.songay&&`${s.songay} ngày`].filter(Boolean).join(' '),s.khongCN&&'Không chấp nhận, giữ nguyên quan điểm',bc.length&&'Bị can: '+bc.join(', '),s.noi,s.ghichu].filter(Boolean).map(esc).join(' · ');
    return `<li><b>${vn(s.ngay)}</b> ${esc(V.sk[0]===s?tenDau(s):tenSk(s.loai,st))}${ct?`<small>${ct}</small>`:''}${s===last?' <button type="button" class="lk" data-a="xoaSk">Xóa việc này</button>':''}</li>`; }).join('');
  mo(`<form method="dialog" class="rong2">${dau(esc(V.ten),esc([tenToi(V),V.ltp&&LTP[V.ltp]].filter(Boolean).join(' · ')))}
  <div class="dong ba tt3"><p><small>Giai đoạn</small>${r.v?GD[r.v.st]+' – '+TTB[r.v.tt]:''}</p><p><small>Hết hạn</small>${vn(h)||'–'}</p><p><small>Kiểm sát viên</small>${esc(V.ksv)||'–'}</p></div>
  <div class="dong ba tt3"><p><small>Khởi tố</small>${vn(V.ngayKt)||'–'}${V.soKt?' · QĐ '+esc(V.soKt):''}</p><p><small>Cơ quan điều tra</small>${esc(V.cqdt)||'–'}</p><p><small>Ngày phạm tội</small>${vn(V.ngayPt)||'–'}${hetThoiHieu(V)?` · hết thời hiệu ${vn(hetThoiHieu(V))}`:''}</p></div>
  ${V.tin?`<p class="nguon">${(t=>t?`Khởi tố từ tin báo tiếp nhận ngày ${vn(t.ngay)}${t.ksv?', Kiểm sát viên '+esc(t.ksv):''}: ${esc(t.nd.slice(0,160))}${t.nd.length>160?'…':''}`:'')(timTin(V.tin))}${V.tinMat?'<br><b>Tin báo nguồn không còn ghi kết quả khởi tố.</b> Kiểm tra lại phần tin báo, hoặc xóa vụ án này nếu ghi nhầm.':''}</p>`:''}
  <h3>Bị can</h3><ul class="dsbc">${V.bc.map(b=>{ const t=tuoiB(V,b.id); return `<li><b>${esc(b.ten)}</b> <small>${[t!=null&&t+' tuổi',b.gt==='nu'?'Nữ':'Nam',b.dieu&&'Điều '+b.dieu,b.tg&&'tạm giam',b.pn&&'pháp nhân'].filter(Boolean).join(', ')}</small> <em class="nhan">${r.b[b.id]?GD[r.b[b.id].st]+': '+TTB[r.b[b.id].tt]:'Chưa có'}</em></li>`; }).join('')||'<li>Chưa có bị can.</li>'}</ul>
  <h3>Diễn biến</h3><ol class="dsk">${dsk}</ol>
  ${chan('',`<button type="button" class="xoa" data-a="xoaVu">Xóa vụ án</button><button type="button" class="phu" data-a="suaVu">Sửa thông tin</button>${r.v?.tt==='dang'||vuCo(r,'tdc')?'<button type="button" class="chinh" data-a="xuly2">Xử lý</button>':''}`)}</form>`,()=>{},{vu:V.id});
}

/* ---- xử lý: chuyển giai đoạn và các quyết định ---- */
function formXuLy(V,chon){
  const r=chayVu(V), st=r.v.st, tdc=V.bc.filter(b=>r.b[b.id]?.tt==='tdc'), dang=V.bc.filter(b=>r.b[b.id]?.tt==='dang'&&r.b[b.id].st===st);
  const ds=[...(r.v.tt==='dang'?SK_GD[st]:[]),...(tdc.length||r.v.tt==='tdc'?['PH','DCT']:[])], cuoi=V.sk.at(-1).ngay, h=tinhHanVu(V,r);
  chon=ds.includes(chon)?chon:ds[0];
  const oBc=(ten,dsb)=>`<fieldset class="chonbc"><legend>${ten}</legend>${dsb.map(b=>oTich('bc_'+b.id,esc(b.ten),true,`data-bc="${b.id}"`)).join('')||'<p>Vụ án chưa có bị can.</p>'}</fieldset>`;
  const can=g=>oChon('can','Căn cứ',DC_GD[g].map(k=>[k,DCC[k][0]]),'');
  const ch=n=>`<div data-ch hidden><p class="nho3">Biện pháp xử lý chuyển hướng đã áp dụng (Biểu 13.2)</p><div class="tichs">${BP.map(([t,m])=>oTich(n+m,t,false,`data-m="${m}"`)).join('')}</div></div>`;
  const others=D.vu.filter(x=>x!==V&&chayVu(x).v?.tt==='dang'&&chayVu(x).v.st===st);
  const kqBc=b=>{ const t=tuoiB(V,b.id), tre=t!=null&&t<18; return `<fieldset class="kqbc" data-id="${b.id}"><legend>${esc(b.ten)}${t!=null?` <small>(${t} tuổi)</small>`:''}</legend>
    <div class="dong ba">${oChon('hp','Hình phạt chính, quyết định',[['','Chọn…'],...Object.entries(HP).filter(([k])=>b.pn?k.startsWith('PN')||['KPT','MTNHS'].includes(k):!k.startsWith('PN'))],'','data-k="hp"')}<label>Phạt tù (tháng)<input data-k="tu" inputmode="numeric"></label>${oChu('','Điều luật Tòa án áp dụng',b.dieu||V.dieu,'data-k="dieu" inputmode="numeric"')}</div>
    <details class="them1"><summary>Hình phạt bổ sung, so với truy tố và đề nghị</summary><div class="tichs">${Object.entries(HPBS).filter(([k])=>b.pn?k.includes('PN'):!k.includes('PN')).map(([k,t])=>oTich('',t,false,`data-bs="${k}"`)).join('')}</div>
    <div class="dong ba">${oChon('','Tội danh so với truy tố',[['','Đúng tội danh truy tố'],['nang','Tội danh khác nặng hơn'],['bang','Tội danh khác bằng'],['nhe','Tội danh khác nhẹ hơn']],'','data-k="khac"')}${oChon('','Khoản so với truy tố',[['','Đúng khoản'],['nhe','Khoản khác nhẹ hơn'],['nang','Khoản khác nặng hơn']],'','data-k="khoan"')}${oChon('','Hình phạt so với đề nghị của KSV',[['','Trong mức đề nghị'],['nang','Nặng hơn'],['nhe','Nhẹ hơn']],'','data-k="hpKhac"')}</div>
    ${tre?`<p class="nho3">Biện pháp chuyển hướng Tòa án áp dụng</p><div class="tichs">${BP.map(([t2,m])=>oTich('',t2,false,`data-chx="${m}"`)).join('')}</div>`:''}</details></fieldset>`; };
  const trl=st==='XX'?['CC','TK','DP','TTG','NH','KHAC']:['CC','TK','DP','TTG','KHAC'];
  const ghN=r.gh.length+1, ghMax=GH_MAX[st][V.ltp||1];
  mo(`<form method="dialog" class="rong2">${dau('Xử lý vụ án',`${esc(V.ten)}<br>${GD[st]}${h?` · hết hạn ${vn(h)}`:''}`)}
  <fieldset class="chonkq"><legend>Việc cần ghi</legend>${ds.map(k=>`<label><input type="radio" name="loai" value="${k}" ${k===chon?'checked':''}><span>${tenSk(k,st)}</span></label>`).join('')}</fieldset>
  <div class="dong">${oNgay('ngay',todayISO(),'Ngày',true)}${oChu('so','Số quyết định, văn bản','')}</div>
  <section data-khi="KTDT TT"><p class="goiy">${st==='DT'?'Hồ sơ chuyển sang giai đoạn truy tố. Hạn truy tố tính từ ngày này.':'Hồ sơ chuyển sang Tòa án. Hạn chuẩn bị xét xử tính từ ngày này.'}</p></section>
  <section data-khi="GH"><p class="goiy">Gia hạn lần ${ghN}${ghN>ghMax?` – vượt số lần gia hạn tối đa (${ghMax}) cho ${LTP[V.ltp||1].toLowerCase()}`:''}. Gia hạn bắt đầu từ ngày liền sau ngày hết hạn ${vn(h)}.</p><div class="dong">${oChu('thang','Số tháng','','inputmode="numeric"')}${oChu('songay','Số ngày','','inputmode="numeric"')}</div></section>
  <section data-khi="DC">${oBc('Bị can được đình chỉ',dang)}${can(st)}${oTich('hc','Sau đó chuyển xử lý hành chính',false)}${ch('ch_')}</section>
  <section data-khi="TDC">${oBc('Bị can bị tạm đình chỉ',dang)}${oChon('lyDoT','Lý do',TDL_GD[st].map(k=>[k,TDL[k][0]]),'')}</section>
  <section data-khi="PH">${oBc('Bị can được phục hồi',tdc)}${st==='DT'||tdc.some(b=>r.b[b.id].st==='DT')?oTich('ycVks','Phục hồi theo yêu cầu của Viện kiểm sát',false):''}</section>
  <section data-khi="DCT">${oBc('Bị can được đình chỉ',tdc)}${oChon('canT','Căn cứ',[['157K5','Hết thời hiệu truy cứu trách nhiệm hình sự'],['157K7','Bị can chết'],['KHAC','Lý do khác']],'')}</section>
  <section data-khi="TRA">${oChon('lyDo','Lý do trả hồ sơ',trl.map(k=>[k,TRL[k][0]]),'')}${oTich('khongCN',st==='XX'?'Viện kiểm sát không chấp nhận, giữ nguyên quan điểm truy tố':'Cơ quan điều tra không chấp nhận, giữ nguyên quan điểm đề nghị truy tố',false)}</section>
  <section data-khi="XX">${dang.map(kqBc).join('')}<div class="tichs">${[['trucTuyen','Xét xử trực tuyến'],['soHoa','Phối hợp số hóa hồ sơ, công bố chứng cứ bằng hình ảnh'],['rkn','Phiên tòa rút kinh nghiệm'],['lanhDao','Lãnh đạo VKS trực tiếp thực hành quyền công tố']].map(([k,t])=>oTich(k,t,false)).join('')}</div></section>
  <section data-khi="KTBC">${khoiBc({},0)}</section>
  <section data-khi="TACH">${oBc('Bị can tách sang vụ án mới',dang.map(b=>({...b})).map(b=>b))}${oChu('tenMoi','Tên vụ án mới',V.ten)}</section>
  <section data-khi="NHAP">${others.length?oChon('vaoVu','Nhập vào vụ án',others.map(x=>[x.id,x.ten]),''):'<p class="loi">Không có vụ án nào khác đang ở cùng giai đoạn.</p>'}</section>
  <section data-khi="CDI">${oChu('noi','Chuyển đến cơ quan','')}</section>
  ${oChu('ghichu','Ghi chú','')}${chan('Ghi')}</form>`,fd=>{
    const loai=fd.loai, ngay=parseDate(fd.ngay); if(!ngay) return 'Ngày chưa đúng, nhập theo dạng ngày/tháng/năm.';
    if(ngay<cuoi) return `Ngày phải từ ${vn(cuoi)} trở đi (ngày của việc ghi gần nhất).`;
    const s={id:uid(),ngay,loai}; if(gon(fd.so)) s.so=gon(fd.so); if(gon(fd.ghichu)) s.ghichu=gon(fd.ghichu);
    const bcChon=sec=>$$(`section[data-khi~="${sec}"] [data-bc]:checked`,H).map(x=>x.dataset.bc);
    if(loai==='GH'){ s.thang=+fd.thang||0; s.songay=+fd.songay||0; if(!s.thang&&!s.songay) return 'Nhập số tháng hoặc số ngày gia hạn.'; }
    if(loai==='DC'){ s.bc=bcChon('DC'); if(!s.bc.length&&dang.length) return 'Chọn bị can được đình chỉ.'; s.can=fd.can; if(fd.hc) s.hc=true; if(s.bc.length<dang.length) s.ca=false; if(s.can==='91K2') s.chChung=$$('[data-m]',H).filter(x=>x.checked&&x.name.startsWith('ch_')).map(x=>x.dataset.m); if(s.can==='RUT') s.mien=false; }
    if(loai==='TDC'){ s.bc=bcChon('TDC'); if(!s.bc.length&&dang.length) return 'Chọn bị can bị tạm đình chỉ.'; s.lyDo=fd.lyDoT; if(s.bc.length<dang.length) s.ca=false; }
    if(loai==='PH'||loai==='DCT'){ s.bc=bcChon(loai); if(!s.bc.length&&tdc.length) return 'Chọn bị can.'; if(loai==='DCT') s.can=fd.canT; if(fd.ycVks) s.ycVks=true; }
    if(loai==='TRA'){ s.lyDo=fd.lyDo; if(fd.khongCN) s.khongCN=true; }
    if(loai==='CDI'&&gon(fd.noi)) s.noi=gon(fd.noi);
    if(loai==='XX'){ s.kq={}; for(const el of $$('.kqbc',H)){ const g=k=>$(`[data-k="${k}"]`,el).value, hp=g('hp'), b=bcCua(V,el.dataset.id);
        if(!hp) return `Chọn hình phạt, quyết định của Tòa án đối với ${b.ten}.`; if(['TU','TREO'].includes(hp)&&!(+g('tu')>0)) return `Nhập số tháng tù của ${b.ten}.`;
        s.kq[el.dataset.id]={hp,tu:+g('tu')||undefined,dieu:gon(g('dieu'))!==gon(b.dieu||V.dieu)?gon(g('dieu')):undefined,hpbs:$$('[data-bs]:checked',el).map(x=>x.dataset.bs),khac:g('khac')||undefined,khoan:g('khoan')||undefined,hpKhac:g('hpKhac')||undefined,ch:$$('[data-chx]:checked',el).map(x=>x.dataset.chx)}; }
      for(const k of ['trucTuyen','soHoa','rkn','lanhDao']) if(fd[k]) s[k]=true; }
    let them=null, sau=null;
    if(loai==='KTBC'){ const o=docBc($('section[data-khi="KTBC"] .bcb',H)); if(!o.ten) return 'Nhập họ tên bị can.'; them={id:uid(),sk:s.id,...o}; }
    if(loai==='TACH'){ const ids=bcChon('TACH'); if(!ids.length) return 'Chọn bị can tách sang vụ án mới.'; if(ids.length===dang.length) return 'Phải còn ít nhất một bị can ở vụ án cũ.';
      s.loai='DI'; s.bc=ids; s.tach=true; const e={id:uid(),ngay,loai:'TACH',st,ngayGd:r.vaoGd.ngay}, Vm={...JSON.parse(JSON.stringify({...V,bc:[],sk:[]})),id:uid(),ten:gon(fd.tenMoi)||V.ten,bc:ids.map(i=>({...bcCua(V,i),id:uid(),sk:e.id})),sk:[e],bh:[]}; s.vuMoi=Vm.id; sau=()=>D.vu.push(Vm); }
    if(loai==='NHAP'){ const T=timVu(fd.vaoVu); if(!T) return 'Chọn vụ án để nhập vào.'; if(ngay<T.sk.at(-1).ngay) return `Ngày phải từ ${vn(T.sk.at(-1).ngay)} trở đi (ngày việc ghi gần nhất của vụ án nhận).`;
      const e={id:uid(),ngay,loai:'NHAN',tu:V.id}; s.den=T.id; s.nhan=e.id; sau=()=>{ T.sk.push(e); T.bc.push(...dang.map(b=>({...b,id:uid(),sk:e.id}))); }; }
    doi(`Đã ghi: ${tenSk(loai,st)}.`,()=>{ V.sk.push(s); if(them) V.bc.push(them); sau?.(); });
  },{vu:V.id});
  doiSk();
}
function doiSk(){
  const l=$('[name=loai]:checked',H)?.value; if(!l) return; H.dataset.sk=l;
  $$('section[data-khi]',H).forEach(s=>s.hidden=!s.dataset.khi.split(' ').includes(l));
  const c=$('[name=can]',H); $$('[data-ch]',H).forEach(x=>x.hidden=c?.value!=='91K2');
  $$('.kqbc',H).forEach(el=>{ const hp=$('[data-k=hp]',el).value; $('[data-k=tu]',el).closest('label').hidden=!['TU','TREO'].includes(hp); });
  $('[name=so]',H).closest('label').hidden=['HOAN','NGUNG','NHAP'].includes(l);
}
