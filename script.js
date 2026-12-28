document.addEventListener("DOMContentLoaded", () => {
  initControls();
  initScrollProgress();
  initBrainDiagram();
  initSynapseDiagram();
  initCalculator();
  initCapsChart();
  initCadssChart();
  initCaseFilters();
  initCitations();
  initTocSpy();
  initSearch();
});

const BRAIN_DATA = {
  vmpfc: {
    name: "Вентромедиальная префронтальная кора (вмПФК)",
    code: "Поля Бродмана 10, 11, 25, 32",
    role: "Нисходящий тормозной контроль над миндалиной, оценка безопасности, консолидация угасания условно-рефлекторного страха.",
    ptsd: "Снижение базального метаболизма и объёма серого вещества, ретракция апикальных дендритов пирамидных нейронов V слоя, утрата тормозного влияния на базолатеральную миндалину.",
    ketamine: "Быстрый глутаматный всплеск через блокаду NMDA на ГАМК-интернейронах запускает путь BDNF/TrkB/mTORC1, восстанавливая плотность шипиков и нисходящий контроль за 24–72 часа."
  },
  amygdala: {
    name: "Миндалевидное тело (базолатеральный и центральный комплексы)",
    code: "Медиальная височная доля // BLA / CeA",
    role: "Детекция угрозы, формирование аффективной окраски воспоминаний, запуск вегетативных и поведенческих реакций страха.",
    ptsd: "Стойкая гиперреактивность на травматические и нейтральные стимулы, гипертрофия дендритных ветвлений в БЛА, патологическое закрепление энграмм страха.",
    ketamine: "Снижение амплитуды BOLD-ответа на триггеры (на 46,8% в группе 3); при введении в окне реконсолидации ослабляет повторное закрепление аффективного компонента памяти."
  },
  hippocampus: {
    name: "Гиппокамп (поля CA1, CA3, зубчатая извилина)",
    code: "Медиальная височная доля // Декларативная и контекстная память",
    role: "Интеграция пространственно-временного контекста, различение безопасной текущей среды и травматического прошлого.",
    ptsd: "Уменьшение объёма на 6–11% на фоне хронической глюкокортикоидной и глутаматной нейротоксичности; нарушение контекстуального разделения (сверхгенерализация страха).",
    ketamine: "Стимуляция нейрогенеза в зубчатой извилине и восстановление синаптической пластичности в CA1/CA3 через активацию AMPA и повышение экспрессии BDNF."
  },
  dacc: {
    name: "Дорсальная передняя поясная кора (дППК)",
    code: "Поля Бродмана 24, 32 (дорсальный отдел)",
    role: "Мониторинг конфликта, поддержание внимания к значимым стимулам, экспрессия и поддержание реакции страха.",
    ptsd: "Гиперактивация в покое и при предъявлении триггеров; коррелирует с тяжестью кластера интрузий и неспособностью подавлять тревожное ожидание.",
    ketamine: "Нормализация патологической гиперактивности в сети выявления значимости (salience network) и снижение чрезмерной синхронизации с островковой корой."
  },
  insula: {
    name: "Островковая кора (передняя доля островка)",
    code: "Инсулярная кора // Интероцептивная обработка",
    role: "Интеграция соматических и вегетативных сигналов, субъективное переживание тревоги, боли и телесного дистресса.",
    ptsd: "Повышенная реактивность на висцеральные ощущения, способствующая катастрофизации телесных симптомов, паническим атакам и соматическим флешбэкам.",
    ketamine: "Модуляция интероцептивной гиперчувствительности и снижение патологической связности «островок — миндалина», уменьшающее вегетативную составляющую флешбэков."
  },
  hpa: {
    name: "Гипоталамус и ось ГГН (PVN — гипофиз — надпочечники)",
    code: "Паравентрикулярное ядро // КРГ — АКТГ — кортизол",
    role: "Нейроэндокринный ответ на острый стресс, регуляция циркадного ритма кортизола и системного воспаления.",
    ptsd: "Повышенная секреция КРГ, гиперчувствительность глюкокортикоидных рецепторов по механизму отрицательной обратной связи, сглаживание суточного профиля кортизола.",
    ketamine: "Косвенная стабилизация оси ГГН за счёт восстановления тормозных проекций гиппокампа и вмПФК на паравентрикулярное ядро гипоталамуса."
  },
  lc: {
    name: "Голубое пятно (Locus coeruleus)",
    code: "Дорсальный отдел моста // Основной источник норадреналина",
    role: "Регуляция уровня бодрствования, ориентировочного рефлекса, фаз сна и стрессовой мобилизации.",
    ptsd: "Тоническая гиперактивность и повышенная концентрация норадреналина в ЦНС; клинически определяет гипервигильность, стартл-реакцию и фрагментацию REM-сна.",
    ketamine: "Снижение нисходящей стрессовой стимуляции со стороны центрального ядра миндалины к стволовым ядрам, приводящее к редукции кластера гипервозбудимости и нормализации сна."
  }
};

