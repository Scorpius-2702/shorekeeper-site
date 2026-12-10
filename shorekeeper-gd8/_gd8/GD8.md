# GD8: gói thay đổi giai đoạn 8 "Media và hiệu năng"

Gói cho repo `shorekeeper-site`, viết ngày 10/12/2026 trong cuộc trò chuyện bài học, dựa trên commit `44889fc` ("Skill transition updated"). Gói gom cả năm mục của giai đoạn 8 vào một lần sửa, thay cho các bài học riêng.

## 0. Dành cho Claude Code: đọc trước khi sửa

- **Anh đã duyệt gói này ngày 10/12/2026.** Anh chọn áp dụng cả giai đoạn 8 một lần thay vì học từng bài, nên quy tắc 1 trong `CLAUDE.md` ("Không viết trước bài học") không chặn các thay đổi ở đây. Mọi quy tắc khác của `CLAUDE.md` vẫn giữ: sửa ít nhất có thể, giữ kiểu viết của anh (`class = "x"` có dấu cách), không cài phần mềm, hỏi anh trước khi chạy lệnh terminal, không tự commit.
- **Gói gồm:** file này và thư mục `images/` chứa 7 ảnh WebP làm sẵn. Anh giải nén gói vào thư mục gốc của dự án, được thư mục `_gd8/`.
- **Thứ tự:** làm lần lượt Phần 1 tới Phần 7, rồi kiểm tra theo Phần 8. Sau mỗi phần, báo anh đã sửa file nào, chỗ nào và vì sao, bằng câu đầy đủ; lý do có sẵn trong từng phần.
- **Cách đọc khối diff:** dòng bắt đầu bằng `-` là dòng cũ cần thay, `+` là dòng mới, dòng bắt đầu bằng dấu cách là dòng giữ nguyên, dùng để tìm đúng chỗ. So khớp từng ký tự, nhưng bỏ qua khoảng trắng ở cuối dòng (vài dòng trống trong file của anh có một dấu cách). Nếu không tìm thấy đoạn cũ, hoặc thấy nó ở hơn một chỗ, dừng lại và hỏi anh, không đoán. Nếu anh đã sửa file sau commit `44889fc`, đoạn cũ có thể không còn khớp.
- **Không tải gì từ mạng** về thư mục dự án (ảnh, nhạc). Không tự xóa file của anh.

## Tóm tắt năm mục

| Mục trong lộ trình | Trong gói | Lý do |
|---|---|---|
| Video nền và video kỹ năng | Không đổi code | Sáu video đã là H.264 720p khoảng 2 Mbit/giây, tổng 7,1 MB, phần chỉ mục nằm đầu file. Nén lại MP4 cho file to hơn bản gốc (119–178%); bản AV1 nhỏ nhất (73%) phải chấp nhận hình kém đi, trái với ý anh muốn giữ chất lượng tốt. Video nền cho màn Home cần một đoạn video anh tự chọn; khi có thì làm riêng. |
| Ảnh nhẹ | Phần 2, Phần 3 | Bảy ảnh lớn hơn nhiều so với chỗ hiện. Thu về đúng cỡ và lưu WebP chất lượng 90 (anh chọn 10/12): ảnh tải lúc mở trang từ 4,09 MB còn khoảng 2,0 MB, nhìn không khác. |
| Chỉ tải ảnh khi cần (lazy loading) | Không đổi code | Em đã thử thêm `loading="lazy"`: Chrome vẫn tải gần như mọi ảnh ngay lúc mở trang (trang chỉ có năm màn, nằm trong khoảng Chrome tải trước); chỉ ảnh nền màn Skills được hoãn. Trang không đưa lên mạng, nên không đáng thêm code. |
| Đo hiệu năng | Không đổi code (Phần 6) | Anh tự chạy Lighthouse trong F12 để biết cách đo; số chỉ để tham khảo vì trang chạy trên máy anh. |
| Âm thanh | Phần 4, Phần 5 | Nút bật, tắt nhạc nền ở đầu trang; file nhạc anh tự chọn. |

## Phần 1. Thụt lề lại dòng `depthTween`

**File:** `script.js`, trong hàm `setupDepth()`.

**Vì sao:** dòng `depthTween = gsap.to(…` mất 2 dấu cách ở đầu, và dòng `y: () => …` bị dồn lên cùng dòng với nó. JavaScript bỏ qua khoảng trắng nên code vẫn chạy đúng; sửa để đọc được như các dòng khác. Không đổi gì khác.

```diff
   if (reduceMotion) {
     return;
   }
-depthTween = gsap.to('.skill-video, .skill-still, .skill-shade, .skill-close, .skill-hero, .skill-cards', {    y: () => window.innerHeight * 0.15,
+  depthTween = gsap.to('.skill-video, .skill-still, .skill-shade, .skill-close, .skill-hero, .skill-cards', {
+    y: () => window.innerHeight * 0.15,
     ease: 'none',
```

## Phần 2. Đưa bảy ảnh WebP vào `images/`

**Việc làm:** chép bảy file trong `_gd8/images/` vào `images/` của dự án, giữ nguyên tên. Chép file cần một lệnh terminal, nên hỏi anh trước; hoặc anh tự chép bằng File Explorer.

| File mới | Cỡ (điểm ảnh) | Dung lượng | Thay cho |
|---|---|---|---|
| `54.webp` | 2560 × 1440 | 329 kB | `54.jpg`, 417 kB |
| `30.webp` | 1700 × 956 | 355 kB | `30.jpg`, 2.030 kB |
| `gallery-2.webp` | 1300 × 731 | 170 kB | `gallery-2.jpg`, 231 kB |
| `gallery-3.webp` | 2400 × 1350 | 657 kB | `gallery-3.jpg`, 735 kB |
| `gallery-4.webp` | 1300 × 670 | 135 kB | `gallery-4.jpg`, 317 kB |
| `Shorekeeper-10.webp` | 500 × 214 | 35 kB | `Shorekeeper-10.jpg`, 1.701 kB |
| `shorekeeper.webp` | 300 × 533 | 42 kB | `shorekeeper.jpg`, 137 kB |

