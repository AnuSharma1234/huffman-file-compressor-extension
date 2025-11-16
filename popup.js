const huffman = new HuffmanCoding();

let compressFileData = null;
let compressFileName = '';
let decompressFileData = null;
let decompressFileName = '';

document.getElementById('compressFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    compressFileName = file.name;
    document.getElementById('compressFileName').textContent = file.name;
    document.getElementById('compressBtn').disabled = false;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      compressFileData = new Uint8Array(event.target.result);
    };
    reader.readAsArrayBuffer(file);
  }
});

document.getElementById('decompressFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    decompressFileName = file.name;
    document.getElementById('decompressFileName').textContent = file.name;
    document.getElementById('decompressBtn').disabled = false;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      decompressFileData = new Uint8Array(event.target.result);
    };
    reader.readAsArrayBuffer(file);
  }
});

document.getElementById('compressBtn').addEventListener('click', () => {
  if (!compressFileData) return;

  showStatus('Compressing...', false);
  document.getElementById('compressBtn').disabled = true;

  setTimeout(() => {
    try {
      const startTime = performance.now();
      const result = huffman.compress(compressFileData);
      const endTime = performance.now();

      const treeData = huffman.serializeTree(result.tree);
      const treeJson = JSON.stringify(treeData);
      const treeBytes = new TextEncoder().encode(treeJson);

      const header = new Uint8Array(12);
      const view = new DataView(header.buffer);
      view.setUint32(0, 0x48554646, false); // "HUFF" magic number
      view.setUint32(4, treeBytes.length, false);
      view.setUint32(8, result.padding, false);

      const output = new Uint8Array(header.length + treeBytes.length + result.compressed.length);
      output.set(header, 0);
      output.set(treeBytes, header.length);
      output.set(result.compressed, header.length + treeBytes.length);

      const blob = new Blob([output], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = compressFileName + '.huff';
      a.click();

      const ratio = ((1 - output.length / result.originalSize) * 100).toFixed(2);
      const timeTaken = (endTime - startTime).toFixed(2);

      showStats({
        original: result.originalSize,
        compressed: output.length,
        ratio: ratio,
        time: timeTaken
      });

      showStatus('✓ File compressed successfully!', true);
      document.getElementById('compressBtn').disabled = false;
    } catch (error) {
      showStatus('✗ Compression failed: ' + error.message, false);
      document.getElementById('compressBtn').disabled = false;
    }
  }, 50);
});

document.getElementById('decompressBtn').addEventListener('click', () => {
  if (!decompressFileData) return;

  showStatus('Decompressing...', false);
  document.getElementById('decompressBtn').disabled = true;

  setTimeout(() => {
    try {
      const startTime = performance.now();

      const view = new DataView(decompressFileData.buffer);
      const magic = view.getUint32(0, false);
      
      if (magic !== 0x48554646) {
        throw new Error('Invalid file format');
      }

      const treeLength = view.getUint32(4, false);
      const padding = view.getUint32(8, false);

      const treeBytes = decompressFileData.slice(12, 12 + treeLength);
      const treeJson = new TextDecoder().decode(treeBytes);
      const treeData = JSON.parse(treeJson);
      const tree = huffman.deserializeTree(treeData);

      const compressed = decompressFileData.slice(12 + treeLength);

      const decompressed = huffman.decompress(compressed, tree, padding);
      const endTime = performance.now();

      const blob = new Blob([decompressed], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      
      let originalName = decompressFileName;
      if (originalName.endsWith('.huff')) {
        originalName = originalName.slice(0, -5);
      }
      
      a.href = url;
      a.download = originalName || 'decompressed';
      a.click();

      const timeTaken = (endTime - startTime).toFixed(2);

      showStats({
        compressed: decompressFileData.length,
        decompressed: decompressed.length,
        time: timeTaken
      });

      showStatus('✓ File decompressed successfully!', true);
      document.getElementById('decompressBtn').disabled = false;
    } catch (error) {
      showStatus('✗ Decompression failed: ' + error.message, false);
      document.getElementById('decompressBtn').disabled = false;
    }
  }, 50);
});

function showStats(data) {
  const statsDiv = document.getElementById('stats');
  let html = '';

  if (data.original !== undefined) {
    html += `
      <div class="stats-row">
        <span class="stats-label">Original Size:</span>
        <span class="stats-value">${formatBytes(data.original)}</span>
      </div>
      <div class="stats-row">
        <span class="stats-label">Compressed Size:</span>
        <span class="stats-value">${formatBytes(data.compressed)}</span>
      </div>
      <div class="stats-row">
        <span class="stats-label">Compression Ratio:</span>
        <span class="stats-value compression-ratio">${data.ratio}%</span>
      </div>
      <div class="stats-row">
        <span class="stats-label">Time Taken:</span>
        <span class="stats-value">${data.time}ms</span>
      </div>
    `;
  } else {
    html += `
      <div class="stats-row">
        <span class="stats-label">Compressed Size:</span>
        <span class="stats-value">${formatBytes(data.compressed)}</span>
      </div>
      <div class="stats-row">
        <span class="stats-label">Decompressed Size:</span>
        <span class="stats-value">${formatBytes(data.decompressed)}</span>
      </div>
      <div class="stats-row">
        <span class="stats-label">Time Taken:</span>
        <span class="stats-value">${data.time}ms</span>
      </div>
    `;
  }

  statsDiv.innerHTML = html;
  statsDiv.style.display = 'block';
}

function showStatus(message, isSuccess) {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = isSuccess ? 'status-success' : 'status-error';
  statusDiv.style.display = 'block';

  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 3000);
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}