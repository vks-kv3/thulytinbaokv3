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
const fold = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/\s+/g,' ').trim();
const gon = s => String(s??'').replace(/\s+/g,' ').trim().normalize('NFC');

const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const THU=['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'];
const thu = s => new Date(iso2ms(s)).getUTCDay();
const tenNghi = (s, nghi) => (nghi||[]).find(n=>s>=n.tu&&s<=n.den)?.ten || ([0,6].includes(thu(s))?THU[thu(s)]:'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
