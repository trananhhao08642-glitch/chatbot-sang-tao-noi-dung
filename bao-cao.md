# Báo cáo dữ liệu chatbot sáng tạo nội dung

30 thg 12, 2026

Chatbot trả lời từ kho dữ liệu riêng gồm 35 chủ đề, không gọi dịch vụ AI nào khi chạy. Bot nhận đúng ngay 69,6% trong 168 câu hỏi mới, so với 34,5% của bản đầu. Từ một phiếu thông tin sản phẩm, chatbot làm ra 7 bài đăng, 7 ảnh và 1 video 15 giây ngay trên trình duyệt.

## Dữ liệu tạo nên chatbot

| Dữ liệu | Số lượng | Lấy từ đâu | Dùng để làm gì |
| --- | --- | --- | --- |
| Kho tri thức | 35 mục, khoảng 2.500 chữ | 19 mục từ bản đầu đã biên tập lại, 16 mục viết mới (Claude soạn) | Nội dung trả lời |
| Nguồn tham khảo | 39 đường link, mục nào cũng có ít nhất một | Trang chính thức, báo cáo, blog chuyên ngành và bài báo | Đối chiếu nội dung |
| Câu dạy bot | 2.154 câu | 1.680 câu Claude soạn, 71 câu của bản đầu, 403 tên mục và từ khóa | Học cách nhận ra chủ đề |
| Từ khóa và từ đồng nghĩa | 374 cụm và 44 cặp | Bản đầu và Claude soạn | Hỗ trợ nhận ra chủ đề |
| Câu chấm điểm | 211 câu vòng 1 (sau đó thành câu dạy) và 168 câu vòng 2 | Claude soạn | Chấm điểm |
| Mẫu cho 8 ngành hàng | 7 loại bài, 3 giọng viết | Claude soạn | Viết bài |
| Hình minh họa và nhạc nền | 8 hình, 1 đoạn nhạc | Tạo bằng mã lệnh, không lấy của ai | Ảnh và video |

Nội dung trong kho được viết lại bằng lời riêng, không trích nguyên văn. Nguồn xác nhận các ý chính; ví dụ và một số lời khuyên nhỏ vẫn là tự soạn. Không có câu nào lấy từ người dùng thật. Bản thử trước đây có dùng Gemini để soạn câu mẫu và viết bài; bản này đã bỏ các câu đó, bỏ phần viết bài bằng Gemini và dạy lại mô hình. Một số quy tắc tìm kiếm và từ đồng nghĩa được chỉnh từ hồi bản thử nên vẫn giữ lại. Toàn bộ dữ liệu nằm trong tệp du-lieu-chatbot.xlsx.

## Cách chatbot hiểu một câu hỏi

1. **Làm sạch:** bỏ dấu, sửa lỗi gõ ở các từ như “hastag”, thay từ đồng nghĩa.
2. **Nhận lệnh:** tách riêng lời chào, yêu cầu viết bài, xin ý tưởng và yêu cầu làm trọn bộ 7 ngày.
3. **Tính xác suất:** mô hình hồi quy softmax với 7.000 đặc trưng (từ, cụm từ, từ có dấu) cho điểm 35 chủ đề và nhóm “ngoài lĩnh vực”. Mô hình chạy trên trình duyệt, không cần mạng.
4. **Gộp điểm:** 60% từ mô hình, 40% từ độ khớp từ khóa (TF-IDF).
5. **Quyết định:** điểm đủ cao thì trả lời; chưa chắc thì hỏi lại kèm ba chủ đề gần nhất; ngoài lĩnh vực thì nói rõ là không có dữ liệu.
6. **Trả lời:** lấy nội dung từ kho tri thức riêng kèm ví dụ và nguồn. Chatbot không gọi Gemini hay dịch vụ AI nào khác khi chạy.

## Cách làm trọn bộ 7 ngày

