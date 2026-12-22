# Sổ thụ lý tin báo, án hình sự

Gồm hai sổ dùng chung dữ liệu: sổ thụ lý tin báo (Biểu 01) và sổ thụ lý án hình sự điều tra, truy tố, xét xử (Biểu 02, 03, 04, 10, 13, 13.2, 14). Tin báo có kết quả khởi tố tự chuyển sang sổ án. Mã sổ án nằm trong `src/an`.

Ứng dụng chạy trên trình duyệt. Dữ liệu chỉ lưu trên máy người dùng. Kho này không chứa dữ liệu tin báo; không đưa tệp Excel, tệp sao lưu .json hay bản có sẵn dữ liệu lên đây.

Dựng trang: `node src/build.js docs/index.html web`, rồi đẩy nội dung thư mục `docs` lên nhánh `gh-pages`.
