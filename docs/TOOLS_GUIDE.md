# 📚 Hướng Dẫn Sử Dụng Tất Cả Tools

Tài liệu này cung cấp hướng dẫn chi tiết cho tất cả các công cụ có sẵn trên website.

---

## 📄 PDF Tools

### 1. PDF Converter
**Đường dẫn:** `/tools/pdf/to-word`

**Mô tả:** Chuyển đổi file PDF sang nhiều định dạng khác nhau: Word, Excel, CSV, HTML, hoặc Text.

**Cách sử dụng:**
1. Truy cập trang tool
2. Upload file PDF (chỉ 1 file)
3. **Chọn định dạng đầu ra:**
   - **Word (.docx)** - Tài liệu Word có thể chỉnh sửa
   - **Excel (.xlsx)** - Bảng tính Excel
   - **CSV (.csv)** - File CSV
   - **HTML (.html)** - File HTML
   - **Text (.txt)** - File văn bản thuần
4. Nhấn nút "Convert to [Format]"
5. Đợi quá trình xử lý hoàn tất
6. Tải file kết quả về máy

**Lưu ý:**
- Chỉ hỗ trợ file PDF
- Chất lượng chuyển đổi phụ thuộc vào độ phức tạp của PDF gốc
- Một số format có thể cần thời gian xử lý lâu hơn

---

### 2. PDF to Image
**Đường dẫn:** `/tools/pdf/to-image`

**Mô tả:** Chuyển đổi từng trang PDF thành hình ảnh riêng biệt (PNG, JPG, hoặc WebP).

**Cách sử dụng:**
1. Upload file PDF
2. Chọn định dạng đầu ra:
   - **PNG** - Không mất dữ liệu, chất lượng cao
   - **JPG** - Kích thước nhỏ hơn, có thể điều chỉnh chất lượng (50-100%)
   - **WebP** - Định dạng hiện đại, kích thước nhỏ, chất lượng tốt
3. Nếu chọn JPG, điều chỉnh chất lượng (50-100%)
4. Nhấn "Convert to Images"
5. Nếu PDF có nhiều trang, file kết quả sẽ là ZIP chứa tất cả các hình ảnh

**Lưu ý:**
- Tool này tạo placeholder images. Để render PDF thực tế, cần cài đặt Poppler hoặc Ghostscript trên server
- Hỗ trợ PNG, JPG, và WebP

---

### 3. Merge PDF
**Đường dẫn:** `/tools/pdf/merge-pdf`

**Mô tả:** Kết hợp nhiều file PDF thành một tài liệu duy nhất.

**Cách sử dụng:**
1. Upload nhiều file PDF (có thể chọn nhiều file cùng lúc)
2. Xem preview các file đã upload
3. Sắp xếp thứ tự các file nếu cần (kéo thả)
4. Nhấn "Merge PDFs"
5. Tải file PDF đã merge về

**Lưu ý:**
- Hỗ trợ upload nhiều file cùng lúc
- Có thể sắp xếp lại thứ tự trước khi merge
- File kết quả sẽ chứa tất cả các trang theo thứ tự đã chọn

---

### 4. Split PDF
**Đường dẫn:** `/tools/pdf/split-pdf`

**Mô tả:** Tách PDF thành các phần nhỏ hơn theo phạm vi trang.

**Cách sử dụng:**
1. Upload file PDF cần tách
2. Xem preview số trang
3. Chọn phạm vi trang cần tách (ví dụ: 1-5, 6-10)
4. Nhấn "Split PDF"
5. Tải file PDF đã tách về

**Lưu ý:**
- Chỉ upload 1 file PDF
- Có thể tách thành nhiều file PDF nhỏ
- Hỗ trợ chọn phạm vi trang linh hoạt

---

### 5. Compress PDF
**Đường dẫn:** `/tools/pdf/compress-pdf`

**Mô tả:** Giảm kích thước file PDF trong khi tối ưu chất lượng.

**Cách sử dụng:**
1. Upload file PDF cần nén
2. Xem preview file
3. Điều chỉnh mức độ nén (nếu có)
4. Nhấn "Compress PDF"
5. Tải file PDF đã nén về

