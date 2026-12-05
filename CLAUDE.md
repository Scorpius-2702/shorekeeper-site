# CLAUDE.md: shorekeeper-site
 
## Dự án này là gì
 
- Trang fan về Shorekeeper (Wuthering Waves), mô phỏng trang chính thức của Kuro Games (wutheringwaves.kurogames.com).
- Người viết repo đang học web từ con số không, theo bộ bài học "Tài liệu học Shorekeeper" do Claude soạn trong một cuộc trò chuyện riêng trên claude.ai. Bài học là nguồn chính; repo này là code anh tự gõ theo bài.
- Dùng HTML, CSS và JavaScript thuần, cộng thư viện GSAP từ Bài 44. Trang được mở bằng Live Server (địa chỉ `http://127.0.0.1:...`), vì `script.js` dùng `fetch()` để đọc `skills.json`, `terms.json` và `blackshores.json`.
 
## Cách nói chuyện
 
- Gọi người dùng là "anh", xưng "tôi". Trả lời bằng tiếng Việt, giữ nguyên thuật ngữ tiếng Anh (selector, event, fetch, ...).
- Với mỗi thay đổi, nói rõ sửa file nào, chỗ nào, và vì sao, bằng câu đầy đủ. Anh đang học, nên lý do quan trọng hơn code.
- Khi anh hỏi về một lỗi, chỉ ra nguyên nhân trước, rồi mới đưa cách sửa.
 
## Tiến độ (anh cập nhật khi xong mỗi bài)
 
- Đã xong: Bài 1 tới Bài 44. Bài 35–43B dựng màn Black Shores: bốn thanh từ `blackshores.json` (Members, Facility, Areas, Timeline); mở một khu thì các băng cassette 3D (mặt băng A) trôi nhẹ trên nền vũ trụ có sao, tinh vân và ba vòng quỹ đạo, cả không gian nghiêng theo chuột; rê chuột hay Tab vào một băng thì hiện lớp HUD (khung, tên chạy chữ, hai vòng elip SVG, các ô nhấp nháy thành mảnh ảnh; băng nào có `tiles` thì mỗi ô lấy ảnh và điểm lấy ảnh `position` riêng, ô `null` giữ màu); bấm một băng thì khung HUD nở thành trang đọc (chuyển cảnh kiểu B) với danh sách mục con (Side A, các track) và nội dung từng mục; đóng thì khung thu về băng. Khu Timeline (`"layout": "timeline"`) thay các băng bằng một trục dọc ở giữa sân khấu, các sự kiện so le hai bên, cuộn trong khung có mép mờ; rê chuột hay Tab vào sự kiện thì "khóa mục tiêu" (Bài 43B: điểm thoi tỏa một vòng `tl-ping`, đường nối sáng chạy ra, chữ trượt 6px, bốn góc chữ L `tl-corners`, các sự kiện khác mờ 45% qua class `is-dimmed`), không có HUD; bấm thì đường nối kéo dài thành một tia ngang `bs-sweep` hết sân khấu rồi bảng đọc mở trên dưới từ tia (hàm `sweepFrom` đo điểm thoi vào hai biến `--sweep-x`, `--sweep-y`, class `is-sweeping`, `@keyframes reader-unfold` bằng `clip-path`), đóng thì tia thu về điểm; sự kiện không dùng khung HUD; trên điện thoại và ở chế độ giảm chuyển động bảng hiện ngay; trục ở mép trái trên điện thoại. Bài 44 mở đầu giai đoạn 7: GSAP 3.15.1 nạp từ jsDelivr ngay trước `script.js`; màn Home không còn animation CSS mà dàn dựng bằng timeline `homeIntro` ở cuối `script.js` (ảnh `homeArt` phóng nhẹ rồi về cỡ thật, dòng chào, tên, gạch vàng, chữ Scroll lần lượt loang vào bằng `.from()` và vị trí `'<0.08'`), timeline chờ ảnh giải mã xong (`decode()`) hoặc tối đa 1,5 giây mới chạy; CSS ẩn trước các phần đó bằng `visibility: hidden`, GSAP hiện chúng bằng `autoAlpha`; giảm chuyển động thì chỉ mờ dần 0,15 giây.
- Bài tiếp theo: Bài 45 (hiệu ứng bướm cho hộp chú thích, dùng timeline và stagger của GSAP).
 
## Quy tắc khi sửa code
 
1. **Không viết trước bài học.** Nếu việc anh nhờ thuộc một bài sau, nói rõ là bài nào và hỏi anh trước khi làm. Các bài đã lên kế hoạch:
   - Bài 45: hiệu ứng bướm cho hộp chú thích.
   - Bài 50: chuyển cảnh bằng mặt nạ.
