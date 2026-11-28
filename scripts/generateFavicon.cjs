const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

// 1. Clean up any temp file if present
const tempHighRes = path.join(__dirname, '..', 'public', 'logo-highres.png');
if (fs.existsSync(tempHighRes)) {
    fs.unlinkSync(tempHighRes);
}

// 2. Read src/assets/logo.svg and create square public/favicon.svg
const logoSvgPath = path.join(__dirname, '..', 'src', 'assets', 'logo.svg');
const logoSvg = fs.readFileSync(logoSvgPath, 'utf8');

// Extract defs from logo.svg
const defsMatch = logoSvg.match(/<defs>([\s\S]*?)<\/defs>/);
if (!defsMatch) throw new Error('Defs not found in logo.svg');
const defsContent = defsMatch[1];

const squareFaviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 168 168" width="168" height="168" fill="none">
<defs>
${defsContent}
</defs>
<rect x="0" y="32" width="168" height="103.992" fill="url(#pattern0_3_4635)"/>
</svg>`;

const publicDir = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), squareFaviconSvg, 'utf8');
fs.writeFileSync(path.join(publicDir, 'vite.svg'), squareFaviconSvg, 'utf8');
fs.writeFileSync(path.join(publicDir, 'logo.svg'), logoSvg, 'utf8');

console.log('Generated public/favicon.svg, public/vite.svg, public/logo.svg');

// 3. Decode src/assets/logo.png for crisp bitmap favicons
const logoPngPath = path.join(__dirname, '..', 'src', 'assets', 'logo.png');
const buf = fs.readFileSync(logoPngPath);
let p = 8;
const idatChunks = [];
let srcWidth = 0, srcHeight = 0;
while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') {
        srcWidth = buf.readUInt32BE(p + 8);
        srcHeight = buf.readUInt32BE(p + 12);
    } else if (type === 'IDAT') {
        idatChunks.push(buf.slice(p + 8, p + 8 + len));
    }
    p += 12 + len;
}

const rawSrc = zlib.inflateSync(Buffer.concat(idatChunks));
const srcStride = srcWidth * 4 + 1;

function getSrcPixel(x, y) {
    if (x < 0 || x >= srcWidth || y < 0 || y >= srcHeight) return [0, 0, 0, 0];
    const idx = y * srcStride + 1 + x * 4;
    return [rawSrc[idx], rawSrc[idx + 1], rawSrc[idx + 2], rawSrc[idx + 3]];
}

function sampleBilinear(x, y) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, srcWidth - 1);
    const y1 = Math.min(y0 + 1, srcHeight - 1);
    const fx = x - x0;
    const fy = y - y0;

    const p00 = getSrcPixel(x0, y0);
    const p10 = getSrcPixel(x1, y0);
    const p01 = getSrcPixel(x0, y1);
    const p11 = getSrcPixel(x1, y1);

    const res = [0, 0, 0, 0];
    for (let c = 0; c < 4; c++) {
        const top = p00[c] * (1 - fx) + p10[c] * fx;
        const bot = p01[c] * (1 - fx) + p11[c] * fx;
        res[c] = Math.round(top * (1 - fy) + bot * fy);
    }
    return res;
}

function renderSquareLogo(size, paddingRatio = 0.05) {
    const dst = Buffer.alloc(size * size * 4);
    const maxDim = size * (1 - paddingRatio * 2);
    let targetW, targetH;
    if (srcWidth / srcHeight > 1) {
        targetW = maxDim;
        targetH = maxDim * (srcHeight / srcWidth);
    } else {
        targetH = maxDim;
        targetW = maxDim * (srcWidth / srcHeight);
    }
    const offX = (size - targetW) / 2;
    const offY = (size - targetH) / 2;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const dstIdx = (y * size + x) * 4;
            if (x >= offX && x < offX + targetW && y >= offY && y < offY + targetH) {
                const sx = ((x - offX) / targetW) * (srcWidth - 1);
                const sy = ((y - offY) / targetH) * (srcHeight - 1);
                const pix = sampleBilinear(sx, sy);
                dst[dstIdx] = pix[0];
                dst[dstIdx + 1] = pix[1];
                dst[dstIdx + 2] = pix[2];
                dst[dstIdx + 3] = pix[3];
            }
        }
    }
    return dst;
}

function crc32(buf) {
    let table = [];
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let j = 0; j < 8; j++) {
            c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c;
    }
    let crc = -1;
    for (let i = 0; i < buf.length; i++) {
        crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
    }
    return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const crcVal = crc32(Buffer.concat([typeBuf, data]));
    crcBuf.writeUInt32BE(crcVal, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createPNG(width, height, rgbaBuffer) {
    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    ihdr[9] = 6; // RGBA
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;

    const raw = Buffer.alloc(height * (width * 4 + 1));
    for (let y = 0; y < height; y++) {
        const rawOffset = y * (width * 4 + 1);
        raw[rawOffset] = 0;
        rgbaBuffer.copy(raw, rawOffset + 1, y * width * 4, (y + 1) * width * 4);
    }

    const idatData = zlib.deflateSync(raw);
    return Buffer.concat([
        sig,
        chunk('IHDR', ihdr),
        chunk('IDAT', idatData),
        chunk('IEND', Buffer.alloc(0))
    ]);
}

// Generate PNGs in multiple sizes
const png16 = createPNG(16, 16, renderSquareLogo(16, 0.02));
const png32 = createPNG(32, 32, renderSquareLogo(32, 0.03));
const png48 = createPNG(48, 48, renderSquareLogo(48, 0.04));
const png180 = createPNG(180, 180, renderSquareLogo(180, 0.05));
const png512 = createPNG(512, 512, renderSquareLogo(512, 0.05));

fs.writeFileSync(path.join(publicDir, 'favicon-16x16.png'), png16);
fs.writeFileSync(path.join(publicDir, 'favicon-32x32.png'), png32);
fs.writeFileSync(path.join(publicDir, 'favicon.png'), png512);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), png180);

console.log('Generated favicon-16x16.png, favicon-32x32.png, favicon.png, apple-touch-icon.png');

// 4. Generate multi-resolution favicon.ico (16, 32, 48)
const icoItems = [
    { size: 16, png: png16 },
    { size: 32, png: png32 },
    { size: 48, png: png48 }
];

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoItems.length, 4);

const entries = [];
let offset = 6 + icoItems.length * 16;
for (const item of icoItems) {
    const entry = Buffer.alloc(16);
    entry[0] = item.size >= 256 ? 0 : item.size;
    entry[1] = item.size >= 256 ? 0 : item.size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(item.png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += item.png.length;
}

const icoBuffer = Buffer.concat([header, ...entries, ...icoItems.map(x => x.png)]);
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);

console.log('Generated public/favicon.ico (multi-res 16, 32, 48)');
