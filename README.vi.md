<p align="center">
  <img src="docs/brand/nookdeck-mark.svg" alt="Nookdeck logo" width="112" height="112">
</p>

<h1 align="center">Nookdeck</h1>

<p align="center"><b>Điện thoại cũ thành bảng điều khiển cho máy tính.</b></p>

<p align="center">
  <a href="https://github.com/howznguyen/nookdeck/releases"><img alt="Release" src="https://img.shields.io/github/v/release/howznguyen/nookdeck?color=22d3ee&label=release"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-22d3ee"></a>
  <a href="https://github.com/howznguyen/nookdeck/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/howznguyen/nookdeck?style=flat&color=22d3ee"></a>
  <img alt="macOS, Windows và Linux" src="https://img.shields.io/badge/platform-macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-0b0d10">
</p>

<p align="center"><a href="README.md">English</a> · <b>Tiếng Việt</b> · <a href="README.zh.md">中文</a> · <a href="README.fr.md">Français</a> · <a href="README.pt.md">Português</a></p>

<p align="center">
  <a href="https://github.com/howznguyen/nookdeck/releases/latest/download/Nookdeck.dmg"><b>Tải cho Mac</b></a> ·
  <a href="https://github.com/howznguyen/nookdeck/releases/latest/download/Nookdeck-Setup.exe"><b>Windows</b></a> ·
  <a href="https://github.com/howznguyen/nookdeck/releases/latest"><b>Linux</b></a> ·
  <a href="https://nookdeck.app/vi/themes"><b>Xem trước giao diện</b></a> ·
  <a href="https://nookdeck.app/vi">nookdeck.app</a>
</p>

<p align="center">
  <a href="https://macgrove.app/apps/nookdeck"><picture><source media="(prefers-color-scheme: light)" srcset="https://macgrove.app/badge/nookdeck.svg?theme=light"><img src="https://macgrove.app/badge/nookdeck.svg" alt="Featured on MacGrove" width="256" height="58" /></picture></a>
</p>

Biến điện thoại hoặc máy tính bảng cũ thành bảng điều khiển kiểu Stream Deck và màn hình theo dõi cho Mac, PC Windows hoặc máy Linux.
**Chạy trên trình duyệt của điện thoại, nên iPhone, iPad hay Android đều dùng được, kể cả iPhone cũ chỉ lên được iOS 12.**
Nookdeck là một agent nhỏ trên máy tính, phục vụ bảng cảm ứng qua Wi-Fi: không cần cài app trên điện thoại, không cần
tài khoản, không dùng đám mây.

