#!/usr/bin/env bash
# Deploy Certly v3 và Door lên testnet Onyx, rồi chạy toàn luồng bằng 4 ví demo.
# Hỏi mật khẩu 1 lần (4 key dùng chung mật khẩu), không lưu ở đâu. Chạy lại được: bước nào xong rồi thì bỏ qua.
set -euo pipefail # dừng ngay khi một bước lỗi

R=https://rpc.onyx.testnets.gno.land:443 # địa chỉ testnet
addr() { gnokey list | sed -n "s/.*[0-9]\. $1 (local) - addr: \(g1[a-z0-9]*\).*/\1/p"; } # lấy địa chỉ công khai của một key
cd "$(dirname "$0")/.." # về thư mục gốc dự án
read -rsp "Mật khẩu key hackathon: " PASS; echo # chỉ nằm trong bộ nhớ của script

# thử mật khẩu bằng một giao dịch mô phỏng, không gửi gì lên chain; sai thì dừng trước khi tạo ví
if printf '%s\n' "$PASS" | gnokey maketx send -to "$(addr hackathon)" -send 1ugnot -gas-fee 10000ugnot -gas-wanted 10000000 -simulate only -insecure-password-stdin -chainid onyx-1 -remote $R hackathon 2>&1 | grep -q "invalid account password"; then echo "Sai mật khẩu, chạy lại script."; exit 1; fi

for k in accreditor learner school2; do # tạo 3 ví demo nếu chưa có, cùng mật khẩu; seed phrase không hiện và không lưu
  [ -n "$(addr $k)" ] || { printf '%s\n%s\n' "$PASS" "$PASS" | gnokey add $k -nobackup -insecure-password-stdin >/dev/null 2>&1; echo "Đã tạo ví $k: $(addr $k)"; }
done
SCHOOL=$(addr hackathon); BOARD=$(addr accreditor); LEARNER=$(addr learner); SUNSET=$(addr school2) # 4 vai
for a in "$SCHOOL" "$BOARD" "$LEARNER" "$SUNSET"; do [ -n "$a" ] || { echo "Tạo ví chưa thành công"; exit 1; }; done # đủ 4 ví mới chạy
C=gno.land/r/$SCHOOL/certly/v3; D=gno.land/r/$SCHOOL/door/v1 # hai realm
sed -i "s/Accreditor = address(\"g1[a-z0-9]*\")/Accreditor = address(\"$BOARD\")/" door/door.gno # cửa tin đúng ví kiểm định vừa tạo
grep -q "address(\"$BOARD\")" door/door.gno || { echo "door.gno chưa ghi đúng ví kiểm định"; exit 1; } # kiểm tra lại
HASH=$(sha256sum samples/grb-2026-001.pdf | cut -c1-64) # dấu vân tay của PDF mẫu
WEB=https://github.com/QuyTu9868/certly-gno # README ở đây ghi địa chỉ 4 ví

tx() { local key=$1; shift; printf '%s\n' "$PASS" | gnokey maketx "$@" -insecure-password-stdin -chainid onyx-1 -remote $R "$key" 2>&1 | grep -E "OK!|TX HASH|HEIGHT|TOTAL TX COST|Error|Data:|log:" || true; } # ký và gửi một giao dịch
call() { local key=$1 pkg=$2 fn=$3; shift 3; local a=(); for x in "$@"; do a+=(-args "$x"); done; tx "$key" call -pkgpath "$pkg" -func "$fn" "${a[@]}" -gas-fee 40000ugnot -gas-wanted 40000000; } # gọi một hàm
page() { gnokey query vm/qrender -data "$1" -remote $R 2>&1; } # đọc một trang
step() { # step "tên" "điều kiện đã xong" lệnh...: bỏ qua nếu xong rồi, chạy, rồi kiểm tra lại
  local name=$1 ok=$2; shift 2
  if eval "$ok" >/dev/null 2>&1; then echo "-- đã xong: $name"; return; fi
  echo "== $name"; "$@"
  for _ in 1 2 3 4 5 6 7 8 9 10; do sleep 4; if eval "$ok" >/dev/null 2>&1; then return; fi; done
  echo "!! Bước này chưa thành công: $name. Dán kết quả cho mình, rồi chạy lại script."; exit 1
}
live() { gnokey query vm/qpkgmeta_json -data "$1" -remote $R 2>&1 | grep '"status":"live"'; } # realm đã có trên chain
funded() { gnokey query bank/balances/"$1" -remote $R 2>&1 | grep -E '"[0-9]+ugnot'; } # ví đã có tiền
registered() { page "$C:issuer/$1" | grep "Registered at block"; } # đã đăng ký người cấp
issued() { page "$C:ref/$1/$2" | grep "# Certificate"; } # chứng chỉ đã cấp
certid() { page "$C:ref/$1/$2" | sed -n 's/.*# Certificate \([0-9]*\).*/\1/p'; } # mã số của chứng chỉ
revoked() { page "$C:ref/$1/$2" | grep -F "**Revoked.**"; } # đã thu hồi
accredited() { page "$C:issuer/$1" | grep -E "Accredited by|Withdrawn by"; } # đã khai đơn vị kiểm định
accepted() { page "$C:ref/$1/$2" | grep "Yes, signed"; } # người nhận đã xác nhận
entered() { page "$D:" | grep -E "entered: [1-9]"; } # đã có người vào cửa