**Lưu ý:**
- Tool này yêu cầu Premium
- Có thể giảm kích thước đáng kể mà vẫn giữ chất lượng tốt
- Phù hợp cho việc tối ưu PDF để gửi email hoặc upload web

---

### 6. Edit PDF
**Đường dẫn:** `/tools/pdf/edit-pdf`

**Mô tả:** Xoay và chỉnh sửa các trang trong file PDF.

**Cách sử dụng:**
1. Upload file PDF
2. Chọn góc xoay: 0°, 90° (theo chiều kim đồng hồ), hoặc 180°
3. Nhấn "Apply Changes"
4. Tải file PDF đã chỉnh sửa về

**Lưu ý:**
- Áp dụng xoay cho tất cả các trang
- Hỗ trợ xoay 0°, 90°, 180°

---

## 🖼️ Image Tools

### 7. Image Converter
**Đường dẫn:** `/tools/image/to-pdf`

**Mô tả:** Chuyển đổi nhiều hình ảnh sang PDF, Word, Excel, hoặc HTML format.

**Cách sử dụng:**
1. Upload nhiều hình ảnh (JPG, PNG, WebP)
2. **Chọn định dạng đầu ra:**
   - **PDF (.pdf)** - Tài liệu PDF (mỗi hình ảnh = 1 trang)
   - **Word (.docx)** - Tài liệu Word
   - **Excel (.xlsx)** - Bảng tính Excel
   - **HTML (.html)** - File HTML
3. Nhấn "Convert to [Format]"
4. Tải file kết quả về

**Lưu ý:**
- Hỗ trợ JPG, PNG, WebP
- Có thể upload nhiều hình ảnh cùng lúc
- Thứ tự upload sẽ là thứ tự trong file kết quả

---

### 8. Resize Image
**Đường dẫn:** `/tools/image/resize-image`

**Mô tả:** Thay đổi kích thước hình ảnh theo pixel.

**Cách sử dụng:**
1. Upload hình ảnh
2. Nhập chiều rộng (width) và chiều cao (height) mong muốn
3. Chọn có giữ tỷ lệ khung hình (aspect ratio) hay không
4. Chọn chất lượng cao (high quality) nếu muốn
5. Chọn định dạng đầu ra: JPG, PNG, hoặc WebP
6. Nhấn "Resize Now"
7. Tải hình ảnh đã resize về

**Lưu ý:**
- Hỗ trợ JPG, PNG, WebP, GIF
- Nên giữ aspect ratio để tránh méo hình
- Kích thước file tối đa: 10MB mỗi hình ảnh

---

### 9. Convert Image
**Đường dẫn:** `/tools/image/convert-image`

**Mô tả:** Chuyển đổi hình ảnh sang định dạng JPG, PNG, hoặc WEBP.

**Cách sử dụng:**
1. Upload hình ảnh
2. Xem preview hình ảnh
3. Chọn định dạng đầu ra: JPG, PNG, hoặc WEBP
4. Nhấn "Convert Image"
5. Tải hình ảnh đã convert về

**Lưu ý:**
- Hỗ trợ nhiều định dạng đầu vào
- WEBP là định dạng hiện đại, kích thước nhỏ hơn nhưng chất lượng tốt

---

### 10. Compress Image
**Đường dẫn:** `/tools/image/compress-image`

**Mô tả:** Giảm kích thước file hình ảnh trong khi duy trì chất lượng tốt.

**Cách sử dụng:**
1. Upload hình ảnh
2. Xem preview
3. Điều chỉnh thanh trượt chất lượng (quality) từ 0-100
4. Nhấn "Compress Image"
5. Tải hình ảnh đã nén về

**Lưu ý:**
- Hỗ trợ PNG, JPG, JPEG
- Chất lượng cao hơn = file lớn hơn nhưng chất lượng tốt hơn
- Phù hợp cho tối ưu hình ảnh web

---

### 11. Edit Image
**Đường dẫn:** `/tools/image/edit-image`

**Mô tả:** Xoay, lật và áp dụng bộ lọc cho hình ảnh.

**Cách sử dụng:**
1. Upload hình ảnh
2. Xem preview
3. Chọn góc xoay: 0°, 90°, 180°, hoặc 270°
4. Chọn hướng lật: None, Horizontal (ngang), hoặc Vertical (dọc)
5. Nhấn "Apply Changes"
6. Tải hình ảnh đã chỉnh sửa về

