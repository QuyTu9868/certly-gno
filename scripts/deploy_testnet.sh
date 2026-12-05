#!/usr/bin/env bash
# Deploy Certly lên testnet Onyx rồi thử toàn luồng bằng 1 key. gnokey sẽ hỏi mật khẩu ở mỗi giao dịch.
set -e # dừng ngay khi một bước lỗi

KEY="${1:-hackathon}" # tên key trong gnokey, mặc định là hackathon
ME="g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7" # địa chỉ ví của key đó
PKG="gno.land/r/$ME/certly/v2" # đường dẫn realm trên chain
NET=(-chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443) # mạng testnet Onyx
HASH="9bfae85ae98b943123fe615d1fd592f405efdd2f2bd91a186105bb87c668a40c" # SHA-256 của SPEC.md, dùng làm file mẫu
cd "$(dirname "$0")/../certly" # vào thư mục realm

call() { # gọi một hàm của realm; tham số 1 là tên hàm, còn lại là đối số
  local fn="$1"; shift # lấy tên hàm
  local args=(); for a in "$@"; do args+=(-args "$a"); done # ghép từng đối số
  echo "== $fn" # in bước đang chạy
  gnokey maketx call -pkgpath "$PKG" -func "$fn" "${args[@]}" -gas-fee 15000ugnot -gas-wanted 15000000 "${NET[@]}" "$KEY" # gửi giao dịch
}

if gnokey query vm/qpkgmeta_json -data "$PKG" -remote https://rpc.onyx.testnets.gno.land:443 2>&1 | grep -q '"status":"live"'; then # realm đã có trên chain
  echo "== $PKG already live, skip deploy" # bỏ qua deploy
else # chưa có
  echo "== Deploy $PKG" # bước 1: deploy
  gnokey maketx addpkg -pkgpath "$PKG" -pkgdir . -gas-fee 130000ugnot -gas-wanted 130000000 "${NET[@]}" "$KEY" # đưa code lên chain
  sleep 30 # chờ testnet nạp xong realm mới, gọi sớm sẽ lỗi unexpected node
fi # hết kiểm tra

call RegisterIssuer "Certly Demo Academy" "https://onyx.testnets.gno.land/r/$ME/certly/v2" # bước 2: đăng ký người cấp
call Issue "Quy Tu" "$ME" "Gno Realm Basics" "$HASH" # bước 3: cấp 1 chứng chỉ có gắn ví và mã băm
call IssueBatch "Certly Workshop Dec 2026" "Lan,;Minh,;Hoa,$ME" # bước 4: cấp hàng loạt 3 người
call Revoke 2 "Issued by mistake, demo of revocation" # bước 5: thu hồi chứng chỉ số 2
call Accept 1 # bước 6: người nhận (cũng là ví này) xác nhận chứng chỉ số 1

echo "== Done. Open https://onyx.testnets.gno.land/r/$ME/certly/v2" # link xem kết quả