**Vì sao:** mỗi ảnh được thu về khoảng gấp đôi bề ngang lớn nhất mà nó hiện trên trang ở cửa sổ 1440 × 900, làm tròn lên hàng trăm, không vượt cỡ gốc; gấp đôi để vẫn nét trên màn mật độ cao (`devicePixelRatio` bằng 2). Ảnh dùng ở nhiều chỗ lấy chỗ hiện to nhất: `30` còn hiện trong bảng đọc của băng Shorekeeper (rộng 804px), `gallery-3` còn làm nền thanh Timeline (ảnh hiện rộng 1158px). `54` giữ cỡ gốc vì màn Home cần hơn cỡ gốc. `Shorekeeper-10` và `shorekeeper` chỉ dùng trong một ô HUD nhỏ, nên còn rất nhỏ. Định dạng WebP chất lượng 90.

**Không đổi:** `14.jpg` (nền mờ màn Skills) giữ nguyên, vì bản WebP chất lượng 90 cùng cỡ nặng hơn file JPEG gốc (197 kB so với 157 kB). Các ảnh nhỏ (`Areas.jpg`, `Tethys-System.jpg`, `Black-Shores-Emblem.jpg`, sáu ảnh poster) cũng giữ nguyên.

**Không xóa ảnh cũ.** Sau Phần 3, bảy file JPG cũ không còn được trang dùng: `54.jpg`, `30.jpg`, `gallery-2.jpg`, `gallery-3.jpg`, `gallery-4.jpg`, `Shorekeeper-10.jpg`, `shorekeeper.jpg`. Báo anh danh sách này; anh tự chép chúng ra một thư mục ngoài dự án để giữ làm bản gốc, rồi tự xóa khỏi `images/` nếu muốn. Đó là bản gốc chất lượng cao: muốn nén lại ở cỡ khác thì phải nén từ chúng, không nén lại từ file WebP.

## Phần 3. Đổi đường dẫn sang `.webp`

**Vì sao:** trang phải trỏ tới file mới. Chỉ đổi đuôi `.jpg` thành `.webp`; tên, `alt`, vị trí ô giữ nguyên. Bảy file được dùng ở 11 chỗ: 5 trong `index.html`, 6 trong `blackshores.json`. Riêng `14.jpg` giữ nguyên ở cả hai file.

**File:** `index.html`, màn Home.

```diff
         <section id = "home" class = "screen">
-            <img src="images/54.jpg" alt="Shorekeeper" class = "home-art">
+            <img src="images/54.webp" alt="Shorekeeper" class = "home-art">
             <div class = "home-shade"></div>
```

**File:** `index.html`, màn Gallery.

```diff
                     <div class="gallery-track">
-                        <img src="images/30.jpg" alt="Shorekeeper splash art" class="gallery-slide" draggable="false">
-                        <img src="images/gallery-2.jpg" alt="Shorekeeper character trailer" class="gallery-slide" draggable="false">
-                        <img src="images/gallery-3.jpg" alt="Shorekeeper birthday art" class="gallery-slide" draggable="false">
-                        <img src = "images/gallery-4.jpg" alt = "Shorekeeper Animation Art" class = "gallery-slide" draggable="false">
+                        <img src="images/30.webp" alt="Shorekeeper splash art" class="gallery-slide" draggable="false">
+                        <img src="images/gallery-2.webp" alt="Shorekeeper character trailer" class="gallery-slide" draggable="false">
+                        <img src="images/gallery-3.webp" alt="Shorekeeper birthday art" class="gallery-slide" draggable="false">
+                        <img src = "images/gallery-4.webp" alt = "Shorekeeper Animation Art" class = "gallery-slide" draggable="false">
                 </div>
```

**File:** `blackshores.json`, băng Shorekeeper của khu Members (ảnh của băng và các ô HUD).

```diff
         "look": "light",
-        "image": "images/30.jpg",
+        "image": "images/30.webp",
         "tiles": [
-          { "image": "images/30.jpg", "position": "56% 31%" },
-          { "image": "images/54.jpg", "position": "60% 29%" },
+          { "image": "images/30.webp", "position": "56% 31%" },
+          { "image": "images/54.webp", "position": "60% 29%" },
           { "image": "images/14.jpg", "position": "65% 49%" },
           null,
-          { "image": "images/Shorekeeper-10.jpg", "position": "45% 28%" },
-          { "image": "images/shorekeeper.jpg", "position": "center" },
+          { "image": "images/Shorekeeper-10.webp", "position": "45% 28%" },
+          { "image": "images/shorekeeper.webp", "position": "center" },
           null,
```

**File:** `blackshores.json`, khu Timeline (ảnh của thanh).

```diff
     "label": "Timeline",
-    "art": "images/gallery-3.jpg",
+    "art": "images/gallery-3.webp",
     "layout": "timeline",
```

**Kiểm tra chỗ sót:** tìm chuỗi `.jpg` trong `index.html`, `script.js`, `skills.json`, `blackshores.json`. Chỉ còn: `14.jpg` (một chỗ trong `index.html`, một chỗ trong `blackshores.json`), sáu ảnh poster trong `skills.json`, `Black-Shores-Emblem.jpg`, `Tethys-System.jpg`, `Areas.jpg`. Còn tên nào trong bảy ảnh ở Phần 2 thì báo anh.

## Phần 4. Nút nhạc nền: HTML và CSS

**Thiết kế** (bên bài học đề xuất, anh chưa duyệt riêng): một nút chữ "MUSIC" hoa, giãn chữ như menu, ở cột phải của đầu trang. Khi tắt, chữ màu mờ và bốn vạch nhỏ đứng yên; khi bật, chữ sáng lên và bốn vạch vàng nhảy như máy đo âm lượng. Trên màn hẹp (đến 1000px), chỉ hiện bốn vạch ở góc phải hàng logo; chữ "Music" ẩn khỏi mắt nhưng trình đọc màn hình vẫn đọc. Khi người xem chọn giảm chuyển động, bốn vạch đứng yên ở 70% chiều cao.

