# Nectar App - AsyncStorage

Họ tên: Nguyễn Quốc Chí
MSSV: 23810310390

## Mô tả

Ứng dụng Nectar App được hoàn thiện phần lưu trữ dữ liệu cục bộ bằng `@react-native-async-storage/async-storage` trên UI Nectar App đã có sẵn.

### Chức năng bắt buộc đã hoàn thiện

**1. Xác thực và lưu đăng nhập**

- Login kiểm tra tài khoản demo trước khi cho vào app; nhập sai sẽ hiện thông báo `Login failed`.
- Khi login hoặc sign up thành công, app lưu auth session vào AsyncStorage, gồm email, tên sinh viên, MSSV, thời gian đăng nhập và thời hạn session.
- Khi mở lại app, `App.js` tự đọc auth session từ AsyncStorage để auto login nếu session còn hạn.
- Logout gọi hàm xóa dữ liệu local liên quan và quay về màn hình login.
- Có màn hình thông tin sinh viên trước Welcome để hiển thị rõ họ tên và MSSV khi quay video demo.

**2. Giỏ hàng**

- Có chức năng thêm sản phẩm vào giỏ từ Home, Search, Category, Product Detail.
- Giỏ hàng được lưu vào AsyncStorage sau mỗi lần thêm sản phẩm, tăng số lượng, giảm số lượng hoặc xóa item.
- Khi kill app/reload app rồi mở lại, app tự đọc giỏ hàng từ AsyncStorage nên dữ liệu vẫn còn.
- Màn Cart có đầy đủ chức năng tăng/giảm số lượng, xóa item và hiển thị tổng tiền để checkout.

**3. Đơn hàng**

- Khi checkout và bấm `Place Order`, app tạo đơn hàng mới và lưu vào AsyncStorage.
- Mỗi đơn hàng lưu đầy đủ danh sách sản phẩm, số lượng, tổng tiền và thời gian đặt hàng.
- Màn Account có mục `Orders` để xem danh sách đơn hàng đã lưu.
- Sau khi kill app/reload app, danh sách đơn hàng vẫn còn vì được đọc lại từ AsyncStorage.

### Yêu cầu kỹ thuật đã đáp ứng

- Sử dụng đúng thư viện `@react-native-async-storage/async-storage`.
- Có file riêng `src/services/storageService.js` để gom các hàm đọc/ghi/xóa dữ liệu local.
- Các thao tác với storage dùng `async/await` và có `try/catch` để xử lý lỗi.
- Dữ liệu object/array được lưu dạng JSON bằng `JSON.stringify` và đọc lại bằng `JSON.parse`.
- `App.js` bootstrap dữ liệu login, cart và orders khi app khởi động.
- Có custom hook `src/hooks/useStorage.js` để gom logic load/save storage, quản lý loading và cập nhật state.

### Phần cộng điểm đã làm

- Mã hóa dữ liệu JSON bằng AES với `crypto-js` trước khi lưu vào AsyncStorage và giải mã khi đọc lại.
- Login session tự động hết hạn sau 7 ngày.
- Có màn loading khi app khởi động và đọc dữ liệu local.
- Có custom hook `useStorage`.
- README có đủ họ tên, MSSV, mô tả chức năng, hướng dẫn chạy app và 9 ảnh minh chứng.

## Cách chạy app

Yêu cầu máy đã cài Node.js, npm và Expo Go nếu chạy bằng điện thoại thật.

```bash
cd Nectar-App
npm install
npm start
```

Sau khi chạy `npm start`, terminal sẽ hiện QR code:

- Chạy trên điện thoại thật: mở app Expo Go và quét QR code.
- Chạy trên Android emulator: nhấn phím `a` trong terminal hoặc dùng lệnh `npm run android`.
- Chạy trên web để test nhanh: nhấn phím `w` trong terminal hoặc dùng lệnh `npm run web`.

Các lệnh kiểm tra thêm:

```bash
npm run lint
npm run android
npm run web
```

Nếu Metro/Expo bị cache giao diện cũ, có thể chạy lại bằng:

```bash
npx expo start -c
```

## Tài khoản demo

Dùng tài khoản sau để test login:

- Email: `23810310390@student.nectar.app`
- Password: `12345678`

Có thể đăng ký tài khoản mới bằng màn hình Sign Up; sau khi Sign Up thành công app sẽ lưu session vào AsyncStorage.

## Cấu trúc code quan trọng

- `src/services/storageService.js`: gom các hàm đọc/ghi AsyncStorage bằng `async/await`, `try/catch`, `JSON.stringify`, `JSON.parse`, có mã hóa AES trước khi `setItem`.
- `src/hooks/useStorage.js`: custom hook quản lý state, loading, load/save dữ liệu từ storage.
- `App.js`: bootstrap login/cart/orders từ AsyncStorage, xử lý login, logout, giỏ hàng và checkout.
- `src/screens/LoginScreen.js`: auth flow gồm Splash, Onboarding, Sign in, Number, Verification, Select Location, Login, Sign Up.
- `src/screens/CartScreen.js`: tăng/giảm/xóa item trong giỏ hàng.
- `src/screens/OrdersScreen.js`: hiển thị danh sách đơn hàng đã lưu.
- `src/screens/AccountScreen.js`: nút Orders và Logout.

