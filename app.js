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

  const updateHeader = () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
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
     7. Copy Phone & Viewing Appointment Message Generator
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
  viewingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("visitorName").value.trim();
    const phone = document.getElementById("visitorPhone").value.trim();
    const date = document.getElementById("visitDate").value || "彈性配合";
    const time = document.getElementById("visitTime").value;
    const purpose = document.getElementById("visitPurpose").value;

    const memo = [
      `馬先生您好，我在「飛飛想II 百坪豪邸直售官網」看到您的物件（591 編號 S21417972），希望能預約現場賞屋：`,
      `・稱呼：${name}`,
      `・聯絡電話：${phone}`,
      `・預計賞屋時間：${date} ${time}`,
      `・賞屋需求：${purpose}`,
      `期待您的回覆，謝謝！`,
    ].join("\n");

    copyText(memo, "已複製預約賞屋訊息！可直接貼上簡訊或致電馬先生。");
  });
});