**File:** `index.html`, trong `<header>`, ngay sau thẻ `</nav>`.

**Vì sao:** `<button>` dùng được bằng chuột, bàn phím và trình đọc màn hình; `aria-pressed` cho biết nút đang bật hay tắt. `<audio>` không có `controls` nên không hiện gì trên trang. `loop` cho nhạc lặp lại. `preload="none"` để trang không tải file nhạc cho tới khi anh bấm.

```diff
             </ul>
         </nav>
+        <button class = "music-toggle" type = "button" aria-pressed = "false">
+            <span class = "music-bars" aria-hidden = "true"><span></span><span></span><span></span><span></span></span>
+            <span class = "music-label">Music</span>
+        </button>
+        <audio class = "music" src = "audio/theme.mp3" loop preload = "none"></audio>
     </header>
```

**File:** `style.css`, ngay sau quy tắc `nav ul { … }`.

**Vì sao:** nút mượn kiểu chữ và chuyển màu của menu (`--duration-1`, `--ease-standard`) để hợp với đầu trang. Bốn vạch là bốn `<span>` rộng 2px; `@keyframes music-bar` đổi chiều cao 30% ↔ 100%, mỗi vạch lệch nhịp bằng `animation-delay` âm.

```diff
 nav ul {
     display: flex;
     flex-wrap: wrap;
     gap: 0.75rem 2rem;
     margin: 0;
     padding: 0;
     list-style-type: none;
 }

+.music-toggle {
+    display: inline-flex;
+    align-items: center;
+    gap: var(--space-2);
+    padding: var(--space-1) 0;
+    border: 0;
+    background: none;
+    color: var(--color-muted);
+    font: inherit;
+    text-transform: uppercase;
+    letter-spacing: 0.1rem;
+    cursor: pointer;
+    transition: color var(--duration-1) var(--ease-standard);
+}
+
+.music-toggle:hover,
+.music-toggle:focus-visible,
+.music-toggle[aria-pressed = "true"] {
+    color: var(--color-text);
+}
+
+.music-bars {
+    display: flex;
+    align-items: flex-end;
+    gap: 2px;
+    height: 0.8em;
+}
+
+.music-bars span {
+    width: 2px;
+    height: 30%;
+    background-color: currentColor;
+}
+
+.music-toggle[aria-pressed = "true"] .music-bars span {
+    background-color: var(--color-accent);
+    animation: music-bar 900ms var(--ease-standard) infinite alternate;
+}
+
+.music-bars span:nth-child(2) {
+    animation-delay: -300ms;
+}
+
+.music-bars span:nth-child(3) {
+    animation-delay: -600ms;
+}
+
+.music-bars span:nth-child(4) {
+    animation-delay: -150ms;
+}
+
+@keyframes music-bar {
+    from {
+        height: 30%;
+    }
+    to {
+        height: 100%;
+    }
+}
+
+@media (prefers-reduced-motion: reduce) {
+    .music-toggle[aria-pressed = "true"] .music-bars span {
+        animation: none;
+        height: 70%;
+    }
+}
+
 .screen{
```

**File:** `style.css`, trong khối `@media (min-width: 1100px)` (khối đặt `header` thành lưới ba cột).

**Vì sao:** ở màn rộng, `header` là lưới `1fr auto 1fr`; nút rơi vào cột thứ ba, `justify-self: end` đẩy nó sát mép phải.

```diff
   nav {
     margin: 0;
   }
+
+  .music-toggle {
+    justify-self: end;
+  }
 }
```

**File:** `style.css`, trong khối `@media (max-width: 1000px)` có `header { flex-direction: column; … }` (khối đầu tiên có `nav ul { justify-content: center; … }`).

**Vì sao:** ở màn hẹp, `header` xếp dọc; nếu để nút là một hàng mới thì đầu trang cao thêm. `position: absolute` đặt nút vào góc phải hàng logo (`header` có `position: fixed`, nên nút căn theo `header`). Chữ ẩn bằng cách thu về 1px và cắt đi (`clip-path: inset(50%)`), không dùng `display: none`, để trình đọc màn hình vẫn đọc tên nút. `padding: 0.5rem` cho vùng bấm khoảng 32 × 32px, đủ cho ngón tay.

```diff
   nav ul {
     justify-content: center;
     gap: 0.5rem 1.25rem;
   }

+  .music-toggle {
+    position: absolute;
+    top: 0.25rem;
+    right: calc(var(--space-side) - 0.5rem);
+    padding: 0.5rem;
+  }
+
+  .music-label {
+    position: absolute;
+    width: 1px;
+    height: 1px;
+    overflow: hidden;
+    clip-path: inset(50%);
+    white-space: nowrap;
+  }
+
   .skills {
```

## Phần 5. Nút nhạc nền: JavaScript và file nhạc

**File:** `script.js`, ngay sau dòng `updateToggle();` đứng riêng (dòng gọi hàm, ngay sau đoạn `videoToggle.addEventListener('click', …)`), trước `async function loadSkills()`.

**Vì sao:**
- Trình duyệt chặn tự phát âm thanh khi người xem chưa bấm gì vào trang, nên nhạc chỉ phát khi bấm nút, và mặc định tắt.
- `setMusic(true)` đặt `volume` về 0, gọi `play()`, rồi GSAP tăng `volume` lên 0,5 trong 0,8 giây: nhạc vào nhẹ, không giật.
- `setMusic(false)` giảm `volume` về 0 trong 0,4 giây rồi mới `pause()`.
- `overwrite: 'auto'`: bấm liên tiếp thì tween mới gỡ tween cũ đang đổi `volume`, nên không có hai tween giành nhau; tween tắt bị gỡ thì `pause()` của nó cũng không chạy.
- `play()` trả về một lời hứa; nếu không phát được (thiếu file, sai đường dẫn), `.catch()` đưa nút về trạng thái tắt.
- Không cần kiểm tra giảm chuyển động: âm thanh không phải chuyển động; phần vạch nhảy đã do CSS lo.

