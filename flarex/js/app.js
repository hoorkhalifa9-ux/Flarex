/* ============================================================
   FlareX — prototype interactivity
   Simulation only. No real sensors or AI models are connected.
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  animateBars();
  initLiveAlerts();
  initRecommendation();
  initRiskChart();
  initReport();
});

/* Animate any .bar-fill elements to their data-width on load */
function animateBars() {
  const bars = document.querySelectorAll(".bar-fill[data-width]");
  bars.forEach((bar) => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        bar.style.width = bar.getAttribute("data-width") + "%";
      }, 150);
    });
  });
}

/* ============================================================
   Dashboard — Live alerts simulation
============================================================ */
function initLiveAlerts() {
  const list = document.getElementById("liveAlerts");
  if (!list) return;

  const pool = [
    { text: "Pipeline P-102 corrosion risk detected", level: "warn" },
    { text: "Gas flaring probability increased near Station 4", level: "danger" },
    { text: "Pump B vibration pattern trending abnormal", level: "warn" },
    { text: "Valve C pressure reading within normal range", level: "info" },
    { text: "Compressor A operating within optimal parameters", level: "info" },
    { text: "Corrosion sensor network re-calibrated on Pipeline P-102", level: "info" },
    { text: "Flaring event predicted within 18-hour window", level: "danger" },
  ];

  let i = 0;

  function addAlert(entry) {
    const li = document.createElement("li");
    li.className = "alert-item level-" + entry.level;
    li.innerHTML =
      '<span class="alert-dot"></span>' +
      '<div class="alert-body">' +
      '<div class="alert-text">' + entry.text + "</div>" +
      '<div class="alert-time">' + timeNow() + '</div>' +
      "</div>";
    list.prepend(li);

    while (list.children.length > 6) {
      list.lastElementChild.remove();
    }
  }

  const simBtn = document.getElementById("simulateAlertBtn");
  if (simBtn) {
    simBtn.addEventListener("click", () => {
      addAlert(pool[i % pool.length]);
      i++;
    });
  }

  // Passive simulation so the feed feels alive during a demo
  setInterval(() => {
    addAlert(pool[i % pool.length]);
    i++;
  }, 20000);
}

function timeNow() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/* ============================================================
   Pipeline Monitoring — AI recommendation
============================================================ */
function initRecommendation() {
  const btn = document.getElementById("genRecoBtn");
  if (!btn) return;

  const thinking = document.getElementById("recoThinking");
  const box = document.getElementById("recoBox");

  btn.addEventListener("click", () => {
    btn.disabled = true;
    box.classList.remove("visible");
    thinking.classList.add("visible");

    setTimeout(() => {
      thinking.classList.remove("visible");
      box.classList.add("visible");
      btn.disabled = false;
      btn.textContent = "Regenerate AI Recommendation";
    }, 1400);
  });
}

/* ============================================================
   Gas Flaring Prediction — risk trend chart (canvas, no libs)
============================================================ */
function initRiskChart() {
  const canvas = document.getElementById("riskChart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;

  function size() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: rect.width, h: rect.height };
  }

  const data = [22, 30, 34, 45, 52, 61, 70, 78, 88];
  const labels = ["-8h", "-7h", "-6h", "-5h", "-4h", "-3h", "-2h", "-1h", "Now"];

  function draw(progress) {
    const { w, h } = size();
    ctx.clearRect(0, 0, w, h);

    const padL = 34;
    const padR = 12;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // gridlines + y labels
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.fillStyle = "#5f7695";
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const val = 100 - (i * 100) / steps;
      const y = padT + (plotH * i) / steps;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(val + "%", padL - 8, y);
    }

    // x labels
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const stepX = plotW / (data.length - 1);
    labels.forEach((lab, i) => {
      ctx.fillText(lab, padL + stepX * i, h - padB + 8);
    });

    // build points
    const points = data.map((v, i) => ({
      x: padL + stepX * i,
      y: padT + plotH - (plotH * v) / 100,
    }));

    const visibleCount = Math.max(2, Math.floor(points.length * progress));
    const visible = points.slice(0, visibleCount);

    // gradient fill under line
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, "rgba(255,122,69,0.35)");
    grad.addColorStop(1, "rgba(255,122,69,0.02)");

    if (visible.length > 1) {
      ctx.beginPath();
      ctx.moveTo(visible[0].x, visible[0].y);
      for (let i = 1; i < visible.length; i++) ctx.lineTo(visible[i].x, visible[i].y);
      ctx.lineTo(visible[visible.length - 1].x, padT + plotH);
      ctx.lineTo(visible[0].x, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(visible[0].x, visible[0].y);
      for (let i = 1; i < visible.length; i++) ctx.lineTo(visible[i].x, visible[i].y);
      ctx.strokeStyle = "#ff7a45";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.stroke();

      // point dots
      visible.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === visible.length - 1 ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = i === visible.length - 1 ? "#ff7a45" : "#0e1b2e";
        ctx.strokeStyle = "#ff7a45";
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
      });
    }
  }

  let start = null;
  const duration = 900;

  function frame(ts) {
    if (!start) start = ts;
    const progress = Math.min(1, (ts - start) / duration);
    draw(progress);
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  window.addEventListener("resize", () => draw(1));
}

/* ============================================================
   AI Report — generate new report
============================================================ */
function initReport() {
  const btn = document.getElementById("generateReportBtn");
  if (!btn) return;

  const timestampEl = document.getElementById("reportTimestamp");
  const confidenceEl = document.getElementById("reportConfidence");
  const toast = document.getElementById("reportToast");

  btn.addEventListener("click", () => {
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = "Generating report...";

    setTimeout(() => {
      const now = new Date();
      timestampEl.textContent = now.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const confidence = 88 + Math.floor(Math.random() * 8);
      confidenceEl.textContent = confidence + "%";

      btn.disabled = false;
      btn.textContent = originalText;

      showToast(toast, "New AI report generated successfully");
    }, 1100);
  });
}

function showToast(el, message) {
  if (!el) return;
  el.querySelector("span").textContent = message;
  el.classList.add("visible");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("visible"), 2600);
}
