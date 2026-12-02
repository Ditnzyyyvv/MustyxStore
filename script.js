(() => {
  const X_PROFILE_URL = "https://x.com/Mustyx029";
  const DANA_NUMBER = "089531430504";

  // State
  let selectedPlan = {
    kind: "gemini",
    productId: "",
    category: "Bulanan",
    duration: "6 Bulan",
    price: "Rp 90.000",
    qty: 1,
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

  function formatIdr(amount) {
    const num = Math.round(Number(amount) || 0);
    return `Rp ${num.toLocaleString("id-ID")}`;
  }

  function buildOrderMessage() {
    if (selectedPlan.kind === "catalog") {
      return [
        "Halo @Mustyx029, saya sudah melakukan pembayaran untuk produk digital di MustyxStore:",
        "",
        `Produk: ${selectedPlan.duration} (Kode: ${selectedPlan.productId})`,
        `Kategori: ${selectedPlan.category}`,
        `Jumlah: ${selectedPlan.qty || 1} pcs`,
        `Total Pembayaran: ${selectedPlan.price}`,
        `Metode Pembayaran: ${selectedMethod}`,
        "Bukti Pembayaran: [lampirkan tangkapan layar transfer / QRIS]",
        "",
        "Mohon diproses ya admin, terima kasih.",
      ].join("\n");
    }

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
    const planLabel =
      selectedPlan.kind === "catalog"
        ? `${selectedPlan.duration}${selectedPlan.qty > 1 ? ` (×${selectedPlan.qty})` : ""}`
        : `${selectedPlan.category} — ${selectedPlan.duration}`;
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
        kind: "gemini",
        productId: "",
        category: row.dataset.category || "Bulanan",
        duration: row.dataset.duration || "6 Bulan",
        price: row.dataset.price || "Rp 90.000",
        qty: 1,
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

  // =========================================================================
  // Live Digital Reseller Catalog (via /api/catalog backend proxy)
  // =========================================================================
  const catalogGrid = document.getElementById("catalogGrid");
  const catalogStatusBadge = document.getElementById("catalogStatusBadge");
  const catalogStateBox = document.getElementById("catalogStateBox");
  const catalogStateText = document.getElementById("catalogStateText");
  const catalogSearchInput = document.getElementById("catalogSearchInput");
  const catalogCategorySelect = document.getElementById("catalogCategorySelect");
  const catalogReadyOnly = document.getElementById("catalogReadyOnly");
  const refreshCatalogBtn = document.getElementById("refreshCatalogBtn");
  const catalogMoreBar = document.getElementById("catalogMoreBar");
  const catalogCountNote = document.getElementById("catalogCountNote");
  const catalogLoadMoreBtn = document.getElementById("catalogLoadMoreBtn");
  const catalogAppPickerWrap = document.getElementById("catalogAppPickerWrap");
  const catalogAppGrid = document.getElementById("catalogAppGrid");
  const catalogAppsToggleBtn = document.getElementById("catalogAppsToggleBtn");

  const catalogDetailModal = document.getElementById("catalogDetailModal");
  const catalogModalClose = document.getElementById("catalogModalClose");
  const catalogModalIconSlot = document.getElementById("catalogModalIconSlot");
  const catalogModalCategory = document.getElementById("catalogModalCategory");
  const catalogModalTitle = document.getElementById("catalogModalTitle");
  const catalogModalPrice = document.getElementById("catalogModalPrice");
  const catalogModalStock = document.getElementById("catalogModalStock");
  const catalogModalId = document.getElementById("catalogModalId");
  const catalogModalDesc = document.getElementById("catalogModalDesc");
  const catalogModalQty = document.getElementById("catalogModalQty");
  const catalogModalSubtotal = document.getElementById("catalogModalSubtotal");
  const catalogModalSelectBtn = document.getElementById("catalogModalSelectBtn");

  let catalogProducts = [];
  let catalogCategories = [];
  let activeCatalogCategory = "ALL";
  let catalogShowAllApps = false;
  let catalogVisibleLimit = 12;
  let activeModalProduct = null;

  function renderAppPickerGrid() {
    if (!catalogAppGrid || !catalogAppPickerWrap) return;
    const readyOnly = catalogReadyOnly ? catalogReadyOnly.checked : true;
    const visibleCats = readyOnly
      ? catalogCategories.filter((c) => c.available > 0)
      : catalogCategories;

    if (visibleCats.length === 0) {
      catalogAppPickerWrap.hidden = true;
      return;
    }

    catalogAppPickerWrap.hidden = false;
    catalogAppGrid.innerHTML = "";

    const fragment = document.createDocumentFragment();

    // "Semua" tile
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `app-tile is-all${activeCatalogCategory === "ALL" ? " is-active" : ""}`;
    allBtn.innerHTML = `<span class="brand-app-icon is-all-icon" aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span><span class="app-tile-name">Semua Aplikasi</span>`;
    allBtn.addEventListener("click", () => {
      activeCatalogCategory = "ALL";
      catalogVisibleLimit = 12;
      renderAppPickerGrid();
      renderCatalog();
    });
    fragment.appendChild(allBtn);

    const limit = catalogShowAllApps ? visibleCats.length : 15;
    const slice = visibleCats.slice(0, limit);

    slice.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isReady = cat.available > 0;
      btn.className = `app-tile${isReady ? " is-ready" : " is-empty"}${activeCatalogCategory === cat.name ? " is-active" : ""}`;

      if (window.MustyxBrands) {
        btn.appendChild(window.MustyxBrands.createBrandIconEl(cat.name));
      }

      const nameSpan = document.createElement("span");
      nameSpan.className = "app-tile-name";
      nameSpan.textContent = cat.name;

      const dot = document.createElement("span");
      dot.className = `app-tile-count tabular${isReady ? " is-ready" : ""}`;
      dot.textContent = isReady ? String(cat.available) : "0";

      btn.append(nameSpan, dot);
      btn.addEventListener("click", () => {
        activeCatalogCategory = cat.name;
        catalogVisibleLimit = 12;
        renderAppPickerGrid();
        renderCatalog();
      });

      fragment.appendChild(btn);
    });

    catalogAppGrid.appendChild(fragment);

    if (catalogAppsToggleBtn) {
      if (visibleCats.length > 15) {
        catalogAppsToggleBtn.hidden = false;
        catalogAppsToggleBtn.textContent = catalogShowAllApps
          ? "Ringkas daftar aplikasi"
          : `Lihat semua aplikasi (${visibleCats.length})`;
      } else {
        catalogAppsToggleBtn.hidden = true;
      }
    }
  }

  function selectCatalogProduct(product, qty = 1) {
    const safeQty = Math.max(
      product.minimum_quantity || 1,
      Math.min(product.maximum_quantity || 10, Number.parseInt(String(qty), 10) || 1)
    );
    const totalPrice = (product.price || 0) * safeQty;

    // Clear Gemini Pro row highlight
    planRows.forEach((btn) => {
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-checked", "false");
    });

    selectedPlan = {
      kind: "catalog",
      productId: product.id,
      category: product.category,
      duration: product.name,
      price: formatIdr(totalPrice),
      qty: safeQty,
    };

    updateOrderDisplay();

    if (paymentSection) {
      paymentSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    highlightPaymentStrip();
    showToast(`Produk dipilih: ${product.name} (${formatIdr(totalPrice)}). Silakan bayar via QRIS / DANA.`);
  }

  function openCatalogModal(product) {
    if (!catalogDetailModal || typeof catalogDetailModal.showModal !== "function") {
      selectCatalogProduct(product, 1);
      return;
    }

    activeModalProduct = product;
    const minQty = product.minimum_quantity || 1;
    const maxQty = Math.max(minQty, Math.min(product.maximum_quantity || 10, product.stock || minQty));

    if (catalogModalIconSlot) {
      catalogModalIconSlot.innerHTML = "";
      if (window.MustyxBrands) {
        catalogModalIconSlot.appendChild(window.MustyxBrands.createBrandIconEl(product.category, "is-lg-icon"));
      }
    }
    if (catalogModalCategory) catalogModalCategory.textContent = product.category;
    if (catalogModalTitle) catalogModalTitle.textContent = product.name;
    if (catalogModalPrice) catalogModalPrice.textContent = formatIdr(product.price);
    if (catalogModalStock) {
      catalogModalStock.textContent = product.available ? `${product.stock} ready` : "Stok Habis";
    }
    if (catalogModalId) catalogModalId.textContent = product.id;
    if (catalogModalDesc) {
      catalogModalDesc.textContent =
        product.description || "Produk digital resmi. Hubungi admin @Mustyx029 bila butuh info tambahan.";
    }
    if (catalogModalQty) {
      catalogModalQty.min = String(minQty);
      catalogModalQty.max = String(maxQty);
      catalogModalQty.value = String(minQty);
      catalogModalQty.disabled = !product.available;
    }
    if (catalogModalSubtotal) {
      catalogModalSubtotal.textContent = `Total: ${formatIdr(product.price * minQty)}`;
    }
    if (catalogModalSelectBtn) {
      catalogModalSelectBtn.disabled = !product.available;
      catalogModalSelectBtn.textContent = product.available
        ? "Pilih & Lanjut ke Pembayaran"
        : "Stok Sedang Habis";
    }

    catalogDetailModal.showModal();
  }

  function renderCatalog() {
    if (!catalogGrid) return;

    const query = (catalogSearchInput ? catalogSearchInput.value : "").trim().toLowerCase();
    const category = activeCatalogCategory;
    const readyOnly = catalogReadyOnly ? catalogReadyOnly.checked : true;

    const filtered = catalogProducts.filter((item) => {
      if (readyOnly && !item.available) return false;
      if (category !== "ALL" && item.category !== category) return false;
      if (query) {
        const haystack = `${item.name} ${item.category} ${item.id}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    catalogGrid.innerHTML = "";

    if (filtered.length === 0) {
      if (catalogStateBox && catalogStateText) {
        catalogStateBox.hidden = false;
        catalogStateText.textContent =
          "Tidak ada produk yang cocok dengan filter tersebut. Coba pilih aplikasi lain atau matikan filter Ready Stock.";
      }
      if (catalogMoreBar) catalogMoreBar.hidden = true;
      return;
    }

    if (catalogStateBox) catalogStateBox.hidden = true;

    const visibleItems = filtered.slice(0, catalogVisibleLimit);
    const fragment = document.createDocumentFragment();

    visibleItems.forEach((product) => {
      const card = document.createElement("article");
      card.className = `catalog-card is-visual-card${product.available ? "" : " is-out"}`;

      const head = document.createElement("div");
      head.className = "catalog-visual-head";

      if (window.MustyxBrands) {
        head.appendChild(window.MustyxBrands.createBrandIconEl(product.category, "is-lg-icon"));
      }

      const titleCol = document.createElement("div");
      titleCol.className = "catalog-visual-title-col";

      const metaRow = document.createElement("div");
      metaRow.className = "catalog-visual-meta";

      const catBadge = document.createElement("span");
      catBadge.className = "catalog-cat-pill";
      catBadge.textContent = product.category;

      const stockBadge = document.createElement("span");
      stockBadge.className = `catalog-stock-pill${product.available ? " is-ready" : " is-empty"} tabular`;
      stockBadge.textContent = product.available ? `Stok ${product.stock}` : "Habis";

      metaRow.append(catBadge, stockBadge);

      const title = document.createElement("h3");
      title.className = "catalog-card-title";
      title.textContent = product.name;

      titleCol.append(metaRow, title);
      head.appendChild(titleCol);

      const footer = document.createElement("div");
      footer.className = "catalog-card-footer";

      const priceWrap = document.createElement("div");
      priceWrap.className = "catalog-price-wrap";
      const priceValue = document.createElement("strong");
      priceValue.className = "catalog-price-value tabular";
      priceValue.textContent = formatIdr(product.price);
      priceWrap.appendChild(priceValue);

      const actions = document.createElement("div");
      actions.className = "catalog-card-actions";

      const detailBtn = document.createElement("button");
      detailBtn.type = "button";
      detailBtn.className = "btn btn-outline btn-sm";
      detailBtn.textContent = "Info";
      detailBtn.addEventListener("click", () => openCatalogModal(product));

      const buyBtn = document.createElement("button");
      buyBtn.type = "button";
      buyBtn.className = "btn btn-primary btn-sm";
      buyBtn.textContent = product.available ? "Pilih" : "Habis";
      buyBtn.disabled = !product.available;
      buyBtn.addEventListener("click", () => selectCatalogProduct(product, product.minimum_quantity || 1));

      actions.append(detailBtn, buyBtn);
      footer.append(priceWrap, actions);

      card.append(head, footer);
      fragment.appendChild(card);
    });

    catalogGrid.appendChild(fragment);

    if (catalogMoreBar && catalogCountNote && catalogLoadMoreBtn) {
      const remaining = filtered.length - visibleItems.length;
      catalogMoreBar.hidden = false;
      catalogCountNote.textContent = `Menampilkan ${visibleItems.length} dari ${filtered.length} produk`;
      catalogLoadMoreBtn.hidden = remaining <= 0;
      if (remaining > 0) {
        catalogLoadMoreBtn.textContent = `Muat Lebih Banyak (+${Math.min(12, remaining)} produk)`;
      }
    }
  }

  async function loadLiveCatalog(isManualRefresh = false) {
    if (!catalogGrid) return;

    if (catalogStatusBadge) catalogStatusBadge.textContent = "Menyinkronkan stok...";
    if (catalogStateBox && catalogStateText && catalogProducts.length === 0) {
      catalogStateBox.hidden = false;
      catalogStateText.textContent = "Mengambil daftar produk terbaru dari server...";
    }

    try {
      const response = await fetch("/api/catalog", {
        headers: { Accept: "application/json" },
      });

      const data = await response.json();
      if (!response.ok || !data || !data.success) {
        throw new Error((data && data.error) || "Gagal memuat katalog produk.");
      }

      catalogProducts = Array.isArray(data.products) ? data.products : [];
      catalogCategories = Array.isArray(data.categories) ? data.categories : [];

      if (catalogCategorySelect) {
        const currentVal = catalogCategorySelect.value;
        catalogCategorySelect.innerHTML = '<option value="ALL">Semua Kategori</option>';
        catalogCategories.forEach((cat) => {
          const opt = document.createElement("option");
          opt.value = cat.name;
          opt.textContent = `${cat.name} (${cat.available} ready)`;
          catalogCategorySelect.appendChild(opt);
        });
        if (currentVal && Array.from(catalogCategorySelect.options).some((o) => o.value === currentVal)) {
          catalogCategorySelect.value = currentVal;
        }
      }

      if (catalogStatusBadge) {
        catalogStatusBadge.textContent = `${data.available_count || 0} Ready · ${data.total || 0} Produk`;
      }

      renderAppPickerGrid();
      renderCatalog();
      if (isManualRefresh) {
        showToast("Katalog produk digital berhasil diperbarui.");
      }
    } catch (err) {
      if (catalogStatusBadge) catalogStatusBadge.textContent = "Katalog offline";
      if (catalogStateBox && catalogStateText) {
        catalogStateBox.hidden = false;
        const isFileProtocol = window.location.protocol === "file:";
        catalogStateText.textContent = isFileProtocol
          ? "Jalankan server lokal (npm run dev) atau buka versi Vercel agar katalog produk digital live tersinkron."
          : `Katalog belum dapat dimuat: ${err.message || "Periksa koneksi atau konfigurasi API."}`;
      }
    }
  }

  if (catalogGrid) {
    loadLiveCatalog(false);

    if (catalogSearchInput) {
      catalogSearchInput.addEventListener("input", () => {
        catalogVisibleLimit = 12;
        renderCatalog();
      });
    }

    if (catalogCategorySelect) {
      catalogCategorySelect.addEventListener("change", () => {
        catalogVisibleLimit = 12;
        renderAppPickerGrid();
        renderCatalog();
      });
    }

    if (catalogReadyOnly) {
      catalogReadyOnly.addEventListener("change", () => {
        catalogVisibleLimit = 12;
        renderAppPickerGrid();
        renderCatalog();
      });
    }

    if (catalogAppsToggleBtn) {
      catalogAppsToggleBtn.addEventListener("click", () => {
        catalogShowAllApps = !catalogShowAllApps;
        renderAppPickerGrid();
      });
    }

    // Quick App Chips di Hero langsung menyaring Katalog Digital
    document.querySelectorAll("[data-quick-category]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const targetCat = chip.getAttribute("data-quick-category");
        if (!targetCat) return;
        activeCatalogCategory = targetCat;
        if (catalogReadyOnly) catalogReadyOnly.checked = false;
        catalogVisibleLimit = 12;
        renderAppPickerGrid();
        renderCatalog();
      });
    });

    if (catalogLoadMoreBtn) {
      catalogLoadMoreBtn.addEventListener("click", () => {
        catalogVisibleLimit += 12;
        renderCatalog();
      });
    }

    if (refreshCatalogBtn) {
      refreshCatalogBtn.addEventListener("click", () => loadLiveCatalog(true));
    }

    if (catalogModalQty) {
      catalogModalQty.addEventListener("input", () => {
        if (!activeModalProduct || !catalogModalSubtotal) return;
        const q = Math.max(1, Number.parseInt(catalogModalQty.value, 10) || 1);
        catalogModalSubtotal.textContent = `Total: ${formatIdr(activeModalProduct.price * q)}`;
      });
    }

    if (catalogModalSelectBtn) {
      catalogModalSelectBtn.addEventListener("click", () => {
        if (!activeModalProduct) return;
        const qty = catalogModalQty ? Number.parseInt(catalogModalQty.value, 10) || 1 : 1;
        if (catalogDetailModal && catalogDetailModal.open) catalogDetailModal.close();
        selectCatalogProduct(activeModalProduct, qty);
      });
    }

    if (catalogModalClose && catalogDetailModal) {
      catalogModalClose.addEventListener("click", () => catalogDetailModal.close());
      catalogDetailModal.addEventListener("click", (event) => {
        if (event.target === catalogDetailModal) catalogDetailModal.close();
      });
    }
  }
})();
