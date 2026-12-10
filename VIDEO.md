# Video demo Certly - kịch bản và danh sách cảnh quay

Luật (đọc lại 05/12/2026): chỉ yêu cầu "a demo video showing the project working". Không giới hạn độ dài hay định dạng. Tiêu chí "Docs and demo (20%)": demo phải cho thấy rõ sản phẩm làm gì.

Bản đã quay (05/12, realm v2): 2 phút 31 giây, quay màn hình 1080p, phụ đề tiếng Anh (lời thoại bên dưới chính là phụ đề).

Video quay tự động bằng `video/record.js` trên trang testnet thật. Phụ đề và mốc thời gian: `video/subtitles.srt`. Giọng đọc: edge-tts, giọng en-US-AndrewNeural, tạo và ghép bằng `video/voice.py`. Kết quả: `video/certly-demo.mp4`.

| # | Thời gian | Hình (bạn quay gì) | Lời thoại / phụ đề (tiếng Anh) |
|---|---|---|---|
| 1 | 0:00-0:08 | Màn hình đen, chữ trắng to: "A certificate PDF takes 2 minutes to fake." | A certificate PDF takes two minutes to fake. Checking a real one usually takes an email and a few days. |
| 2 | 0:08-0:18 | Trang chủ Certly trên testnet, cuộn chậm từ trên xuống | Certly puts certificates on Gno.land. Each one is signed by the issuer's wallet, and anyone can check it from a link. |
| 3 | 0:18-0:35 | Gõ `1` vào ô "I need to check", bấm Submit, trang chứng chỉ 1 hiện khung xanh | An employer gets a certificate ID. They type it in. No wallet, no account. The answer comes first: valid, signed by Certly Demo Academy, not revoked. |
| 4 | 0:35-0:55 | Đánh dấu dòng "PDF fingerprint", dán mã băm vào form trên trang, trang báo "The PDF matches" | They can also check the PDF itself. The page stores its SHA-256 fingerprint, and has a form to compare it. Paste the fingerprint of the file you received. If one pixel changed, it would not match. |
| 5 | 0:55-1:08 | Mở chứng chỉ 2, khung đỏ Revoked kèm lý do | If an issuer makes a mistake, they revoke it. The certificate stays public, marked revoked, with the reason. Nobody can quietly delete history. |
| 5b | | Trang `holder/<ví>` | Learners get one link for all their certificates, ready for a CV. Accepted means the learner confirmed it with their own wallet. |
| 6 | 1:08-1:35 | Terminal WSL: chạy `gnokey maketx call ... -func Issue ...`, nhập mật khẩu, thấy `OK!`. Quay lại trang chủ, bấm F5, chứng chỉ mới nằm đầu bảng | Issuing is one transaction. Register once, then sign. Here I issue a new certificate from my wallet, and it shows up right away. |
| 7 | 1:35-1:45 | Trang `guide`, cuộn qua 4 form | Issuers can also use these forms in gnoweb: register, issue, issue to a whole class of up to 50, and revoke. |
| 8 | 1:45-1:58 | Terminal: `gnokey query vm/qeval -data '...certly.HasCert(...)'` trả về `true` | Other realms can use it too. HasCert answers in a single lookup, so a DAO or a course realm can gate features on a real certificate. |
| 9 | 1:58-2:08 | Phóng to khung xanh dương "What this proves" | And it says what it does not prove. The chain proves which wallet signed. Check that wallet on the issuer's own website. |
| 10 | 2:08-2:15 | Chữ trắng trên nền đen: Certly, link testnet, link GitHub, "12 tests, MIT" | Certly. Live on Gno.land testnet. Code and tests on GitHub. |

## Ghi chú quay

- Trình duyệt: chế độ ẩn danh, phóng to 125%, ẩn thanh bookmark.
- Terminal: chữ cỡ 16 trở lên, xóa lịch sử lệnh trước khi quay. **Không quay lúc gõ mật khẩu** (gnokey không hiện ký tự, nhưng cắt bỏ đoạn đó cho gọn).
- Không để `.env` hay file mật khẩu xuất hiện trên màn hình.
- Lệnh cảnh 6 và 8 mình sẽ chuẩn bị sẵn để copy, sau khi có bản deploy cuối.