function cssVar(name) {
  return getComputedStyle(document.body).getPropertyValue(name).trim();
}

function showToast(text) {
  const el = document.getElementById("copy-toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function initControls() {
  const themeBtn = document.getElementById("theme-toggle");
  const printBtn = document.getElementById("print-btn");
  const copyBtn = document.getElementById("copy-gost-btn");
  const decBtn = document.getElementById("font-dec");
  const incBtn = document.getElementById("font-inc");
  let fontSize = 15;

  themeBtn.addEventListener("click", () => {
    const isPaper = document.body.getAttribute("data-theme") === "paper";
    document.body.setAttribute("data-theme", isPaper ? "terminal" : "paper");
    themeBtn.textContent = isPaper ? "Режим: Терминал" : "Режим: Бланк";
    drawCapsChart();
    drawCadssChart();
  });

  printBtn.addEventListener("click", () => {
    document.querySelectorAll(".case-details").forEach((d) => {
      d.open = true;
    });
    window.print();
  });

  decBtn.addEventListener("click", () => {
    fontSize = Math.max(13, fontSize - 1);
    document.documentElement.style.setProperty("--doc-size", fontSize + "px");
  });

  incBtn.addEventListener("click", () => {
    fontSize = Math.min(19, fontSize + 1);
    document.documentElement.style.setProperty("--doc-size", fontSize + "px");
  });

  copyBtn.addEventListener("click", () => {
    const gost = "Deaymel. Клинико-нейробиологическое обоснование применения стереоселективных форм кетамина и направленной реконсолидации памяти в терапии фармакорезистентного посттравматического стрессового расстройства : дис. ... канд. мед. наук : 3.1.17 / Deaymel ; Нейрофармакологическое отделение отряда Phoneteria. — 2057. — Рег. № 2057-04/17.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(gost).then(() => showToast("Библиографическая ссылка (ГОСТ) скопирована"));
    } else {
      showToast("Буфер обмена недоступен в текущем браузере");
    }
  });
}

function initScrollProgress() {
  const fill = document.getElementById("read-progress-fill");
  window.addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    fill.style.width = pct.toFixed(1) + "%";
  }, { passive: true });
}

function initBrainDiagram() {
  const nodes = document.querySelectorAll(".brain-node");
  const buttons = document.querySelectorAll(".reg-btn");
  const detail = document.getElementById("region-detail");

  function renderRegion(key) {
    const item = BRAIN_DATA[key];
    if (!item) return;

    nodes.forEach((n) => n.classList.toggle("active", n.dataset.region === key));
    buttons.forEach((b) => b.classList.toggle("active", b.dataset.region === key));

    detail.innerHTML =
      `<h4>${item.name}</h4>` +
      `<div class="reg-code">${item.code}</div>` +
      `<div class="reg-row"><span class="reg-label">Физиологическая функция</span>${item.role}</div>` +
      `<div class="reg-row"><span class="reg-label">Нарушения при ПТСР</span>${item.ptsd}</div>` +
      `<div class="reg-row"><span class="reg-label">Эффект терапии кетамином</span>${item.ketamine}</div>`;
  }

  nodes.forEach((n) => {
    n.addEventListener("click", () => renderRegion(n.dataset.region));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        renderRegion(n.dataset.region);
      }
    });
  });

  buttons.forEach((b) => {
    b.addEventListener("click", () => renderRegion(b.dataset.region));
  });

  renderRegion("vmpfc");
}