**Lưu ý:**
- Hỗ trợ PNG, JPG, JPEG
- Có thể kết hợp xoay và lật

---

## 📝 Word Tools

### 12. Word Converter
**Đường dẫn:** `/tools/words/to-html`

**Mô tả:** Chuyển đổi tài liệu Word (.docx) sang HTML, PDF, Excel, CSV, hoặc Text format.

**Cách sử dụng:**
1. Upload file Word (.docx)
2. **Chọn định dạng đầu ra:**
   - **HTML (.html)** - File HTML (có thể preview và copy)
   - **PDF (.pdf)** - Tài liệu PDF
   - **Excel (.xlsx)** - Bảng tính Excel
   - **CSV (.csv)** - File CSV
   - **Text (.txt)** - File văn bản thuần
3. Nhấn "Convert to [Format]"
4. Xem kết quả (HTML/Text có thể preview và copy)

**Lưu ý:**
- Chỉ hỗ trợ file .docx
- HTML và Text output có thể được preview và copy trực tiếp

---

### 13. Merge Word
**Đường dẫn:** `/tools/words/merge`

**Mô tả:** Kết hợp nhiều file Word thành một tài liệu duy nhất.

**Cách sử dụng:**
1. Upload nhiều file Word (.docx)
2. Các file sẽ được merge theo thứ tự upload
3. Nhấn "Merge Documents"
4. Tải file Word đã merge về

**Lưu ý:**
- Chỉ hỗ trợ file .docx
- Có thể upload nhiều file cùng lúc
- Thứ tự upload = thứ tự trong file kết quả

---

### 14. Word to Text
**Đường dẫn:** `/tools/words/convert-word`

**Mô tả:** Trích xuất nội dung văn bản từ file Word, PDF, Excel, hoặc Text.

**Cách sử dụng:**
1. Upload file (.docx, .pdf, .xlsx, .xls, hoặc .txt)
2. Nhấn "Extract Text"
3. Xem nội dung văn bản đã trích xuất trong preview
4. Copy text nếu cần

**Lưu ý:**
- Hỗ trợ nhiều định dạng: DOCX, PDF, XLSX, XLS, TXT
- Chỉ trích xuất văn bản, không giữ định dạng

---

### 15. Text Duplicate Finder
**Đường dẫn:** `/tools/words/text-duplicate`

**Mô tả:** Tìm các dòng văn bản trùng lặp trong tài liệu.

**Cách sử dụng:**
1. Upload file (.txt, .docx, .xlsx, .xls, hoặc .pdf)
2. Nhấn "Find Duplicates"
3. Xem danh sách các dòng trùng lặp và số dòng xuất hiện

**Lưu ý:**
- Hỗ trợ nhiều định dạng
- Hiển thị số dòng và số lần xuất hiện của mỗi dòng trùng lặp

---

## 📊 Excel Tools

### 16. Excel Converter
**Đường dẫn:** `/tools/excel/to-pdf`

**Mô tả:** Chuyển đổi bảng tính Excel sang PDF, Word, HTML, CSV, JSON, hoặc Text format.

**Cách sử dụng:**
1. Upload file Excel (.xlsx, .xls, hoặc .csv)
2. **Chọn định dạng đầu ra:**
   - **PDF (.pdf)** - Tài liệu PDF (sheet đầu tiên)
   - **Word (.docx)** - Tài liệu Word
   - **HTML (.html)** - File HTML (có thể preview)
   - **CSV (.csv)** - File CSV
   - **JSON (.json)** - File JSON
   - **Text (.txt)** - File văn bản thuần
3. Nhấn "Convert to [Format]"
4. Tải file kết quả về (hoặc preview nếu là HTML/Text)

**Lưu ý:**
- Hỗ trợ .xlsx, .xls, .csv
- Chỉ sheet đầu tiên được convert cho một số format

---

### 17. Excel to JSON (Đã được tích hợp vào Excel Converter)
**Đường dẫn:** `/tools/excel/to-json`

**Mô tả:** Tool này đã được tích hợp vào Excel Converter với nhiều tùy chọn format hơn. Vui lòng sử dụng Excel Converter ở trên.

