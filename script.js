(() => {
  const X_PROFILE_URL = "https://x.com/Mustyx029";

  const orderDmBtn = document.getElementById("orderDmBtn");
  const copyFormatBtn = document.getElementById("copyFormatBtn");
  const copyBtnLabel = document.getElementById("copyBtnLabel");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const currentYear = document.getElementById("currentYear");

  let toastTimer = null;

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  function buildDmMessage() {
    return [
      "Halo @Mustyx029, saya ingin order / tanya info Gemini Pro via Family Invite (Permanen sampai masa aktivasi berakhir).",
      "",
      "Email Google: [isi email Google Anda]",
      "",
      "Saya sudah membaca ketentuan garansi (Garansi Family berupa pemindahan ke Family baru jika error/bug, dan tidak ada garansi bila sudah di-patch oleh Google).",
    ].join("\n");
  }

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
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

  if (copyFormatBtn) {
    copyFormatBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(buildDmMessage());
        if (copyBtnLabel) copyBtnLabel.textContent = "Format Tersalin";
        showToast("Format DM tersalin. Siap ditempel ke X @Mustyx029.");
        window.setTimeout(() => {
          if (copyBtnLabel) copyBtnLabel.textContent = "Salin Format DM";
        }, 2200);
      } catch {
        showToast("Silakan langsung DM ke X @Mustyx029.");
      }
    });
  }

  if (orderDmBtn) {
    orderDmBtn.addEventListener("click", async () => {
      try {
        await copyToClipboard(buildDmMessage());
        showToast("Format DM tersalin. Membuka X @Mustyx029...");
      } catch {
        showToast("Membuka profil X @Mustyx029...");
      }
      window.open(X_PROFILE_URL, "_blank", "noopener,noreferrer");
    });
  }
})();
