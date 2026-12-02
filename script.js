(() => {
  const X_PROFILE_URL = "https://x.com/Mustyx029";
  const DANA_NUMBER = "089531430504";

  // State
  let selectedPlan = {
    category: "Bulanan",
    duration: "6 Bulan",
    price: "Rp 90.000",
  };
  let selectedMethod = "QRIS";

  // DOM Elements
  const planRows = document.querySelectorAll(".plan-row");
  const selectedPlanName = document.getElementById("selectedPlanName");
  const selectedPlanPrice = document.getElementById("selectedPlanPrice");
  const payPlanName = document.getElementById("payPlanName");
  const payPlanPrice = document.getElementById("payPlanPrice");
  const danaAmountValue = document.getElementById("danaAmountValue");
  const paymentSection = document.getElementById("pembayaran");
  const paymentSummaryStrip = document.getElementById("paymentSummaryStrip");

  const rulesConsent = document.getElementById("rulesConsent");
  const consentLabel = document.getElementById("consentLabel");
  const consentError = document.getElementById("consentError");
  const proceedPaymentBtn = document.getElementById("proceedPaymentBtn");

  const copyDanaBtn = document.getElementById("copyDanaBtn");
  const copyDanaLabel = document.getElementById("copyDanaLabel");
  const copyAmountBtn = document.getElementById("copyAmountBtn");
  const copyAmountLabel = document.getElementById("copyAmountLabel");
  const methodChoices = document.querySelectorAll(".method-choice");

  const copyFormatBtn = document.getElementById("copyFormatBtn");
  const copyBtnLabel = document.getElementById("copyBtnLabel");
  const orderNowBtn = document.getElementById("orderNowBtn");

  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const mobileLinks = document.querySelectorAll(".mobile-link, .mobile-link-cta");
  const currentYear = document.getElementById("currentYear");

  let toastTimer = null;

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  // Live Store Operating Hours Status (08:00 - 23:00 WIB)
  const storeStatusBadge = document.getElementById("storeStatusBadge");
  const storeStatusText = document.getElementById("storeStatusText");

  function updateStoreOperatingStatus() {
    if (!storeStatusBadge || !storeStatusText) return;
    try {
      const wibHourStr = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        hour12: false,
      }).format(new Date());
      const wibHour = Number.parseInt(wibHourStr, 10);
      const isOpen = wibHour >= 8 && wibHour < 23;

      storeStatusBadge.classList.toggle("is-open", isOpen);
      storeStatusBadge.classList.toggle("is-closed", !isOpen);
      storeStatusText.textContent = isOpen ? "Sedang Buka" : "Di Luar Jam Operasional";
    } catch {
      storeStatusBadge.classList.add("is-open");
      storeStatusText.textContent = "Buka 08:00 – 23:00 WIB";
    }
  }

  updateStoreOperatingStatus();
  window.setInterval(updateStoreOperatingStatus, 60000);

  function extractNumericAmount(priceText) {
    return priceText.replace(/[^\d]/g, "");
  }

  function buildOrderMessage() {
    return [
      "Halo @Mustyx029, saya sudah melakukan pembayaran untuk layanan MustyxStore:",
      "",
      "Produk: Gemini Pro via Family Invite",
      `Paket: ${selectedPlan.category} — ${selectedPlan.duration} (${selectedPlan.price})`,
      `Metode Pembayaran: ${selectedMethod}`,
      "Email Google Tujuan: [isi alamat email Google Anda]",
      "Bukti Pembayaran: [lampirkan tangkapan layar transfer / QRIS]",
      "",
      "Saya telah membaca dan menyetujui seluruh Ketentuan & Aturan Pembeli MustyxStore.",
    ].join("\n");
  }

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  }

  function updateOrderDisplay() {
    const planLabel = `${selectedPlan.category} — ${selectedPlan.duration}`;
    if (selectedPlanName) selectedPlanName.textContent = planLabel;
    if (selectedPlanPrice) selectedPlanPrice.textContent = selectedPlan.price;
    if (payPlanName) payPlanName.textContent = planLabel;
    if (payPlanPrice) payPlanPrice.textContent = selectedPlan.price;
    if (danaAmountValue) danaAmountValue.textContent = selectedPlan.price;
  }

  function highlightPaymentStrip() {
    if (!paymentSummaryStrip) return;
    paymentSummaryStrip.classList.add("is-highlighted");
    window.setTimeout(() => {
      paymentSummaryStrip.classList.remove("is-highlighted");
    }, 1800);
  }

  // Toggle Paket Lainnya (8–12 Bulan)
  const toggleMorePlansBtn = document.getElementById("toggleMorePlansBtn");
  const toggleMorePlansLabel = document.getElementById("toggleMorePlansLabel");
  const morePlansGroup = document.getElementById("morePlansGroup");

  if (toggleMorePlansBtn && morePlansGroup) {
    toggleMorePlansBtn.addEventListener("click", () => {
      const isExpanded = toggleMorePlansBtn.getAttribute("aria-expanded") === "true";
      const nextExpanded = !isExpanded;
      toggleMorePlansBtn.setAttribute("aria-expanded", String(nextExpanded));
      morePlansGroup.hidden = !nextExpanded;
      if (toggleMorePlansLabel) {
        toggleMorePlansLabel.textContent = nextExpanded
          ? "Sembunyikan Paket Lainnya (8–12 Bulan)"
          : "Lihat Paket Lainnya (8–12 Bulan)";
      }
    });
  }

  // Plan Selection
  planRows.forEach((row) => {
    row.addEventListener("click", () => {
      planRows.forEach((btn) => {
        btn.classList.remove("is-selected");
        btn.setAttribute("aria-checked", "false");
      });

      row.classList.add("is-selected");
      row.setAttribute("aria-checked", "true");

      selectedPlan = {
        category: row.dataset.category || "Bulanan",
        duration: row.dataset.duration || "6 Bulan",
        price: row.dataset.price || "Rp 90.000",
      };

      updateOrderDisplay();
    });
  });

  // Consent Validation Reset
  if (rulesConsent) {
    rulesConsent.addEventListener("change", () => {
      if (rulesConsent.checked) {
        if (consentError) consentError.hidden = true;
        if (consentLabel) consentLabel.classList.remove("is-invalid");
      }
    });
  }

  // Proceed from Pricing -> Payment Section
  if (proceedPaymentBtn) {
    proceedPaymentBtn.addEventListener("click", () => {
      if (rulesConsent && !rulesConsent.checked) {
        if (consentError) consentError.hidden = false;
        if (consentLabel) consentLabel.classList.add("is-invalid");
        rulesConsent.focus();
        return;
      }

      if (paymentSection) {
        paymentSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      highlightPaymentStrip();
      showToast(`Silakan bayar ${selectedPlan.price} via QRIS atau DANA ${DANA_NUMBER}.`);
    });
  }

  // Payment Method Choice (for DM confirmation template)
  methodChoices.forEach((btn) => {
    btn.addEventListener("click", () => {
      methodChoices.forEach((choice) => {
        choice.classList.remove("is-active");
        choice.setAttribute("aria-checked", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-checked", "true");
      selectedMethod = btn.dataset.payMethod || "QRIS";
    });
  });

  // Copy DANA Number
  if (copyDanaBtn) {
    copyDanaBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(DANA_NUMBER);
        if (copyDanaLabel) copyDanaLabel.textContent = "Nomor Tersalin";
        showToast(`Nomor DANA ${DANA_NUMBER} berhasil disalin.`);
        window.setTimeout(() => {
          if (copyDanaLabel) copyDanaLabel.textContent = "Salin Nomor DANA";
        }, 2200);
      } catch {
        showToast(`Nomor DANA tujuan: ${DANA_NUMBER}`);
      }
    });
  }

  // Copy Nominal Amount
  if (copyAmountBtn) {
    copyAmountBtn.addEventListener("click", async () => {
      const numericAmount = extractNumericAmount(selectedPlan.price);
      try {
        await copyToClipboard(numericAmount);
        if (copyAmountLabel) copyAmountLabel.textContent = "Nominal Tersalin";
        showToast(`Nominal ${selectedPlan.price} (${numericAmount}) tersalin.`);
        window.setTimeout(() => {
          if (copyAmountLabel) copyAmountLabel.textContent = "Salin Nominal";
        }, 2200);
      } catch {
        showToast(`Nominal pembayaran: ${selectedPlan.price}`);
      }
    });
  }

  // Copy DM Confirmation Format
  if (copyFormatBtn) {
    copyFormatBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(buildOrderMessage());
        if (copyBtnLabel) copyBtnLabel.textContent = "Format Tersalin";
        showToast("Format konfirmasi tersalin. Siap ditempel ke DM @Mustyx029.");
        window.setTimeout(() => {
          if (copyBtnLabel) copyBtnLabel.textContent = "Salin Format DM";
        }, 2200);
      } catch {
        showToast("Silakan kirim bukti pembayaran ke DM @Mustyx029 di X.");
      }
    });
  }

  // Confirm Payment via DM X (@Mustyx029)
  if (orderNowBtn) {
    orderNowBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(buildOrderMessage());
        showToast("Format konfirmasi tersalin. Membuka X @Mustyx029...");
      } catch {
        showToast("Membuka profil X @Mustyx029...");
      }

      window.open(X_PROFILE_URL, "_blank", "noopener,noreferrer");
    });
  }

  // Mobile Menu Toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Photo & QRIS Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxBody = lightbox ? lightbox.querySelector(".lightbox-body") : null;
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxTriggers = document.querySelectorAll("[data-lightbox-src]");

  if (lightbox && lightboxImg && lightboxTitle) {
    lightboxTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const src = trigger.getAttribute("data-lightbox-src") || "";
        const title = trigger.getAttribute("data-lightbox-title") || "Pratinjau";
        const theme = trigger.getAttribute("data-lightbox-theme") || "dark";
        const thumbImg = trigger.querySelector("img");

        lightboxImg.src = src;
        lightboxImg.alt = thumbImg ? thumbImg.alt : title;
        lightboxTitle.textContent = title;

        if (lightboxBody) {
          lightboxBody.classList.toggle("is-light", theme === "light");
        }

        if (typeof lightbox.showModal === "function") {
          lightbox.showModal();
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => lightbox.close());
    }

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // Full-Screen Welcome Disclosure (Family Invite Education)
  const welcomeNotice = document.getElementById("welcomeNotice");
  const welcomeDialog = document.getElementById("welcomeDialog");
  const welcomeCheckLabel = document.getElementById("welcomeCheckLabel");
  const welcomeAckCheckbox = document.getElementById("welcomeAckCheckbox");
  const welcomeAcceptBtn = document.getElementById("welcomeAcceptBtn");
  const reopenNoticeBtn = document.getElementById("reopenNoticeBtn");

  // Stickman 5-Hour Reset Story Controller
  const resetStory = document.getElementById("resetStory");
  const storyStageBtn = document.getElementById("storyStageBtn");
  const storyClock = document.getElementById("storyClock");
  const storyQuota = document.getElementById("storyQuota");
  const storyEmojiMain = document.getElementById("storyEmojiMain");
  const storyEmojiSide = document.getElementById("storyEmojiSide");
  const storyEmojiBurst = document.getElementById("storyEmojiBurst");
  const storyTapHint = document.getElementById("storyTapHint");
  const storyCaption = document.getElementById("storyCaption");

  let storyLoopTimer = null;
  let storyPhase = "confused";

  function applyStoryPhase(phase) {
    if (!resetStory) return;
    storyPhase = phase;
    resetStory.setAttribute("data-phase", phase);

    if (phase === "confused") {
      if (storyClock) storyClock.textContent = "⏳ 04:58 / 05:00";
      if (storyQuota) storyQuota.textContent = "15%";
      if (storyEmojiMain) storyEmojiMain.textContent = "😵‍💫";
      if (storyEmojiSide) storyEmojiSide.textContent = "🤔";
      if (storyEmojiBurst) storyEmojiBurst.textContent = "⏳";
      if (storyTapHint) storyTapHint.textContent = "Klik untuk percepat ke 5 jam";
      if (storyCaption) {
        storyCaption.innerHTML =
          "<strong>Lagi nugas &amp; bingung:</strong> Kuota mulai menipis saat tugas menumpuk, tinggal menunggu siklus 5 jam...";
      }
    } else {
      if (storyClock) storyClock.textContent = "⚡ 05:00 · RESET 100%";
      if (storyQuota) storyQuota.textContent = "100%";
      if (storyEmojiMain) storyEmojiMain.textContent = "🥳";
      if (storyEmojiSide) storyEmojiSide.textContent = "🚀";
      if (storyEmojiBurst) storyEmojiBurst.textContent = "✨";
      if (storyTapHint) storyTapHint.textContent = "Klik untuk ulang animasi";
      if (storyCaption) {
        storyCaption.innerHTML =
          "<strong>Tiba-tiba sudah 5 jam — kembali happy!</strong> Limit Gemini Pro langsung reset penuh 100%, lanjut nugas lagi dengan lega dan awet.";
      }
    }
  }

  function startStoryLoop() {
    stopStoryLoop();
    applyStoryPhase("confused");
    storyLoopTimer = window.setInterval(() => {
      applyStoryPhase(storyPhase === "confused" ? "happy" : "confused");
    }, 3400);
  }

  function stopStoryLoop() {
    if (storyLoopTimer !== null) {
      window.clearInterval(storyLoopTimer);
      storyLoopTimer = null;
    }
  }

  if (storyStageBtn && resetStory) {
    storyStageBtn.addEventListener("click", () => {
      const nextPhase = storyPhase === "confused" ? "happy" : "confused";
      stopStoryLoop();
      applyStoryPhase(nextPhase);
      storyLoopTimer = window.setInterval(() => {
        applyStoryPhase(storyPhase === "confused" ? "happy" : "confused");
      }, 3800);
    });
  }

  function openWelcomeNotice() {
    if (!welcomeNotice) return;
    welcomeNotice.hidden = false;
    document.body.classList.add("is-modal-open");
    if (welcomeAckCheckbox) {
      welcomeAckCheckbox.checked = false;
    }
    if (welcomeCheckLabel) {
      welcomeCheckLabel.classList.remove("is-checked");
    }
    if (welcomeAcceptBtn) {
      welcomeAcceptBtn.disabled = true;
    }
    startStoryLoop();
    if (welcomeDialog) {
      welcomeDialog.focus();
    }
  }

  function closeWelcomeNotice() {
    if (!welcomeNotice) return;
    welcomeNotice.hidden = true;
    document.body.classList.remove("is-modal-open");
    stopStoryLoop();
  }

  if (welcomeNotice) {
    // Show immediately on website entry
    openWelcomeNotice();

    if (welcomeAckCheckbox && welcomeAcceptBtn) {
      welcomeAckCheckbox.addEventListener("change", () => {
        const isChecked = welcomeAckCheckbox.checked;
        welcomeAcceptBtn.disabled = !isChecked;
        if (welcomeCheckLabel) {
          welcomeCheckLabel.classList.toggle("is-checked", isChecked);
        }
      });

      welcomeAcceptBtn.addEventListener("click", () => {
        if (!welcomeAckCheckbox.checked) return;
        closeWelcomeNotice();
      });
    }

    if (reopenNoticeBtn) {
      reopenNoticeBtn.addEventListener("click", openWelcomeNotice);
    }
  }

})();