**Lưu ý:**
- Tool này vẫn hoạt động nhưng khuyến nghị sử dụng Excel Converter để có nhiều tùy chọn hơn

---

### 18. Excel to CSV (Đã được tích hợp vào Excel Converter)
**Đường dẫn:** `/tools/excel/convert-excel`

**Mô tả:** Tool này đã được tích hợp vào Excel Converter với nhiều tùy chọn format hơn. Vui lòng sử dụng Excel Converter ở trên.

**Lưu ý:**
- Tool này vẫn hoạt động nhưng khuyến nghị sử dụng Excel Converter để có nhiều tùy chọn hơn

---

### 19. Excel to HTML
**Đường dẫn:** `/tools/excel/to-html`

**Mô tả:** Chuyển đổi bảng tính Excel sang bảng HTML.

**Cách sử dụng:**
1. Upload file Excel (.xlsx hoặc .xls)
2. Chọn "Include CSS styling" nếu muốn có style (khuyến nghị)
3. Nhấn "Convert to HTML"
4. Xem kết quả HTML trong preview
5. Copy HTML code bằng nút "Copy HTML"

**Lưu ý:**
- Hỗ trợ .xlsx và .xls
- CSS styling giúp bảng đẹp hơn khi hiển thị trên web

---

### 20. Merge Excel
**Đường dẫn:** `/tools/excel/merge-excel`

**Mô tả:** Kết hợp nhiều file Excel thành một workbook.

**Cách sử dụng:**
1. Upload nhiều file Excel (.xlsx hoặc .xls)
2. Nhấn "Merge Excel Files"
3. Tất cả các sheet từ mỗi file sẽ được kết hợp với prefix
4. Tải file Excel đã merge về

**Lưu ý:**
- Hỗ trợ .xlsx và .xls
- Có thể upload nhiều file cùng lúc
- Các sheet sẽ có prefix để phân biệt nguồn gốc

---

### 21. Split Excel
**Đường dẫn:** `/tools/excel/split-excel`

**Mô tả:** Tách file Excel theo sheet hoặc theo số dòng.

**Cách sử dụng:**
1. Upload file Excel (.xlsx hoặc .xls)
2. Chọn chế độ tách:
   - **By Sheet:** Mỗi sheet thành một file riêng
   - **By Rows:** Tách sheet lớn thành các file nhỏ hơn
3. Nếu chọn "By Rows", nhập số dòng mỗi file (10-10000)
4. Nhấn "Split Excel File"
5. Tải các file đã tách về (sẽ là file ZIP nếu có nhiều file)

**Lưu ý:**
- Hỗ trợ .xlsx và .xls
- Có 2 chế độ tách linh hoạt
- File kết quả sẽ được nén thành ZIP nếu có nhiều file

---

## 📝 Text Tools

### 22. Word Counter
**Đường dẫn:** `/tools/text/word-counter`

**Mô tả:** Đếm số từ, ký tự, câu và ước tính thời gian đọc.

**Cách sử dụng:**
1. Upload file (.txt, .docx, .xlsx, .xls, hoặc .pdf)
2. Nhấn "Count Words"
3. Xem kết quả thống kê:
   - Số từ
   - Số ký tự (có và không có khoảng trắng)
   - Số câu
   - Thời gian đọc ước tính

**Lưu ý:**
- Hỗ trợ nhiều định dạng file
- Thống kê chi tiết và chính xác

---

### 23. Case Converter
**Đường dẫn:** `/tools/text/case-converter`

**Mô tả:** Chuyển đổi văn bản sang các kiểu chữ khác nhau.

**Cách sử dụng:**
1. Nhập hoặc paste văn bản vào ô text
2. Nhấn "Convert"
3. Xem kết quả ở nhiều kiểu chữ:
   - UPPERCASE (chữ hoa)
   - lowercase (chữ thường)
   - Title Case (Chữ Hoa Đầu Mỗi Từ)
   - Sentence case (Chữ hoa đầu câu)
   - Capitalize Each Word
   - aLtErNaTiNg CaSe
   - iNVERSE cASE
4. Copy từng kiểu chữ bằng nút Copy

**Lưu ý:**
- Không cần upload file, chỉ cần nhập text
- Hỗ trợ nhiều kiểu chuyển đổi

