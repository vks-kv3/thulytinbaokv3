/* ===== NHẬN DIỆN TỘI DANH từ nội dung tin báo (số điều theo Bộ luật Hình sự 2015, sửa đổi 2017, 2025) =====
   tn: Chương XXIII mục 1, tội phạm tham nhũng (Điều 353–359)
   cv: Chương XXIII mục 2, tội phạm khác về chức vụ (Điều 360–366)
   kt: Chương XVIII, xâm phạm trật tự quản lý kinh tế (Điều 188–234) */
const TOIDANH = [
 ['tn',353,'Tham ô tài sản',/tham o\b/],['tn',354,'Nhận hối lộ',/nhan hoi lo/],['tn',355,'Lạm dụng chức vụ, quyền hạn chiếm đoạt tài sản',/lam dung chuc vu/],
 ['tn',358,'Lợi dụng chức vụ, quyền hạn gây ảnh hưởng để trục lợi',/loi dung chuc vu.{0,20}gay anh huong/],['tn',356,'Lợi dụng chức vụ, quyền hạn trong khi thi hành công vụ',/loi dung chuc vu(?!.{0,20}gay anh huong)/],
 ['tn',357,'Lạm quyền trong khi thi hành công vụ',/lam quyen/],['tn',359,'Giả mạo trong công tác',/gia mao trong cong tac/],
 ['cv',360,'Thiếu trách nhiệm gây hậu quả nghiêm trọng',/thieu trach nhiem gay hau qua/],['cv',361,'Làm lộ bí mật công tác',/lo bi mat cong tac|chiem doat.{0,20}bi mat cong tac/],['cv',363,'Đào nhiệm',/\bdao nhiem/],
 ['cv',364,'Đưa hối lộ',/dua (va nhan )?hoi lo/],['cv',365,'Môi giới hối lộ',/moi gioi hoi lo/],['cv',366,'Lợi dụng ảnh hưởng đối với người có chức vụ để trục lợi',/loi dung anh huong/],
 ['kt',188,'Buôn lậu',/buon lau/],['kt',189,'Vận chuyển trái phép hàng hóa, tiền tệ qua biên giới',/van chuyen trai phep (hang hoa|tien te)/],
 ['kt',190,'Sản xuất, buôn bán hàng cấm',/(san xuat|buon ban|mua ban)[^.]{0,25}hang cam/],['kt',191,'Tàng trữ, vận chuyển hàng cấm',/(tang tru|van chuyen)[^.]{0,25}hang cam/],
 ['kt',193,'Sản xuất, buôn bán hàng giả là lương thực, thực phẩm',/hang gia la (luong thuc|thuc pham|phu gia)/],['kt',194,'Sản xuất, buôn bán hàng giả là thuốc',/hang gia la thuoc|thuoc (chua benh )?gia\b/],['kt',192,'Sản xuất, buôn bán hàng giả',/hang gia(?! la (luong|thuc|phu|thuoc))/],
 ['kt',196,'Đầu cơ',/\bdau co\b/],['kt',197,'Quảng cáo gian dối',/quang cao gian doi/],['kt',198,'Lừa dối khách hàng',/lua doi khach hang/],['kt',199,'Vi phạm quy định về cung ứng điện',/cung ung dien/],
 ['kt',200,'Trốn thuế',/tron thue/],['kt',201,'Cho vay lãi nặng trong giao dịch dân sự',/lai nang/],['kt',202,'Làm, buôn bán tem giả, vé giả',/tem gia|buon ban ve gia/],['kt',203,'In, phát hành, mua bán trái phép hóa đơn, chứng từ',/(phat hanh|mua ban|in trai phep)[^.]{0,25}(hoa don|chung tu thu nop)/],
 ['kt',205,'Lập quỹ trái phép',/lap quy trai phep/],['kt',206,'Vi phạm quy định trong hoạt động ngân hàng',/hoat dong ngan hang/],['kt',207,'Làm, tàng trữ, vận chuyển, lưu hành tiền giả',/tien gia\b/],['kt',210,'Vi phạm trong lĩnh vực chứng khoán',/chung khoan/],
 ['kt',213,'Gian lận trong kinh doanh bảo hiểm',/gian lan trong kinh doanh bao hiem/],['kt',214,'Gian lận bảo hiểm xã hội, bảo hiểm y tế',/gian lan bao hiem/],['kt',216,'Trốn đóng bảo hiểm',/tron dong bao hiem/],['kt',217,'Vi phạm quy định về cạnh tranh',/quy dinh ve canh tranh/],['kt',217,'Vi phạm quy định về kinh doanh đa cấp',/\bda cap\b/],
 ['kt',218,'Vi phạm quy định về đấu giá tài sản',/dau gia tai san/],['kt',219,'Vi phạm quy định về quản lý, sử dụng tài sản nhà nước',/su dung tai san nha nuoc/],['kt',220,'Vi phạm quy định về quản lý, sử dụng vốn đầu tư công',/von dau tu cong/],['kt',221,'Vi phạm quy định về kế toán',/quy dinh.{0,30}ke toan/],['kt',222,'Vi phạm quy định về đấu thầu',/dau thau/],['kt',224,'Vi phạm quy định về đầu tư công trình xây dựng',/dau tu cong trinh xay dung/],
 ['kt',225,'Xâm phạm quyền tác giả, quyền liên quan',/quyen tac gia/],['kt',226,'Xâm phạm quyền sở hữu công nghiệp',/so huu cong nghiep/],['kt',227,'Vi phạm quy định về nghiên cứu, thăm dò, khai thác tài nguyên',/khai thac[^.]{0,20}(tai nguyen|khoang san|\bcat\b|dat trai phep)/],
 ['kt',228,'Vi phạm quy định về sử dụng, quản lý đất đai',/quy dinh[^.]{0,25}dat dai/],['kt',230,'Vi phạm quy định về bồi thường khi Nhà nước thu hồi đất',/boi thuong[^.]{0,40}thu hoi dat/],['kt',232,'Vi phạm quy định về khai thác, bảo vệ rừng và lâm sản',/khai thac[^.]{0,20}(rung|lam san|\bgo\b)|lam san trai phep/],['kt',233,'Vi phạm quy định về quản lý rừng',/quy dinh ve quan ly rung/],['kt',234,'Vi phạm quy định về quản lý, bảo vệ động vật hoang dã',/dong vat hoang da(?!.*nguy cap)/],
 ['',123,'Giết người',/giet nguoi/],['',128,'Vô ý làm chết người',/vo y lam chet/],['',134,'Cố ý gây thương tích',/gay thuong tich/],['',141,'Hiếp dâm',/hiep dam/],['',143,'Cưỡng dâm',/cuong dam/],['',145,'Giao cấu với người từ đủ 13 đến dưới 16 tuổi',/giao cau|quan he tinh duc khac/],['',146,'Dâm ô đối với người dưới 16 tuổi',/\bdam o\b/],['',155,'Làm nhục người khác',/lam nhuc/],['',156,'Vu khống',/vu khong/],['',157,'Bắt, giữ người trái pháp luật',/(bat|giu|giam)[^.]{0,12} nguoi trai (phap luat|phep)/],
 ['',168,'Cướp tài sản',/cuop tai san/],['',170,'Cưỡng đoạt tài sản',/cuong doat/],['',171,'Cướp giật tài sản',/cuop giat/],['',172,'Công nhiên chiếm đoạt tài sản',/cong nhien/],['',173,'Trộm cắp tài sản',/trom cap/],['',174,'Lừa đảo chiếm đoạt tài sản',/lua dao/],['',175,'Lạm dụng tín nhiệm chiếm đoạt tài sản',/lam dung tin nhiem/],['',176,'Chiếm giữ trái phép tài sản',/chiem giu trai phep/],['',178,'Hủy hoại hoặc cố ý làm hư hỏng tài sản',/huy hoai tai san|lam hu hong/],
 ['',243,'Hủy hoại rừng',/huy hoai rung|pha rung/],['',244,'Vi phạm quy định về bảo vệ động vật nguy cấp, quý, hiếm',/nguy cap/],['',235,'Gây ô nhiễm môi trường',/o nhiem moi truong/],
 ['',248,'Sản xuất trái phép chất ma túy',/san xuat trai phep chat ma tuy/],['',249,'Tàng trữ trái phép chất ma túy',/tang tru[^.]{0,25}ma tuy/],['',250,'Vận chuyển trái phép chất ma túy',/van chuyen[^.]{0,25}ma tuy/],['',251,'Mua bán trái phép chất ma túy',/mua ban[^.]{0,60}ma tuy/],['',255,'Tổ chức sử dụng trái phép chất ma túy',/to chuc su dung/],['',256,'Chứa chấp việc sử dụng trái phép chất ma túy',/chua chap[^.]{0,20}ma tuy/],
 ['',260,'Vi phạm quy định về tham gia giao thông đường bộ',/giao thong(?! duong (thuy|sat))/],['',272,'Vi phạm quy định về tham gia giao thông đường thủy',/giao thong duong thuy/],['',267,'Vi phạm quy định về giao thông đường sắt',/giao thong duong sat/],['',290,'Sử dụng mạng máy tính, phương tiện điện tử chiếm đoạt tài sản',/(mang may tinh|phuong tien dien tu)[^.]{0,40}chiem doat/],['',295,'Vi phạm quy định về an toàn lao động',/an toan lao dong|tai nan lao dong/],
 ['',304,'Tàng trữ, sử dụng trái phép vũ khí quân dụng',/vu khi quan dung/],['',305,'Tàng trữ, sử dụng trái phép vật liệu nổ',/vat lieu no/],['',313,'Vi phạm quy định về phòng cháy, chữa cháy',/quy dinh ve phong chay/],['',318,'Gây rối trật tự công cộng',/gay roi/],['',321,'Đánh bạc',/danh bac/],['',322,'Tổ chức đánh bạc, gá bạc',/ga bac/],['',323,'Chứa chấp, tiêu thụ tài sản do người khác phạm tội mà có',/tieu thu tai san/],['',324,'Rửa tiền',/rua tien/],['',327,'Chứa mại dâm, môi giới mại dâm',/mai dam/],
 ['',330,'Chống người thi hành công vụ',/chong nguoi thi hanh cong vu/],['',341,'Làm giả, sử dụng con dấu, tài liệu giả của cơ quan, tổ chức',/(tai lieu|giay to|con dau)[^.]{0,12} gia\b|lam gia[^.]{0,20}(tai lieu|giay to|con dau|bang cap)/],['',348,'Tổ chức, môi giới xuất cảnh, nhập cảnh trái phép',/(xuat canh|nhap canh|o lai viet nam) trai phep/]
];
const _pl=new Map();
/* trả về {nhom, toi:[{dieu,ten,nhom}]}; nhiều tội thì xếp theo thứ tự tham nhũng, kinh tế, chức vụ, còn lại */
function phanLoai(nd){
  nd=nd||''; let r=_pl.get(nd); if(r) return r;
  const s=fold(nd).replace(/[,;:()]/g,' ').replace(/\s+/g,' '), toi=TOIDANH.filter(x=>x[3].test(s)).map(([nhom,dieu,ten])=>({nhom,dieu,ten}));
  const nhom=['tn','kt','cv'].find(n=>toi.some(t=>t.nhom===n))||''; toi.sort((a,b)=>(b.nhom===nhom)-(a.nhom===nhom));
  r={nhom,toi}; _pl.set(nd,r); return r;
}
/* người dùng chọn thì theo người dùng, không thì tự phân loại */
const nhomCua=t=>t.nhom?(t.nhom==='khac'?'':t.nhom):phanLoai(t.nd).nhom;
const tenToi=nd=>phanLoai(nd).toi.slice(0,2).map(t=>`${t.ten} (Điều ${t.dieu})`).join('; ');
/* Điều 9 và Điều 27 Bộ luật Hình sự 2015 */
const LOAITP = { 5:'Ít nghiêm trọng (05 năm)', 10:'Nghiêm trọng (10 năm)', 15:'Rất nghiêm trọng (15 năm)', 20:'Đặc biệt nghiêm trọng (20 năm)' };
const hanThoiHieu=t=>t.ngayPt&&t.loaiTp?edate(t.ngayPt,Number(t.loaiTp)*12):'';
