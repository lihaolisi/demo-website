(() => {
  const DEMO_REPORTS = {
    HQC2026TYXU010118: {
      number: "HQC2026TYXU010118",
      applicant: "山东智能工业装备有限公司",
      productName: "电动汽车直流充电桩",
      testModel: "ZNDCS-480-1000-Y-2、ZNDCS-400-1000-Y-2",
      issueDate: "2026-10-26",
    },
    HQC2026TYXU010874:{
      number: "HQC2026TYXU010874",
      applicant: "山东智能工业装备有限公司",
      productName: "一体式直流充电桩",
      testModel: "ZNDCS-480-1000-Y-2-S",
      issueDate: "2026-12-03",
    }
  };

  function normalizeReportNumber(value) {
    return String(value || "")
      .trim()
      .replace(/[\s\u3000]+/g, "")
      .replace(/[\uFF01-\uFF5E]/g, (ch) =>
        String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
      )
      .toUpperCase();
  }

  let currentCaptchaCode = "";

  const reportForm = document.getElementById("report-form");
  const reportInput = document.getElementById("report-number");
  const captchaInput = document.getElementById("captcha-input");
  const reportError = document.getElementById("report-number-error");
  const captchaError = document.getElementById("captcha-error");
  const captchaImg = document.getElementById("captcha-img");
  const captchaRefresh = document.getElementById("captcha-refresh");
  const submitBtn = document.getElementById("submit-btn");
  const resultContent = document.getElementById("query-result-content");
  const menuToggle = document.querySelector(".menu-toggle");
  const navOverlay = document.getElementById("nav-overlay");

  function randomInt(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const value = new Uint32Array(1);
      window.crypto.getRandomValues(value);
      return value[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function refreshCaptcha() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = 120;
    canvas.height = 40;
    currentCaptchaCode = Array.from({ length: 4 }, () => randomInt(10)).join("");

    context.fillStyle = "#f5f7fa";
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 5; i += 1) {
      context.strokeStyle = `rgba(20, 122, 112, ${0.12 + randomInt(14) / 100})`;
      context.beginPath();
      context.moveTo(randomInt(canvas.width), randomInt(canvas.height));
      context.lineTo(randomInt(canvas.width), randomInt(canvas.height));
      context.stroke();
    }

    for (let i = 0; i < 28; i += 1) {
      context.fillStyle = `rgba(20, 122, 112, ${0.16 + randomInt(18) / 100})`;
      context.fillRect(randomInt(canvas.width), randomInt(canvas.height), 1, 1);
    }

    context.font = "bold 24px Microsoft YaHei, Arial, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";

    currentCaptchaCode.split("").forEach((digit, index) => {
      context.save();
      context.translate(22 + index * 26, 20 + randomInt(5) - 2);
      context.rotate(((randomInt(17) - 8) * Math.PI) / 180);
      context.fillStyle = ["#0b5d55", "#147a70", "#0f655d"][randomInt(3)];
      context.fillText(digit, 0, 0);
      context.restore();
    });

    captchaImg.src = canvas.toDataURL("image/png");
  }

  function showFieldError(el, message) {
    el.textContent = message;
    el.hidden = false;
  }

  function hideFieldError(el) {
    el.hidden = true;
  }

  function showResultMessage(message, type) {
    resultContent.replaceChildren();
    const alert = document.createElement("div");
    alert.className = `alert ${type === "error" ? "alert-error" : "alert-warning"}`;
    alert.textContent = message;
    resultContent.appendChild(alert);
  }

  function renderReport(report) {
    const fields = [
      ["报告编号", "number"],
      ["企业名称", "applicant"],
      ["产品名称", "productName"],
      ["型号／规格", "testModel"],
      ["签发日期", "issueDate"],
    ];

    const info = document.createElement("div");
    info.className = "certificate-info";

    const title = document.createElement("div");
    title.className = "certificate-info-title";
    title.textContent = "报告信息";

    const table = document.createElement("table");
    table.className = "certificate-table";

    fields.forEach(([label, key]) => {
      const value = report[key];
      if (value === null || value === undefined || value === "") return;
      const row = table.insertRow();
      const labelCell = row.insertCell();
      labelCell.className = "certificate-label";
      labelCell.textContent = label;
      const valueCell = row.insertCell();
      valueCell.textContent = value;
    });

    info.append(title, table);
    resultContent.replaceChildren(info);
  }

  async function queryReport(certificateId) {
    submitBtn.disabled = true;
    submitBtn.textContent = "查询中...";
    showResultMessage("正在查询，请稍候。", "warning");

    try {
      await new Promise((resolve) => setTimeout(resolve, 280));
      const normalizedId = normalizeReportNumber(certificateId);
      const report = DEMO_REPORTS[normalizedId];
      if (!report) {
        showResultMessage("未查到匹配的报告。 请核对报告编号后重试。", "warning");
        return;
      }
      renderReport(report);
    } catch (error) {
      showResultMessage(error.message || "查询失败，请检查网络后重试", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "查询报告";
    }
  }

  function validateAndSubmit(event) {
    event.preventDefault();
    let isValid = true;
    const certificateId = normalizeReportNumber(reportInput.value);
    const verificationCode = captchaInput.value.trim();

    if (!certificateId) {
      showFieldError(reportError, "请输入报告编号");
      isValid = false;
    } else {
      reportInput.value = certificateId;
      hideFieldError(reportError);
    }

    if (!verificationCode) {
      showFieldError(captchaError, "请输入验证码");
      isValid = false;
    } else if (verificationCode !== currentCaptchaCode) {
      showFieldError(captchaError, "验证码不正确，请重新输入");
      captchaInput.value = "";
      refreshCaptcha();
      isValid = false;
    } else {
      hideFieldError(captchaError);
    }

    if (!isValid) return;

    captchaInput.value = "";
    refreshCaptcha();
    queryReport(certificateId);
  }

  function queryReportFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const reportNumber = params.get("q") || params.get("certificate_id");
    if (!reportNumber || !reportNumber.trim()) return;
    const normalized = reportNumber.trim().slice(0, 128);
    reportInput.value = normalized;
    hideFieldError(reportError);
    queryReport(normalized);
  }

  function setNavOpen(open) {
    document.body.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    navOverlay.hidden = !open;
  }

  reportForm.addEventListener("submit", validateAndSubmit);

  reportInput.addEventListener("input", () => {
    if (reportInput.value.trim()) hideFieldError(reportError);
  });

  captchaInput.addEventListener("input", () => {
    if (captchaInput.value.trim()) hideFieldError(captchaError);
  });

  captchaRefresh.addEventListener("click", () => {
    captchaInput.value = "";
    hideFieldError(captchaError);
    refreshCaptcha();
  });

  menuToggle.addEventListener("click", () => {
    setNavOpen(!document.body.classList.contains("nav-open"));
  });

  navOverlay.addEventListener("click", () => setNavOpen(false));

  document.querySelectorAll(".main-nav a").forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });

  document.querySelector(".site-search").addEventListener("submit", (event) => {
    event.preventDefault();
  });

  refreshCaptcha();
  queryReportFromUrl();
})();