function initSynapseDiagram() {
  const btns = document.querySelectorAll(".state-btn");
  const nmdaBox = document.getElementById("nmda-box");
  const nmdaText = document.getElementById("nmda-text");
  const gabaArrow = document.getElementById("gaba-arrow");
  const gabaLabel = document.getElementById("gaba-label");
  const gluState = document.getElementById("glu-state");
  const gluBurst = document.getElementById("glu-burst");
  const ampaBox = document.getElementById("ampa-box");
  const vgccBox = document.getElementById("vgcc-box");
  const bdnfBox = document.getElementById("bdnf-box");
  const erkBox = document.getElementById("erk-box");
  const mtorBox = document.getElementById("mtor-box");
  const proteinText = document.getElementById("protein-text");
  const morphTitle = document.getElementById("morph-title");
  const morphStat = document.getElementById("morph-stat");
  const spinesNew = document.getElementById("spines-new");
  const caption = document.getElementById("syn-caption");

  function setState(mode) {
    btns.forEach((b) => b.classList.toggle("active", b.dataset.syn === mode));
    const isKet = mode === "ketamine";

    nmdaBox.classList.toggle("blocked", isKet);
    nmdaText.textContent = isKet ? "NMDA: БЛОКИРОВАН (R-кетамин)" : "NMDA-рецептор: АКТИВЕН";
    gabaArrow.classList.toggle("dim", isKet);
    gabaLabel.textContent = isKet ? "ГАМК ↓" : "ГАМК ↑";
    gluState.textContent = isKet
      ? "Растормаживание: фазовый выброс глутамата"
      : "Выброс глутамата снижен / дизрегуляция";
    gluBurst.setAttribute("opacity", isKet ? "1" : "0.18");

    [ampaBox, vgccBox, bdnfBox, erkBox, mtorBox].forEach((el) => {
      el.classList.toggle("active-hi", isKet);
    });

    proteinText.textContent = isKet
      ? "Синтез PSD-95, GluA1: АКТИВИРОВАН"
      : "Синтез PSD-95, GluA1: ПОДАВЛЕН";
    morphTitle.textContent = isKet ? "Синаптогенез (24–72 ч)" : "Атрофия шипиков (ПТСР)";
    morphStat.textContent = isKet ? "Восстановление зрелых шипиков" : "Плотность: -21% от нормы";
    spinesNew.setAttribute("opacity", isKet ? "1" : "0.12");

    caption.textContent = isKet
      ? "Субанестетическая блокада NMDA на ГАМК-интернейронах снимает тормозной контроль, вызывая кратковременный глутаматный выброс, активацию AMPA и L-VGCC, высвобождение BDNF и запуск mTORC1-зависимого синтеза синаптических белков."
      : "При хроническом ПТСР дисфункция астроцитарного захвата глутамата и стрессовая гиперкортизолемия подавляют трансляцию через путь BDNF/mTORC1, что ведёт к редукции зрелых дендритных шипиков в префронтальной коре.";
  }

  btns.forEach((b) => b.addEventListener("click", () => setState(b.dataset.syn)));
  setState("ptsd");
}

function initCalculator() {
  const range = document.getElementById("calc-weight-range");
  const num = document.getElementById("calc-weight");
  const proto = document.getElementById("calc-protocol");
  const dissoc = document.getElementById("calc-dissoc");

  const outDose = document.getElementById("out-dose");
  const outConc = document.getElementById("out-conc");
  const outRate1 = document.getElementById("out-rate1");
  const outRate2 = document.getElementById("out-rate2");
  const outNote = document.getElementById("out-note");

  const PROTOS = {
    r_lip: { mgKg: 0.6, mins: 50, name: "Липосомальный (R)-кетамин", react: true },
    rs_std: { mgKg: 0.5, mins: 40, name: "Рацемический (R,S)-кетамин", react: false },
    midaz: { mgKg: 0.045, mins: 40, name: "Мидазолам (контроль)", react: false }
  };

  function update() {
    const w = Math.min(130, Math.max(45, Number(num.value) || 75));
    const cfg = PROTOS[proto.value];
    const totalMg = w * cfg.mgKg;
    const conc = totalMg / 50;
    const baseRate = 50 / (cfg.mins / 60);

    let r1 = baseRate;
    let r2 = baseRate;
    if (dissoc.checked) {
      r1 = baseRate * 0.8;
      const volFirst = r1 * (15 / 60);
      const remMins = cfg.mins - 15;
      r2 = (50 - volFirst) / (remMins / 60);
    }

    outDose.textContent = totalMg.toFixed(2) + " мг";
    outConc.textContent = conc.toFixed(2) + " мг/мл";
    outRate1.textContent = r1.toFixed(1) + " мл/ч";
    outRate2.textContent = r2.toFixed(1) + " мл/ч";

    const phaseNote = cfg.react
      ? "Предъинфузионная 5-минутная реактивация энграммы за 15 мин до старта; контроль АД/ЭКГ каждые 10 мин."
      : "Стандартная сенсорно-нейтральная обстановка; контроль АД/ЭКГ каждые 10 мин и наблюдение 120 мин после окончания.";

    outNote.textContent = `${cfg.name}, длительность ${cfg.mins} мин. ${phaseNote}`;
  }

  range.addEventListener("input", () => {
    num.value = range.value;
    update();
  });

  num.addEventListener("input", () => {
    range.value = Math.min(130, Math.max(45, Number(num.value) || 75));
    update();
  });

  proto.addEventListener("change", update);
  dissoc.addEventListener("change", update);
  update();
}

