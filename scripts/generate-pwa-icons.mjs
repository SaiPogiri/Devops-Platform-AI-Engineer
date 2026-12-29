import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter byte
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function fillRoundedRect(buf, w, h, x0, y0, rw, rh, r, color, strokeColor = null, strokeW = 0) {
  const x1 = x0 + rw;
  const y1 = y0 + rh;
  for (let y = Math.max(0, Math.floor(y0 - 1)); y < Math.min(h, Math.ceil(y1 + 1)); y++) {
    for (let x = Math.max(0, Math.floor(x0 - 1)); x < Math.min(w, Math.ceil(x1 + 1)); x++) {
      const cx = Math.max(x0 + r, Math.min(x1 - r, x));
      const cy = Math.max(y0 + r, Math.min(y1 - r, y));
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= r) {
        let c = color;
        if (strokeColor && dist >= r - strokeW && (x < x0 + r || x > x1 - r || y < y0 + r || y > y1 - r)) {
          c = strokeColor;
        } else if (strokeColor && (x - x0 < strokeW || x1 - x < strokeW || y - y0 < strokeW || y1 - y < strokeW)) {
          c = strokeColor;
        }
        const idx = (y * w + x) * 4;
        const a = c[3] / 255;
        buf[idx] = Math.round(c[0] * a + buf[idx] * (1 - a));
        buf[idx + 1] = Math.round(c[1] * a + buf[idx + 1] * (1 - a));
        buf[idx + 2] = Math.round(c[2] * a + buf[idx + 2] * (1 - a));
        buf[idx + 3] = 255;
      }
    }
  }
}

function renderIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const t = (x + y) / (2 * size);
      const idx = (y * size + x) * 4;
      // Deep slate-navy gradient (#0B1120 -> #1E293B)
      buf[idx] = Math.round(11 + (30 - 11) * t);
      buf[idx + 1] = Math.round(17 + (41 - 17) * t);
      buf[idx + 2] = Math.round(32 + (59 - 32) * t);
      buf[idx + 3] = 255;
    }
  }

  // Maskable icons keep artwork strictly inside ~70% safe zone (15% margin on all sides)
  const scale = maskable ? 0.56 : 0.68;
  const box = size * scale;
  const ox = (size - box) / 2;
  const oy = (size - box * 0.78) / 2;
  const barH = box * 0.19;
  const gap = box * 0.11;
  const r = barH * 0.28;
  const stroke = Math.max(2, Math.round(size * 0.012));

  // Top primary Azure bar (#38BDF8 -> #2563EB blended)
  fillRoundedRect(buf, size, size, ox + box * 0.08, oy, box * 0.84, barH, r, [56, 189, 248, 255]);
  // Middle structural bar
  fillRoundedRect(
    buf,
    size,
    size,
    ox,
    oy + barH + gap,
    box,
    barH,
    r,
    [37, 99, 235, 75],
    [56, 189, 248, 235],
    stroke
  );
  // Bottom bar
  fillRoundedRect(
    buf,
    size,
    size,
    ox + box * 0.16,
    oy + (barH + gap) * 2,
    box * 0.68,
    barH,
    r,
    [96, 165, 250, 58],
    [96, 165, 250, 210],
    stroke
  );

  // Subtle internal detail line on middle bar
  fillRoundedRect(
    buf,
    size,
    size,
    ox + box * 0.14,
    oy + barH + gap + barH * 0.38,
    box * 0.42,
    barH * 0.24,
    barH * 0.12,
    [226, 232, 240, 235]
  );

  return encodePNG(size, size, buf);
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-192x192.png'), renderIcon(192, false));
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-512x512.png'), renderIcon(512, false));
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'), renderIcon(512, true));
fs.writeFileSync(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), renderIcon(180, false));
console.log('Generated PWA PNG icons successfully.');
