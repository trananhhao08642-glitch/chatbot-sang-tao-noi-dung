# Báo cáo dữ liệu chatbot sáng tạo nội dung

30 thg 12, 2026

Chatbot hiểu đúng 90,7% trong 355 câu hỏi chưa từng học, so với 46,8% của bản đầu. Từ một phiếu thông tin sản phẩm, chatbot làm ra 7 bài đăng, 7 ảnh và 1 video 15 giây ngay trên trình duyệt.

## Dữ liệu tạo nên chatbot

| Dữ liệu | Số lượng | Lấy từ đâu | Dùng để làm gì |
| --- | --- | --- | --- |
| Kho tri thức | 35 mục, khoảng 2.500 chữ | 19 mục từ bản đầu đã biên tập lại, 16 mục viết mới (Claude soạn) | Nội dung trả lời |
| Nguồn tham khảo | 39 đường link, mục nào cũng có ít nhất một | Trang chính thức, báo cáo, blog chuyên ngành và bài báo | Đối chiếu nội dung |
| Câu dạy bot | 2.639 câu | 2.060 câu Gemini soạn, 105 câu Claude soạn, 71 câu của bản đầu, 403 tên mục và từ khóa | Học cách nhận ra chủ đề |
| Từ khóa và từ đồng nghĩa | 375 cụm và 44 cặp | Bản đầu và Claude soạn | Hỗ trợ nhận ra chủ đề |
| Câu chấm điểm cuối | 355 câu | Gemini 3.6 Flash (190) và Gemini 3.5 Flash Lite (165) soạn | Chấm điểm |
| Mẫu cho 8 ngành hàng | 7 loại bài, 3 giọng viết | Claude soạn | Viết bài khi không có AI |
| Hình minh họa và nhạc nền | 8 hình, 1 đoạn nhạc | Tạo bằng mã lệnh, không lấy của ai | Ảnh và video |

Nội dung trong kho được viết lại bằng lời riêng, không trích nguyên văn. Nguồn xác nhận các ý chính; ví dụ và một số lời khuyên nhỏ vẫn là tự soạn. Không có câu nào lấy từ người dùng thật. Toàn bộ dữ liệu nằm trong tệp du-lieu-chatbot.xlsx.

## Cách chatbot hiểu một câu hỏi

1. **Làm sạch:** bỏ dấu, sửa lỗi gõ ở các từ như “hastag”, thay từ đồng nghĩa.
2. **Nhận lệnh:** tách riêng lời chào, yêu cầu viết bài, xin ý tưởng và yêu cầu làm trọn bộ 7 ngày.
3. **Tính xác suất:** mô hình hồi quy softmax với 7.000 đặc trưng (từ, cụm từ, từ có dấu) cho điểm 35 chủ đề và nhóm “ngoài lĩnh vực”. Mô hình chạy trên trình duyệt, không cần mạng.
4. **Gộp điểm:** 75% từ mô hình, 25% từ độ khớp từ khóa (TF-IDF).
5. **Quyết định:** điểm đủ cao thì trả lời; chưa chắc thì hỏi lại kèm ba chủ đề gần nhất; ngoài lĩnh vực thì nói rõ là không có dữ liệu.
6. **Viết câu trả lời:** có khóa Gemini thì AI viết dựa trên kho tri thức; không có khóa hoặc lỗi mạng thì dùng nội dung có sẵn và báo lý do.

## Cách làm trọn bộ 7 ngày

Người dùng nhập tên, sản phẩm, giá và tối đa ba điểm nổi bật có thật. Chatbot nhận ra ngành hàng, rồi viết bảy bài theo thứ tự: mở đầu, hữu ích, video, hậu trường, hỏi đáp, khách kể, mời mua.

- Bài chỉ dùng dữ kiện người dùng nhập, không tự thêm lời khen của khách.
- Mỗi bài được soát bằng 7 quy tắc, gồm số hashtag, lời kêu gọi và từ tuyệt đối dễ vi phạm luật quảng cáo.
- Người dùng sửa được chữ, đổi màu, thêm ảnh thật và tải tất cả về, kèm lịch đăng và nhắc lịch cho điện thoại.

## Kết quả kiểm thử

Bộ chấm điểm được cất riêng trước khi huấn luyện, chỉ mở sau khi đã chốt mô hình, và không câu nào trùng hoặc gần trùng với câu dạy bot.

| Trên 355 câu chưa từng học | Bản đầu | Bản hiện tại |
| --- | --- | --- |
| Đúng tất cả | 166 (46,8%) | 322 (90,7%) |
| Bộ của Gemini 3.6 Flash, 190 câu | 108 (56,8%) | 185 (97,4%) |
| Bộ của Gemini 3.5 Flash Lite, 165 câu | 58 (35,2%) | 137 (83,0%) |

Sau khi chấm, hai lỗi nhận lệnh được sửa và kết quả thành 324/355 (91,3%). Nút “Chạy kiểm thử” trong chatbot hiện con số này. Con số nên trích là 90,7%, vì đó là lần chấm khi chưa biết đề.

- Trong 280 câu thuộc lĩnh vực, bản hiện tại đúng 250 câu và bản đầu đúng 93 câu (tính sau khi sửa hai lỗi).
- Chủ đề đúng nằm trong ba kết quả đầu ở 274/280 câu.
- Bot nhận ra 74/75 câu ngoài lĩnh vực.

Bản đầu chỉ có 19 chủ đề, nên các câu về 16 chủ đề mới đều bị tính sai cho bản đầu.

### Kiểm tra trên trình duyệt