```diff
   updateToggle();
 });

 updateToggle();

+const musicToggle = document.querySelector('.music-toggle');
+const music = document.querySelector('.music');
+
+function setMusic(on) {
+  if (on) {
+    musicToggle.setAttribute('aria-pressed', 'true');
+    music.volume = 0;
+    music.play().catch(() => {
+      musicToggle.setAttribute('aria-pressed', 'false');
+    });
+    gsap.to(music, { volume: 0.5, duration: 0.8, overwrite: 'auto' });
+  } else {
+    musicToggle.setAttribute('aria-pressed', 'false');
+    gsap.to(music, {
+      volume: 0,
+      duration: 0.4,
+      overwrite: 'auto',
+      onComplete: () => {
+        music.pause();
+      }
+    });
+  }
+}
+
+musicToggle.addEventListener('click', () => {
+  setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
+});
+
 async function loadSkills() {
```

**File nhạc:**
1. Tạo thư mục `audio/` ở thư mục gốc của dự án (cùng cấp với `images/`).
2. Hỏi anh dùng file nhạc nào. Anh tự chép file vào `audio/` và đặt tên `theme.mp3`; nếu anh muốn giữ tên khác, đổi `src` của thẻ `<audio>` cho đúng tên đó. MP3 chạy được trên mọi trình duyệt.
3. Không tải nhạc từ mạng, không tự tạo file nhạc. Khi chưa có file, nút vẫn hiện, bấm vào thì trở về tắt và Console báo `404` cho `audio/theme.mp3`: đó là bình thường cho tới khi anh đặt file vào.

## Phần 6. Đo hiệu năng (không sửa code)

Anh tự làm, để biết cách đo:
1. Mở trang bằng Live Server trong Chrome, bấm F12, chọn tab **Lighthouse**.
2. Chọn **Analyze page load**, giữ các mục mặc định, rồi bấm nút chạy. Báo cáo mất khoảng 30 tới 60 giây.
3. Đọc điểm Performance và các gợi ý bên dưới.

Trang chạy trên máy anh, không qua mạng, nên điểm chỉ để tham khảo. Muốn so trước và sau gói này, chạy một lần trước khi áp dụng và một lần sau. Tab **Network** (đánh dấu Disable cache, bấm **Img**, tải lại trang) cho thấy dung lượng ảnh lúc mở trang: em đo được 4,09 MB trước gói, khoảng 2,0 MB sau gói.

## Phần 7. Cập nhật `CLAUDE.md`

Thay toàn bộ nội dung `CLAUDE.md` bằng bản dưới đây. So với bản hiện tại: thêm một đoạn về giai đoạn 8 ở cuối phần tiến độ; bài tiếp theo chưa chốt; quy tắc 1 ghi giai đoạn 9 là tùy chọn; quy tắc 2 thêm tên `setMusic`, `musicToggle`, `music`, `music-bar` và các class của nút nhạc; quy tắc 3 thêm thư mục `audio/`; quy tắc 6 thêm cách xử lý ảnh nặng về sau và câu "không tải nhạc hay ảnh từ mạng".

