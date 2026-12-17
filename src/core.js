/* ===== NGHIỆP VỤ: ngày tháng, thời hạn, thống kê (theo đúng công thức trong file Excel) ===== */
const KQ = { kt:'Khởi tố', kkt:'Không khởi tố', tdc:'Tạm đình chỉ', cd:'Chuyển đi nơi khác' };
const LOAI = { cu:'Số cũ', moi:'Số mới', ph:'Phục hồi', nkcd:'Nơi khác chuyển đến' };
const KPC = 'Không phân công';
const DAY = 86400000;

const pad = n => String(n).padStart(2,'0');
const iso2ms = s => { const [y,m,d]=s.split('-').map(Number); return Date.UTC(y,m-1,d); };
const ms2iso = t => { const d=new Date(t); return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()); };
const vn = s => s ? s.split('-').reverse().join('/') : '';
const todayISO = () => { const d=new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
const addDays = (s,n) => ms2iso(iso2ms(s)+n*DAY);
const diffDays = (a,b) => Math.round((iso2ms(a)-iso2ms(b))/DAY);
const iso2serial = s => iso2ms(s)/DAY+25569;
const serial2iso = n => ms2iso((Math.floor(n)-25569)*DAY);

/* EDATE của Excel: cộng tháng, nếu tháng đích thiếu ngày thì lấy ngày cuối tháng */
function edate(s, m){
  const [y,mo,d]=s.split('-').map(Number);
  const t=y*12+mo-1+Number(m||0), ny=Math.floor(t/12), nm=t-ny*12;
  const last=new Date(Date.UTC(ny,nm+1,0)).getUTCDate();
  return ny+'-'+pad(nm+1)+'-'+pad(Math.min(d,last));
}
function parseDate(v){
  if(v==null) return null;
  v=String(v).trim(); if(!v) return null;
  let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/), y,mo,d;
  if(m){ [,y,mo,d]=m.map(Number); }
  else if((m=v.match(/^(\d{1,2})[\/\-. ](\d{1,2})(?:[\/\-. ](\d{2}|\d{4}))?$/))){ d=+m[1]; mo=+m[2]; y=m[3]?+m[3]:new Date().getFullYear(); if(y<100) y+=2000; }
  else if((m=v.match(/^(\d{2})(\d{2})(\d{4})$/))){ d=+m[1]; mo=+m[2]; y=+m[3]; }
  else return null;
  const t=new Date(Date.UTC(y,mo-1,d));
  if(y<1990||y>2100||t.getUTCMonth()!==mo-1||t.getUTCDate()!==d) return null;
  return ms2iso(t.getTime());
}

/* Ngày nghỉ: thứ Bảy, Chủ nhật và danh sách nghỉ lễ, Tết (sửa được trong Cài đặt) */
const NGHI = [
  {tu:'2026-11-24',den:'2026-11-24',ten:'Ngày Văn hóa Việt Nam'},
  {tu:'2027-01-01',den:'2027-01-01',ten:'Tết Dương lịch'},
  {tu:'2027-02-04',den:'2027-02-10',ten:'Tết Nguyên đán'},
  {tu:'2027-04-16',den:'2027-04-16',ten:'Giỗ Tổ Hùng Vương'},
  {tu:'2027-04-30',den:'2027-04-30',ten:'Ngày Chiến thắng 30/4'},
  {tu:'2027-05-01',den:'2027-05-03',ten:'Quốc tế Lao động (nghỉ bù)'},
  {tu:'2027-07-27',den:'2027-07-27',ten:'Ngày Thương binh, liệt sĩ'},
  {tu:'2027-09-02',den:'2027-09-03',ten:'Quốc khánh'},
  {tu:'2027-11-24',den:'2027-11-24',ten:'Ngày Văn hóa Việt Nam'}
];
const THU=['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'];
const thu = s => new Date(iso2ms(s)).getUTCDay();
const tenNghi = (s, nghi) => (nghi||[]).find(n=>s>=n.tu&&s<=n.den)?.ten || ([0,6].includes(thu(s))?THU[thu(s)]:'');
const macThang = (loai, caidat) => loai==='ph' ? caidat.thangPH : caidat.thang;

const coGh = t => (Number(t.ghThang)||0)+(Number(t.ghNgay)||0)>0;
/* rơi vào ngày nghỉ thì lấy ngày làm việc đầu tiên tiếp theo */
const lamViec = (h, caidat) => { for(let i=0;i<60&&tenNghi(h,caidat.nghi);i++) h=addDays(h,1); return h; };
/* Hết thời hạn ban đầu: ngày trùng của tháng cuối (Điều 134 BLTTHS) */
const hanDau = (t, caidat) => t.ngay ? lamViec(edate(t.ngay, t.thang??macThang(t.loai,caidat)),caidat) : '';
/* Gia hạn bắt đầu từ ngày liền sau ngày hết hạn ban đầu: hết hạn ngày 14 thì gia hạn từ ngày 15 */
const tuGiaHan = (t, caidat) => t.ngay&&coGh(t) ? addDays(hanDau(t,caidat),1) : '';
/* Hạn gốc (chưa dời ngày nghỉ). Gia hạn theo tháng: từ 15/01, 2 tháng thì hết ngày 15/3. Theo ngày: ngày 15 là ngày thứ nhất, 10 ngày thì hết ngày 24 */
function hanGoc(t, caidat){
  if(!t.ngay) return '';
  if(!coGh(t)) return edate(t.ngay, t.thang??macThang(t.loai,caidat));
  const d=hanDau(t,caidat), m=Number(t.ghThang)||0;
  return addDays(m?edate(addDays(d,1),m):d, Number(t.ghNgay)||0);
}
/* Ngày hết hạn */
const tinhHan = (t, caidat) => t.ngay ? lamViec(hanGoc(t,caidat),caidat) : '';
/* Thời hạn còn lại, tính cả ngày hôm nay */
const conLai = (t, caidat, homnay) => diffDays(tinhHan(t,caidat), homnay)+1;

/* Màu: đen (quá hạn) > đỏ (hạn gốc còn ≤ 5 ngày, để không bị dồn vào kỳ nghỉ) > xanh (đã gia hạn) */
function mau(t, caidat, homnay){
  if(conLai(t,caidat,homnay)<1) return 'den';
  if(diffDays(hanGoc(t,caidat),homnay)+1<=caidat.canhbao) return 'do';
  if(coGh(t)) return 'xanh';
  return '';
}

const fold = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/\s+/g,' ').trim();
const gon = s => String(s??'').replace(/\s+/g,' ').trim().normalize('NFC');

function thongKe(ds){
  const r={cu:0,moi:0,ph:0,nkcd:0,kt:0,kkt:0,tdc:0,cd:0,tong:ds.length};
  for(const t of ds){ r[t.loai]++; if(t.kq) r[t.kq]++; }
  r.gq=r.kt+r.kkt+r.tdc+r.cd; r.con=r.tong-r.gq; r.tyle=r.tong?r.gq/r.tong:0;
  return r;
}
function thongKeKSV(ds, dsKSV){
  const map=new Map();
  for(const k of dsKSV) map.set(fold(k.ten),{ten:k.ten,nhan:k.nhan,ds:[]});
  for(const t of ds){ const ten=t.ksv||KPC,f=fold(ten); if(!map.has(f)) map.set(f,{ten,nhan:false,ds:[]}); map.get(f).ds.push(t); }
  return [...map.values()].map(k=>({ten:k.ten,nhan:k.nhan,...thongKe(k.ds)}));
}
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
