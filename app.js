/* ==========================================================================
   飛飛想 II · 百坪尊榮豪邸直售官網 Interactive Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Navigation
     ------------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const scrollProgress = document.getElementById("scrollProgress");

  const updateHeader = () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
    if (scrollProgress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ------------------------------------------------------------------------
     3. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  };

  const copyText = async (text, successMsg) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast("複製失敗，請手動選取聯絡電話：0972-528-577 轉 4773433");
    }
  };

  /* ------------------------------------------------------------------------
     4. Gallery Category Filter & Lightbox
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbDesc = document.getElementById("lbDesc");
  const lbCounter = document.getElementById("lbCounter");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  let activeSlides = [];
  let currentSlideIdx = 0;

  const buildGallerySlides = () =>
    galleryItems
      .filter((item) => !item.classList.contains("hidden"))
      .map((item) => ({
        src: item.querySelector("img").getAttribute("src"),
        title: item.querySelector("figcaption strong")?.textContent || "",
        desc: item.querySelector("figcaption p")?.textContent || "",
      }));

  const renderLightbox = () => {
    const slide = activeSlides[currentSlideIdx];
    if (!slide) return;
    lbImg.src = slide.src;
    lbImg.alt = slide.title;
    lbTitle.textContent = slide.title;
    lbDesc.textContent = slide.desc;
    lbCounter.textContent =
      activeSlides.length > 1 ? `${currentSlideIdx + 1} / ${activeSlides.length}` : "平面配置圖";
    lbPrev.style.display = activeSlides.length > 1 ? "flex" : "none";
    lbNext.style.display = activeSlides.length > 1 ? "flex" : "none";
  };

  const openLightbox = (slides, startIndex = 0) => {
    activeSlides = slides;
    currentSlideIdx = startIndex;
    renderLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      galleryItems.forEach((item) => {
        if (cat === "all" || item.dataset.category === cat) {
          item.classList.remove("hidden");
        } else {
          item.classList.add("hidden");
        }
      });
    });
  });

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const visibleItems = galleryItems.filter((el) => !el.classList.contains("hidden"));
      const idx = visibleItems.indexOf(item);
      openLightbox(buildGallerySlides(), Math.max(0, idx));
    });
  });

  const openSiteplanBtn = document.getElementById("openSiteplanBtn");
  if (openSiteplanBtn) {
    openSiteplanBtn.addEventListener("click", () => {
      openLightbox(
        [
          {
            src: "assets/images/community/siteplan.jpg",
            title: "飛飛想 II · 標準層全區平面配置參考圖",
            desc: "全區 5 棟獨立配置，每棟單純一層兩戶、雙電梯大梯廳，實際配置以現況為準。",
          },
        ],
        0
      );
    });
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) {
    lbPrev.addEventListener("click", () => {
      currentSlideIdx = (currentSlideIdx - 1 + activeSlides.length) % activeSlides.length;
      renderLightbox();
    });
  }
  if (lbNext) {
    lbNext.addEventListener("click", () => {
      currentSlideIdx = (currentSlideIdx + 1) % activeSlides.length;
      renderLightbox();
    });
  }

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && activeSlides.length > 1) {
      currentSlideIdx = (currentSlideIdx - 1 + activeSlides.length) % activeSlides.length;
      renderLightbox();
    }
    if (e.key === "ArrowRight" && activeSlides.length > 1) {
      currentSlideIdx = (currentSlideIdx + 1) % activeSlides.length;
      renderLightbox();
    }
  });

  /* ------------------------------------------------------------------------
     4.5 Dual-Mode Scenario Switcher & Preset Purpose
     ------------------------------------------------------------------------ */
  const scenarioTabs = document.querySelectorAll(".scenario-tab");
  const scenarioPanels = document.querySelectorAll(".scenario-panel");

  scenarioTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.scenario;
      scenarioTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      scenarioPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.scenarioPanel === key);
      });
    });
  });

  document.querySelectorAll("[data-preset-purpose]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const purposeSelect = document.getElementById("visitPurpose");
      if (purposeSelect && btn.dataset.presetPurpose) {
        purposeSelect.value = btn.dataset.presetPurpose;
      }
    });
  });

  /* ------------------------------------------------------------------------
     4.6 Quick Share Buttons (Web Share API + Clipboard Fallback)
     ------------------------------------------------------------------------ */
  const handleShare = async () => {
    const shareData = {
      title: "飛飛想 II · 百坪尊榮豪邸直售（2,888萬含3平面車位）",
      text: "桃園陽明運動公園生活圈｜權狀100.95坪、3套房+1房+專用露臺、名師精裝+日立吊隱空調、屋主直售！",
      url: window.location.href.split("#")[0],
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share unavailable; fall through
      }
    }
    copyText(`${shareData.title}\n${shareData.url}`, "已複製官網連結，可直接貼到 LINE 分享給親友！");
  };

  document.getElementById("navShareBtn")?.addEventListener("click", handleShare);
  document.getElementById("dockShareBtn")?.addEventListener("click", handleShare);

  /* ------------------------------------------------------------------------
     5. Neighborhood Lifestyle Tabs
     ------------------------------------------------------------------------ */
  const lifeTabs = document.querySelectorAll(".life-tab");
  const lifePanels = document.querySelectorAll(".life-content");

  lifeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.life;
      lifeTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      lifePanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.lifePanel === key);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Interactive Mortgage Calculator
     ------------------------------------------------------------------------ */
  const priceInput = document.getElementById("priceInput");
  const downInput = document.getElementById("downInput");
  const rateInput = document.getElementById("rateInput");
  const yearPills = document.querySelectorAll(".year-pill");

  const priceDisplay = document.getElementById("priceDisplay");
  const downDisplay = document.getElementById("downDisplay");
  const rateDisplay = document.getElementById("rateDisplay");
  const yearsDisplay = document.getElementById("yearsDisplay");
  const monthlyPaymentEl = document.getElementById("monthlyPayment");
  const loanAmountEl = document.getElementById("loanAmount");
  const downAmountEl = document.getElementById("downAmount");

  let selectedYears = 30;
  const fmt = new Intl.NumberFormat("zh-TW");

  const calcMortgage = () => {
    if (!priceInput) return;
    const priceWan = Number(priceInput.value);
    const downPct = Number(downInput.value);
    const annualRate = Number(rateInput.value);

    const downWan = Math.round((priceWan * downPct) / 100);
    const loanWan = priceWan - downWan;
    const principal = loanWan * 10000;
    const monthlyRate = annualRate / 100 / 12;
    const months = selectedYears * 12;

    let monthly = 0;
    if (monthlyRate === 0) {
      monthly = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthly = (principal * monthlyRate * factor) / (factor - 1);
    }

    priceDisplay.textContent = `${fmt.format(priceWan)} 萬`;
    downDisplay.textContent = `${downPct}%（約 ${fmt.format(downWan)} 萬）`;
    rateDisplay.textContent = `${annualRate.toFixed(3)}%`;
    yearsDisplay.textContent = `${selectedYears} 年`;

    monthlyPaymentEl.textContent = `NT$ ${fmt.format(Math.round(monthly))}`;
    loanAmountEl.textContent = `${fmt.format(loanWan)} 萬`;
    downAmountEl.textContent = `${fmt.format(downWan)} 萬`;
  };

  priceInput?.addEventListener("input", calcMortgage);
  downInput?.addEventListener("input", calcMortgage);
  rateInput?.addEventListener("input", calcMortgage);

  yearPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      selectedYears = Number(pill.dataset.years);
      yearPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      calcMortgage();
    });
  });

  calcMortgage();

  /* ------------------------------------------------------------------------
     7. Copy Phone & Direct Viewing Registration (Google Apps Script)
     ------------------------------------------------------------------------ */
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  copyPhoneBtn?.addEventListener("click", () => {
    copyText("0972-528-577 轉 4773433", "已複製馬先生賞屋專線：0972-528-577 轉 4773433");
  });

  const visitDateInput = document.getElementById("visitDate");
  if (visitDateInput) {
    const tomorrow = new Date(Date.now() + 86400000);
    visitDateInput.value = tomorrow.toISOString().split("T")[0];
  }

  const viewingForm = document.getElementById("viewingForm");
  const submitBookingBtn = document.getElementById("submitBookingBtn");
  const submitBtnLabel = submitBookingBtn?.querySelector(".btn-label");
  const formStatus = document.getElementById("formStatus");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const successSummary = document.getElementById("successSummary");
  const resetBookingBtn = document.getElementById("resetBookingBtn");

  const setFormStatus = (type, message) => {
    if (!formStatus) return;
    formStatus.className = type ? `form-status ${type}` : "form-status";
    formStatus.textContent = message || "";
  };

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const showBookingConfirmation = (payload) => {
    if (!viewingForm || !bookingSuccess || !successSummary) return;
    successSummary.innerHTML = [
      `<div><strong>登記人：</strong>${escapeHtml(payload.name)}</div>`,
      `<div><strong>聯絡電話：</strong>${escapeHtml(payload.phone)}</div>`,
      payload.lineId ? `<div><strong>LINE ID：</strong>${escapeHtml(payload.lineId)}</div>` : "",
      `<div><strong>預計時段：</strong>${escapeHtml(payload.date)} ${escapeHtml(payload.time)}</div>`,
      `<div><strong>賞屋需求：</strong>${escapeHtml(payload.purpose)}</div>`,
      payload.note ? `<div><strong>備註說明：</strong>${escapeHtml(payload.note)}</div>` : "",
    ]
      .filter(Boolean)
      .join("");

    viewingForm.hidden = true;
    bookingSuccess.hidden = false;
  };

  resetBookingBtn?.addEventListener("click", () => {
    if (!viewingForm || !bookingSuccess) return;
    viewingForm.reset();
    if (visitDateInput) {
      const tomorrow = new Date(Date.now() + 86400000);
      visitDateInput.value = tomorrow.toISOString().split("T")[0];
    }
    setFormStatus("", "");
    bookingSuccess.hidden = true;
    viewingForm.hidden = false;
  });

  viewingForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    setFormStatus("", "");

    const payload = {
      name: document.getElementById("visitorName").value.trim(),
      phone: document.getElementById("visitorPhone").value.trim(),
      lineId: document.getElementById("visitorLine")?.value.trim() || "",
      date: document.getElementById("visitDate").value || "彈性配合",
      time: document.getElementById("visitTime").value,
      purpose: document.getElementById("visitPurpose").value,
      note: document.getElementById("visitNote")?.value.trim() || "",
      source: window.location.href,
    };

    if (!payload.name) {
      setFormStatus("error", "請填寫您的稱呼。");
      document.getElementById("visitorName").focus();
      return;
    }
    if (!payload.phone || payload.phone.replace(/\D/g, "").length < 8) {
      setFormStatus("error", "請填寫正確的聯絡電話（至少 8 碼）。");
      document.getElementById("visitorPhone").focus();
      return;
    }

    const endpoint = (window.GOODHOME_CONFIG && window.GOODHOME_CONFIG.appsScriptUrl || "").trim();

    if (!endpoint) {
      setFormStatus(
        "info",
        "尚未設定 Google Apps Script 網址（請將部署後的 /exec 網址填入 config.js）。已暫時為您複製預約內容，您可直接致電馬先生：0972-528-577 轉 4773433。"
      );
      const fallbackText = `預約賞屋｜${payload.name}｜${payload.phone}｜${payload.date} ${payload.time}｜${payload.purpose}`;
      copyText(fallbackText, "已複製預約資訊！請補上 config.js 的 Apps Script 網址以啟用自動寫入試算表。");
      return;
    }

    submitBookingBtn?.classList.add("loading");
    if (submitBtnLabel) submitBtnLabel.textContent = "登記資料傳送中…";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({ ok: response.ok }));
      if (!response.ok || result.ok === false) {
        throw new Error(result.error || "伺服器回應異常");
      }

      showBookingConfirmation(payload);
      showToast("賞屋登記已成功送出！馬先生將儘速與您聯繫。");
    } catch (err) {
      setFormStatus(
        "error",
        "網路傳送時發生異常，請稍後再試，或直接撥打屋主專線 0972-528-577 轉 4773433。"
      );
    } finally {
      submitBookingBtn?.classList.remove("loading");
      if (submitBtnLabel) submitBtnLabel.textContent = "立即送出賞屋登記";
    }
  });
});
