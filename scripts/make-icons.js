/* Generate Fair Split PNG icons with zero dependencies (pure Node).
   Draws a teal rounded square with a white division sign, supersampled
   for anti-aliasing, and writes real PNG files. */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const TEAL = [0x5a, 0xb1, 0x9a];
const WHITE = [0xff, 0xff, 0xff];
const SS = 4; // supersampling factor per axis

// All geometry in a 512x512 design space.
function inRoundRect(x, y, size, r) {
  if (x < 0 || y < 0 || x > size || y > size) return false;
  const cx = Math.min(Math.max(x, r), size - r);
  const cy = Math.min(Math.max(y, r), size - r);
  const dx = x - cx, dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}
function inRoundBar(x, y, bx, by, bw, bh, r) {
  if (x < bx || y < by || x > bx + bw || y > by + bh) return false;
  const cx = Math.min(Math.max(x, bx + r), bx + bw - r);
  const cy = Math.min(Math.max(y, by + r), by + bh - r);
  const dx = x - cx, dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}
function inCircle(x, y, cx, cy, r) {
  const dx = x - cx, dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function renderRGBA(size) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = 512 / size;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let cov = 0, whiteCov = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const X = (px + (sx + 0.5) / SS) * scale;
          const Y = (py + (sy + 0.5) / SS) * scale;
          if (!inRoundRect(X, Y, 512, 112)) continue;
          cov++;
          const white =
            inRoundBar(X, Y, 140, 240, 232, 32, 16) ||
            inCircle(X, Y, 256, 176, 30) ||
            inCircle(X, Y, 256, 336, 30);
          if (white) whiteCov++;
        }
      }
      const total = SS * SS;
      const o = (py * size + px) * 4;
      if (cov === 0) { buf[o] = buf[o+1] = buf[o+2] = buf[o+3] = 0; continue; }
      const wf = whiteCov / cov;
      buf[o]   = Math.round(WHITE[0] * wf + TEAL[0] * (1 - wf));
      buf[o+1] = Math.round(WHITE[1] * wf + TEAL[1] * (1 - wf));
      buf[o+2] = Math.round(WHITE[2] * wf + TEAL[2] * (1 - wf));
      buf[o+3] = Math.round((cov / total) * 255);
    }
  }
  return buf;
}

// ---- Minimal PNG encoder ----
const CRC_TABLE = (() => {
  const t = new Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}
function encodePNG(rgba, size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 6;   // color type RGBA
  // raw scanlines with filter byte 0
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

const outDir = path.join(__dirname, "..", "site", "icons");
fs.mkdirSync(outDir, { recursive: true });
const jobs = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon-180.png", 180],
];
for (const [name, size] of jobs) {
  const png = encodePNG(renderRGBA(size), size);
  fs.writeFileSync(path.join(outDir, name), png);
  console.log("wrote", name, png.length, "bytes");
}
