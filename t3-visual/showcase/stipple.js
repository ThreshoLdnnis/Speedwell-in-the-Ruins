// 把渲染图变成海报 S1 那种颗粒点描：轮廓（Sobel）+ 暗部落墨点，偏蓝的像素落婆婆纳蓝
// 依赖 data.js 的 coverMap
window.stipple = function (img, w, h, dpr) {
  // 在小图上取样，按亮度决定落点概率；偏蓝的像素用婆婆纳蓝落点
  const sw = Math.round(w), sh = Math.round(h);
  const off = document.createElement("canvas"); off.width = sw; off.height = sh;
  const o = off.getContext("2d", { willReadFrequently: true });
  const m = coverMap(sw, sh, img.naturalWidth, img.naturalHeight);
  o.drawImage(img, m.ox, m.oy, img.naturalWidth * m.s, img.naturalHeight * m.s);
  const px = o.getImageData(0, 0, sw, sh).data;
  // 拉开明暗：取 8% 和 92% 分位当黑白端点，背景留白、物体密，接近海报的点描插画
  const L = new Float32Array(sw * sh);
  for (let i = 0; i < L.length; i++) L[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
  const sorted = Array.from(L).sort((a, b) => a - b);
  const lo = sorted[(sorted.length * 0.08) | 0], hi = sorted[(sorted.length * 0.92) | 0];
  // 渲染图大多是灰底灰物，只看明暗读不出形状；再叠一层轮廓（Sobel），点落在边缘上，像海报插画的描边
  const E = new Float32Array(sw * sh);
  for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) {
    const i = y * sw + x;
    const gx = L[i - sw + 1] + 2 * L[i + 1] + L[i + sw + 1] - L[i - sw - 1] - 2 * L[i - 1] - L[i + sw - 1];
    const gy = L[i + sw - 1] + 2 * L[i + sw] + L[i + sw + 1] - L[i - sw - 1] - 2 * L[i - sw] - L[i - sw + 1];
    E[i] = Math.hypot(gx, gy);
  }
  const es = Array.from(E).sort((a, b) => a - b);
  const eHi = es[(es.length * 0.94) | 0] || 1;
  const dots = [];
  const n = Math.round(w * h * 1.1);
  for (let i = 0; i < n; i++) {
    const x = Math.random() * sw, y = Math.random() * sh;
    const k = ((y | 0) * sw + (x | 0)) * 4;
    const r = px[k], g = px[k + 1], b = px[k + 2];
    const lum = Math.min(1, Math.max(0, (L[k / 4] - lo) / (hi - lo)));
    const blue = b > r + 40 && b > g + 15;
    const edge = Math.min(1, E[k / 4] / eHi);
    const p = blue ? 0.9 : Math.pow(edge, 1.3) * 0.8 + Math.pow(1 - lum, 3) * 0.12;
    if (Math.random() < p) dots.push([x * dpr, y * dpr, blue]);
  }
  for (let i = dots.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [dots[i], dots[j]] = [dots[j], dots[i]]; }
  return dots;
};