```markdown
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
 
- Đã xong: Bài 1 tới Bài 50, và giai đoạn 8 (gói GD8). Bài 35–43B dựng màn Black Shores: bốn thanh từ `blackshores.json` (Members, Facility, Areas, Timeline); mở một khu thì các băng cassette 3D (mặt băng A) trôi nhẹ trên nền vũ trụ có sao, tinh vân và ba vòng quỹ đạo, cả không gian nghiêng theo chuột; rê chuột hay Tab vào một băng thì hiện lớp HUD (khung, tên chạy chữ, hai vòng elip SVG, các ô nhấp nháy thành mảnh ảnh; băng nào có `tiles` thì mỗi ô lấy ảnh và điểm lấy ảnh `position` riêng, ô `null` giữ màu); bấm một băng thì khung HUD nở thành trang đọc (chuyển cảnh kiểu B) với danh sách mục con (Side A, các track) và nội dung từng mục; đóng thì khung thu về băng. Khu Timeline (`"layout": "timeline"`) thay các băng bằng một trục dọc ở giữa sân khấu, các sự kiện so le hai bên, cuộn trong khung có mép mờ; rê chuột hay Tab vào sự kiện thì "khóa mục tiêu" (Bài 43B: điểm thoi tỏa một vòng `tl-ping`, đường nối sáng chạy ra, chữ trượt 6px, bốn góc chữ L `tl-corners`, các sự kiện khác mờ 45% qua class `is-dimmed`), không có HUD; bấm thì đường nối kéo dài thành một tia ngang `bs-sweep` hết sân khấu rồi bảng đọc mở trên dưới từ tia (hàm `sweepFrom` đo điểm thoi vào hai biến `--sweep-x`, `--sweep-y`, class `is-sweeping`, `@keyframes reader-unfold` bằng `clip-path`), đóng thì tia thu về điểm; sự kiện không dùng khung HUD; trên điện thoại và ở chế độ giảm chuyển động bảng hiện ngay; trục ở mép trái trên điện thoại. Bài 44 mở đầu giai đoạn 7: GSAP 3.15.1 nạp từ jsDelivr ngay trước `script.js`; màn Home không còn animation CSS mà dàn dựng bằng timeline `homeIntro` ở cuối `script.js` (ảnh `homeArt` phóng nhẹ rồi về cỡ thật, dòng chào, tên, gạch vàng, chữ Scroll lần lượt loang vào bằng `.from()` và vị trí `'<0.08'`), timeline chờ ảnh giải mã xong (`decode()`) hoặc tối đa 1,5 giây mới chạy; CSS ẩn trước các phần đó bằng `visibility: hidden`, GSAP hiện chúng bằng `autoAlpha`; giảm chuyển động thì chỉ mờ dần 0,15 giây. Bài 45: rê chuột, chạm hay Tab vào một thuật ngữ thì `releaseButterflies()` thả một lượt bướm trong lớp cố định `.flutter`: quầng sáng `flutter-glow` bừng sau chữ, 6 hạt `flutter-mote` bay lên (`stagger`), 5 con bướm nhân bản từ `<template id="butterfly-template">` lượn lên theo đường cong của plugin MotionPath (`flyButterfly()` trả về một timeline con, giá trị ngẫu nhiên bằng `gsap.utils.random`), cánh đập bằng `repeat` và `yoyo`, rồi mờ dần; cả lượt là timeline `flutterTimeline`, chưa xong thì không thả lượt mới; hộp chú thích hiện sau 0,2 giây (`transition-delay`); giảm chuyển động thì không có bướm. Bài 46: plugin ScrollTrigger cho phần chi tiết kỹ năng; cuối `openSkill()` gọi `setupReading()`: các khối chữ (tiêu đề Mechanics, mọi con trực tiếp của `.skill-what`, khối Related skills) ẩn trước rồi hiện dần khi mép trên chạm 88% chiều cao cửa sổ (`ScrollTrigger.batch`, `once`, trượt lên 24px, hết nhòe 6px, 0,6 giây, `stagger` 0,08); bên trái chữ có đường đọc vàng 1px (`read-rail`, `read-line`) dài dần theo cuộn kèm điểm thoi `read-tip`, bằng một timeline có `scrollTrigger` từ `'top 75%'` tới `'bottom 75%'`, `scrub: 0.4`, `invalidateOnRefresh`; mọi trigger nằm trong mảng `readingTriggers`, được `clearReading()` kill khi đổi hay đóng kỹ năng; `batch` đứng trước `gsap.set()` để chữ không bị ẩn khi plugin không tải được; kỹ năng không có chi tiết thì ẩn đường đọc bằng `:has()`; giảm chuyển động thì chữ hiện sẵn, đường đọc theo cuộn không làm mượt (`scrub: true`). Bài 47: plugin SplitText cho khối chữ ở đầu màn Skills đang mở (loại kỹ năng, tên, câu mô tả ngắn): `revealHero()` tách chữ bằng `SplitText.create()` (loại và tên theo `'words, chars'`, câu mô tả theo `'words'`, cả ba `mask: 'words'`), rồi cho từng chữ cái trồi lên từ dưới mặt nạ (`yPercent: 110`, `power4.out`; loại 0,5 giây, `stagger` 0,012; tên 0,65 giây, `stagger` 0,025, ở 0,06 giây; từng từ của câu mô tả 0,6 giây, `stagger` 0,018, ở 0,22 giây); xong thì `clearHero()` gọi `revert()` trả chữ về thường; đổi kỹ năng khi đang mở thì `leaveHero(done)` cho chữ cũ trượt lên khuất (`yPercent: -110`, 0,28 giây, `circ.in`, `stagger` 0,01), rồi mới gọi hàm `done` (đổi nội dung bằng `showSkill`, `setupReading`, `revealHero`); các tách chữ nằm trong mảng `heroSplits`, timeline trong `heroTimeline`; `showMove()` và `closeSkill()` gọi `clearHero()` trước, vì phải `revert()` trước khi đổi chữ; không tải được SplitText (`window.SplitText === undefined`) hay giảm chuyển động thì đổi chữ ngay, không hiệu ứng. Bài 48: plugin ScrollSmoother làm mượt cuộn cả trang (`smooth: 1`, biến `smoother`): `<main>`, `<footer>` và hộp `#term-tip` nằm trong hai thẻ bọc `#smooth-wrapper` > `#smooth-content`, còn `<header>` và lớp bướm `.flutter` (hai phần tử `position: fixed`) ở ngoài; vì `scrollIntoView()` và link `#…` không còn cuộn đúng khi có ScrollSmoother, mọi chỗ cuộn tới một màn gọi `scrollToScreen()` (dùng `smoother.scrollTo(…, false, 'top ' + headerSpace)`, `headerSpace` đọc từ `scroll-padding-top`; không có `smoother` thì quay về `scrollIntoView()`), và các link `a[href^="#"]` được chặn mặc định để gọi `smoother.scrollTo(…, true, …)`; `onUpdate: updateCurrentLink` giữ menu đúng màn; khi mở kỹ năng, `setupDepth()` tạo tween `depthTween` có `scrollTrigger` cho video, lớp tối, nút All skills, khối chữ và dải thẻ trôi chậm hơn (dời xuống 15% chiều cao cửa sổ trong 100% chiều cao cuộn, tức 85% tốc độ), `clearDepth()` gọi `revert()` khi đóng; phần chi tiết có nền `--color-bg` kéo hết bề ngang bằng `box-shadow: 0 0 0 100vmax` và `clip-path: inset(0 -100vmax)` để phủ lên video; giảm chuyển động hay không tải được plugin thì không tạo `smoother` (cuộn thường) và không có chiều sâu; trên màn cảm ứng ScrollSmoother mặc định không làm mượt. Bài 49: trên máy tính, mỗi cử chỉ lăn chuột (một nấc chuột hay cả một lần vuốt touchpad) hoặc phím mũi tên lên/xuống, Page Up/Page Down chuyển đúng một màn: `pager` là một Observer tạo bằng `ScrollTrigger.observe({ type: 'wheel', tolerance: 10, preventDefault: true, onDown, onUp, onStop, onStopDelay: 0.2 })` ở cuối `script.js`; `wheelPage()` chỉ cho chuyển khi `wheelReady` đang `true` (đặt lại trong `onStop`); `goToScreen(index)` lấy màn hiện tại bằng `nearestScreen()` (màn có `offsetTop` gần `smoother.scrollTop()` nhất), đổi `#địa-chỉ` bằng `history.replaceState()`, rồi chạy timeline `screenTimeline` 0,72 giây: tween `scrollTop` của `smoother` 0,7 giây `power2.inOut`, cùng hiệu ứng đường chân trời (hướng E bản 2, anh duyệt 08/12) đặt ở mép trên của màn nằm dưới: lớp `.horizon` trong `#smooth-content` (`top` bằng `offsetTop` của màn đó) gồm `horizon-sky` (trời hắt xanh), `horizon-sea` (vệt sáng vàng), mặt nước `horizon-water` (Bài 49B), vạch 1px `horizon-line` vẽ ra từ giữa (`scaleX` 0,12 → 1 trong 0,34 giây), điểm sáng `horizon-sun`, và lớp tối `horizon-deep` hay `horizon-dusk` phủ màn đích rồi sáng dần; cả lớp tắt dần từ 0,42 tới 0,72 giây; `.horizon` có `overflow-x: clip` để không sinh cuộn ngang. Khi `pager` đang bật, menu, logo và link More cũng gọi `goToScreen()`. `updatePaging()` bật, tắt `pager`: tắt khi đang mở chi tiết kỹ năng hay một khu Black Shores (lúc đó cuộn mượt như Bài 48 để đọc), hoặc khi có màn cao hơn cửa sổ (điện thoại, cửa sổ thấp); nó được gọi trước `scrollToScreen()` trong `openSkill()`, `closeSkill()`, `openSector()`, `closeSector()`, và bởi một `ResizeObserver` theo dõi `#smooth-content`; `scrollToScreen()` dùng `'top top'` khi `pager` đang bật, `'top ' + headerSpace` khi tắt. Mở trang với `#id` thì trang tới thẳng màn đó. Giảm chuyển động hay thiếu plugin thì `pager` là `null`, trang cuộn như Bài 48. Bài 49B (anh chốt kiểu 3 "Cột trăng lấp lánh" 09/12): mặt nước dưới vạch là `.horizon-water` (`perspective: 500px`, `perspective-origin: 50% 0`) chứa SVG `.horizon-plane` 1000 × 700 nghiêng `rotateX(81deg)` quanh mép trên, nên gợn dày ở xa, thưa ở gần; trong SVG có cột trăng (rect tô `moon-fade`, mask `moon-edge`, bộ lọc `horizon-ripple`: `feTurbulence` rồi `feDisplacementMap` bẻ cong, nhóm có `opacity` 0,55) và lấp lánh (rect tô `sparkle-fade`, mask `sparkle-edge`, bộ lọc `horizon-sparkle`: `feTurbulence`, `feColorMatrix`, `feComponentTransfer` giữ đỉnh sóng, `feComposite` `in`); nhiễu đứng yên, không tween, để trình duyệt không phải vẽ lại bộ lọc mỗi khung hình. Bài 50 (hướng A "Mép mực mềm", anh duyệt 15/11 và chốt lại trên canvas 09/12): khi màn Skills đang mở mà đổi kỹ năng (trong hàm `done` của `leaveHero()`, trước `showSkill()`) hay bấm nút chiêu con (trước `showMove()`), `wipeVideo()` chụp khung hình đang chiếu của video vào `<canvas class="skill-still">` nằm ngay trên video (`getContext('2d').drawImage()`, cỡ canvas bằng `videoWidth` × `videoHeight`, CSS `object-fit: cover` như video), rồi GSAP tween biến CSS `--wipe` của canvas từ `0%` tới `140%` trong 1,1 giây `power2.inOut` (`overwrite: 'auto'`, để không gỡ `depthTween`); `mask-image: linear-gradient(to right, transparent calc(var(--wipe) - 40%), #000 var(--wipe))` xóa dần ảnh chụp từ trái sang sau một mép mờ rộng 40% bề ngang, video mới lộ ra bên dưới; canvas có `visibility: hidden` sẵn trong CSS, hiện bằng `autoAlpha: 1` lúc bắt đầu và ẩn lại trong `onComplete`, để lúc đứng yên trình duyệt không phải trộn thêm một lớp phủ cả màn; `.skill-still` có trong danh sách của `setupDepth()`; video chưa có khung hình (`readyState < 2`, ví dụ khi rời Binary Butterfly vốn không có video) hay giảm chuyển động thì đổi ngay, không có mép; mở kỹ năng lần đầu không có mép. Giai đoạn 8 "Media và hiệu năng" không học thành từng bài mà áp dụng một lần bằng gói GD8 (anh duyệt 10/12; trang không đưa lên mạng): bảy ảnh nặng được thu về cỡ cần (bề ngang khi hiện × 2, làm tròn lên hàng trăm, không vượt cỡ gốc) và lưu WebP chất lượng 90: `54.webp` (2560 điểm ngang), `30.webp` (1700), `gallery-2.webp` (1300), `gallery-3.webp` (2400), `gallery-4.webp` (1300), `Shorekeeper-10.webp` (500, chỉ dùng cho một ô HUD), `shorekeeper.webp` (300, chỉ dùng cho một ô HUD); đường dẫn trong `index.html` và `blackshores.json` đổi theo; `14.jpg` giữ nguyên vì bản WebP chất lượng 90 nặng hơn; ảnh tải lúc mở trang từ 4,09 MB còn khoảng 2,0 MB. Nút nhạc nền `.music-toggle` ở đầu trang (cột phải của header; trên màn hẹp chỉ hiện bốn vạch `.music-bars` ở góc phải hàng logo, chữ `.music-label` ẩn khỏi mắt nhưng trình đọc màn hình vẫn đọc): bấm thì `setMusic()` phát `<audio class="music" src="audio/theme.mp3" loop preload="none">` và GSAP tăng `volume` từ 0 lên 0,5 trong 0,8 giây, bấm lại thì giảm về 0 trong 0,4 giây rồi `pause()`; `aria-pressed` cho biết đang bật hay tắt; nhạc không tự phát (trình duyệt chặn tự phát âm thanh trước khi người xem bấm); không phát được (thiếu file) thì nút trở về tắt; bốn vạch nhảy bằng `@keyframes music-bar` khi bật, đứng yên khi giảm chuyển động. Video giữ nguyên (đã nén tốt, nén lại chỉ kém đi); không dùng `loading="lazy"` (đo thấy Chrome vẫn tải gần như mọi ảnh ngay lúc mở trang). `Black-Shores-Emblem.jpg` thực ra là file WebP mang đuôi `.jpg`. Các file `26.jpg`, `gallery-1.jpg`, `Shorekeeper-1.png`, `Shorekeeper-2.png` và `videos/mid-air.mp4` chưa được trang dùng.
- Ngoài bài học: anh tự thêm cú pháp `{…}` trong chữ của `skills.json`, tô xanh `#2f9add` (class `hl-blue`, nhánh `{` trong `buildRichText()`).
- Bài tiếp theo: chưa chốt. Còn lại: kiểm tra các tiêu chí của mốc 50%, và giai đoạn 9 (three.js, tùy chọn) nếu anh chọn học.
 
