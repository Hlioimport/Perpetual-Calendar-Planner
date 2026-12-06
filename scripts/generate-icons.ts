import fs from 'fs';
import zlib from 'zlib';

function createPNG(size: number): Buffer {
  const width = size;
  const height = size;
  
  // Uncompressed RGBA image buffer
  // Format: for each row, 1 filter byte (0) + width * 4 bytes (RGBA)
  const rawData = Buffer.alloc(height * (1 + width * 4));
  
  const cx = width / 2;
  const cy = height / 2;
  const cornerRadius = width * 0.22;

  let pos = 0;
  for (let y = 0; y < height; y++) {
    rawData[pos++] = 0; // Filter byte 0 (None)
    for (let x = 0; x < width; x++) {
      // Rounded rect mask
      const dx = Math.max(0, Math.abs(x - cx) - (cx - cornerRadius));
      const dy = Math.max(0, Math.abs(y - cy) - (cy - cornerRadius));
      const distFromCorner = Math.sqrt(dx * dx + dy * dy);
      const isInsideCard = distFromCorner <= cornerRadius;

      if (!isInsideCard) {
        // Transparent outside rounded card
        rawData[pos++] = 0;
        rawData[pos++] = 0;
        rawData[pos++] = 0;
        rawData[pos++] = 0;
        continue;
      }

      // Background gradient (Deep Indigo #4338ca / #3730a3 to Dark Slate #0f172a)
      const gradRatio = (x * 0.45 + y * 0.55) / (width + height);
      let r = Math.round(67 * (1 - gradRatio) + 15 * gradRatio);
      let g = Math.round(56 * (1 - gradRatio) + 23 * gradRatio);
      let b = Math.round(202 * (1 - gradRatio) + 42 * gradRatio);
      let a = 255;

      const fx = x / width;
      const fy = y / height;

      // Inner Calendar body box (0.14 to 0.86 in x, 0.20 to 0.84 in y)
      const inCalBox = fx >= 0.14 && fx <= 0.86 && fy >= 0.20 && fy <= 0.84;
      const isCalBorder = inCalBox && (fx <= 0.18 || fx >= 0.82 || fy <= 0.23 || fy >= 0.81 || (fy >= 0.36 && fy <= 0.39));

      // Calendar Ring Anchors
      const inRing1 = fx >= 0.26 && fx <= 0.34 && fy >= 0.12 && fy <= 0.25;
      const inRing2 = fx >= 0.66 && fx <= 0.74 && fy >= 0.12 && fy <= 0.25;

      if (inRing1 || inRing2) {
        // Bright metallic silver/indigo ring
        r = 199; g = 210; b = 254; a = 255;
      } else if (isCalBorder) {
        // Crisp white border
        r = 255; g = 255; b = 255; a = 240;
      } else if (inCalBox) {
        // Dark slate glass interior
        r = 20; g = 27; b = 45;

        // Synchronized status nodes (Purple, Amber, Green, Rose)
        const dots = [
          { x: 0.28, y: 0.48, cr: 192, cg: 132, cb: 252 }, // Purple
          { x: 0.43, y: 0.48, cr: 251, cg: 191, cb: 36 },  // Amber
          { x: 0.58, y: 0.48, cr: 52,  cg: 211, cb: 153 }, // Green
          { x: 0.73, y: 0.48, cr: 244, cg: 63,  cb: 94 },  // Rose
        ];

        let inDot = false;
        for (const dot of dots) {
          const ddx = (fx - dot.x) * width;
          const ddy = (fy - dot.y) * height;
          const dDist = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dDist <= width * 0.048) {
            r = dot.cr; g = dot.cg; b = dot.cb;
            inDot = true;
            break;
          }
        }

        // Draw Stylized Letters "HP" inside calendar
        if (!inDot && fy >= 0.56 && fy <= 0.78) {
          // --- LETTER 'H' (fx: 0.27 to 0.52) ---
          const inHLeft = fx >= 0.28 && fx <= 0.35 && fy >= 0.57 && fy <= 0.77;
          const inHRight = fx >= 0.45 && fx <= 0.52 && fy >= 0.57 && fy <= 0.77;
          const inHBar = fx >= 0.33 && fx <= 0.47 && fy >= 0.64 && fy <= 0.70;

          // --- LETTER 'P' (fx: 0.57 to 0.76) ---
          const inPStem = fx >= 0.57 && fx <= 0.64 && fy >= 0.57 && fy <= 0.77;
          const inPLoopOuter = fx >= 0.62 && fx <= 0.76 && fy >= 0.57 && fy <= 0.69;
          const inPLoopInner = fx >= 0.64 && fx <= 0.70 && fy >= 0.61 && fy <= 0.65;
          const inPLoop = inPLoopOuter && !inPLoopInner;

          if (inHLeft || inHRight || inHBar || inPStem || inPLoop) {
            // Bright white & subtle gold accent
            r = 255; g = 255; b = 255; a = 255;
          }
        }
      }

      rawData[pos++] = r;
      rawData[pos++] = g;
      rawData[pos++] = b;
      rawData[pos++] = a;
    }
  }

  // Compress with zlib
  const compressed = zlib.deflateSync(rawData);

  // Build PNG chunks
  const pngHeader = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth: 8
  ihdr[9] = 6; // Color type: 6 (RGBA)
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = createChunk('IHDR', ihdr);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([pngHeader, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type: string, data: Buffer): Buffer {
  const length = data.length;
  const chunk = Buffer.alloc(4 + 4 + length + 4);
  chunk.writeUInt32BE(length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  
  // Calculate CRC
  const crc = crc32(chunk.subarray(4, 8 + length));
  chunk.writeUInt32BE(crc, 8 + length);
  return chunk;
}

function crc32(buf: Buffer): number {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

// Generate all required icon files
const icon192 = createPNG(192);
const icon512 = createPNG(512);
const appleIcon = createPNG(180);
const favicon = createPNG(64);

fs.writeFileSync('public/icon-192.png', icon192);
fs.writeFileSync('public/icon-512.png', icon512);
fs.writeFileSync('public/apple-touch-icon.png', appleIcon);
fs.writeFileSync('public/favicon.ico', favicon);

console.log('Icon files successfully updated with HP monogram and calendar geometry!');
