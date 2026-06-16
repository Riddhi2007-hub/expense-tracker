/* ═══════════════════════════════════════════════════════
   CHARTS.JS — Canvas-based Donut & Bar Charts
   Pure vanilla Canvas API, animated, no libraries
═══════════════════════════════════════════════════════ */

'use strict';

// ── Animation easing ──
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeOutBack(t)  { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); }

// ══════════════════════════════════════
// DONUT CHART
// ══════════════════════════════════════
function drawDonutChart(canvasId, data, legendId, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const outerR = Math.min(W, H) / 2 - 10;
  const innerR = outerR * 0.62;

  // DPI scaling
  const dpr = window.devicePixelRatio || 1;
  if (!canvas.dataset.scaled) {
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    canvas.dataset.scaled = '1';
  }

  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const emptyColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
  const total = data.reduce((s, d) => s + d.value, 0);

  // Animation
  const duration = 900;
  let startTime  = null;

  function render(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed  = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = easeOutCubic(progress);

    ctx.clearRect(0, 0, W / dpr * dpr, H / dpr * dpr);
    ctx.clearRect(0, 0, W, H);

    if (!data.length || total === 0) {
      // Draw empty state circle
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
      ctx.fillStyle = emptyColor;
      ctx.fill('evenodd');
    } else {
      let startAngle = -Math.PI / 2; // Start from top
      const gap = 0.03;

      for (let i = 0; i < data.length; i++) {
        const slice = data[i];
        const sweepFull = (slice.value / total) * Math.PI * 2;
        const sweep     = sweepFull * ease - gap;
        if (sweep <= 0) continue;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
        ctx.arc(cx, cy, innerR, startAngle + sweep, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = slice.color;

        // Hover glow (static version — always subtle shadow on last frame)
        if (progress >= 1) {
          ctx.shadowColor  = slice.color;
          ctx.shadowBlur   = 8;
        }
        ctx.fill();
        ctx.restore();
        startAngle += sweepFull;
      }
    }

    if (progress < 1) requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // Legend
  if (legendId) {
    const legendEl = document.getElementById(legendId);
    if (legendEl) {
      legendEl.innerHTML = '';
      if (!data.length || total === 0) {
        legendEl.innerHTML = '<span style="font-size:0.8rem;color:var(--text-muted)">No data yet</span>';
      } else {
        data.forEach(d => {
          const pct = ((d.value / total) * 100).toFixed(1);
          const item = document.createElement('div');
          item.className = 'legend-item';
          item.innerHTML = `
            <span class="legend-dot" style="background:${d.color}"></span>
            <span>${d.label}</span>
            <span style="margin-left:auto;font-weight:800;color:var(--text-primary)">${pct}%</span>
          `;
          item.style.width = '100%';
          legendEl.appendChild(item);
        });
      }
    }
  }
}

// ── Re-draw donut (resets scaling) ──
function redrawDonut(canvasId, data, legendId) {
  const canvas = document.getElementById(canvasId);
  if (canvas) delete canvas.dataset.scaled;
  drawDonutChart(canvasId, data, legendId);
}

// ══════════════════════════════════════
// BAR CHART
// ══════════════════════════════════════
function drawBarChart(canvasId, monthlyData, homeCurrency) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const dpr = window.devicePixelRatio || 1;
  const displayW = canvas.parentElement ? canvas.parentElement.clientWidth - 40 : 660;
  const displayH = 280;

  if (!canvas.dataset.scaled) {
    canvas.style.width  = displayW + 'px';
    canvas.style.height = displayH + 'px';
    canvas.width  = displayW * dpr;
    canvas.height = displayH * dpr;
    ctx.scale(dpr, dpr);
    canvas.dataset.scaled = '1';
  }

  const W = displayW, H = displayH;
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const textColor = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)';
  const gridColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';

  const padL = 60, padR = 20, padT = 24, padB = 48;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const maxVal = Math.max(...monthlyData.map(d => d.total), 1);
  const nBars  = monthlyData.length;
  const barW   = Math.min((chartW / nBars) * 0.55, 48);
  const barGap = chartW / nBars;

  // Accent gradient colours (from CSS variables — use hardcoded fallback)
  const accentFrom = '#a855f7';
  const accentTo   = '#ec4899';

  // Animation
  const duration = 1000;
  let startTime  = null;

  function render(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed  = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = easeOutBack(Math.min(progress * 1.1, 1));

    ctx.clearRect(0, 0, W, H);

    // Grid lines
    const steps = 4;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = gridColor;
    ctx.lineWidth   = 1;
    for (let i = 0; i <= steps; i++) {
      const y = padT + chartH - (i / steps) * chartH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();

      // Y-axis labels
      const val = (maxVal * i / steps);
      const sym = getCurrencySymbol(homeCurrency || 'USD');
      ctx.setLineDash([]);
      ctx.fillStyle   = textColor;
      ctx.font        = `600 11px 'Nunito', sans-serif`;
      ctx.textAlign   = 'right';
      ctx.fillText(sym + formatShort(val), padL - 6, y + 4);
      ctx.setLineDash([4, 4]);
    }
    ctx.setLineDash([]);

    // Bars
    for (let i = 0; i < nBars; i++) {
      const d    = monthlyData[i];
      const barH = (d.total / maxVal) * chartH * ease;
      const x    = padL + i * barGap + (barGap - barW) / 2;
      const y    = padT + chartH - barH;
      const radius = Math.min(barW / 2, 8);

      if (barH > 0) {
        // Gradient fill
        const grad = ctx.createLinearGradient(x, y, x, padT + chartH);
        grad.addColorStop(0, accentFrom);
        grad.addColorStop(1, accentTo + '88');
        ctx.fillStyle = grad;

        // Rounded top bars
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + barW - radius, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + radius);
        ctx.lineTo(x + barW, padT + chartH);
        ctx.lineTo(x, padT + chartH);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();

        // Glow
        if (progress >= 0.9) {
          ctx.shadowColor = accentFrom;
          ctx.shadowBlur  = 10;
          ctx.fill();
          ctx.shadowBlur  = 0;
        }

        // Value label on top (only when bar has height)
        if (barH > 20 && progress >= 0.8) {
          const sym = getCurrencySymbol(homeCurrency || 'USD');
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.font      = `700 10px 'Nunito', sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(sym + formatShort(d.total), x + barW / 2, y - 6);
        }
      }

      // X-axis label
      ctx.fillStyle = textColor;
      ctx.font      = `700 11px 'Nunito', sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x + barW / 2, padT + chartH + 18);

      // Transaction count
      if (d.count > 0) {
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
        ctx.font      = `600 9px 'Nunito', sans-serif`;
        ctx.fillText(d.count + ' tx', x + barW / 2, padT + chartH + 32);
      }
    }

    if (progress < 1) requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

function redrawBarChart(canvasId, data, homeCurrency) {
  const canvas = document.getElementById(canvasId);
  if (canvas) delete canvas.dataset.scaled;
  drawBarChart(canvasId, data, homeCurrency);
}

// ── Format large numbers short (1000 → 1K, 1000000 → 1M) ──
function formatShort(num) {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000)     return (num / 1_000).toFixed(1) + 'K';
  return num.toFixed(0);
}

// ── Build donut data array from grouped categories ──
function buildDonutData(expenses) {
  const groups = groupByCategory(expenses);
  return Object.entries(groups)
    .filter(([, d]) => d.total > 0)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([cat, d]) => ({
      label: getCategoryMeta(cat).label,
      value: d.total,
      color: getCategoryMeta(cat).color,
      icon:  getCategoryMeta(cat).icon,
    }));
}
