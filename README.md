# Xưởng nội dung: chatbot sáng tạo nội dung

Chatbot tiếng Việt giúp viết nội dung bán hàng và mạng xã hội. Toàn bộ chatbot nằm trong một tệp `index.html`, chạy ngay trên trình duyệt.

**Dùng thử:** https://trananhhao08642-glitch.github.io/chatbot-sang-tao-noi-dung/

![Giao diện chatbot](mau/xem-truoc.png)

## Chatbot làm được gì

- Trả lời câu hỏi về viết bài, video, hashtag, SEO, kế hoạch nội dung, quy định quảng cáo và các chủ đề khác trong kho 35 mục.
- Từ một phiếu thông tin sản phẩm, làm ra 7 bài đăng, 7 ảnh, 1 video 15 giây và lịch đăng.
- Soát bài viết bằng 7 quy tắc trước khi đăng.
- Chạy được khi không có AI. Muốn AI viết lại thì nhập khóa Gemini của riêng mình trong phần cài đặt; khóa chỉ lưu trên trình duyệt của người dùng.

## Kết quả kiểm thử

Chatbot nhận đúng 322/355 câu hỏi chưa từng học (90,7%). Bản đầu đúng 166/355 câu (46,8%). Cách đo và giới hạn được ghi trong báo cáo.

## Trong repo có gì

| Tệp | Nội dung |
| --- | --- |
| [index.html](index.html) | Chatbot hoàn chỉnh |
| [bao-cao.md](bao-cao.md), [bao-cao.pdf](bao-cao.pdf) | Báo cáo dữ liệu và kiểm thử |
| [du-lieu-chatbot.xlsx](du-lieu-chatbot.xlsx) | Kho tri thức, câu dạy bot, từ đồng nghĩa, câu kiểm thử |
| [mau](mau) | Ảnh giao diện, video mẫu và bộ mẫu 7 ngày |
| [ma-nguon](ma-nguon) | Mã nguồn; chạy `node ma-nguon/build.js` để tạo lại `index.html` |

## Công cụ đã dùng

Chatbot được làm cùng Claude (viết mã, soạn kho tri thức và báo cáo). Phần lớn câu dạy và câu kiểm thử do Gemini soạn. Phông chữ Be Vietnam Pro dùng giấy phép SIL OFL 1.1.