## Quy tắc khi sửa code
 
1. **Không viết trước bài học.** Nếu việc anh nhờ thuộc một bài sau, nói rõ là bài nào và hỏi anh trước khi làm. Các bài đã lên kế hoạch:
   - Giai đoạn 9 (three.js, tùy chọn): anh chưa chốt có học hay không.
2. **Giữ nguyên các tên mà bài học dùng:** class, id, tên hàm (`twoDigits`, `updateCurrentLink`, `buildCard`, `showSkill`, `openSkill`, `closeSkill`, `loadSkills`, `buildBar`, `loadSectors`, `buildTape`, `openSector`, `closeSector`, `frontSlot`, `placeTape`, `fillWorld`, `drift`, `startDrift`, `stopDrift`, `scramble`, `placeHud`, `addTiles`, `showHud`, `hideHud`, `showTrack`, `openReader`, `closeReader`, `expandHud`, `showReader`, `addHudEvents`, `buildEvent`, `fillTimeline`, `sweepFrom`, `buildTerm`, `showTip`, `hideTip`, `placeTip`, `flyButterfly`, `releaseButterflies`, `setupReading`, `clearReading`, `clearHero`, `splitHero`, `revealHero`, `leaveHero`, `scrollToScreen`, `setupDepth`, `clearDepth`, `nearestScreen`, `goToScreen`, `wheelPage`, `updatePaging`, `wipeVideo`, `setMusic`), tên biến (`sectorData`, `bars`, `bsWorld`, `bsStage`, `backSlots`, `reduceMotion`, `tilt`, `driftFrame`, `bsHud`, `hudFrame`, `hudTape`, `hudTimers`, `scrambleTimer`, `glyphs`, `tileColors`, `bsReader`, `readerTape`, `readerEntry`, `readerBody`, `readerTimer`, `narrowScreen`, `driftClock`, `lastFrame`, `dimTimer`), tên biến CSS (`--bar-h`, `--w`, `--h`, `--d`, `--shell`, `--x`, `--y`, `--z`, `--rx`, `--ry`, `--rz`, `--lift`, `--turn`, `--depth`, `--tilt-x`, `--tilt-y`, `--tile-color`, `--i`, `--sweep-x`, `--sweep-y`, `--wipe`), tên biến dùng với GSAP (`homeArt`, `homeIntro`, `flutter`, `butterflyTemplate`, `flutterTimeline`, `readingTriggers`, `heroSplits`, `heroTimeline`, `smoother`, `headerSpace`, `depthTween`, `pager`, `screenTimeline`, `wheelReady`, `horizon`, `horizonLine`, `horizonDusk`, `horizonDeep`, `skillStill`, `musicToggle`, `music`), tên `@keyframes` (`twinkle`, `orbit-spin`, `hud-draw`, `hud-march`, `hud-flick`, `reader-in`, `track-in`, `tl-ping`, `reader-unfold`, `music-bar`), các class của màn Black Shores (`bs-stars`, `bs-orbits`, `bs-orbit`, `tape-head`, `tape-side`, `bs-hud`, `hud-frame`, `hud-orbits`, `hud-orbit`, `hud-title`, `hud-name`, `hud-meta`, `hud-xy`, `hud-wh`, `hud-tile`, `is-flipped`, `is-on`, `is-image`, `bs-reader`, `reader-head`, `reader-meta`, `reader-title`, `reader-close`, `reader-side`, `reader-side-label`, `reader-tracks`, `track`, `track-num`, `reader-body`, `reader-figure`, `reader-image`, `reader-count`, `reader-section`, `reader-text`, `is-reading`, `is-expanding`, `tl`, `tl-list`, `tl-event`, `tl-button`, `tl-dot`, `tl-date`, `tl-name`, `tl-corners`, `is-dimmed`, `bs-sweep`, `is-sweeping`), các class và id của hiệu ứng bướm (`flutter`, `butterfly-template`, `butterfly`, `is-pale`, `bf-bob`, `bf-wing`, `bf-left`, `bf-right`, `bf-up`, `bf-low`, `bf-body`, `flutter-glow`, `flutter-mote`), các class của đường đọc (`read-rail`, `read-line`, `read-tip`), hai id bọc trang của ScrollSmoother (`smooth-wrapper`, `smooth-content`), các class của hiệu ứng chân trời (`horizon`, `horizon-dusk`, `horizon-deep`, `horizon-sky`, `horizon-sea`, `horizon-water`, `horizon-plane`, `horizon-line`, `horizon-sun`), các id trong SVG mặt nước (`moon-fade`, `moon-side`, `moon-edge`, `horizon-ripple`, `sparkle-fade`, `sparkle-side`, `sparkle-edge`, `horizon-sparkle`), class `skill-still` của ảnh chụp khung hình video (Bài 50), các class của nút nhạc nền (`music-toggle`, `music-bars`, `music-label`, `music`) và tên thuộc tính trong JSON (`skills.json`: `type`, `name`, `image`, `short`, `what`, `related`, `moves`, `video`, `poster`; `blackshores.json`: `code`, `label`, `art`, `layout`, `entries`, `name`, `meta`, `featured`, `look`, `image`, `tiles`, `position`, `sections`, `title`, `text`). Các bài sau dựa vào những tên này.
3. **Không đổi cấu trúc.** Giữ `index.html`, `style.css`, `script.js`, `skills.json`, `terms.json`, `blackshores.json` ở thư mục gốc, cùng bốn thư mục `images/`, `videos/`, `fonts/`, `audio/` (`audio/` có từ gói GD8, chứa file nhạc nền anh tự chọn). Thư viện duy nhất là GSAP, bản 3.15.1, nạp bằng một thẻ `<script defer>` từ `cdn.jsdelivr.net` đặt ngay trước `script.js` (Bài 44). Plugin của GSAP chỉ thêm khi bài học dùng tới, cùng phiên bản và cùng cách nạp, đặt giữa thẻ GSAP và thẻ `script.js`; đang dùng: MotionPathPlugin (Bài 45), ScrollTrigger (Bài 46), SplitText (Bài 47) và ScrollSmoother (Bài 48), đăng ký bằng `gsap.registerPlugin(MotionPathPlugin, ScrollTrigger, SplitText, ScrollSmoother)` ở cuối `script.js`, ngay trên chỗ tạo `smoother`. Observer (Bài 49) không có thẻ riêng: nó nằm sẵn trong file ScrollTrigger và được tạo bằng `ScrollTrigger.observe()`. Không đổi phiên bản GSAP, không thêm thư viện khác, framework, npm, công cụ build hay TypeScript.
4. **Sửa ít nhất có thể.** Không định dạng lại cả file, không đổi kiểu viết của anh (ví dụ `class = "x"` có dấu cách vẫn là HTML đúng), không sắp xếp lại các khối CSS.
5. **Comment theo kiểu của anh.** Trong HTML, anh dùng comment ngắn bằng tiếng Anh, dạng `<!--Stage 3: Replicate Skills page-->`; `script.js` không có comment. Không tự thêm comment, trừ khi anh nhờ.
6. **Tên file ảnh và video theo file thật** trong `images/` và `videos/`, không theo tên trong bài học (ví dụ anh dùng `videos/basic-attack.mp4` thay cho `normal-basic.mp4` của bài). Khi `skills.json` hay `blackshores.json` trỏ tới một file không có, báo cho anh; không tự đổi tên file. Từ gói GD8, ảnh nặng của trang dùng WebP; nếu anh thêm một ảnh nặng hay lớn hơn nhiều so với cỡ hiện, đề xuất cỡ và chất lượng theo cách của gói GD8 (bề ngang khi hiện × 2, WebP chất lượng 90), không tự nén hay thay file. Không tải nhạc hay ảnh từ mạng về thư mục dự án.
7. **Thiết kế** (màu, bố cục, hiệu ứng, chữ trên trang) do bên bài học đề xuất và anh duyệt. Ở đây chỉ đề xuất, không tự quyết; ghi lại đề xuất để anh mang sang cuộc trò chuyện bài học.
8. **Nội dung** trong `skills.json`, `terms.json` và `blackshores.json` được chép từ wiki của game hay chữ chính thức; không tự viết lại, rút gọn hay bịa thêm. Các chữ giữ chỗ trong ngoặc vuông, như `[Chờ nội dung từ wiki]` hay `[Sự kiện 01]`, chờ anh tự chép từ wiki; không tự điền.
 