Người dùng nhập tên, sản phẩm, giá và tối đa ba điểm nổi bật có thật. Chatbot nhận ra ngành hàng, rồi viết bảy bài theo thứ tự: mở đầu, hữu ích, video, hậu trường, hỏi đáp, khách kể, mời mua.

- Bài chỉ dùng dữ kiện người dùng nhập, không tự thêm lời khen của khách.
- Mỗi bài được soát bằng 7 quy tắc, gồm số hashtag, lời kêu gọi và từ tuyệt đối dễ vi phạm luật quảng cáo.
- Người dùng sửa được chữ, đổi màu, thêm ảnh thật và tải tất cả về, kèm lịch đăng và nhắc lịch cho điện thoại.

## Kết quả kiểm thử

| Vòng chấm | Số câu | Bản đầu | Bản hiện tại |
| --- | --- | --- | --- |
| Vòng 1 | 211 | 76 (36,0%) | 163 (77,3%) |
| Vòng 2, bản đang dùng | 168 | 58 (34,5%) | 117 (69,6%) |

Con số nên trích là **69,6%**, đo trên đúng bản đang chạy. Kết quả vòng 2 gồm:

- 138 câu thuộc lĩnh vực: đúng 93 câu, bản đầu đúng 28 câu.
- Mục đúng nằm trong ba mục gần nhất ở 130/138 câu. Khi chưa chắc, bot hiện các mục này thành nút để người dùng chọn.
- 30 câu ngoài lĩnh vực: bot nhận ra 24 câu, bản đầu nhận ra cả 30 câu.

Cách chấm:

1. **Vòng 1:** câu chấm được soạn và cất trước khi soạn câu dạy bot, chỉ mở sau khi chốt mô hình.
2. **Giữa hai vòng:** các câu vòng 1 đã xem nên chuyển thành câu dạy, soạn thêm câu dạy rồi dạy lại.
3. **Vòng 2:** chốt mô hình trước rồi mới soạn 170 câu mới, bỏ 2 câu gần trùng với câu đã dùng, và chấm một lần. Mô hình không sửa gì sau đó.

Vòng 2 dùng câu khó hơn, nhiều tình huống lạ, nên không so trực tiếp được với vòng 1. Bản đầu chỉ có 19 chủ đề nên bị tính sai ở 16 chủ đề mới. Nút “Chạy kiểm thử” trong chatbot chấm lại được ngay bộ vòng 2.

### Kiểm tra trên trình duyệt

Đã thử trong Chromium ở cỡ điện thoại, máy tính bảng và máy tính, cả nền sáng và nền tối, không có lỗi JavaScript. Đã thử tạo bài, thêm ảnh, xuất gói ZIP, xuất video, tìm kho và chấm điểm. Chatbot không gửi yêu cầu mạng nào trong lúc thử.

## Giới hạn

- Câu dạy và câu chấm đều do Claude soạn, chưa có câu của người dùng thật, nên kết quả thực tế có thể khác.
- Bot còn hay nhầm khi câu hỏi tả tình huống mà không nhắc từ chuyên ngành, ví dụ “khách tố quán có gián trong đồ ăn”.
- Phép đo chỉ cho biết bot tìm đúng chủ đề hay không. Chất lượng bài viết mới được đọc bằng mắt, chưa chấm điểm.
- Video xuất tốt trên Chromium. Chưa thử trên Safari và iPhone.
- Phần luật tóm tắt từ bài giải thích, chưa đối chiếu văn bản luật gốc.

## Nguồn

Các trang được mở để đối chiếu ngày 30/12/2026, trừ trang Wikipedia về AIDA giữ từ bản đầu.