function setupCanvas(canvas, cssHeight) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.parentElement.getBoundingClientRect();
  const cssW = Math.max(320, Math.floor(rect.width - 28));
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  canvas.style.height = cssHeight + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: cssW, h: cssHeight };
}

const CAPS_POINTS = [0, 1, 3, 7, 14, 30, 60, 90];
const CAPS_SERIES = [
  { name: "Группа 1 (Контроль)", data: [52.4, 50.8, 49.5, 46.9, 44.1, 43.5, 44.2, 45.1], colorVar: "--muted", visible: true },
  { name: "Группа 2 ((R,S)-кетамин)", data: [53.1, 39.6, 35.2, 31.1, 28.4, 30.9, 34.8, 37.6], colorVar: "--blue", visible: true },
  { name: "Группа 3 (R + реконсол.)", data: [53.6, 36.8, 30.4, 24.1, 19.2, 20.4, 21.8, 23.1], colorVar: "--accent", visible: true }
];

let capsMetrics = { padL: 52, padR: 22, w: 760 };

function initCapsChart() {
  const canvas = document.getElementById("caps-chart");
  const tooltip = document.getElementById("caps-tooltip");
  const toggles = document.querySelectorAll(".series-toggle");

  toggles.forEach((chk) => {
    chk.addEventListener("change", () => {
      CAPS_SERIES[Number(chk.dataset.series)].visible = chk.checked;
      drawCapsChart();
    });
  });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const plotW = capsMetrics.w - capsMetrics.padL - capsMetrics.padR;
    const stepX = plotW / (CAPS_POINTS.length - 1);
    const idx = Math.round((mx - capsMetrics.padL) / stepX);

    if (idx < 0 || idx >= CAPS_POINTS.length) {
      tooltip.style.display = "none";
      return;
    }

    const lines = [`День ${CAPS_POINTS[idx]}:`];
    CAPS_SERIES.forEach((s) => {
      if (s.visible) lines.push(`${s.name}: ${s.data[idx].toFixed(1)}`);
    });

    tooltip.textContent = lines.join("\n");
    tooltip.style.display = "block";
    tooltip.style.left = Math.min(mx + 16, rect.width - 235) + "px";
    tooltip.style.top = Math.max(e.clientY - rect.top - 12, 14) + "px";
  });

  canvas.addEventListener("mouseleave", () => {
    tooltip.style.display = "none";
  });

  window.addEventListener("resize", () => {
    drawCapsChart();
    drawCadssChart();
  });

  drawCapsChart();
}

