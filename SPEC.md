# SPEC - Chứng chỉ xác minh được trên Gno.land

Tên dự án: tạm gọi **Certly** (chờ bạn chọn tên, không dùng tiền tố "Gno").

## Ai dùng, vấn đề gì

- **Người cấp:** trung tâm, CLB, ban tổ chức workshop hoặc hackathon. Cần cấp chứng chỉ mà không bị làm giả.
- **Người nhận:** học viên. Muốn đưa ra một link để ai cũng kiểm tra được.
- **Người kiểm tra:** nhà tuyển dụng, đối tác. Mở link là thấy kết quả, không cần ví, không cần biết crypto.
- **Realm khác:** hỏi "ví này có chứng chỉ X do người cấp Y cấp không" để mở khóa tính năng.

## Luật

1. Ví nào cũng tự đăng ký làm người cấp, kèm tên và website. Chain không xác minh danh tính ngoài đời. Người cấp tự công bố địa chỉ ví trên website của mình để người khác đối chiếu.
2. Chỉ người cấp đã đăng ký mới cấp được chứng chỉ. Mỗi chứng chỉ có mã số tăng dần (1, 2, 3...), không bao giờ dùng lại.
3. Chỉ người đã cấp chứng chỉ đó mới thu hồi được. Thu hồi phải ghi lý do, chỉ thu hồi được 1 lần. Không xóa được, lịch sử luôn giữ.
4. Có thể gắn mã băm SHA-256 của file PDF. Người kiểm tra băm lại file trong tay rồi so khớp.
5. Không thu phí, không giữ tiền của ai.

## Dữ liệu lưu

| Dữ liệu | Trường |
|---|---|
| Người cấp | địa chỉ, tên, website, block đăng ký |
| Chứng chỉ | mã số, địa chỉ người cấp, tên người cấp lúc cấp (đổi tên sau không ảnh hưởng), tên người nhận, địa chỉ ví người nhận (tuỳ chọn), tên khóa hoặc giải, mã băm file (tuỳ chọn), block cấp, thời gian cấp, đã thu hồi chưa, lý do thu hồi |

Chỉ mục `người nhận/người cấp/tên khóa` cho `HasCert` tra 1 lần, không duyệt danh sách. Lưu bằng cây `avl` (cây tìm kiếm, tra theo khóa nhanh, không phải duyệt hết danh sách).

## Hàm

| Hàm | Ai gọi | Làm gì |
|---|---|---|
| `RegisterIssuer(name, website)` | Ví bất kỳ | Đăng ký hoặc sửa thông tin người cấp |
| `Issue(recipientName, recipientAddr, title, fileHash)` | Người cấp | Cấp 1 chứng chỉ, trả về mã số |
| `IssueBatch(title, recipients)` | Người cấp | Cấp nhiều chứng chỉ cùng tên khóa. `recipients` là chuỗi `Tên,địa chỉ` cách nhau bằng `;`. Tối đa 50 người |
| `Revoke(id, reason)` | Người đã cấp chứng chỉ đó | Thu hồi |
| `Accept(id)` | Ví người nhận | Xác nhận chứng chỉ là của mình |
| `IsValid(id) bool` | Ai cũng gọi, chỉ đọc | Chứng chỉ tồn tại và chưa thu hồi |
| `VerifyFile(id, fileHash) bool` | Ai cũng gọi, chỉ đọc | Mã băm khớp và chứng chỉ còn hiệu lực |
| `HasCert(holder, issuer, title) bool` | Realm khác, chỉ đọc | Ví `holder` có chứng chỉ còn hiệu lực đúng tên khóa từ đúng người cấp không |
| `Render(path)` | gnoweb | Trang chủ (giới thiệu, cách tra, thống kê, 10 chứng chỉ mới), `/cert/<id>`, `/issuer/<địa chỉ>`, `/holder/<địa chỉ>` (hồ sơ người nhận), `/verify` (so mã băm PDF), phân trang 20 dòng. Mỗi lần ghi phát event cho indexer |

## Trường hợp lỗi (giao dịch bị từ chối)

- Chưa đăng ký mà gọi cấp chứng chỉ.
- Thu hồi chứng chỉ không phải do mình cấp, chứng chỉ không tồn tại, hoặc đã thu hồi rồi.
- Trống tên hoặc tên khóa. Quá dài: tên 64 ký tự, tên khóa 100, website 100, lý do 140.
- Website không bắt đầu bằng `https://`.
- Mã băm không đúng 64 ký tự hex (0-9, a-f).
- Địa chỉ ví người nhận sai định dạng.
- Cấp hàng loạt rỗng hoặc quá 50 người.

## An toàn

- Mọi chữ do người dùng nhập đều được làm sạch trước khi hiện lên `Render`: bỏ ký tự markdown và link, để không chèn được link lừa đảo.
- Giới hạn độ dài và số lượng mỗi lần cấp, để không phình dữ liệu và tốn gas.
- Trang chủ chỉ hiện 10 chứng chỉ mới nhất, các trang khác tra theo mã số.

## Không làm (để giữ đơn giản)

Không làm frontend riêng (dùng gnoweb). Không có hạn dùng chứng chỉ. Không có nhiều quản trị viên cho một người cấp. Không có NFT. Không cơ chế nâng cấp contract.
