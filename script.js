(() => {
  const X_PROFILE_URL = "https://x.com/Mustyx029";

  // State
  let selectedPlan = {
    category: "Bulanan",
    duration: "3 Bulan",
    price: "Rp 45.000",
  };

  // DOM Elements
  const planRows = document.querySelectorAll(".plan-row");
  const selectedPlanName = document.getElementById("selectedPlanName");
  const selectedPlanPrice = document.getElementById("selectedPlanPrice");
  const rulesConsent = document.getElementById("rulesConsent");
  const consentLabel = document.getElementById("consentLabel");
  const consentError = document.getElementById("consentError");
  const copyFormatBtn = document.getElementById("copyFormatBtn");
  const copyBtnLabel = document.getElementById("copyBtnLabel");
  const orderNowBtn = document.getElementById("orderNowBtn");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const mobileLinks = document.querySelectorAll(".mobile-link");
  const currentYear = document.getElementById("currentYear");

  let toastTimer = null;

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  function buildOrderMessage() {
    return [
      "Halo @Mustyx029, saya ingin memesan layanan MustyxStore:",
      "",
      "Produk: Gemini Pro via Family Invite",
      `Paket: ${selectedPlan.category} — ${selectedPlan.duration} (${selectedPlan.price})`,
      "Email Tujuan: [isi alamat email Google Anda]",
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
    if (selectedPlanName) {
      selectedPlanName.textContent = `${selectedPlan.category} — ${selectedPlan.duration}`;
    }
    if (selectedPlanPrice) {
      selectedPlanPrice.textContent = selectedPlan.price;
    }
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
        duration: row.dataset.duration || "3 Bulan",
        price: row.dataset.price || "Rp 45.000",
      };

      updateOrderDisplay();
    });
  });

  // Consent Validation Reset
  if (rulesConsent) {
    rulesConsent.addEventListener("change", () => {
      if (rulesConsent.checked) {
        consentError.hidden = true;
        consentLabel.classList.remove("is-invalid");
      }
    });
  }

  // Copy DM Format
  if (copyFormatBtn) {
    copyFormatBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(buildOrderMessage());
        copyBtnLabel.textContent = "Format Tersalin";
        showToast("Format DM tersalin. Siap ditempel ke DM @Mustyx029.");
        window.setTimeout(() => {
          copyBtnLabel.textContent = "Salin Format DM";
        }, 2200);
      } catch {
        showToast("Silakan langsung kirim DM ke @Mustyx029 di X.");
      }
    });
  }

  // Order via DM X (@Mustyx029)
  if (orderNowBtn) {
    orderNowBtn.addEventListener("click", async () => {
      if (rulesConsent && !rulesConsent.checked) {
        consentError.hidden = false;
        consentLabel.classList.add("is-invalid");
        rulesConsent.focus();
        return;
      }

      try {
        await copyToClipboard(buildOrderMessage());
        showToast("Format pesanan tersalin. Membuka X @Mustyx029...");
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

  // Facility Photo Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxTriggers = document.querySelectorAll("[data-lightbox-src]");

  if (lightbox && lightboxImg && lightboxTitle) {
    lightboxTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const src = trigger.getAttribute("data-lightbox-src") || "";
        const title = trigger.getAttribute("data-lightbox-title") || "Pratinjau Fasilitas";
        const thumbImg = trigger.querySelector("img");

        lightboxImg.src = src;
        lightboxImg.alt = thumbImg ? thumbImg.alt : title;
        lightboxTitle.textContent = title;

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
})();