## Git
 
- Không tự commit hay push. Anh tự Commit và Sync Changes.
- Khi đề xuất lời commit cho thay đổi do Claude Code làm, bắt đầu bằng `[Claude Code]`, ví dụ `[Claude Code] Fix video path for End Loop`. Bên bài học nhìn tiền tố này để biết phần nào không đến từ bài.
 
## An toàn máy
 
- Chỉ làm việc trong thư mục dự án này.
- Không cài phần mềm, không tạo máy ảo, container hay WSL, không xóa file ngoài thư mục dự án.
- Trước khi chạy một lệnh terminal, hỏi anh và nói lệnh đó làm gì.
```

## Phần 8. Kiểm tra sau khi áp dụng

- **Console** không có dòng đỏ (trừ `404` của `audio/theme.mp3` khi anh chưa đặt file nhạc).
- **Hình như cũ:** màn Home, bốn ảnh Gallery (bấm nút sau), bốn thanh Black Shores, HUD của băng Shorekeeper trong khu Members (các ô có ảnh), bảng đọc của băng đó.
- **Network** (Disable cache, Img, tải lại): ảnh lúc mở trang khoảng 2,0 MB, không có dòng `404` nào cho ảnh.
- **Nhạc:** bấm MUSIC thì nhạc vào dần, bốn vạch vàng nhảy; bấm lại thì nhạc nhỏ dần rồi dừng. Bấm nhanh nhiều lần thì trạng thái cuối khớp với nút.
- **Điện thoại** (F12, chế độ thiết bị, 390 × 844): bốn vạch ở góc phải hàng logo, không đè lên menu; trang không cuộn ngang.
- **Giảm chuyển động:** bốn vạch đứng yên khi bật nhạc.
- **Các phần cũ vẫn chạy:** lăn chuột chuyển màn (Bài 49), đổi kỹ năng có mép mực (Bài 50).
- Xong thì hỏi anh có xóa thư mục `_gd8/` không (nằm trong dự án, chỉ còn là bản tạm).

Em đã thử toàn bộ các thay đổi trên một bản sao commit `44889fc` trong Chromium, cửa sổ 1440 × 900, 1050 × 800 và 390 × 844 (dùng một file âm thanh thử): các khối diff ghép đúng vào code của anh, không có lỗi, các phép thử của Bài 49 và Bài 50 vẫn đạt.

**Lời commit gợi ý:**

```text
[Claude Code] Stage 8: WebP images, music toggle, depthTween indent
```

## Nguồn

- MDN, Image file type and format guide: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
- MDN, Window: devicePixelRatio: https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio
- Chrome for Developers, Properly size images: https://developer.chrome.com/docs/lighthouse/performance/uses-responsive-images
- MDN, Lazy loading: https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading
- MDN, Autoplay guide for media and Web Audio APIs: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- Chrome for Developers, Lighthouse overview: https://developer.chrome.com/docs/lighthouse/overview
- Các số đo trong gói: đo bằng Chromium và ffmpeg trên bản sao commit `44889fc`, ngày 10/12/2026.
