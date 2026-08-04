const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Utility to create uncompressed/deflated raw RGBA PNG files in pure Node.js
function createPNG(width, height, drawPixelFn) {
  // PNG signature
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

  // IHDR Chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth
  ihdr[9] = 6; // Color type 6 = RGBA
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace
  const ihdrChunk = createChunk('IHDR', ihdr);

  // Raw Scanline Data (1 byte filter 0 + width * 4 bytes per row)
  const rawData = Buffer.alloc(height * (1 + width * 4));
  let offset = 0;

  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = drawPixelFn(x, y, width, height);
      rawData[offset++] = r;
      rawData[offset++] = g;
      rawData[offset++] = b;
      rawData[offset++] = a;
    }
  }

  // IDAT Chunk (Compressed scanlines)
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressed);

  // IEND Chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(4 + 4 + len + 4);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4);
  data.copy(buf, 8);

  const crc = crc32(buf.subarray(4, 8 + len));
  buf.writeUInt32BE(crc, 8 + len);
  return buf;
}

// Simple CRC32 implementation for PNG chunks
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

const W = 256;
const H = 256;

// 1. Controller PNG (Digital Thermostat UI)
const controllerPNG = createPNG(W, H, (x, y) => {
  // Border radius & Card background
  const dx = Math.min(x, W - 1 - x);
  const dy = Math.min(y, H - 1 - y);
  const isCorner = (dx < 16 && dy < 16 && (16 - dx) ** 2 + (16 - dy) ** 2 > 256);
  if (isCorner) return [0, 0, 0, 0];

  // Outer bezel
  if (x < 12 || x >= W - 12 || y < 12 || y >= H - 12) return [30, 41, 59, 255]; // Dark slate

  // Screen Area
  if (x >= 32 && x <= W - 32 && y >= 32 && y <= 110) {
    // Screen Frame
    if (x < 36 || x > W - 36 || y < 36 || y > 106) return [6, 95, 70, 255]; // Dark emerald frame
    return [2, 44, 34, 255]; // Emerald screen background
  }

  // Display Text area (simulated digital temperature -18.5)
  if (x >= 60 && x <= 196 && y >= 55 && y <= 85) {
    if ((x + y) % 6 < 3) return [52, 211, 153, 255]; // Bright green LED glow
  }

  // Buttons row
  if (y >= 140 && y <= 180) {
    const btnCol = Math.floor((x - 30) / 50);
    const btnRelX = (x - 30) % 50;
    if (btnCol >= 0 && btnCol < 4 && btnRelX >= 8 && btnRelX <= 42) {
      if (btnCol === 0) return [20, 94, 54, 255]; // Green button
      if (btnCol === 3) return [220, 38, 38, 255]; // Red button
      return [71, 85, 105, 255]; // Slate buttons
    }
  }

  // Base Casing
  return [241, 245, 249, 255];
});
fs.writeFileSync(path.join(__dirname, '..', 'public', 'Controller.png'), controllerPNG);
console.log('Created Controller.png');

// 2. Piping PNG (Copper Refrigeration Pipes)
const pipingPNG = createPNG(W, H, (x, y) => {
  const cx = W / 2;
  const cy = H / 2;
  const r = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);

  // Outer Insulation Tube ring (r between 60 and 95)
  if (r >= 60 && r <= 95) {
    // Inner Copper Core (r between 72 and 82)
    if (r >= 72 && r <= 82) return [217, 119, 6, 255]; // Copper bronze
    return [51, 65, 85, 255]; // Black foam insulation
  }

  // Brass Nut Fitting at top right
  if (x >= 170 && x <= 220 && y >= 110 && y <= 150) {
    return [245, 158, 11, 255]; // Brass gold
  }

  return [248, 250, 252, 255]; // Soft slate bg
});
fs.writeFileSync(path.join(__dirname, '..', 'public', 'Piping.png'), pipingPNG);
console.log('Created Piping.png');

// 3. Sealants PNG (Hygienic Silicone Tube)
const sealantsPNG = createPNG(W, H, (x, y) => {
  // Tube Body
  if (x >= 60 && x <= 170 && y >= 90 && y <= 160) {
    if (x >= 75 && x <= 155 && y >= 102 && y <= 148) return [20, 94, 54, 255]; // ColdCo Emerald label
    return [226, 232, 240, 255]; // White cartridge body
  }

  // Nozzle Tip
  if (x > 170 && x <= 230 && y >= (125 - (230 - x) * 0.3) && y <= (125 + (230 - x) * 0.3)) {
    return [248, 250, 252, 255];
  }

  // Plunger Rod
  if (x >= 20 && x < 60 && y >= 115 && y <= 135) {
    return [100, 116, 139, 255];
  }

  return [248, 250, 252, 255];
});
fs.writeFileSync(path.join(__dirname, '..', 'public', 'Sealants.png'), sealantsPNG);
console.log('Created Sealants.png');

// 4. Lighting PNG (IP65 Sub-Zero LED Batten Light)
const lightingPNG = createPNG(W, H, (x, y) => {
  // Batten fixture body
  if (x >= 20 && x <= 236 && y >= 100 && y <= 148) {
    if (x >= 30 && x <= 226 && y >= 108 && y <= 140) {
      if (x >= 40 && x <= 216 && y >= 116 && y <= 132) return [255, 255, 255, 255]; // Glowing white center
      return [254, 240, 138, 255]; // Yellow LED diffuser
    }
    return [148, 163, 184, 255]; // Metallic housing
  }

  // IP65 Badge
  if (x >= 180 && x <= 230 && y >= 50 && y <= 80) {
    return [20, 94, 54, 255];
  }

  return [248, 250, 252, 255];
});
fs.writeFileSync(path.join(__dirname, '..', 'public', 'Lighting.png'), lightingPNG);
console.log('Created Lighting.png');

// 5. Apex-Condensing-unit PNG (ColdCo APEX Remote Unit)
const apexPNG = createPNG(W, H, (x, y) => {
  // Outer Unit Casing
  if (x >= 30 && x <= 226 && y >= 30 && y <= 226) {
    // Fan Grille Circular Area
    const fcx = 110;
    const fcy = 128;
    const fr = Math.sqrt((x - fcx) ** 2 + (y - fcy) ** 2);
    if (fr <= 65) {
      if (fr <= 12) return [20, 94, 54, 255]; // Center green hub
      if (fr <= 55) {
        // Fan blade angle check
        const angle = Math.atan2(y - fcy, x - fcx);
        if (Math.sin(angle * 4) > 0.3) return [148, 163, 184, 255]; // Fan blade
        return [30, 41, 59, 255]; // Fan housing dark interior
      }
      return [15, 23, 42, 255]; // Fan ring border
    }

    // Right Side Electrical Box / Compressor Section
    if (x >= 185) {
      if (x >= 192 && x <= 220 && y >= 45 && y <= 85) return [20, 94, 54, 255]; // ColdCo Apex green badge
      return [203, 213, 225, 255];
    }

    return [241, 245, 249, 255]; // Outdoor unit white casing
  }

  return [248, 250, 252, 255];
});
fs.writeFileSync(path.join(__dirname, '..', 'public', 'Apex-Condensing-unit.png'), apexPNG);
console.log('Created Apex-Condensing-unit.png');

console.log('All PNG assets generated successfully!');