for p in "$BOARD 5000000" "$LEARNER 3000000" "$SUNSET 5000000"; do set -- $p # chia coin testnet cho 3 ví mới
  step "Chuyển coin testnet cho $1" "funded $1" tx hackathon send -to "$1" -send "$2ugnot" -gas-fee 10000ugnot -gas-wanted 10000000
done
deploy() { # deploy <thư mục> <đường dẫn> <gas>: gửi 1 lần, rồi chờ testnet duyệt kích hoạt (trạng thái inert -> live)
  if live "$2" >/dev/null; then echo "-- đã xong: deploy $1"; return; fi
  if gnokey query vm/qpkgmeta_json -data "$2" -remote $R 2>&1 | grep -q '"status":"inert"'; then echo "-- $1 đã gửi, đang chờ duyệt"
  else echo "== Deploy $1"; tx hackathon addpkg -pkgpath "$2" -pkgdir "$1" -gas-fee "$3ugnot" -gas-wanted "${3}000"; fi
  for _ in $(seq 90); do sleep 10; if live "$2" >/dev/null; then sleep 20; return; fi; done # tối đa 15 phút
  echo "!! Testnet chưa duyệt $2. Không mất gì, lát nữa chạy lại script này."; exit 1
}
deploy certly "$C" 200000
deploy door "$D" 100000

step "Đơn vị kiểm định đăng ký" "registered $BOARD" call accreditor "$C" RegisterIssuer "Demo Accreditation Board" "$WEB"
step "Trường đăng ký" "registered $SCHOOL" call hackathon "$C" RegisterIssuer "Certly Demo Academy" "$WEB"
step "Trường cấp bằng có PDF" "issued $SCHOOL grb-2026-001" call hackathon "$C" Issue grb-2026-001 "Lan Tran" "$LEARNER" "Gno Realm Development" "$HASH"
step "Trường cấp hàng loạt" "issued $SCHOOL ws-02" call hackathon "$C" IssueBatch "Certly Workshop Dec 2026" "ws-01|||Minh;ws-02|$LEARNER||Tran, Lan"
step "Trường thu hồi 1 bằng cấp nhầm" "revoked $SCHOOL ws-01" call hackathon "$C" Revoke "$(certid $SCHOOL ws-01 2>/dev/null || true)" "Issued by mistake, demo of revocation"
step "Học viên xác nhận bằng" "accepted $SCHOOL grb-2026-001" call learner "$C" Accept "$(certid $SCHOOL grb-2026-001)"
step "Kiểm định công nhận trường" "issued $BOARD lic-academy" call accreditor "$C" Issue lic-academy "Certly Demo Academy" "$SCHOOL" "Accredited issuer" ""
step "Trường khai đơn vị kiểm định" "accredited $SCHOOL" call hackathon "$C" SetAccreditor "$BOARD"
step "Học viên vào cửa" "entered" call learner "$D" Enter "$SCHOOL"

step "Trường thứ hai đăng ký" "registered $SUNSET" call school2 "$C" RegisterIssuer "Sunset Demo School" "$WEB"
step "Trường thứ hai cấp bằng" "issued $SUNSET sun-2025-014" call school2 "$C" Issue sun-2025-014 "Lan Tran" "$LEARNER" "Gno Realm Development" ""
step "Kiểm định công nhận trường thứ hai" "issued $BOARD lic-sunset" call accreditor "$C" Issue lic-sunset "Sunset Demo School" "$SUNSET" "Accredited issuer" ""
step "Trường thứ hai khai đơn vị kiểm định" "accredited $SUNSET" call school2 "$C" SetAccreditor "$BOARD"
step "Kiểm định RÚT công nhận trường thứ hai" "revoked $BOARD lic-sunset" call accreditor "$C" Revoke "$(certid $BOARD lic-sunset)" "Failed inspection, demo of withdrawn accreditation"

echo "== Xong hết. Mở https://onyx.testnets.gno.land/r/$SCHOOL/certly/v3" # link xem kết quả
