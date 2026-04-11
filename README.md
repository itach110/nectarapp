* Nectar App - AsyncStorage

Họ tên: Nguyễn Quốc Chí
MSSV: 23810310390

1. Chức năng đã hoàn thiện
Xác thực tài khoản (Auth):

Có màn hình hiển thị thông tin sinh viên phục vụ quay video demo.

Kiểm tra tài khoản hợp lệ. Lưu session (email, tên, MSSV, thời gian) khi Login/Sign Up thành công.

Tự động đăng nhập (Auto-login) nếu mở lại app khi session còn hạn. Đăng xuất sẽ xóa sạch dữ liệu phiên.

Quản lý Giỏ hàng (Cart):

Thêm sản phẩm từ các trang Home, Search, Category, Product Detail.

Tăng/giảm số lượng, xóa item và hiển thị tổng tiền ngay trong màn Cart.

Dữ liệu giỏ hàng lưu vào ổ cứng, không bị mất khi kill app/reload.

Quản lý Đơn hàng (Orders):

Bấm Place Order tự động lưu đơn hàng (thông tin sản phẩm, tổng tiền, thời gian đặt) vào storage.

Xem lại lịch sử mua hàng vĩnh viễn tại màn hình Account -> Orders.

2. Kỹ thuật & Yêu cầu nâng cao (Điểm cộng)
Kỹ thuật bắt buộc:

Dùng đúng thư viện @react-native-async-storage/async-storage.

Xử lý bất đồng bộ chuẩn mực với async/await và try/catch.

Ép kiểu dữ liệu qua JSON.stringify và JSON.parse.

Tiêu chí cộng điểm đã hoàn thành:

Bảo mật: Mã hóa toàn bộ dữ liệu bằng AES (crypto-js) trước khi lưu xuống AsyncStorage.

Kiến trúc: Phân tách logic rõ ràng với file service riêng (storageService.js) và Custom Hook + Context API (useStorage.js) để đồng bộ state toàn cục.

UX/UI: Session tự động hết hạn sau 7 ngày. Có màn hình Loading chuyên nghiệp chờ đọc/giải mã dữ liệu khi khởi động.

3. Hướng dẫn cài đặt & Chạy App
Yêu cầu hệ thống đã cài Node.js, npm.

Bash
cd Nectar-App
npm install
npm start
Cách chạy trên thiết bị:

Điện thoại thật: Quét mã QR hiện ra bằng app Expo Go.

Android Emulator: Bấm phím a trong terminal.

Trình duyệt Web: Bấm phím w trong terminal.
(Lưu ý: Chạy lệnh npx expo start -c nếu cần xóa bộ nhớ đệm/cache).

4. Tài khoản Demo
Email: 23810310390@student.com

Password: 12345678
(Bạn có thể tự tạo tài khoản mới qua tính năng Sign Up, app sẽ tự động lưu session mới).

5. Cấu trúc Code trọng tâm
src/services/storageService.js: Chịu trách nhiệm giao tiếp ổ cứng (đọc, ghi, mã hóa AES).

src/hooks/useStorage.js: Custom hook (bộ não) quản lý state, loading và bootstrap dữ liệu.

App.js: Bọc logic Provider, xử lý điều hướng thông minh (Auth Flow vs Main App).

src/screens/...:

LoginScreen.js: Flow đăng nhập đa màn hình.

CartScreen.js: Giao diện và logic giỏ hàng.

AccountScreen.js & OrdersScreen.js: Thông tin tài khoản và lịch sử đơn.
** Ảnh demo AsyncStorage

Đã đặt đủ 9 ảnh minh chứng trong thư mục `screenshots/asyncstorage/`:

| STT | Tên file | Nội dung |
| --- | --- | --- |
| 1 | `23810310390_01_login.jpg` | Login thành công |
| 2 | `23810310390_02_autologin.jpg` | Tắt app, mở lại vẫn login |
| 3 | `23810310390_03_logout.jpg` | Logout quay về login screen |
| 4 | `23810310390_04_cart_add.jpg` | Thêm sản phẩm vào giỏ |
| 5 | `23810310390_05_cart_reload.jpg` | Tắt app, mở lại giỏ vẫn còn |
| 6 | `23810310390_06_cart_quantity.jpg` | Thay đổi số lượng |
| 7 | `23810310390_07_checkout_success.jpg` | Đặt hàng thành công |
| 8 | `23810310390_08_order_list.jpg` | Danh sách đơn hàng |
| 9 | `23810310390_09_orders_reload.jpg` | Reload app vẫn còn đơn hàng |

- Minh chứng 1: Login thành công

![Login thành công](./screennpshots/asyncstorage/23810310390_01_login.jpg)

- Minh chứng 2: Tắt app, mở lại vẫn login

![Auto login](./screenshots/asyncstorage/23810310390_02_autologin.jpg)

- Minh chứng 3: Logout quay về login screen

![Logout](./screenshots/asyncstorage/23810310390_03_logout.jpg)

- Minh chứng 4: Thêm sản phẩm vào giỏ

![Thêm sản phẩm vào giỏ](./screenshots/asyncstorage/23810310390_04_cart_add.jpg)

- Minh chứng 5: Tắt app, mở lại giỏ vẫn còn

![Reload giỏ hàng](./screenshots/asyncstorage/23810310390_05_cart_reload.jpg)

- Minh chứng 6: Thay đổi số lượng

![Thay đổi số lượng](./screenshots/asyncstorage/23810310390_06_cart_quantity.jpg)

- Minh chứng 7: Đặt hàng thành công

