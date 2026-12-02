(() => {
  const canvas = document.querySelector('.studio-ascii');
  const scene = canvas?.closest('.studio-scene');
  if (!canvas || !scene) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const source = new Image();
  source.src = 'assets/nexo-ascii-guardian.webp';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glyphs = ' .,:;i1lIrsXA253hMHGS#9B&@';
  let width = 0, height = 0, ratio = 1, layer, swordLayer, swordPivot, frame = 0, active = true, last = 0;

  function rebuild() {
    if (!source.complete || !source.naturalWidth) return;
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;
    ratio = Math.min(devicePixelRatio || 1, 1.4);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const cols = Math.max(120, Math.min(210, Math.round(width / 3.3)));
    const rows = Math.max(85, Math.min(140, Math.round(height / 3.45)));
    const cellW = width / cols;
    const cellH = height / rows;
    const sample = document.createElement('canvas');
    sample.width = cols;
    sample.height = rows;
    const sampleCtx = sample.getContext('2d', { willReadFrequently: true });
    const artH = rows * .89;
    const artW = artH * source.naturalWidth / source.naturalHeight * cellH / cellW;
    sampleCtx.drawImage(source, (cols - artW) / 2, (rows - artH) / 2, artW, artH);
    const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;

    layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const lc = layer.getContext('2d');
    lc.setTransform(ratio, 0, 0, ratio, 0, 0);
    lc.textBaseline = 'top';
    lc.font = `${Math.max(4, cellH * 1.15)}px Consolas, 'Courier New', monospace`;
    swordLayer = document.createElement('canvas');
    swordLayer.width = canvas.width;
    swordLayer.height = canvas.height;
    const sc = swordLayer.getContext('2d');
    sc.setTransform(ratio, 0, 0, ratio, 0, 0);
    sc.textBaseline = 'top';
    sc.font = lc.font;
    swordPivot = {
      x: ((cols - artW) / 2 + artW * 306 / source.naturalWidth) * cellW,
      y: ((rows - artH) / 2 + artH * 610 / source.naturalHeight) * cellH
    };
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const p = (y * cols + x) * 4;
        const alpha = pixels[p + 3] / 255;
        if (alpha < .16) continue;
        const r = pixels[p], g = pixels[p + 1], b = pixels[p + 2];
        const light = (r * .22 + g * .69 + b * .09) / 255;
        const detail = ((x * 17 + y * 29) % 11 - 5) / 110;
        const index = Math.max(2, Math.min(glyphs.length - 1, Math.floor((light * .65 + .33 + detail) * (glyphs.length - 1))));
        const red = r > g * 1.2 && r > b * 1.17;
        const intensity = red ? 2 : 1.9;
        const sx = (x - (cols - artW) / 2) / artW * source.naturalWidth;
        const sy = (y - (rows - artH) / 2) / artH * source.naturalHeight;
        const vx = sx - 306, vy = sy - 610, dx = -294, dy = 617;
        const along = (vx * dx + vy * dy) / (dx * dx + dy * dy);
        const distance = Math.abs(vx * dy - vy * dx) / Math.hypot(dx, dy);
        const sword = along > -.04 && along < 1.03 && distance < (along < .16 ? 50 : 27);
        const target = sword ? sc : lc;
        target.fillStyle = `rgba(${Math.min(255,Math.round(r*intensity+28))},${Math.min(255,Math.round(g*intensity+30))},${Math.min(255,Math.round(b*intensity+31))},${Math.min(1,alpha)})`;
        target.fillText(glyphs[index], x * cellW, y * cellH);
      }
    }
    draw(performance.now());
  }

  function draw(now) {
    if (!layer || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const breath = reduced ? 0 : Math.sin(now / 780) * 1.5;
    const strip = 3;
    for (let y = 0; y < height; y += strip) {
      const slice = Math.min(strip, height - y);
      const capeDrift = reduced ? 0 : Math.sin(now / 520 + y / 25) * (y / height) * 7;
      ctx.drawImage(layer, 0, y * ratio, layer.width, slice * ratio, capeDrift, y + breath, width, slice);
    }
    const phase = (now % 4200) / 4200;
    if (swordLayer && swordPivot) {
      const strike = phase > .34 && phase < .58 ? Math.sin((phase - .34) / .24 * Math.PI) : 0;
      ctx.save();
      ctx.translate(swordPivot.x, swordPivot.y + breath);
      ctx.rotate(reduced ? 0 : -.92 * strike + Math.sin(now / 690) * .025);
      ctx.drawImage(swordLayer, -swordPivot.x, -swordPivot.y, width, height);
      ctx.restore();
    }
    // The sword trail stays visible like the reference; the attack brightens it in a repeating sweep.
    const strike = phase > .34 && phase < .62 ? Math.sin((phase - .34) / .28 * Math.PI) : 0;
    ctx.save();
    ctx.globalAlpha = .42 + strike * .58;
    ctx.strokeStyle = '#ff754c'; ctx.shadowColor = '#ff5d3b'; ctx.shadowBlur = 10 + strike * 18;
    ctx.lineWidth = 1.4 + strike * 1.8;
    ctx.beginPath(); ctx.moveTo(width * .12, height * .86);
    ctx.quadraticCurveTo(width * .39, height * .30, width * .94, height * .08); ctx.stroke();
    ctx.restore();
    if (strike > .12) {
      ctx.save(); ctx.globalAlpha = strike * .42; ctx.strokeStyle = '#ffd29d'; ctx.lineWidth = .7;
      ctx.beginPath(); ctx.moveTo(width * .12, height * .86); ctx.quadraticCurveTo(width * .39, height * .30, width * .94, height * .08); ctx.stroke(); ctx.restore();
    }
    // Layered ASCII grass creates a visible foreground instead of a thin baseline.
    const groundY = height * .93;
    ctx.font = `${Math.max(7, height / 43)}px Consolas, monospace`;
    for (let row = 0; row < 3; row++) {
      const base = groundY + row * height * .025;
      for (let i = 0; i < Math.ceil(width / 5); i++) {
        const x = (i * 13 + row * 7) % width;
        const wave = reduced ? 0 : Math.sin(now / 390 + i * .48 + row) * 2.8;
        const heightBlade = 4 + ((i * 17 + row * 11) % 13);
        ctx.fillStyle = row === 2 ? 'rgba(102,112,70,.58)' : (i % 9 === 0 ? 'rgba(168,66,45,.7)' : 'rgba(143,151,91,.68)');
        ctx.fillText(i % 4 === 0 ? '/' : i % 4 === 1 ? '\\' : i % 4 === 2 ? '|' : '^', x + wave, base - heightBlade);
      }
      ctx.fillStyle = 'rgba(105,112,78,.54)';
      ctx.fillText('._/\\_..//\\.__/\\_..//\\.__/\\_..//\\.__/\\_..//\\_', 0, base);
    }
    for (let i = 0; i < 25; i++) {
      const x = (i * 73 + now * (.014 + i % 4 * .004)) % width;
      const y = (i * 47 + Math.sin(now / 370 + i) * 12 + height) % height;
      ctx.fillStyle = i % 4 ? 'rgba(116,124,119,.35)' : 'rgba(180,61,43,.68)';
      ctx.font = '6px Consolas, monospace';
      ctx.fillText(i % 3 ? '.' : '+', x, y);
    }
  }

  function tick(now) {
    if (!active) return;
    if (now - last >= 55) { last = now; draw(now); }
    if (!reduced) frame = requestAnimationFrame(tick);
  }

  source.onload = () => { rebuild(); frame = requestAnimationFrame(tick); };
  if (source.complete && source.naturalWidth) source.onload();
  if ('ResizeObserver' in window) new ResizeObserver(rebuild).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (active && !reduced) frame = requestAnimationFrame(tick);
    }).observe(scene);
  }
})();