> **Trạng thái:** bản đầu (0.x). Hỗ trợ chính là macOS, Windows và Linux đang thử nghiệm. Binary chưa ký bằng Developer ID và chưa notarize: xem [Cài đặt](#cài-đặt).

<p align="center"><img src="docs/images/demo.gif" alt="Một vòng 16 giây với dữ liệu mẫu: các trang, quota AI, phím, Home Assistant và câu hỏi của Claude Code." width="820"></p>

## Làm được gì

| Dùng cho | Trên điện thoại |
|---|---|
| **Phím tắt** | Mở app (kèm icon thật) và URL, tổ hợp phím, gõ chữ, lệnh shell, macro, phím media và âm lượng, chụp màn hình (công cụ của hệ thống, hoặc Snapzy, CleanShot X, Shottr trên Mac, ShareX, Greenshot trên Windows) |
| **Theo dõi máy** | CPU, RAM, mạng, tải và thời gian chạy, chọn được kiểu biểu đồ; chạm CPU để xem danh sách tiến trình |
| **Lập trình với AI** | Quota và thời điểm reset của Claude, Codex, Antigravity, cho nhiều tài khoản Claude và nhiều profile Codex; chọn được mốc muốn xem (5 giờ, 7 ngày, theo model); các phiên Claude Code / Codex trên máy |
| **Điều khiển Claude Code từ xa** | Trả lời **Cho phép / Từ chối** và các câu hỏi nhiều lựa chọn của Claude ngay trên điện thoại (bật khi cần) |
| **On Air** | Ô ON AIR và biển báo toàn màn hình sáng lên khi mic hoặc camera đang được dùng, khi bấm nút, khi gọi `POST /api/onair` hoặc khi OBS đang phát hay ghi hình; nút **Mic** và **Camera** tắt tiếng micro và bật tắt camera trong Zoom, Teams hoặc Google Meet |
| **Hằng ngày** | Đang phát kèm ảnh bìa và nút phát tiếp, 6 kiểu đồng hồ và giờ thế giới, thời tiết (theo giờ, theo ngày, °C hoặc °F), soundboard, thông báo |
| **Home Assistant** | Đèn có màu, nhiệt độ màu, cảnh và hiệu ứng; điều hòa (chế độ, quạt, đảo gió), quạt, rèm, robot hút bụi, khóa, cảm biến và ảnh từ camera (tùy chọn) |
| **Tự động hóa** | Webhook đẩy giá trị và thông báo, rule phản ứng theo hoạt động trên máy |
| **Tùy biến** | Lưới kéo thả (8×4, 8×3, 5×3…) có xem trước theo từng cỡ màn hình, 4 kiểu ô (Soft, Solid, Outline, iOS), màu riêng cho từng ô, hơn 5.000 icon, tiếng Anh, tiếng Việt, tiếng Trung giản thể, tiếng Pháp và tiếng Bồ Đào Nha (Brazil) |
| **Plugin** | Thêm ô và nút (OBS, Water reminder, Stocks, Pomodoro và nhiều plugin khác) từ [Cửa hàng plugin](https://nookdeck.app/plugins) ([nookdeck-plugins](https://github.com/howznguyen/nookdeck-plugins)), hoặc tự viết bằng TypeScript: xem [hướng dẫn plugin](docs/plugins.md) |
| **Giao diện** | 15 bộ giao diện (Catppuccin, Tokyo Night, Cyberpunk, Sketchbook, Pixel…) có bản sáng và tối, chế độ Tự động theo điện thoại, font và hình nền; [xem trước trực tiếp](https://nookdeck.app/vi/themes) hoặc tự làm |

Layout là lưới ô vuông cố định, sắp xếp bằng kéo thả ở trang quản lý `http://localhost:7420/manage/`. Có MCP server để
trợ lý AI sắp xếp layout giúp bạn. Chạy trên macOS, và Windows 10/11, Linux (thử nghiệm).

## Ảnh chụp

<p align="center"><img src="docs/images/promo-hero.png" alt="Nookdeck: điện thoại cũ thành bảng điều khiển cho máy tính"></p>

<p align="center"><img src="docs/images/themes-grid.png" alt="Chín bộ giao diện: Tokyo Night, Catppuccin Latte, Cyberpunk, SynthWave '84, Sketchbook, Terminal, One Dark Pro, Pixel và Blueprint" width="820"><br><sub>Một vài trong 15 bộ giao diện. <a href="https://nookdeck.app/vi/themes">Xem trước tất cả</a>.</sub></p>

<table>
<tr>
<td width="50%"><img src="docs/images/promo-claude.png" alt="Trả lời Claude Code trên điện thoại"></td>
<td width="50%"><img src="docs/images/promo-ai.png" alt="Quota và phiên AI"></td>
</tr>
<tr>
<td align="center"><b>Trả lời Claude Code trên điện thoại</b></td>
<td align="center"><b>Quota và phiên AI</b></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/promo-keys.png" alt="Lưới phím kiểu Stream Deck"></td>
<td width="50%"><img src="docs/images/promo-home.png" alt="Home Assistant"></td>
</tr>
<tr>
<td align="center"><b>Lưới phím kiểu Stream Deck</b></td>
<td align="center"><b>Home Assistant</b></td>
</tr>
</table>

## Cài đặt

Bạn cần một **máy Mac** (macOS 13 trở lên), **PC Windows 10/11** hoặc **máy Linux** ([thử nghiệm](docs/install.md#on-linux-experimental)), cùng một **điện thoại hoặc máy tính bảng dùng chung
Wi-Fi**. Không cần cài gì trên điện thoại. Mất khoảng 2 phút.

### 1. Cài trên máy tính

**Ứng dụng (không cần Terminal)**

1. Tải **[Nookdeck.dmg](https://github.com/howznguyen/nookdeck/releases/latest/download/Nookdeck.dmg)** (Mac) hoặc **[Nookdeck-Setup.exe](https://github.com/howznguyen/nookdeck/releases/latest/download/Nookdeck-Setup.exe)** (Windows).
2. **Mac:** mở file dmg và kéo **Nookdeck** vào **Applications**, rồi mở ứng dụng. **Windows:** chạy trình cài đặt (không cần quyền quản trị).
3. Nookdeck hiện trên thanh menu (Mac) hoặc khay hệ thống (Windows). Bấm vào đó và chọn **Ghép đôi điện thoại…** để xem mã QR và PIN.

Lần đầu mở ứng dụng trên Mac, macOS có thể báo không kiểm tra được phần mềm độc hại, vì Nookdeck chưa được ký bằng Apple Developer ID. Chỉ cần làm một lần: mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật**, kéo xuống thông báo về Nookdeck, bấm **Vẫn mở** (Open Anyway) rồi xác nhận. Trên Windows, SmartScreen có thể hiện "Windows protected your PC": bấm **More info → Run anyway**.

Ứng dụng chỉ điều khiển Nookdeck. Thoát ứng dụng không làm bảng điều khiển trên điện thoại dừng. Hướng dẫn đầy đủ: [docs/install.md](docs/install.md).

**Hoặc một dòng lệnh trong terminal**, cho kết quả tương tự mà không cần ứng dụng:

**Trên Mac**

1. Mở **Terminal**: bấm <kbd>⌘ Command</kbd> + <kbd>Space</kbd>, gõ `Terminal`, bấm <kbd>Return</kbd>.
2. Sao chép dòng dưới, dán vào Terminal, bấm <kbd>Return</kbd>:

```sh
curl -fsSL https://nookdeck.app/scripts/install | bash
```

**Trên Windows** (thử nghiệm)

1. Mở **PowerShell**: bấm **Start**, gõ `PowerShell`, bấm <kbd>Enter</kbd> (không cần quyền quản trị).
2. Sao chép dòng dưới, dán vào PowerShell, bấm <kbd>Enter</kbd>:

```powershell
irm https://nookdeck.app/scripts/install.ps1 | iex
```

**Trên Linux** (thử nghiệm)

Trên Ubuntu hoặc Debian, tải file `nookdeck_<phiên bản>_amd64.deb` (máy ARM thì lấy `_arm64.deb`) ở [bản phát hành mới nhất](https://github.com/howznguyen/nookdeck/releases/latest), rồi cài từ thư mục chứa file:

```sh
sudo apt install ./nookdeck_*_amd64.deb
```

Sau đó mở **Nookdeck** trong menu ứng dụng. Lần chạy đầu, ứng dụng tự cài Nookdeck cho tài khoản của bạn và hiện biểu tượng trên khay hệ thống. Nếu không muốn dùng ứng dụng, dòng lệnh cho Mac ở trên cũng chạy được trên Linux (không cần `sudo`):

```sh
curl -fsSL https://nookdeck.app/scripts/install | bash
```

Cần biết khi dùng trên Linux:

- Nhắm tới Ubuntu 22.04, 24.04 và Debian 12, 13, máy x86_64 hoặc ARM64. Fedora (gói `.rpm`) chỉ hỗ trợ ở mức cố gắng.
- Gửi phím và gõ chữ dùng `xdotool` trên X11. Trên Wayland thì cần `ydotool` và quyền ghi vào `/dev/uinput`: chạy `nookdeck doctor`, lệnh này chỉ cách sửa cho đúng bản phân phối của bạn.
- Debian chạy GNOME sẽ không hiện biểu tượng trên khay cho tới khi bạn cài và bật tiện ích AppIndicator (`gnome-shell-extension-appindicator`), rồi đăng xuất và đăng nhập lại. Ubuntu đã bật sẵn. Mọi thứ vẫn dùng được qua trang quản lý và lệnh `nookdeck`.
- Các cách cài khác (`.rpm`, file nén tarball) và chi tiết: [docs/install.md](docs/install.md#on-linux-experimental).

Liên kết trực tiếp, nếu mạng của bạn chặn `nookdeck.app`: thay `https://nookdeck.app/scripts/install` bằng `https://raw.githubusercontent.com/howznguyen/nookdeck/main/setup.sh` (Windows: `https://raw.githubusercontent.com/howznguyen/nookdeck/main/setup.ps1`).

Bạn sẽ thấy thanh tải, rồi vài dòng `OK`. Cuối cùng Nookdeck in ra một **mã QR**, một **địa chỉ cho điện thoại**
(ví dụ `http://may-cua-ban.local:7420`) và một **mã PIN 6 số**. Để nguyên cửa sổ đó cho bước sau.

Từ giờ Nookdeck tự chạy mỗi khi bạn đăng nhập, và lệnh `nookdeck` dùng được trong mọi cửa sổ terminal mới.

### 2. Mở trên điện thoại

- **Dễ nhất:** mở **Camera** của điện thoại, hướng vào mã QR trên máy tính, rồi chạm vào đường link hiện ra.
- **Hoặc** gõ địa chỉ vào trình duyệt của điện thoại rồi nhập mã PIN.

Điện thoại sẽ được nhớ, nên chỉ cần làm một lần. Muốn chạy toàn màn hình thì thêm ra màn hình chính:

- **iPhone (Safari):** bấm **Chia sẻ** → **Thêm vào MH chính**.
- **Android (Chrome):** bấm **⋮** → **Thêm vào màn hình chính**.

### 3. Tùy biến

Trên máy tính, mở **http://localhost:7420/manage/** trong trình duyệt (nếu cài trên máy từ xa / không có màn hình, chạy `nookdeck manage` để lấy link mở khóa 1 lần cho trình duyệt máy khác). Kéo app, phím tắt và widget vào khung điện thoại,
rồi bấm **Save**. Điện thoại cập nhật ngay.

- **Cỡ màn hình:** chọn loại điện thoại (iPhone 5s/SE, iPhone, Pro Max, Android, iPad hoặc tự nhập) phía trên khung xem
  trước để thấy đúng những gì máy sẽ hiện. Khi ô quá nhỏ, khó bấm, trang sẽ cảnh báo.
- **Giao diện:** chế độ sáng tối, kiểu bo góc, kiểu ô, hướng màn hình và màu nhấn đều là thẻ có hình minh họa, nhìn là
  biết kết quả trước khi chọn.
- **Từng ô:** chọn màu, kiểu tô và kích thước (từ 1×1 tới 4×3) qua các hình xem trước nhỏ.

<table>
<tr><td colspan="2"><img src="docs/images/manage-screen-size.png" alt="Trang quản lý xem trước ở cỡ iPhone 5s, kèm ô chọn cỡ màn hình"></td></tr>
<tr>
<td width="50%"><img src="docs/images/manage-theme.png" alt="Tùy chọn giao diện dạng thẻ có hình"></td>
<td width="50%"><img src="docs/images/manage-tile.png" alt="Chọn kích thước và kiểu tô cho ô"></td>
</tr>
</table>

Lần đầu một phím gửi phím tắt, macOS sẽ hỏi quyền **Trợ năng (Accessibility)**: hãy cho phép (Cài đặt hệ thống → Quyền riêng
tư & Bảo mật → Trợ năng). Windows hỏi một lần cho Nookdeck dùng mạng: hãy cho phép.

### Gặp trục trặc?

| Vấn đề | Cách xử lý |
|---|---|
| Điện thoại không mở được địa chỉ | Kiểm tra điện thoại và máy tính dùng **chung Wi-Fi**. Trên Windows, cho phép Nookdeck khi tường lửa hỏi. Thử địa chỉ dạng số mà bộ cài in ra (`http://192.168…:7420`). |
| `could not reach GitHub` hoặc `error: 503` | GitHub trục trặc tạm thời. Chờ vài giây rồi chạy lại đúng dòng lệnh đó. |
| Tải chậm | File khoảng 20 MB (Windows 40 MB). Cứ để chạy, thanh tải cho thấy tiến độ. |
| `nookdeck: command not found` | Mở một cửa sổ terminal **mới**. |
| Bấm phím trên Mac không có tác dụng | Cho phép **Trợ năng** cho Nookdeck, rồi chạy `nookdeck doctor` để xem còn thiếu gì. |
| Phím ngừng hoạt động sau khi cập nhật | macOS gắn quyền Trợ năng với từng bản build. Vào trang quản lý, tab **Permissions**, bấm **Đặt lại và hỏi lại** (hoặc chạy `nookdeck doctor --request accessibility --reset`) rồi bật nookdeck. |
| Điện thoại cũ không mở được địa chỉ `.local` | Dùng địa chỉ IP mà bộ cài in ra, và đặt IP cố định cho máy tính trong router để IP không đổi. |
| `port 7420 is in use` | Có chương trình khác đang dùng cổng đó. Chạy lại bộ cài với `--port 7421` (Mac: `… \| bash -s -- --port 7421`). |

### Cập nhật hoặc gỡ

Đang dùng PhoneDesk? Nookdeck là tên mới của nó: khi cập nhật, bố cục, điện thoại đã ghép và cài đặt được chuyển sang tự động.

- **Cập nhật:** ứng dụng tự báo khi có bản mới, cho xem có gì mới rồi cài giúp bạn. Bạn cũng có thể chạy lại đúng dòng lệnh cài. Layout và điện thoại đã ghép đôi vẫn giữ nguyên.
- **Gỡ (Mac):** `curl -fsSL https://nookdeck.app/scripts/uninstall | bash`. Dữ liệu được giữ lại; thêm `-s -- --purge` sau `bash` để xóa luôn.
- **Gỡ (Windows):** `irm https://nookdeck.app/scripts/uninstall.ps1 | iex`.
- **Gỡ (Linux):** dùng đúng dòng lệnh như trên Mac. Nếu đã cài gói `.deb` thì chạy thêm `sudo apt remove nookdeck`.

<details>
<summary>Tùy chọn khác và chi tiết bộ cài</summary>

- Bộ cài tải đúng file từ [bản phát hành mới nhất](https://github.com/howznguyen/nookdeck/releases/latest), kiểm tra SHA-256
  với `SHA256SUMS` (sai là dừng), cài cho riêng người dùng của bạn (không cần `sudo` hay quyền quản trị), tự chạy khi đăng
  nhập (launchd trên macOS, Task Scheduler trên Windows, dịch vụ systemd của người dùng trên Linux) và thêm vào PATH.
- Tùy chọn trên Mac đặt sau `bash -s --`: `--yes` (không hỏi), `--version 0.1.1`, `--port 7421`, `--no-autostart`,
  `--no-open`, `--no-path`, `--dry-run`. Trên Windows đặt biến môi trường trước dòng lệnh, ví dụ
  `$env:NOOKDECK_PORT=7421; irm … | iex` (xem đầu file [setup.ps1](setup.ps1)).
- Vị trí file: chương trình ở `~/.nookdeck/bin/nookdeck` (macOS, Linux) và `%LOCALAPPDATA%\Nookdeck\bin\nookdeck.exe` (Windows);
  dữ liệu ở `~/.nookdeck`; log ở `~/.nookdeck/logs`.
- Dịch vụ nền: `nookdeck service install|uninstall|status|restart`.
- Chữ ký: file thực thi chỉ ký ad-hoc, chưa có Apple Developer ID hay chứng chỉ Windows. Bộ cài đã xử lý chuyện này; nếu tự tải
  bằng trình duyệt thì trên macOS cần `xattr -d com.apple.quarantine <file>`, trên Windows chọn "More info → Run anyway".
- Lỗi đã biết trên Windows: phím gõ chữ có thể ra sai ký tự. Mở app, phím tắt, media và âm lượng vẫn chạy bình thường.

</details>

## Plugin

- **Cửa hàng:** trong trang quản lý, mở **Plugins** → **Discover**, hoặc xem [nookdeck.app/plugins](https://nookdeck.app/plugins) rồi bấm **Open in Nookdeck**. Mọi plugin trong danh sách đều được duyệt và ghim theo file ([nookdeck-plugins](https://github.com/howznguyen/nookdeck-plugins)).
- **Từ GitHub:** dán link repo hoặc thư mục vào **Plugins** → **Install from a link**. Plugin chưa có trong danh sách được đánh dấu Unreviewed.
- **Tự viết:** một file `nookdeck.json` cho ô và nút đơn giản, hoặc TypeScript với SDK `@nookdeck/plugin`. Bắt đầu bằng `nookdeck plugin new`, xem [hướng dẫn plugin](docs/plugins.md), rồi gửi pull request vào [nookdeck-plugins](https://github.com/howznguyen/nookdeck-plugins) để được đưa vào Cửa hàng.

## Giao diện

- **Chọn giao diện:** trong trang quản lý, mở **Giao diện** → **Gói giao diện**. Catppuccin, Tokyo Night, Night Owl, One Dark Pro, JellyFish, SynthWave '84 và Cyberpunk có trong Store, cùng các kiểu Nookdeck dựng sẵn. Mỗi gói có nhiều biến thể (như Latte và Mocha) và chế độ **Tự động** cho sáng/tối. Chọn một gói, bấm **Áp dụng**, và hoàn tác nếu bạn không thích.
- **Tự làm:** chỉnh giao diện ở **Giao diện** → **Tùy chỉnh**, bấm **Xuất giao diện này**, sửa các tệp rồi cài lại. Giao diện chỉ là dữ liệu và CSS, không chạy được mã. Xem [hướng dẫn giao diện](docs/themes.md).
- **Chia sẻ:** mở pull request vào [nookdeck-plugins](https://github.com/howznguyen/nookdeck-plugins) (thư mục `themes/`) để được liệt kê.

## Cài từ mã nguồn

Yêu cầu: macOS 13 trở lên (Apple silicon hoặc Intel), Windows 10/11 x64 (thử nghiệm) hoặc Linux x86_64/ARM64 (thử nghiệm).

Từ mã nguồn (cần [Bun](https://bun.sh) 1.3+):

```sh
git clone https://github.com/howznguyen/nookdeck && cd nookdeck
bun install
bun run build          # build web và dist/nookdeck
./dist/nookdeck       # in ra địa chỉ cho điện thoại và mã PIN ghép đôi
```

Trên Windows, `bun run build:win` tạo ra `dist/nookdeck-windows-x64.exe`.

Mở địa chỉ đó trên điện thoại (cùng Wi-Fi), nhập PIN, rồi thêm trang vào màn hình chính để chạy toàn màn hình. Trang
quản lý ở `http://localhost:7420/manage/` trên Mac.

Lần đầu một ô gửi phím tắt, macOS sẽ hỏi quyền **Trợ năng (Accessibility)**.

## Tích hợp Claude Code (tùy chọn)

Trong **Quản lý › AI** có hai công tắc riêng, cài hook vào `~/.claude/settings.json` (có backup trước):

- **Hỏi quyền**: hook `PermissionRequest` hiện Cho phép / Từ chối trên điện thoại.
- **Câu hỏi**: hook `PreToolUse` cho `AskUserQuestion` hiện các lựa chọn của Claude trên điện thoại và gửi lại câu trả
  lời. Có thể chỉ bật khi bạn rời bàn phím.

Nếu điện thoại không trả lời kịp, Claude Code hỏi trong terminal như bình thường. Với Codex, hook hỏi quyền được cài
vào `~/.codex/hooks.json`.

Quota chỉ đọc: Nookdeck đọc phiên đăng nhập Claude Code đã lưu sẵn (không bao giờ làm mới), hỏi Codex CLI
(`codex app-server`, dự phòng bằng file session cục bộ của Codex) và đọc server cục bộ của Antigravity. Mọi kết nối ra ngoài được liệt kê trong [PRIVACY.md](PRIVACY.md). Ứng dụng không gửi telemetry; chỉ trình cài đặt và website đếm lượt cài (ẩn danh, tắt bằng `NOOKDECK_NO_ANALYTICS=1`, xem [Thống kê cài đặt](PRIVACY.md#install-statistics-website-and-installer)).

## Quyền macOS

macOS gắn mỗi quyền với chương trình đang xin quyền. Khi chạy dịch vụ nền đó là file `nookdeck`; khi chạy từ Terminal đó là ứng dụng Terminal. Chạy `nookdeck doctor` để xem quyền nào đã cấp (lệnh hỏi chính agent đang chạy, tự nó không hiện hộp thoại nào):

| Quyền | Dùng cho | Ở đâu |
|---|---|---|
| Trợ năng (Accessibility) | các ô gửi phím, gõ chữ và âm lượng | Quyền riêng tư & Bảo mật > Trợ năng |
| Tự động hóa: System Events, Music, Spotify | ô phím, Đang phát và phím media | Quyền riêng tư & Bảo mật > Tự động hóa |
| Keychain: Claude Code | hạn mức Claude (chỉ đọc) | macOS hỏi một lần: chọn Luôn cho phép |
| Mạng cục bộ | Home Assistant trong mạng nhà | Quyền riêng tư & Bảo mật > Mạng cục bộ |
| Tường lửa | điện thoại kết nối vào agent | Mạng > Tường lửa > Tùy chọn |

```bash
nookdeck doctor                          # ✓ / ✗ từng mục, kèm cách sửa
nookdeck doctor --open accessibility     # mở đúng mục trong Cài đặt
nookdeck doctor --request accessibility  # để macOS liệt kê nookdeck (hiện hộp thoại)
```

Bản cập nhật được ký ad-hoc nên macOS có thể hỏi lại sau mỗi lần cập nhật: xóa mục `nookdeck` cũ trong danh sách Quyền riêng tư rồi thêm lại. Việc này hết khi bản phát hành được ký bằng Developer ID.

**Trên Windows** `nookdeck doctor` kiểm tra các mục khác (cùng lệnh; `nookdeck doctor --open firewall` mở Windows Security):

| Mục | Vì sao quan trọng |
|---|---|
| Tường lửa | Windows chặn kết nối đến trừ khi có quy tắc cho `nookdeck.exe`; trình cài đặt đề nghị thêm một quy tắc chỉ cho mạng nội bộ (local subnet) (một lần UAC, `uninstall.ps1` sẽ xóa). Thủ công, bằng quyền quản trị: `netsh advfirewall firewall add rule name="Nookdeck" dir=in action=allow program="<đường dẫn>\nookdeck.exe" profile=any remoteip=localsubnet` |
| Loại mạng | Wi-Fi hoặc Ethernet nên là mạng Private (Settings > Network & internet) |
| Phiên màn hình | Gửi phím, gõ chữ, Đang phát và âm lượng chỉ hoạt động khi Nookdeck chạy trong phiên đã đăng nhập (tác vụ đã lên lịch làm đúng như vậy; phiên SSH hoặc Windows service thì không) |
| Trình hỗ trợ PowerShell | Đang phát, âm lượng, biểu tượng app và danh sách tiến trình dùng một trình hỗ trợ Windows PowerShell 5.1 nhỏ |
| SmartScreen | `nookdeck.exe` tải về mang dấu internet sẽ bị cảnh báo; trình cài đặt gỡ dấu này |

**Trên Linux** (thử nghiệm) không có hộp thoại xin quyền. `nookdeck doctor` kiểm tra các công cụ Nookdeck cần và in ra lệnh sửa cho từng mục; Nookdeck không tự thay đổi hệ thống:

| Mục | Vì sao quan trọng |
|---|---|
| Dịch vụ nền | Nookdeck chạy dưới dạng dịch vụ systemd của người dùng (`nookdeck service status`, log ở `~/.nookdeck/logs`), hoặc qua mục tự khởi động (autostart) nếu máy không có phiên systemd của người dùng |
| Gửi phím và gõ chữ | X11: `xdotool`. Wayland: `ydotool` (bản 1.x cần thêm `ydotoold` đang chạy) và quyền ghi `/dev/uinput`, qua nhóm `input` hoặc một quy tắc udev |
| Media và âm lượng | Đang phát dùng `playerctl`, âm lượng dùng `pactl` (gói `pulseaudio-utils`, chạy được cả với PipeWire) |
| Tường lửa | Khi `ufw` đang bật, điện thoại không kết nối được cho tới khi mở cổng: doctor in ra dòng `sudo ufw allow` |

## Trợ lý AI sắp xếp layout (MCP)

Nookdeck có sẵn MCP server, nên Claude Code (hoặc client MCP bất kỳ) sắp xếp được layout bằng lời: "thêm một trang công cụ lập trình", "đặt Spotify cạnh đồng hồ". MCP server nói chuyện với agent đang chạy, nên cần bật Nookdeck trước.

Đăng ký một lần, với đường dẫn mà bộ cài đã dùng:

| Cài bằng | Lệnh |
|---|---|
| `setup.sh` (macOS, Linux) | `claude mcp add nookdeck -- ~/.nookdeck/bin/nookdeck mcp` |
| `setup.ps1` (Windows) | `claude mcp add nookdeck -- "%LOCALAPPDATA%\Nookdeck\bin\nookdeck.exe" mcp` |
| Build từ mã nguồn | `claude mcp add nookdeck -- /đường/dẫn/đầy/đủ/dist/nookdeck mcp` |

Thêm `--port N` sau `mcp` nếu agent không chạy ở cổng 7420, và `--scope user` trước `nookdeck` để dùng được trong mọi project. Kiểm tra bằng `claude mcp list`.

Các tool: `get_layout`, `add_page`, `add_item`, `update_item`, `move_item`, `resize_item`, `remove_item`, `update_page`, `remove_page`, `set_theme`, `list_apps`, `list_widgets`, `search_icons`, `preview_changes`, `undo`, `ask_on_phone`, `notify_phone`. Mọi thay đổi đều qua cùng bước kiểm tra như trang quản lý và hoàn tác được. [Layout skill](docs/skills/nookdeck-layout/SKILL.md) mô tả schema cho trợ lý.

## Bảo mật

- Agent lắng nghe trong mạng LAN. Điện thoại phải ghép đôi bằng PIN 6 số; token thiết bị lưu trong cookie.
- API quản lý chỉ trả lời trên `localhost`, chặn request từ trang khác và DNS rebinding.
- Ô có thể chạy lệnh shell do bạn cấu hình. Chỉ ghép đôi thiết bị bạn tin tưởng.

## Phát triển

```sh
bun run dev     # chạy agent ở chế độ watch
bun run test    # unit test
```

Cấu trúc: `src/` là agent (Bun + TypeScript), `web/deck` là giao diện trên điện thoại (Preact, Safari 12+), `web/manage` là trang quản lý
(React), `web/shared` là phần code dùng chung cho cả hai.

## Đóng góp

Pull request, báo lỗi và bản dịch đều được chào đón. Đọc [CONTRIBUTING.md](CONTRIBUTING.md) (bằng tiếng Anh) để biết cách dựng môi trường, cấu trúc dự án và các quy tắc một pull request phải theo.

```sh
bun install
bun test
bun run build
```

Lỗi và ý tưởng gửi vào [GitHub issues](https://github.com/howznguyen/nookdeck/issues). Lỗ hổng bảo mật: vui lòng báo riêng tư, xem [Bảo mật](CONTRIBUTING.md#security).

### Người đóng góp

<a href="https://github.com/howznguyen/nookdeck/graphs/contributors"><img src="https://contrib.rocks/image?repo=howznguyen/nookdeck" alt="Người đóng góp cho Nookdeck"></a>

Cảm ơn:

- [Ron Ng (ronnhd)](https://github.com/ronnhd): ảnh đĩa than và các bản sửa ảnh bìa cho Đang phát.
- [Howie989](https://github.com/Howie989): bản dịch tiếng Trung giản thể.

## Ủng hộ

Nookdeck miễn phí và được làm trong thời gian rảnh. Nếu thấy hữu ích:

- **Gắn sao cho repo** trên GitHub: giúp người khác tìm thấy Nookdeck.
- **Mời mình một ly cà phê** trên [Ko-fi](https://ko-fi.com/howznguyen).
- **Giới thiệu cho bạn bè**, hoặc [chia sẻ plugin hay giao diện](https://github.com/howznguyen/nookdeck-plugins).

<p><a href="https://ko-fi.com/howznguyen"><img alt="Support Nookdeck on Ko-fi" src="https://img.shields.io/badge/Ko--fi-Support%20Nookdeck-FF5E5B?logo=ko-fi&logoColor=white"></a> <a href="https://github.com/howznguyen/nookdeck/stargazers"><img alt="Star Nookdeck on GitHub" src="https://img.shields.io/github/stars/howznguyen/nookdeck?style=social"></a></p>

## Ghi công

- Icon: [Tabler Icons](https://tabler.io/icons) (MIT) và [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT).
- Component giao diện: [Knowns UI](https://ui.knowns.dev).
- Dữ liệu thời tiết: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).

## Tác giả

[howznguyen](https://github.com/howznguyen) | Người Việt Nam

## Giấy phép

[MIT](LICENSE)
