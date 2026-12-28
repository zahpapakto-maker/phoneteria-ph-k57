document.addEventListener("DOMContentLoaded", () => {
  initBootSequence();
  initClock();
  initNavigation();
  initEEGMonitor();
  initRedactedClick();
  initThemeSwitcher();
  initPrintButton();
});

/* === 1. АНИМАЦИЯ ЗАГРУЗКИ ТЕРМИНАЛА === */
function initBootSequence() {
  const bootScreen = document.getElementById("boot-screen");
  const bootLog = document.getElementById("boot-log");
  const skipBtn = document.getElementById("skip-boot");

  const lines = [
    "[OK] ПОДКЛЮЧЕНИЕ К PHONETERIA MED-NET v57.4...",
    "[OK] ПРОВЕРКА ПРОТОКОЛА ШИФРОВАНИЯ: AES-2057-QUANTUM",
    "[OK] ВЕРИФИКАЦИЯ АВТОРА: Deaymel (к.м.н., спец. 3.1.17)",
    "[OK] ЗАГРУЗКА ДОКУМЕНТА: PH-NF-2057/17 (ПРОТОКОЛ PH-K57)",
    "[OK] СИНХРОНИЗАЦИЯ МОДУЛЯ ЭЭГ-МОНИТОРИНГА... ГОТОВО.",
    ">> ДОСТУП РАЗРЕШЁН. ОТКРЫТИЕ АРХИВА..."
  ];

  let idx = 0;
  let timer = setInterval(() => {
    if (idx < lines.length) {
      bootLog.textContent += lines[idx] + "\n";
      idx++;
    } else {
      clearInterval(timer);
      setTimeout(() => bootScreen.classList.add("hidden"), 450);
    }
  }, 260);

  skipBtn.addEventListener("click", () => {
    clearInterval(timer);
    bootScreen.classList.add("hidden");
  });
}

/* === 2. ЖИВЫЕ ЧАСЫ 2057 ГОДА === */
function initClock() {
  const clockEl = document.getElementById("terminal-clock");

  function updateClock() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const dateStr = `2057-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    clockEl.textContent = `${dateStr} // ${timeStr} UTC`;
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* === 3. ПЕРЕКЛЮЧЕНИЕ РАЗДЕЛОВ === */
function initNavigation() {
  const buttons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".doc-section");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;

      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      sections.forEach((sec) => {
        if (target === "all" || sec.dataset.section === target) {
          sec.classList.remove("hidden-sec");
        } else {
          sec.classList.add("hidden-sec");
        }
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

/* === 4. ЖИВОЙ ЭЭГ / БИОМОНИТОР НА CANVAS === */
function initEEGMonitor() {
  const canvas = document.getElementById("eeg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let x = 0;
  let phase = 0;

  function getAccentColor() {
    return getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#00e5ff";
  }

  function draw() {
    // Лёгкое затухание старого следа (эффект осциллографа)
    ctx.fillStyle = "rgba(2, 7, 9, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Сетка монитора
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < canvas.width; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, canvas.height);
      ctx.stroke();
    }

    const accent = getAccentColor();
    const midY = canvas.height / 2;

    // Расчёт волны (спокойный нейроритм с периодическим пиком)
    const spike = (phase % 65 > 58 && phase % 65 < 63) ? (Math.sin(phase * 2.5) * 34) : 0;
    const wave = Math.sin(phase * 0.25) * 8 + Math.cos(phase * 0.7) * 4 + spike;
    const y = midY + wave;

    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;

    x += 2;
    phase += 1;

    if (x >= canvas.width) {
      x = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    requestAnimationFrame(draw);
  }

  draw();
}

/* === 5. ИНТЕРАКТИВ ДЛЯ [ДАННЫЕ УДАЛЕНЫ] === */
function initRedactedClick() {
  const items = document.querySelectorAll(".redacted");
  const toast = document.getElementById("terminal-toast");
  let hideTimeout;

  items.forEach((el) => {
    el.addEventListener("click", () => {
      toast.textContent = "⛔ ОТКАЗ В ДОСТУПЕ: ТРЕБУЕТСЯ КЛИРЕНС УРОВНЯ 5 (СОВЕТ PHONETERIA)";
      toast.classList.add("show");

      clearTimeout(hideTimeout);
      hideTimeout = setTimeout(() => {
        toast.classList.remove("show");
      }, 3000);
    });
  });
}

/* === 6. ПЕРЕКЛЮЧАТЕЛЬ ЦВЕТОВЫХ РЕЖИМОВ === */
function initThemeSwitcher() {
  const btn = document.getElementById("btn-theme");
  const themes = [
    { id: "cyan", label: "РЕЖИМ ЭКРАНА: CYAN" },
    { id: "emerald", label: "РЕЖИМ ЭКРАНА: EMERALD" },
    { id: "amber", label: "РЕЖИМ ЭКРАНА: AMBER" }
  ];
  let current = 0;

  btn.addEventListener("click", () => {
    current = (current + 1) % themes.length;
    document.body.setAttribute("data-theme", themes[current].id);
    btn.textContent = themes[current].label;
  });
}

/* === 7. ПЕЧАТЬ / СОХРАНЕНИЕ В PDF === */
function initPrintButton() {
  const btn = document.getElementById("btn-print");
  btn.addEventListener("click", () => {
    window.print();
  });
}