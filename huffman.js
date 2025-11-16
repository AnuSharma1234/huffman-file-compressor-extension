class HuffmanNode {
  constructor(char, freq) {
    this.char = char;
    this.freq = freq;
    this.left = null;
    this.right = null;
  }
}

class HuffmanCoding {
  buildFrequencyTable(data) {
    const freq = {};
    for (let i = 0; i < data.length; i++) {
      const byte = data[i];
      freq[byte] = (freq[byte] || 0) + 1;
    }
    return freq;
  }

  buildHuffmanTree(freq) {
    const heap = [];
    
    for (const [char, frequency] of Object.entries(freq)) {
      heap.push(new HuffmanNode(parseInt(char), frequency));
    }

    if (heap.length === 0) return null;
    if (heap.length === 1) {
      const root = new HuffmanNode(null, heap[0].freq);
      root.left = heap[0];
      return root;
    }

    while (heap.length > 1) {
      heap.sort((a, b) => a.freq - b.freq);
      
      const left = heap.shift();
      const right = heap.shift();
      
      const parent = new HuffmanNode(null, left.freq + right.freq);
      parent.left = left;
      parent.right = right;
      
      heap.push(parent);
    }
    
    return heap[0];
  }

  buildCodes(root) {
    const codes = {};
    
    const traverse = (node, code) => {
      if (!node) return;
      
      if (node.char !== null) {
        codes[node.char] = code || '0';
        return;
      }
      
      traverse(node.left, code + '0');
      traverse(node.right, code + '1');
    };
    
    traverse(root, '');
    return codes;
  }

  compress(data) {
    if (data.length === 0) {
      return { compressed: new Uint8Array(0), tree: null, originalSize: 0 };
    }

    const freq = this.buildFrequencyTable(data);
    const tree = this.buildHuffmanTree(freq);
    const codes = this.buildCodes(tree);

    let bitString = '';
    for (let i = 0; i < data.length; i++) {
      bitString += codes[data[i]];
    }

    const padding = (8 - (bitString.length % 8)) % 8;
    bitString += '0'.repeat(padding);

    const compressed = new Uint8Array(bitString.length / 8);
    for (let i = 0; i < compressed.length; i++) {
      const byte = bitString.substr(i * 8, 8);
      compressed[i] = parseInt(byte, 2);
    }

    return {
      compressed,
      tree,
      originalSize: data.length,
      padding
    };
  }

  decompress(compressed, tree, padding) {
    if (!tree || compressed.length === 0) {
      return new Uint8Array(0);
    }

    let bitString = '';
    for (let i = 0; i < compressed.length; i++) {
      bitString += compressed[i].toString(2).padStart(8, '0');
    }

    if (padding > 0) {
      bitString = bitString.slice(0, -padding);
    }

    const result = [];
    let current = tree;

    for (let i = 0; i < bitString.length; i++) {
      if (bitString[i] === '0') {
        current = current.left;
      } else {
        current = current.right;
      }

      if (current.char !== null) {
        result.push(current.char);
        current = tree;
      }
    }

    return new Uint8Array(result);
  }

  serializeTree(node) {
    if (!node) return null;
    
    if (node.char !== null) {
      return { c: node.char };
    }
    
    return {
      l: this.serializeTree(node.left),
      r: this.serializeTree(node.right)
    };
  }

  deserializeTree(obj) {
    if (!obj) return null;
    
    if (obj.c !== undefined) {
      return new HuffmanNode(obj.c, 0);
    }
    
    const node = new HuffmanNode(null, 0);
    node.left = this.deserializeTree(obj.l);
    node.right = this.deserializeTree(obj.r);
    return node;
  }
}