---

### 24. URL Encoder/Decoder
**Đường dẫn:** `/tools/text/url-encoder`

**Mô tả:** Mã hóa hoặc giải mã URL để sử dụng an toàn trong web.

**Cách sử dụng:**
1. Nhập URL hoặc text vào ô
2. Nhấn "Convert"
3. Xem kết quả:
   - **Encoded URL:** URL đã được mã hóa (an toàn cho web)
   - **Decoded URL:** URL đã được giải mã (dễ đọc)
4. Copy từng kết quả bằng nút Copy

**Lưu ý:**
- Không cần upload file
- Hữu ích khi làm việc với URL trong code hoặc web

---

### 25. CSV to JSON
**Đường dẫn:** `/tools/text/csv-to-json`

**Mô tả:** Chuyển đổi file CSV sang định dạng JSON.

**Cách sử dụng:**
1. Upload file CSV
2. Nhấn "Convert to JSON"
3. Xem hoặc tải kết quả JSON

**Lưu ý:**
- Chỉ hỗ trợ file CSV
- Tự động phát hiện header
- JSON output có thể được sử dụng trong lập trình

---

### 26. Base64 Encode/Decode
**Đường dẫn:** `/tools/text/base64-text`

**Mô tả:** Mã hóa văn bản sang Base64 hoặc giải mã Base64 về văn bản.

**Cách sử dụng:**
1. Chọn chế độ:
   - **Encode:** Văn bản → Base64
   - **Decode:** Base64 → Văn bản
2. Nhập nội dung vào ô text
3. Nhấn "Process Text"
4. Xem kết quả trong preview
5. Copy kết quả nếu cần

**Lưu ý:**
- Không cần upload file
- Hữu ích cho việc mã hóa dữ liệu

---

### 27. JSON Beautify
**Đường dẫn:** `/tools/text/json-text`

**Mô tả:** Định dạng và làm đẹp JSON code để dễ đọc hơn.

**Cách sử dụng:**
1. Paste JSON code vào ô (có thể là JSON minified)
2. Nhấn "Beautify JSON"
3. Xem JSON đã được format đẹp trong preview
4. Copy kết quả nếu cần

**Lưu ý:**
- Không cần upload file
- JSON phải hợp lệ (keys phải có dấu ngoặc kép)
- Hữu ích khi debug hoặc đọc JSON code

---

## 🎨 Generator Tools

### 28. QR Code Generator
**Đường dẫn:** `/tools/generator/qr-code`

**Mô tả:** Tạo mã QR code từ text, URL hoặc bất kỳ dữ liệu nào.

**Cách sử dụng:**
1. Nhập text, URL hoặc dữ liệu vào ô
2. Chọn kích thước (100-1000 pixels)
3. Chọn mức độ sửa lỗi (Error Correction):
   - Low (7%)
   - Medium (15%) - Khuyến nghị
   - Quartile (25%)
   - High (30%)
4. Nhấn "Generate QR Code"
5. Xem QR code đã tạo
6. Tải QR code về bằng nút "Download QR Code"

**Lưu ý:**
- Không cần upload file
- QR code có thể được scan bằng điện thoại
- Mức độ sửa lỗi cao hơn = QR code lớn hơn nhưng chịu được hư hỏng tốt hơn

---

### 29. Password Generator
**Đường dẫn:** `/tools/generator/password`

**Mô tả:** Tạo mật khẩu mạnh và an toàn với các tùy chọn tùy chỉnh.