- **Công thức viết:** [Wikipedia, AIDA](<https://en.wikipedia.org/wiki/AIDA_(marketing)>), [Copyblogger, PAS](https://copyblogger.com/problem-agitate-solve/), [Buffer, hook](https://buffer.com/resources/good-hooks/), [Hootsuite, viết cho mạng xã hội](https://blog.hootsuite.com/writing-for-social-media/), [HubSpot, câu chuyện thương hiệu](https://blog.hubspot.com/marketing/brand-story)
- **Video và hình ảnh:** [TikTok Ads, thực hành sáng tạo](https://ads.tiktok.com/resources/help/article/creative-best-practices?lang=en), [YouTube, ảnh bìa và tiêu đề](https://support.google.com/youtube/answer/12340300?hl=en), [YouTube, kích thước ảnh bìa](https://support.google.com/youtube/answer/72431?hl=en), [Sprout Social, carousel](https://sproutsocial.com/insights/instagram-carousel/), [W3C, mô tả ảnh](https://www.w3.org/WAI/tutorials/images/tips/)
- **Kênh:** [Social Media Today, giới hạn hashtag](https://www.socialmediatoday.com/news/instagram-implements-new-limits-on-hashtag-use/808309/), [Sprout Social, chọn nền tảng](https://sproutsocial.com/insights/social-media-marketing-for-small-business/), [DataReportal, Digital 2027: Vietnam](https://datareportal.com/reports/digital-2027-vietnam), [Shopify, livestream](https://www.shopify.com/enterprise/blog/live-shopping), [Mailchimp, email](https://mailchimp.com/resources/email-marketing-field-guide/)
- **SEO:** [Google, SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Title links](https://developers.google.com/search/docs/appearance/title-link), [Nội dung hữu ích](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- **Kế hoạch:** [Buffer, trụ cột nội dung](https://buffer.com/resources/content-pillars-for-social-media/), [Sprout Social, lịch nội dung](https://sproutsocial.com/insights/social-media-calendar/), [HubSpot, giọng thương hiệu](https://blog.hubspot.com/marketing/brand-voice), [Shopify, chân dung khách hàng](https://www.shopify.com/blog/what-is-buyer-persona), [Mailchimp, phễu nội dung](https://mailchimp.com/resources/content-marketing-funnel/), [HubSpot, brief](https://blog.hubspot.com/marketing/creative-brief), [Hootsuite, ý tưởng](https://blog.hootsuite.com/content-idea-cheat-sheet/), [Sprout Social, tái sử dụng](https://sproutsocial.com/insights/repurposing-content-for-social-media/)
- **Đo lường:** [Hootsuite, tỷ lệ tương tác](https://blog.hootsuite.com/calculate-engagement-rate/), [Mailchimp, A/B test](https://mailchimp.com/resources/how-long-to-run-an-ab-test/), [Google Analytics, UTM](https://support.google.com/analytics/answer/10917952?hl=en)
- **Luật và an toàn:** [LuatVietnam, quy định với KOL](https://luatvietnam.vn/linh-vuc-khac/kols-quang-cao-san-pham-can-luu-y-04-quy-dinh-moi-tu-01-01-2026-883-106335-article.html), [LuatVietnam, dùng từ “nhất”](https://luatvietnam.vn/tin-van-ban-moi/tai-lieu-chung-minh-de-quang-cao-duoc-su-dung-cac-tu-nhat-duy-nhat-tot-nhat-so-mot-186-109322-article.html), [TikTok, nội dung AI](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content), [Luật Minh Khuê, nhãn AI](https://luatminhkhue.vn/yeu-cau-bat-buoc-doi-voi-noi-dung-tao-boi-ai-tu-1-3-2026.aspx), [TikTok, nhạc thương mại](https://support.tiktok.com/en/business-and-creator/creator-and-business-accounts/commercial-use-of-music-on-tiktok), [Creative Commons BY-NC](https://creativecommons.org/licenses/by-nc/2.0/deed.en)
- **Cộng đồng và công cụ:** [Hootsuite, chăm sóc khách](https://blog.hootsuite.com/social-media-customer-service/), [GHN, chọn KOC](https://ghn.vn/blogs/tip-ban-hang/koc-la-gi-cach-chon-koc-giup-shop-day-doanh-so), [Hootsuite, UGC](https://blog.hootsuite.com/user-generated-content-ugc/), [Prompt Engineering Guide, viết prompt](https://www.promptingguide.ai/introduction/tips)
