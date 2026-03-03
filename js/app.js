/* ═══════════════════════════════════════════════════
   MÉTODOS NUMÉRICOS — Crecimiento de una Planta
   app.js
   ═══════════════════════════════════════════════════ */

/* ── Constantes del problema ── */
const ED = 5.0; // Error deseado en %

/* ── Modelo matemático: H(n) = (3n² + 5n) / (n + 2) ── */
function modelo(n) {
  return parseFloat(((3 * n * n + 5 * n) / (n + 2)).toFixed(2));
}

/* ── Datos del experimento ──────────────────────────────
   Ajustes propios para la planta: distintos al ejercicio
   de fútbol. Variaciones decimales (±0.20 a ±0.40 cm)
   que simulan la imprecisión de medición con regla
   milimétrica en condiciones de campo o invernadero.
   ─────────────────────────────────────────────────────── */
const AJUSTES = [
   0.30, -0.20,  0.40, -0.30,  0.20,
   0.30, -0.40,  0.20, -0.20,  0.30,
   0.40, -0.30,  0.20, -0.20,  0.30
];

const DIAS = Array.from({ length: 15 }, (_, i) => i + 1);
const HAP  = DIAS.map(n => modelo(n));
const HR   = DIAS.map((n, i) => parseFloat((modelo(n) + AJUSTES[i]).toFixed(2)));

/* ── Cálculo de errores ─────────────────────────────── */
function calcularErrores(real, aprox) {
  const ea  = Math.abs(real - aprox);
  const er  = real !== 0 ? ea / Math.abs(real) : 0;
  const erp = er * 100;
  return {
    ea:     parseFloat(ea.toFixed(4)),
    er:     parseFloat(er.toFixed(4)),
    erp:    parseFloat(erp.toFixed(4)),
    cumple: erp <= ED
  };
}

/* ── Generar tabla unificada ────────────────────────── */
function generarTabla() {
  const tbody = document.getElementById('tabla-body');
  let cumplen = 0;
  const resultados = [];

  DIAS.forEach((n, i) => {
    const real  = HR[i];
    const aprox = HAP[i];
    const { ea, er, erp, cumple } = calcularErrores(real, aprox);

    if (cumple) cumplen++;
    resultados.push({ n, real, aprox, ea, er, erp, cumple });

    // Barra de progreso: escala máxima de 12%
    const pct   = Math.min((erp / 12) * 100, 100);
    const erpCl = cumple ? 'erp-ok' : 'erp-bad';
    const barCl = cumple ? 'bar-ok' : 'bar-bad';
    const badge = cumple
      ? '<span class="badge ok">✅ Cumple</span>'
      : '<span class="badge no">❌ No cumple</span>';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <span class="td-n">${n}</span>
        <span class="td-sub">Día ${n} de riego</span>
      </td>
      <td class="td-gap">${aprox.toFixed(2)} cm</td>
      <td class="td-gr">${real.toFixed(2)} cm</td>
      <td class="td-ea">${ea.toFixed(4)} cm</td>
      <td class="td-er">${er.toFixed(4)}</td>
      <td>
        <div class="bar-wrap">
          <span class="${erpCl}">${erp.toFixed(4)}%</span>
          <div class="bar">
            <div class="bar-fill ${barCl}" style="width:${pct}%"></div>
          </div>
        </div>
      </td>
      <td class="td-ed">${ED.toFixed(1)}%</td>
      <td>${badge}</td>
    `;
    tbody.appendChild(tr);
  });

  // Actualizar stats
  document.getElementById('s-cumple').textContent = cumplen;
  document.getElementById('s-no').textContent     = 15 - cumplen;
  document.getElementById('big-pct').textContent  = (cumplen / 15 * 100).toFixed(1) + '%';

  generarResumen(resultados);
  generarGrafica(resultados);
}

/* ── Resumen estadístico ────────────────────────────── */
function generarResumen(data) {
  const eas  = data.map(d => d.ea);
  const erps = data.map(d => d.erp);
  const prom = arr => arr.reduce((a, b) => a + b, 0) / arr.length;

  const fichas = [
    { title: 'E_a Máximo',    val: Math.max(...eas).toFixed(4)  + ' cm', sub: 'Día con mayor desviación',  cls: 'rv-rojo'  },
    { title: 'E_a Mínimo',    val: Math.min(...eas).toFixed(4)  + ' cm', sub: 'Día con menor desviación',  cls: 'rv-verde' },
    { title: 'E_a Promedio',  val: prom(eas).toFixed(4)         + ' cm', sub: 'Promedio de 15 días',       cls: 'rv-cafe'  },
    { title: 'E_r% Máximo',   val: Math.max(...erps).toFixed(4) + '%',   sub: 'Mayor error porcentual',    cls: 'rv-rojo'  },
    { title: 'E_r% Mínimo',   val: Math.min(...erps).toFixed(4) + '%',   sub: 'Menor error porcentual',    cls: 'rv-verde' },
    { title: 'E_r% Promedio', val: prom(erps).toFixed(4)        + '%',   sub: 'Promedio de 15 días',       cls: 'rv-cafe'  },
  ];

  const grid = document.getElementById('resumen-grid');
  fichas.forEach(f => {
    const div = document.createElement('div');
    div.className = 'rcard';
    div.innerHTML = `
      <h4>${f.title}</h4>
      <div class="rval ${f.cls}">${f.val}</div>
      <div class="rsub">${f.sub}</div>
    `;
    grid.appendChild(div);
  });
}

/* ── Gráfica de barras animada ──────────────────────── */
function generarGrafica(data) {
  const container = document.getElementById('chart-bars');
  const maxErp    = Math.max(...data.map(d => d.erp), ED + 2);

  data.forEach(({ n, erp, cumple }) => {
    const pct = (erp / maxErp) * 100;
    const cls = cumple ? 'ok' : 'bad';
    const col = document.createElement('div');
    col.className = 'chart-col';
    col.innerHTML = `
      <div class="chart-outer">
        <div class="chart-inner ${cls}" style="height:0%" data-target="${pct}"></div>
      </div>
      <div class="chart-n">${n}</div>
      <div class="chart-val">${erp.toFixed(1)}%</div>
    `;
    container.appendChild(col);
  });

  // Animar barras cuando entran al viewport
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        document.querySelectorAll('.chart-inner').forEach((b, i) => {
          setTimeout(() => { b.style.height = b.dataset.target + '%'; }, i * 55);
        });
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  obs.observe(container);
}

/* ── Scroll reveal ──────────────────────────────────── */
function animarScroll() {
  const els = document.querySelectorAll('.section, .conclusion');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity   = '1';
        e.target.style.transform = 'translateY(0)';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.05 });

  els.forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(26px)';
    el.style.transition = `opacity 0.65s ${i * 0.06}s ease, transform 0.65s ${i * 0.06}s ease`;
    obs.observe(el);
  });
}

/* ── Contador animado para stats ────────────────────── */
function animarContador(el, fin) {
  let v = 0;
  const step  = fin / 40;
  const timer = setInterval(() => {
    v = Math.min(v + step, fin);
    el.textContent = Math.round(v);
    if (v >= fin) clearInterval(timer);
  }, 28);
}

/* ── Inicialización al cargar la página ─────────────── */
window.addEventListener('load', () => {
  generarTabla();
  animarScroll();

  setTimeout(() => {
    const elCumple = document.getElementById('s-cumple');
    const elNo     = document.getElementById('s-no');
    animarContador(elCumple, parseInt(elCumple.textContent));
    animarContador(elNo,     parseInt(elNo.textContent));
  }, 500);
});