**Cách sử dụng:**
1. Điều chỉnh độ dài mật khẩu (4-128 ký tự) bằng thanh trượt
2. Chọn loại ký tự muốn sử dụng:
   - Uppercase (A-Z)
   - Lowercase (a-z)
   - Numbers (0-9)
   - Symbols (!@#$%^&*)
3. Nhấn "Generate Password"
4. Xem mật khẩu đã tạo
5. Copy mật khẩu bằng nút "Copy Password"

**Lưu ý:**
- Không cần upload file
- Nên chọn ít nhất 2 loại ký tự để mật khẩu mạnh hơn
- Độ dài khuyến nghị: 16-32 ký tự

---

### 30. Lorem Ipsum Generator
**Đường dẫn:** `/tools/generator/lorem-ipsum`

**Mô tả:** Tạo văn bản placeholder cho thiết kế và mockup.

**Cách sử dụng:**
1. Chọn loại:
   - Words (từ)
   - Sentences (câu)
   - Paragraphs (đoạn văn)
2. Nhập số lượng (1-100)
3. Nhấn "Generate Text"
4. Xem văn bản Lorem Ipsum đã tạo
5. Copy văn bản bằng nút "Copy"

**Lưu ý:**
- Không cần upload file
- Hữu ích cho designer và developer khi cần placeholder text

---

### 31. Cover Letter Generator
**Đường dẫn:** `/tools/generator/cover-gene`

**Mô tả:** Tạo thư xin việc chuyên nghiệp từ form đơn giản.

**Cách sử dụng:**
1. Điền thông tin:
   - Full Name (Họ tên đầy đủ)
   - Target Position (Vị trí ứng tuyển)
   - Email
   - Phone (Số điện thoại)
   - Company Name (Tên công ty)
   - Body / Key Experience (Nội dung chính / Kinh nghiệm)
2. Nhấn "Generate Document"
3. Tải file PDF thư xin việc về

**Lưu ý:**
- Không cần upload file
- Tất cả các trường đều bắt buộc
- File kết quả là PDF chuyên nghiệp

---

## 🔍 Client-Side Tools

### 32. Client-Side Text Duplicate Finder
**Đường dẫn:** `/tools/text/client-duplicate`

**Mô tả:** Tìm dòng văn bản trùng lặp sử dụng xử lý phía client (không cần server).

**Cách sử dụng:**
1. Upload file hoặc nhập text
2. Tool sẽ tự động xử lý trên trình duyệt
3. Xem kết quả các dòng trùng lặp

**Lưu ý:**
- Xử lý hoàn toàn trên client, không gửi dữ liệu lên server
- Hỗ trợ .txt, .docx, .xlsx

---

## 📋 Tổng Kết

### Tools theo danh mục:

**PDF Tools (6 tools):**
- PDF to Word ✅
- PDF to Image ✅
- Merge PDF ✅
- Split PDF ✅
- Compress PDF ✅ (Premium)
- Edit PDF ✅

**Image Tools (5 tools):**
- Image to PDF ✅
- Resize Image ✅
- Convert Image ✅
- Compress Image ✅
- Edit Image ✅

**Word Tools (4 tools):**
- Word to HTML ✅
- Merge Word ✅
- Word to Text ✅
- Text Duplicate Finder ✅

**Excel Tools (6 tools):**
- Excel to PDF ✅
- Excel to JSON ✅
- Excel to CSV ✅
- Excel to HTML ✅
- Merge Excel ✅
- Split Excel ✅

**Text Tools (6 tools):**
- Word Counter ✅
- Case Converter ✅
- URL Encoder/Decoder ✅
- CSV to JSON ✅
- Base64 Encode/Decode ✅
- JSON Beautify ✅

**Generator Tools (4 tools):**
- QR Code Generator ✅
- Password Generator ✅
- Lorem Ipsum Generator ✅
- Cover Letter Generator ✅

**Client-Side Tools (1 tool):**
- Client-Side Text Duplicate Finder ✅

---

## ⚠️ Lưu ý chung

1. **Giới hạn file size:** Hầu hết tools có giới hạn 10MB mỗi file
2. **Định dạng hỗ trợ:** Kiểm tra định dạng được hỗ trợ trước khi upload
3. **Premium features:** Một số tools yêu cầu tài khoản Premium
4. **Xử lý bất đồng bộ:** Một số tools lớn sẽ xử lý trong background, bạn có thể theo dõi tiến trình
5. **Bảo mật:** Tất cả files được xử lý an toàn và tự động xóa sau một thời gian

---

## 🆘 Hỗ trợ

Nếu gặp vấn đề khi sử dụng tools:
1. Kiểm tra định dạng file có được hỗ trợ không
2. Kiểm tra kích thước file có vượt quá giới hạn không
3. Thử lại với file khác
4. Liên hệ support nếu vấn đề vẫn tiếp tục

---

**Cập nhật lần cuối:** Tháng 12, 2024