function drawCapsChart() {
  const canvas = document.getElementById("caps-chart");
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas, 300);
  const padL = 52;
  const padR = 22;
  const padT = 22;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  capsMetrics = { padL, padR, w };

  ctx.clearRect(0, 0, w, h);
  const gridColor = cssVar("--border");
  const textColor = cssVar("--muted");
  const amber = cssVar("--amber");

  ctx.font = "11px 'IBM Plex Mono', monospace";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let val = 0; val <= 60; val += 10) {
    const y = padT + plotH - (val / 60) * plotH;
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.fillText(String(val), padL - 10, y);
  }

  const remY = padT + plotH - (20 / 60) * plotH;
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = amber;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(padL, remY);
  ctx.lineTo(w - padR, remY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = amber;
  ctx.textAlign = "left";
  ctx.fillText("Порог клинической ремиссии (CAPS-5 < 20)", padL + 8, remY - 9);

  const stepX = plotW / (CAPS_POINTS.length - 1);
  ctx.textAlign = "center";
  ctx.fillStyle = textColor;
  CAPS_POINTS.forEach((day, i) => {
    const x = padL + i * stepX;
    ctx.fillText(`Д${day}`, x, h - 16);
  });

  CAPS_SERIES.forEach((series) => {
    if (!series.visible) return;
    const color = cssVar(series.colorVar);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();

    series.data.forEach((val, i) => {
      const x = padL + i * stepX;
      const y = padT + plotH - (val / 60) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    series.data.forEach((val, i) => {
      const x = padL + i * stepX;
      const y = padT + plotH - (val / 60) * plotH;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

const CADSS_TIMES = [0, 20, 40, 60, 90, 120, 180, 240];
const CADSS_SETS = [
  { label: "Группа 1 (Мидазолам)", vals: [1.1, 2.8, 3.4, 2.2, 1.4, 1.1, 1.0, 1.0], colorVar: "--muted" },
  { label: "Группа 2 ((R,S)-кетамин)", vals: [1.2, 16.4, 24.8, 17.2, 7.6, 3.1, 1.5, 1.2], colorVar: "--red" },
  { label: "Группа 3 (Липос. R-кетамин)", vals: [1.2, 4.1, 6.9, 7.8, 5.2, 2.4, 1.4, 1.2], colorVar: "--accent" }
];
let cadssMetrics = { padL: 52, padR: 22, w: 760 };

function initCadssChart() {
  const canvas = document.getElementById("cadss-chart");
  const tooltip = document.getElementById("cadss-tooltip");

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const plotW = cadssMetrics.w - cadssMetrics.padL - cadssMetrics.padR;
    const stepX = plotW / (CADSS_TIMES.length - 1);
    const idx = Math.round((mx - cadssMetrics.padL) / stepX);

    if (idx < 0 || idx >= CADSS_TIMES.length) {
      tooltip.style.display = "none";
      return;
    }

    const lines = [`Время: ${CADSS_TIMES[idx]} мин`];
    CADSS_SETS.forEach((s) => lines.push(`${s.label}: ${s.vals[idx].toFixed(1)}`));

    tooltip.textContent = lines.join("\n");
    tooltip.style.display = "block";
    tooltip.style.left = Math.min(mx + 16, rect.width - 245) + "px";
    tooltip.style.top = Math.max(e.clientY - rect.top - 12, 14) + "px";
  });

  canvas.addEventListener("mouseleave", () => {
    tooltip.style.display = "none";
  });

  drawCadssChart();
}

function drawCadssChart() {
  const canvas = document.getElementById("cadss-chart");
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas, 250);
  const padL = 52;
  const padR = 22;
  const padT = 30;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  cadssMetrics = { padL, padR, w };

  ctx.clearRect(0, 0, w, h);
  const gridColor = cssVar("--border");
  const textColor = cssVar("--muted");

  ctx.font = "11px 'IBM Plex Mono', monospace";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let val = 0; val <= 30; val += 5) {
    const y = padT + plotH - (val / 30) * plotH;
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.fillText(String(val), padL - 10, y);
  }

  const stepX = plotW / (CADSS_TIMES.length - 1);
  ctx.textAlign = "center";
  ctx.fillStyle = textColor;
  CADSS_TIMES.forEach((m, i) => {
    ctx.fillText(`${m} мин`, padL + i * stepX, h - 16);
  });

  CADSS_SETS.forEach((s, idx) => {
    const color = cssVar(s.colorVar);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    s.vals.forEach((v, i) => {
      const x = padL + i * stepX;
      const y = padT + plotH - (v / 30) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    s.vals.forEach((v, i) => {
      const x = padL + i * stepX;
      const y = padT + plotH - (v / 30) * plotH;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const lx = padL + idx * Math.min(225, plotW / 3);
    ctx.fillStyle = color;
    ctx.fillRect(lx, 10, 10, 7);
    ctx.textAlign = "left";
    ctx.fillStyle = cssVar("--text");
    ctx.fillText(s.label, lx + 15, 13.5);
  });
}

function initCaseFilters() {
  const btns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".case-entry");

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      btns.forEach((b) => b.classList.toggle("active", b === btn));
      cards.forEach((card) => {
        const groups = (card.dataset.group || "").split(" ");
        const show = filter === "all" || groups.includes(filter);
        card.classList.toggle("hidden-case", !show);
      });
    });
  });
}

function initCitations() {
  const pop = document.getElementById("cite-popover");
  const refs = document.querySelectorAll(".cite-ref");

  function closePop() {
    pop.classList.remove("open");
    pop.setAttribute("aria-hidden", "true");
  }

  refs.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.ref;
      const li = document.getElementById("ref-" + id);
      if (!li) return;

      pop.innerHTML =
        `<div class="cite-popover-head"><span>Источник [${id}]</span><a href="#ref-${id}" data-jump="${id}">К списку →</a></div>` +
        `<div>${li.textContent}</div>`;

      const rect = btn.getBoundingClientRect();
      pop.classList.add("open");
      pop.setAttribute("aria-hidden", "false");

      const top = Math.min(window.innerHeight - pop.offsetHeight - 16, rect.bottom + 8);
      const left = Math.min(window.innerWidth - pop.offsetWidth - 16, Math.max(16, rect.left - 40));
      pop.style.top = Math.max(58, top) + "px";
      pop.style.left = left + "px";

      const jump = pop.querySelector("[data-jump]");
      jump.addEventListener("click", () => {
        closePop();
        document.querySelectorAll(".refs-list li").forEach((el) => el.classList.remove("ref-flash"));
        li.classList.add("ref-flash");
        setTimeout(() => li.classList.remove("ref-flash"), 2200);
      });
    });
  });

  document.addEventListener("click", (e) => {
    if (!pop.contains(e.target)) closePop();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePop();
  });
}

