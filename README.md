# 🗜️ Huffman Compressor (Brave Extension)

A lightweight file compressor/decompressor using **Huffman Coding**, built for **Brave** and other Chromium-based browsers.

> ⚠️ **Warning:** This extension is **not released yet** — manual install only.

---

## 🕐 Description
Compress and decompress any file directly in your browser with **lossless Huffman coding**.  
Implements the full Huffman algorithm in vanilla JavaScript to achieve efficient binary compression.

---

## 📂 File Structure
```
    huffman-compressor/
    │
    ├── huffman.js # Core Huffman algorithm
    ├── popup.html # Popup UI
    ├── popup.js # File handling and UI logic
    ├── manifest.json # Extension configuration
    └── icons/ # Optional icons

```


---

## ⚙️ Installation (Manual)
1. Open **Brave → Extensions → Manage Extensions**.  
2. Enable **Developer Mode** (top-right).  
3. Click **Load unpacked** and select the `huffman-compressor/` folder.  
4. Pin and open the extension to start compressing or decompressing files.

---

## 📊 Output
- Compressed file → `filename.ext.huff`  
- Decompressed file → Restores original name  
- Displays:
  - Original size  
  - Compressed size  
  - Compression ratio (%)  
  - Processing time (ms)

---
