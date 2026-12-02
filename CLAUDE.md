# CLAUDE.md: shorekeeper-site
 
## Dự án này là gì
 
- Trang fan về Shorekeeper (Wuthering Waves), mô phỏng trang chính thức của Kuro Games (wutheringwaves.kurogames.com).
- Người viết repo đang học web từ con số không, theo bộ bài học "Tài liệu học Shorekeeper" do Claude soạn trong một cuộc trò chuyện riêng trên claude.ai. Bài học là nguồn chính; repo này là code anh tự gõ theo bài.
- Chỉ dùng HTML, CSS và JavaScript thuần. Trang được mở bằng Live Server (địa chỉ `http://127.0.0.1:...`), vì `script.js` dùng `fetch()` để đọc `skills.json`, `terms.json` và `blackshores.json`.
 
## Cách nói chuyện
 
- Gọi người dùng là "anh", xưng "tôi". Trả lời bằng tiếng Việt, giữ nguyên thuật ngữ tiếng Anh (selector, event, fetch, ...).
- Với mỗi thay đổi, nói rõ sửa file nào, chỗ nào, và vì sao, bằng câu đầy đủ. Anh đang học, nên lý do quan trọng hơn code.
- Khi anh hỏi về một lỗi, chỉ ra nguyên nhân trước, rồi mới đưa cách sửa.
 
## Tiến độ (anh cập nhật khi xong mỗi bài)
 
- Đã xong: Bài 1 tới Bài 42. Bài 35–42 dựng màn Black Shores: bốn thanh từ `blackshores.json` (Members, Facility, Areas, Timeline); mở một khu thì các băng cassette 3D (mặt băng A) trôi nhẹ trên nền vũ trụ có sao, tinh vân và ba vòng quỹ đạo, cả không gian nghiêng theo chuột; rê chuột hay Tab vào một băng thì hiện lớp HUD (khung, tên chạy chữ, hai vòng elip SVG, các ô nhấp nháy thành mảnh ảnh; băng nào có `tiles` thì mỗi ô lấy ảnh và điểm lấy ảnh `position` riêng, ô `null` giữ màu); bấm một băng thì khung HUD nở thành trang đọc (chuyển cảnh kiểu B) với danh sách mục con (Side A, các track) và nội dung từng mục; đóng thì khung thu về băng.
- Bài tiếp theo: Bài 43 (khu Timeline, trục dọc với các điểm sự kiện).
 
## Quy tắc khi sửa code
 
1. **Không viết trước bài học.** Nếu việc anh nhờ thuộc một bài sau, nói rõ là bài nào và hỏi anh trước khi làm. Các bài đã lên kế hoạch:
   - Bài 43: khu Timeline, trục dọc với các điểm sự kiện.
   - Bài 45: hiệu ứng bướm cho hộp chú thích.
   - Bài 50: chuyển cảnh bằng mặt nạ.
2. **Giữ nguyên các tên mà bài học dùng:** class, id, tên hàm (`twoDigits`, `updateCurrentLink`, `buildCard`, `showSkill`, `openSkill`, `closeSkill`, `loadSkills`, `buildBar`, `loadSectors`, `buildTape`, `openSector`, `closeSector`, `frontSlot`, `placeTape`, `fillWorld`, `drift`, `startDrift`, `stopDrift`, `scramble`, `placeHud`, `addTiles`, `showHud`, `hideHud`, `showTrack`, `openReader`, `closeReader`, `expandHud`, `showReader`), tên biến (`sectorData`, `bars`, `bsWorld`, `bsStage`, `backSlots`, `reduceMotion`, `tilt`, `driftFrame`, `bsHud`, `hudFrame`, `hudTape`, `hudTimers`, `scrambleTimer`, `glyphs`, `tileColors`, `bsReader`, `readerTape`, `readerEntry`, `readerBody`, `readerTimer`, `narrowScreen`), tên biến CSS (`--bar-h`, `--w`, `--h`, `--d`, `--shell`, `--x`, `--y`, `--z`, `--rx`, `--ry`, `--rz`, `--lift`, `--turn`, `--depth`, `--tilt-x`, `--tilt-y`, `--tile-color`, `--i`), tên `@keyframes` (`twinkle`, `orbit-spin`, `hud-draw`, `hud-march`, `hud-flick`, `reader-in`, `track-in`), các class của màn Black Shores (`bs-stars`, `bs-orbits`, `bs-orbit`, `tape-head`, `tape-side`, `bs-hud`, `hud-frame`, `hud-orbits`, `hud-orbit`, `hud-title`, `hud-name`, `hud-meta`, `hud-xy`, `hud-wh`, `hud-tile`, `is-flipped`, `is-on`, `is-image`, `bs-reader`, `reader-head`, `reader-meta`, `reader-title`, `reader-close`, `reader-side`, `reader-side-label`, `reader-tracks`, `track`, `track-num`, `reader-body`, `reader-figure`, `reader-image`, `reader-count`, `reader-section`, `reader-text`, `is-reading`, `is-expanding`) và tên thuộc tính trong JSON (`skills.json`: `type`, `name`, `image`, `short`, `what`, `related`, `moves`, `video`, `poster`; `blackshores.json`: `code`, `label`, `art`, `entries`, `name`, `meta`, `featured`, `look`, `image`, `tiles`, `position`, `sections`, `title`, `text`). Các bài sau dựa vào những tên này.
3. **Không đổi cấu trúc.** Giữ `index.html`, `style.css`, `script.js`, `skills.json`, `terms.json`, `blackshores.json` ở thư mục gốc, cùng ba thư mục `images/`, `videos/`, `fonts/`. Không thêm thư viện, framework, npm, công cụ build hay TypeScript.
4. **Sửa ít nhất có thể.** Không định dạng lại cả file, không đổi kiểu viết của anh (ví dụ `class = "x"` có dấu cách vẫn là HTML đúng), không sắp xếp lại các khối CSS.
5. **Comment theo kiểu của anh.** Trong HTML, anh dùng comment ngắn bằng tiếng Anh, dạng `<!--Stage 3: Replicate Skills page-->`; `script.js` không có comment. Không tự thêm comment, trừ khi anh nhờ.
6. **Tên file ảnh và video theo file thật** trong `images/` và `videos/`, không theo tên trong bài học (ví dụ anh dùng `videos/basic-attack.mp4` thay cho `normal-basic.mp4` của bài). Khi `skills.json` hay `blackshores.json` trỏ tới một file không có, báo cho anh; không tự đổi tên file.
7. **Thiết kế** (màu, bố cục, hiệu ứng, chữ trên trang) do bên bài học đề xuất và anh duyệt. Ở đây chỉ đề xuất, không tự quyết; ghi lại đề xuất để anh mang sang cuộc trò chuyện bài học.
8. **Nội dung** trong `skills.json`, `terms.json` và `blackshores.json` được chép từ wiki của game hay chữ chính thức; không tự viết lại, rút gọn hay bịa thêm.
 
## Git
 
- Không tự commit hay push. Anh tự Commit và Sync Changes.
- Khi đề xuất lời commit cho thay đổi do Claude Code làm, bắt đầu bằng `[Claude Code]`, ví dụ `[Claude Code] Fix video path for End Loop`. Bên bài học nhìn tiền tố này để biết phần nào không đến từ bài.
 
## An toàn máy
 
- Chỉ làm việc trong thư mục dự án này.
- Không cài phần mềm, không tạo máy ảo, container hay WSL, không xóa file ngoài thư mục dự án.
- Trước khi chạy một lệnh terminal, hỏi anh và nói lệnh đó làm gì.