Đã thử trong Chromium ở cỡ điện thoại, máy tính bảng và máy tính, cả nền sáng và nền tối, không có lỗi JavaScript. Đã thử tạo bài, thêm ảnh, xuất gói ZIP, xuất video, tìm kho, chấm điểm, và trường hợp Gemini hết lượt. Gemini thật viết lại cả tuần mất khoảng 14 đến 25 giây trong hai lần thử.

## Giới hạn

- Câu dạy và câu chấm đều do các mô hình Gemini soạn. Người dùng thật có thể hỏi khác, nên kết quả thực tế có thể thấp hơn.
- Phép đo chỉ cho biết bot tìm đúng chủ đề hay không. Chất lượng bài viết mới được đọc bằng mắt, chưa chấm điểm.
- Khóa Gemini dùng khi thử không có lượt tìm Google, nên phần tra cứu web chưa thử được.
- Video xuất tốt trên Chromium. Chưa thử trên Safari và iPhone.
- Phần luật tóm tắt từ bài giải thích, chưa đối chiếu văn bản luật gốc.
- Nếu nhiều người dùng chung một khóa Gemini, cần máy chủ trung gian giữ khóa, theo [khuyến nghị của Google](https://ai.google.dev/gemini-api/docs/api-key?hl=en).

## Nguồn

Các trang được mở để đối chiếu ngày 30/12/2026, trừ trang Wikipedia về AIDA giữ từ bản đầu.

- **Công thức viết:** [Wikipedia, AIDA](<https://en.wikipedia.org/wiki/AIDA_(marketing)>), [Copyblogger, PAS](https://copyblogger.com/problem-agitate-solve/), [Buffer, hook](https://buffer.com/resources/good-hooks/), [Hootsuite, viết cho mạng xã hội](https://blog.hootsuite.com/writing-for-social-media/), [HubSpot, câu chuyện thương hiệu](https://blog.hubspot.com/marketing/brand-story)
- **Video và hình ảnh:** [TikTok Ads, thực hành sáng tạo](https://ads.tiktok.com/resources/help/article/creative-best-practices?lang=en), [YouTube, ảnh bìa và tiêu đề](https://support.google.com/youtube/answer/12340300?hl=en), [YouTube, kích thước ảnh bìa](https://support.google.com/youtube/answer/72431?hl=en), [Sprout Social, carousel](https://sproutsocial.com/insights/instagram-carousel/), [W3C, mô tả ảnh](https://www.w3.org/WAI/tutorials/images/tips/)
- **Kênh:** [Social Media Today, giới hạn hashtag](https://www.socialmediatoday.com/news/instagram-implements-new-limits-on-hashtag-use/808309/), [Sprout Social, chọn nền tảng](https://sproutsocial.com/insights/social-media-marketing-for-small-business/), [DataReportal, Digital 2027: Vietnam](https://datareportal.com/reports/digital-2027-vietnam), [Shopify, livestream](https://www.shopify.com/enterprise/blog/live-shopping), [Mailchimp, email](https://mailchimp.com/resources/email-marketing-field-guide/)
- **SEO:** [Google, SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Title links](https://developers.google.com/search/docs/appearance/title-link), [Nội dung hữu ích](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- **Kế hoạch:** [Buffer, trụ cột nội dung](https://buffer.com/resources/content-pillars-for-social-media/), [Sprout Social, lịch nội dung](https://sproutsocial.com/insights/social-media-calendar/), [HubSpot, giọng thương hiệu](https://blog.hubspot.com/marketing/brand-voice), [Shopify, chân dung khách hàng](https://www.shopify.com/blog/what-is-buyer-persona), [Mailchimp, phễu nội dung](https://mailchimp.com/resources/content-marketing-funnel/), [HubSpot, brief](https://blog.hubspot.com/marketing/creative-brief), [Hootsuite, ý tưởng](https://blog.hootsuite.com/content-idea-cheat-sheet/), [Sprout Social, tái sử dụng](https://sproutsocial.com/insights/repurposing-content-for-social-media/)
- **Đo lường:** [Hootsuite, tỷ lệ tương tác](https://blog.hootsuite.com/calculate-engagement-rate/), [Mailchimp, A/B test](https://mailchimp.com/resources/how-long-to-run-an-ab-test/), [Google Analytics, UTM](https://support.google.com/analytics/answer/10917952?hl=en)
- **Luật và an toàn:** [LuatVietnam, quy định với KOL](https://luatvietnam.vn/linh-vuc-khac/kols-quang-cao-san-pham-can-luu-y-04-quy-dinh-moi-tu-01-01-2026-883-106335-article.html), [LuatVietnam, dùng từ “nhất”](https://luatvietnam.vn/tin-van-ban-moi/tai-lieu-chung-minh-de-quang-cao-duoc-su-dung-cac-tu-nhat-duy-nhat-tot-nhat-so-mot-186-109322-article.html), [TikTok, nội dung AI](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content), [Luật Minh Khuê, nhãn AI](https://luatminhkhue.vn/yeu-cau-bat-buoc-doi-voi-noi-dung-tao-boi-ai-tu-1-3-2026.aspx), [TikTok, nhạc thương mại](https://support.tiktok.com/en/business-and-creator/creator-and-business-accounts/commercial-use-of-music-on-tiktok), [Creative Commons BY-NC](https://creativecommons.org/licenses/by-nc/2.0/deed.en)
- **Cộng đồng và công cụ:** [Hootsuite, chăm sóc khách](https://blog.hootsuite.com/social-media-customer-service/), [GHN, chọn KOC](https://ghn.vn/blogs/tip-ban-hang/koc-la-gi-cach-chon-koc-giup-shop-day-doanh-so), [Hootsuite, UGC](https://blog.hootsuite.com/user-generated-content-ugc/), [Google, viết prompt](https://ai.google.dev/gemini-api/docs/prompting-strategies)
