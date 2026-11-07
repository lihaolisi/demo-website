(() => {
  const DEMO_REPORTS = {
    XT2026PZ23113447: {
      number: "XT2026PZ23113447",
      applicant: "山东智能工业装备有限公司",
      productName: "电动汽车分体式充电堆",
      testModel:
        "ZN-F1200-Y/ZN-DT-400-2-F\nZNDCSX-960-1000-ZJ/ZNDCS-400-1000-FL-ZD1",
      issueDate: "2026-08-24",
    },
  };
  const NOT_FOUND_MESSAGE = "对不起，没有找到符合条件的证书信息！";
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
  const callbackModal = document.getElementById("callback-modal");
  const callbackForm = document.getElementById("callback-form");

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
      context.strokeStyle = `rgba(22, 74, 120, ${0.12 + randomInt(14) / 100})`;
      context.beginPath();
      context.moveTo(randomInt(canvas.width), randomInt(canvas.height));
      context.lineTo(randomInt(canvas.width), randomInt(canvas.height));
      context.stroke();
    }

    for (let i = 0; i < 28; i += 1) {
      context.fillStyle = `rgba(22, 74, 120, ${0.16 + randomInt(18) / 100})`;
      context.fillRect(randomInt(canvas.width), randomInt(canvas.height), 1, 1);
    }

    context.font = "bold 24px Arial, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";

    currentCaptchaCode.split("").forEach((digit, index) => {
      context.save();
      context.translate(22 + index * 26, 20 + randomInt(5) - 2);
      context.rotate(((randomInt(17) - 8) * Math.PI) / 180);
      context.fillStyle = ["#123f6d", "#245985", "#183b60"][randomInt(3)];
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
      ["公司名称", "applicant"],
      ["产品名称", "productName"],
      ["规格型号", "testModel"],
      ["签发日期", "issueDate"],
    ];

    const info = document.createElement("div");
    info.className = "certificate-info";

    const title = document.createElement("div");
    title.className = "certificate-info-title";
    title.textContent = "证书信息";

    const table = document.createElement("table");
    table.className = "certificate-table";

    fields.forEach(([label, key]) => {
      const value = report[key];
      if (value === null || value === undefined || value === "") return;
      const row = table.insertRow();
      const labelCell = row.insertCell();
      labelCell.className = "certificate-label";
      labelCell.textContent = `${label}：`;
      const valueCell = row.insertCell();
      valueCell.className = "certificate-value";
      valueCell.textContent = value;
    });

    info.append(title, table);
    resultContent.replaceChildren(info);
  }

  function queryReport(certificateId) {
    submitBtn.disabled = true;
    submitBtn.textContent = "查询中...";

    window.setTimeout(() => {
      const report = DEMO_REPORTS[certificateId.toUpperCase()];
      if (report) {
        renderReport(report);
      } else {
        showResultMessage(NOT_FOUND_MESSAGE, "warning");
      }
      submitBtn.disabled = false;
      submitBtn.textContent = "确定提交";
    }, 200);
  }

  function validateAndSubmit(event) {
    event.preventDefault();
    let isValid = true;
    const certificateId = reportInput.value.trim();
    const verificationCode = captchaInput.value.trim();

    if (!certificateId) {
      showFieldError(reportError, "请输入有效的报告编号");
      isValid = false;
    } else {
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
    const reportNumber = new URLSearchParams(window.location.search).get("q");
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

  function openModal() {
    callbackModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    callbackModal.hidden = true;
    document.body.style.overflow = "";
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

  document.getElementById("callback-btn").addEventListener("click", openModal);
  document.getElementById("mobile-callback").addEventListener("click", openModal);
  callbackModal.querySelector(".modal-close").addEventListener("click", closeModal);
  callbackModal.addEventListener("click", (event) => {
    if (event.target === callbackModal) closeModal();
  });

  callbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    closeModal();
    callbackForm.reset();
    alert("提交成功，我们会尽快与您联系。");
  });

  document.getElementById("back-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelector(".site-search").addEventListener("submit", (event) => {
    event.preventDefault();
  });

  refreshCaptcha();
  queryReportFromUrl();
})();