## Ảnh demo AsyncStorage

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
| 8 | `23810310390_08_orders_list.jpg` | Danh sách đơn hàng |
| 9 | `23810310390_09_orders_reload.jpg` | Reload app vẫn còn đơn hàng |

### Minh chứng 1: Login thành công

![Login thành công](./screennpshots/asyncstorage/23810310390_01_login.jpg)

### Minh chứng 2: Tắt app, mở lại vẫn login

![Auto login](./screenshots/asyncstorage/23810310390_02_autologin.jpg)

### Minh chứng 3: Logout quay về login screen

![Logout](./screenshots/asyncstorage/23810310390_03_logout.jpg)

### Minh chứng 4: Thêm sản phẩm vào giỏ

![Thêm sản phẩm vào giỏ](./screenshots/asyncstorage/23810310390_04_cart_add.jpg)

### Minh chứng 5: Tắt app, mở lại giỏ vẫn còn

![Reload giỏ hàng](./screenshots/asyncstorage/23810310390_05_cart_reload.jpg)

### Minh chứng 6: Thay đổi số lượng

![Thay đổi số lượng](./screenshots/asyncstorage/23810310390_06_cart_quantity.jpg)

### Minh chứng 7: Đặt hàng thành công

![Đặt hàng thành công](./screenshots/asyncstorage/23810310390_07_checkout_success.jpg)

### Minh chứng 8: Danh sách đơn hàng

![Danh sách đơn hàng](./screenshots/asyncstorage/23810310390_08_order_list.jpg)

### Minh chứng 9: Reload app vẫn còn đơn hàng

![Reload đơn hàng](./screenshots/asyncstorage/23810310390_09_orders_reload.jpg)

## Video demo

Video demo: [screenshots/video/video.mp4](./screenshots/video/video.mp4)

Đây là bài của em, em tên Nguyễn Quốc Chí, MSSV 23810310390.

README:
Email là 23810310390@student.nectar.app
Password là 12345678.

Sau khi đăng nhập thành công, app sẽ lưu session vào AsyncStorage.





## Trả lời câu hỏi

### 1. AsyncStorage hoạt động như thế nào?

AsyncStorage là một hệ thống lưu trữ dữ liệu cục bộ (local storage) trên thiết bị điện thoại, hoạt động theo mô hình Key-Value (Khóa - Giá trị). Nó tương tự như localStorage trên trình duyệt web.

Cơ chế hoạt động cốt lõi:

Bất đồng bộ (Asynchronous): Quá trình đọc/ghi dữ liệu vào bộ nhớ vật lý cần thời gian. Vì vậy, các hàm của nó luôn trả về một Promise. Bạn phải dùng async/await để chờ nó xử lý xong, giúp giao diện (UI) không bị đơ/nghẽn trong lúc đang lưu file.

Chỉ nhận chuỗi (String): AsyncStorage không hiểu các kiểu dữ liệu phức tạp của JavaScript như Object hay Array. Mọi thứ trước khi cất vào kho phải được ép thành chuỗi bằng JSON.stringify() và khi lấy ra phải dịch ngược lại bằng JSON.parse().

Lưu trữ vĩnh viễn (Persistent): Dữ liệu được ghi vào bộ nhớ (như ổ cứng). Nó tồn tại độc lập với vòng đời của ứng dụng. Bạn tắt app, khởi động lại máy, dữ liệu vẫn ở đó (chỉ mất đi khi gọi hàm xóa, hoặc người dùng gỡ cài đặt/xóa dữ liệu app trong cài đặt điện thoại).

### 2. Vì sao dùng AsyncStorage thay vì biến state?

State chỉ tồn tại trong bộ nhớ khi app đang chạy. Khi reload, kill app hoặc mở lại app, state sẽ mất. AsyncStorage lưu dữ liệu xuống local storage của thiết bị nên session login, giỏ hàng và đơn hàng vẫn còn sau khi mở lại app.

### 3. So sánh AsyncStorage với Context API

AsyncStorage dùng để lưu dữ liệu bền vững trên thiết bị. Context API dùng để chia sẻ state giữa các component trong lúc app đang chạy. Context không tự lưu dữ liệu sau khi kill app; nếu muốn reload vẫn còn dữ liệu thì Context nên kết hợp với AsyncStorage: đọc AsyncStorage lúc khởi động app, đưa dữ liệu vào Context/state, và ghi lại AsyncStorage khi dữ liệu thay đổi.