function initTocSpy() {
  const links = document.querySelectorAll(".toc-link");
  const sections = document.querySelectorAll(".doc-block[id]");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
        }
      });
    },
    { rootMargin: "-18% 0px -68% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

function initSearch() {
  const input = document.getElementById("doc-search");
  const counter = document.getElementById("search-count");
  const prevBtn = document.getElementById("search-prev");
  const nextBtn = document.getElementById("search-next");
  const root = document.getElementById("doc-body");
  let hits = [];
  let currentIdx = -1;

  function clearMarks() {
    root.querySelectorAll("mark.search-hit").forEach((m) => {
      m.replaceWith(document.createTextNode(m.textContent));
    });
    root.normalize();
    hits = [];
    currentIdx = -1;
  }

  function focusHit(index) {
    if (!hits.length) return;
    hits.forEach((h) => h.classList.remove("current-hit"));
    currentIdx = (index + hits.length) % hits.length;
    hits[currentIdx].classList.add("current-hit");
    hits[currentIdx].scrollIntoView({ behavior: "smooth", block: "center" });
    counter.textContent = `${currentIdx + 1}/${hits.length}`;
  }

  function highlight(term) {
    clearMarks();
    if (term.length < 2) {
      counter.textContent = "";
      return;
    }

    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (["SCRIPT", "STYLE", "BUTTON", "INPUT", "SELECT", "OPTION"].includes(parent.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest("svg")) return NodeFilter.FILTER_REJECT;
        return regex.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      const text = node.nodeValue;
      regex.lastIndex = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        }
        const mark = document.createElement("mark");
        mark.className = "search-hit";
        mark.textContent = match[0];
        frag.appendChild(mark);
        lastIdx = match.index + match[0].length;
      }

      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      node.parentNode.replaceChild(frag, node);
    });

    hits = Array.from(root.querySelectorAll("mark.search-hit"));
    if (hits.length) {
      focusHit(0);
    } else {
      counter.textContent = "0";
    }
  }

  let debounce;
  input.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => highlight(input.value.trim()), 200);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && hits.length) {
      e.preventDefault();
      focusHit(e.shiftKey ? currentIdx - 1 : currentIdx + 1);
    }
  });

  prevBtn.addEventListener("click", () => focusHit(currentIdx - 1));
  nextBtn.addEventListener("click", () => focusHit(currentIdx + 1));
}