2. **Giữ nguyên các tên mà bài học dùng:** class, id, tên hàm (`twoDigits`, `updateCurrentLink`, `buildCard`, `showSkill`, `openSkill`, `closeSkill`, `loadSkills`, `buildBar`, `loadSectors`, `buildTape`, `openSector`, `closeSector`, `frontSlot`, `placeTape`, `fillWorld`, `drift`, `startDrift`, `stopDrift`, `scramble`, `placeHud`, `addTiles`, `showHud`, `hideHud`, `showTrack`, `openReader`, `closeReader`, `expandHud`, `showReader`, `addHudEvents`, `buildEvent`, `fillTimeline`, `sweepFrom`), tên biến (`sectorData`, `bars`, `bsWorld`, `bsStage`, `backSlots`, `reduceMotion`, `tilt`, `driftFrame`, `bsHud`, `hudFrame`, `hudTape`, `hudTimers`, `scrambleTimer`, `glyphs`, `tileColors`, `bsReader`, `readerTape`, `readerEntry`, `readerBody`, `readerTimer`, `narrowScreen`, `driftClock`, `lastFrame`, `dimTimer`), tên biến CSS (`--bar-h`, `--w`, `--h`, `--d`, `--shell`, `--x`, `--y`, `--z`, `--rx`, `--ry`, `--rz`, `--lift`, `--turn`, `--depth`, `--tilt-x`, `--tilt-y`, `--tile-color`, `--i`, `--sweep-x`, `--sweep-y`), tên biến của GSAP (`homeArt`, `homeIntro`), tên `@keyframes` (`twinkle`, `orbit-spin`, `hud-draw`, `hud-march`, `hud-flick`, `reader-in`, `track-in`, `tl-ping`, `reader-unfold`), các class của màn Black Shores (`bs-stars`, `bs-orbits`, `bs-orbit`, `tape-head`, `tape-side`, `bs-hud`, `hud-frame`, `hud-orbits`, `hud-orbit`, `hud-title`, `hud-name`, `hud-meta`, `hud-xy`, `hud-wh`, `hud-tile`, `is-flipped`, `is-on`, `is-image`, `bs-reader`, `reader-head`, `reader-meta`, `reader-title`, `reader-close`, `reader-side`, `reader-side-label`, `reader-tracks`, `track`, `track-num`, `reader-body`, `reader-figure`, `reader-image`, `reader-count`, `reader-section`, `reader-text`, `is-reading`, `is-expanding`, `tl`, `tl-list`, `tl-event`, `tl-button`, `tl-dot`, `tl-date`, `tl-name`, `tl-corners`, `is-dimmed`, `bs-sweep`, `is-sweeping`) và tên thuộc tính trong JSON (`skills.json`: `type`, `name`, `image`, `short`, `what`, `related`, `moves`, `video`, `poster`; `blackshores.json`: `code`, `label`, `art`, `layout`, `entries`, `name`, `meta`, `featured`, `look`, `image`, `tiles`, `position`, `sections`, `title`, `text`). Các bài sau dựa vào những tên này.
3. **Không đổi cấu trúc.** Giữ `index.html`, `style.css`, `script.js`, `skills.json`, `terms.json`, `blackshores.json` ở thư mục gốc, cùng ba thư mục `images/`, `videos/`, `fonts/`. Thư viện duy nhất là GSAP, bản 3.15.1, nạp bằng một thẻ `<script defer>` từ `cdn.jsdelivr.net` đặt ngay trước `script.js` (Bài 44). Plugin của GSAP (ScrollTrigger, SplitText, Observer, …) chỉ thêm khi bài học dùng tới, cùng phiên bản và cùng cách nạp. Không đổi phiên bản GSAP, không thêm thư viện khác, framework, npm, công cụ build hay TypeScript.
4. **Sửa ít nhất có thể.** Không định dạng lại cả file, không đổi kiểu viết của anh (ví dụ `class = "x"` có dấu cách vẫn là HTML đúng), không sắp xếp lại các khối CSS.
5. **Comment theo kiểu của anh.** Trong HTML, anh dùng comment ngắn bằng tiếng Anh, dạng `<!--Stage 3: Replicate Skills page-->`; `script.js` không có comment. Không tự thêm comment, trừ khi anh nhờ.
6. **Tên file ảnh và video theo file thật** trong `images/` và `videos/`, không theo tên trong bài học (ví dụ anh dùng `videos/basic-attack.mp4` thay cho `normal-basic.mp4` của bài). Khi `skills.json` hay `blackshores.json` trỏ tới một file không có, báo cho anh; không tự đổi tên file.
7. **Thiết kế** (màu, bố cục, hiệu ứng, chữ trên trang) do bên bài học đề xuất và anh duyệt. Ở đây chỉ đề xuất, không tự quyết; ghi lại đề xuất để anh mang sang cuộc trò chuyện bài học.
8. **Nội dung** trong `skills.json`, `terms.json` và `blackshores.json` được chép từ wiki của game hay chữ chính thức; không tự viết lại, rút gọn hay bịa thêm. Các chữ giữ chỗ trong ngoặc vuông, như `[Chờ nội dung từ wiki]` hay `[Sự kiện 01]`, chờ anh tự chép từ wiki; không tự điền.
 
## Git
 
- Không tự commit hay push. Anh tự Commit và Sync Changes.
- Khi đề xuất lời commit cho thay đổi do Claude Code làm, bắt đầu bằng `[Claude Code]`, ví dụ `[Claude Code] Fix video path for End Loop`. Bên bài học nhìn tiền tố này để biết phần nào không đến từ bài.
 
## An toàn máy
 
- Chỉ làm việc trong thư mục dự án này.
- Không cài phần mềm, không tạo máy ảo, container hay WSL, không xóa file ngoài thư mục dự án.
- Trước khi chạy một lệnh terminal, hỏi anh và nói lệnh đó làm gì.