![Đặt hàng thành công](./screenshots/asyncstorage/23810310390_07_checkout_success.jpg)

- Minh chứng 8: Danh sách đơn hàng

![Danh sách đơn hàng](./screenshots/asyncstorage/23810310390_08_order_list.jpg)

- Minh chứng 9: Reload app vẫn còn đơn hàng

![Reload đơn hàng](./screenshots/asyncstorage/23810310390_09_orders_reload.jpg)

** Video demo

Video demo: [screenshots/video/video.mp4](./screenshots/video/video.mp4)

Đây là bài của em, em tên Nguyễn Quốc Chí, MSSV 23810310390.

README:
Email là 23810310390@student.com
Password là 12345678.

Sau khi đăng nhập thành công, app sẽ lưu session vào AsyncStorage.





** Trả lời câu hỏi

- 1. AsyncStorage hoạt động như thế nào?

AsyncStorage là một hệ thống lưu trữ dữ liệu cục bộ (local storage) trên thiết bị điện thoại, hoạt động theo mô hình Key-Value (Khóa - Giá trị). Nó tương tự như localStorage trên trình duyệt web.

Cơ chế hoạt động cốt lõi:

Bất đồng bộ (Asynchronous): Quá trình đọc/ghi dữ liệu vào bộ nhớ vật lý cần thời gian. Vì vậy, các hàm của nó luôn trả về một Promise. Bạn phải dùng async/await để chờ nó xử lý xong, giúp giao diện (UI) không bị đơ/nghẽn trong lúc đang lưu file.

Chỉ nhận chuỗi (String): AsyncStorage không hiểu các kiểu dữ liệu phức tạp của JavaScript như Object hay Array. Mọi thứ trước khi cất vào kho phải được ép thành chuỗi bằng JSON.stringify() và khi lấy ra phải dịch ngược lại bằng JSON.parse().

Lưu trữ vĩnh viễn (Persistent): Dữ liệu được ghi vào bộ nhớ (như ổ cứng). Nó tồn tại độc lập với vòng đời của ứng dụng. Bạn tắt app, khởi động lại máy, dữ liệu vẫn ở đó (chỉ mất đi khi gọi hàm xóa, hoặc người dùng gỡ cài đặt/xóa dữ liệu app trong cài đặt điện thoại).

- 2. Vì sao dùng AsyncStorage thay vì biến state?

Sự khác biệt lớn nhất nằm ở tính bền vững của dữ liệu. Bạn dùng AsyncStorage cho những thứ cần "nhớ lâu", và dùng State cho những thứ "tạm thời".

State (useState): Hoạt động giống như RAM máy tính. Tốc độ truy xuất cực kỳ nhanh và đồng bộ (Synchronous). Tuy nhiên, dữ liệu này sẽ bay màu hoàn toàn ngay khi component bị unmount (chuyển trang) hoặc khi người dùng tắt hẳn ứng dụng (kill app).

AsyncStorage: Hoạt động giống như Ổ cứng (ROM). Dữ liệu được bảo toàn ngay cả khi ứng dụng đã bị tắt hoàn toàn.

Ví dụ thực tế: Nếu bạn lưu giỏ hàng bằng useState, người dùng chọn 5 món đồ, bận việc thoát app ra trả lời tin nhắn rồi vào lại — giỏ hàng sẽ trống trơn. Nếu lưu bằng AsyncStorage, 5 món đồ vẫn nằm chờ ở đó.

- 3. So sánh AsyncStorage với Context API

Đây là hai khái niệm thường gây nhầm lẫn, nhưng thực chất chúng giải quyết hai bài toán hoàn toàn khác nhau.Bảng so sánh chi tiếtTiêu chíAsyncStorageContext APIBiến State (useState)Bản chấtKho lưu trữ dữ liệu trên ổ cứng.Trạm trung chuyển dữ liệu toàn cục trong RAM.Trạng thái cục bộ của 1 màn hình/component.Tính bền vữngCó. Tắt app mở lại vẫn còn.Không. Mất sạch khi tắt app hoặc reload.Không. Mất khi chuyển trang/tắt app.Tốc độChậm (Bất đồng bộ - cần chờ).Nhanh (Đồng bộ - có ngay lập tức).Nhanh (Đồng bộ - có ngay lập tức).Mục đích chínhGhi nhớ phiên đăng nhập, giỏ hàng, lịch sử, theme sáng/tối qua các lần sử dụng app.Chia sẻ dữ liệu chung cho nhiều màn hình cùng lúc (tránh truyền props nhiều tầng).Xử lý UI tức thời (form gõ chữ, trạng thái loading, đóng/mở modal).Sự kết hợp hoàn hảoTrong các ứng dụng thực tế (như NectarApp của bạn), người ta không chọn một trong hai, mà dùng kết hợp cả AsyncStorage và Context API để bù trừ ưu khuyết điểm cho nhau:Khi mở app (Khởi tạo): Ứng dụng đọc dữ liệu chậm rãi từ AsyncStorage (lấy User, Cart).Đưa vào RAM: Đổ dữ liệu vừa lấy được vào Context API.Trong quá trình dùng app: Các màn hình (Home, Cart, Profile) đọc và sửa dữ liệu siêu tốc từ Context API.Khi có thay đổi (Thêm vào giỏ hàng): Ứng dụng cập nhật vào Context API để giao diện đổi ngay lập tức, đồng thời gọi AsyncStorage chạy ngầm ở chế độ nền để sao lưu dữ liệu đó xuống ổ cứng đề phòng người dùng tắt app.