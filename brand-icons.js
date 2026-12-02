/* Shared Brand Icon Registry for MustyxStore — Crisp Custom SVGs + High-Res Brand Icons */
(() => {
  // Custom crisp inline SVGs for key apps & categories (guaranteed sharp, zero adblock issues)
  const CUSTOM_SVGS = {
    gemini: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#1D4ED8"/><path d="M12 4.5C12.7 8.9 15.1 11.3 19.5 12C15.1 12.7 12.7 15.1 12 19.5C11.3 15.1 8.9 12.7 4.5 12C8.9 11.3 11.3 8.9 12 4.5Z" fill="#FFFFFF"/></svg>`,
    claude: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#D97706"/><path d="M12 5v14M5 12h14M7.2 7.2l9.6 9.6M16.8 7.2l-9.6 9.6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></svg>`,
    openai: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#059669"/><circle cx="12" cy="12" r="5.5" stroke="#FFFFFF" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#FFFFFF"/></svg>`,
    grok: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#0F172A"/><path d="M15.8 6.5a5.5 5.5 0 1 0 1.4 6.7M16.5 6.5 8 17.5" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    proxy: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#0369A1"/><circle cx="12" cy="12" r="6.5" stroke="#FFFFFF" stroke-width="1.8"/><path d="M5.8 12h12.4M12 5.5c2 2 2 11 0 13M12 5.5c-2 2-2 11 0 13" stroke="#FFFFFF" stroke-width="1.5"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#DC2626"/><path d="M10 8.8 16 12l-6 3.2V8.8Z" fill="#FFFFFF"/></svg>`,
    netflix: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#18181B"/><path d="M8.5 18V6l7 12V6" stroke="#E50914" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    spotify: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#16A34A"/><path d="M7 9.8c3.4-1 7.2-.7 10 .8M7.8 12.8c2.8-.8 5.9-.5 8.2.7M8.6 15.6c2.1-.6 4.4-.4 6.2.6" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    microsoft: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#F1F5F9"/><rect x="5" y="5" width="6.2" height="6.2" rx="1" fill="#F25022"/><rect x="12.8" y="5" width="6.2" height="6.2" rx="1" fill="#7FBA00"/><rect x="5" y="12.8" width="6.2" height="6.2" rx="1" fill="#00A4EF"/><rect x="12.8" y="12.8" width="6.2" height="6.2" rx="1" fill="#FFB900"/></svg>`,
    vpn: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#1D4ED8"/><path d="M12 5 6.5 7.4v4.4c0 3.7 2.4 6.7 5.5 7.7 3.1-1 5.5-4 5.5-7.7V7.4L12 5Z" stroke="#FFFFFF" stroke-width="1.9" stroke-linejoin="round"/><path d="m9.7 12 1.6 1.6 3.2-3.2" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  const BRAND_MAP = {
    "adobe": { domain: "adobe.com", color: "#DC2626", abbr: "Ad" },
    "akool": { domain: "akool.com", color: "#2563EB", abbr: "AK" },
    "alight motion": { domain: "alightmotion.com", color: "#0F172A", abbr: "AM" },
    "amazon prime": { domain: "primevideo.com", color: "#0284C7", abbr: "PV" },
    "apple": { domain: "apple.com", color: "#1E293B", abbr: "Ap" },
    "autodesk": { domain: "autodesk.com", color: "#0F172A", abbr: "AD" },
    "avira": { domain: "avira.com", color: "#DC2626", abbr: "AV" },
    "beautycam": { domain: "meitu.com", color: "#EC4899", abbr: "BC" },
    "canva": { domain: "canva.com", color: "#0EA5E9", abbr: "Cv" },
    "capcut": { domain: "capcut.com", color: "#0F172A", abbr: "CC" },
    "chtgpt plus": { domain: "chatgpt.com", svg: "openai", color: "#059669", abbr: "GP" },
    "chatgpt": { domain: "chatgpt.com", svg: "openai", color: "#059669", abbr: "GP" },
    "claude/api": { domain: "claude.ai", svg: "claude", color: "#D97706", abbr: "Cl" },
    "claude": { domain: "claude.ai", svg: "claude", color: "#D97706", abbr: "Cl" },
    "codex": { domain: "openai.com", svg: "openai", color: "#0F766E", abbr: "CX" },
    "coursera": { domain: "coursera.org", color: "#1D4ED8", abbr: "Co" },
    "crunchyroll": { domain: "crunchyroll.com", color: "#EA580C", abbr: "CR" },
    "deepseek/api": { domain: "deepseek.com", color: "#2563EB", abbr: "DS" },
    "dramabox": { domain: "dramaboxdb.com", color: "#E11D48", abbr: "DB" },
    "duolingo": { domain: "duolingo.com", color: "#16A34A", abbr: "Du" },
    "edx": { domain: "edx.org", color: "#0F172A", abbr: "eX" },
    "elevan reader": { domain: "elevenlabs.io", color: "#0F172A", abbr: "ER" },
    "elevenlabs": { domain: "elevenlabs.io", color: "#0F172A", abbr: "11" },
    "expressvpn": { domain: "expressvpn.com", svg: "vpn", color: "#DC2626", abbr: "EV" },
    "figma": { domain: "figma.com", color: "#0F172A", abbr: "Fg" },
    "framer": { domain: "framer.com", color: "#0F172A", abbr: "Fr" },
    "gamma": { domain: "gamma.app", color: "#1D4ED8", abbr: "Gm" },
    "gemini/api": { svg: "gemini", color: "#1D4ED8", abbr: "Ge" },
    "google ai pro": { svg: "gemini", color: "#2563EB", abbr: "GA" },
    "gpm login": { domain: "gpmloginapp.com", color: "#1D4ED8", abbr: "GP" },
    "grok": { domain: "grok.com", svg: "grok", color: "#0F172A", abbr: "Gk" },
    "grok/api": { domain: "x.ai", svg: "grok", color: "#0F172A", abbr: "Gk" },
    "higgsfield": { domain: "higgsfield.ai", color: "#15803D", abbr: "HF" },
    "hma vpn": { domain: "hidemyass.com", svg: "vpn", color: "#0284C7", abbr: "HM" },
    "ilovepdf": { domain: "ilovepdf.com", color: "#DC2626", abbr: "PF" },
    "jetbrain's": { domain: "jetbrains.com", color: "#0F172A", abbr: "JB" },
    "jetbrains": { domain: "jetbrains.com", color: "#0F172A", abbr: "JB" },
    "leonardo": { domain: "leonardo.ai", color: "#1E40AF", abbr: "Le" },
    "lovable": { domain: "lovable.dev", color: "#E11D48", abbr: "Lv" },
    "magic patterns": { domain: "magicpatterns.com", color: "#0F172A", abbr: "MP" },
    "meitu": { domain: "meitu.com", color: "#E11D48", abbr: "Mt" },
    "microsoft 365": { svg: "microsoft", color: "#0284C7", abbr: "M3" },
    "miro": { domain: "miro.com", color: "#CA8A04", abbr: "Mr" },
    "muse ai": { domain: "muse.ai", color: "#1D4ED8", abbr: "Mu" },
    "n8n": { domain: "n8n.io", color: "#EA580C", abbr: "n8" },
    "netflix": { domain: "netflix.com", svg: "netflix", color: "#DC2626", abbr: "Nf" },
    "nordvpn": { domain: "nordvpn.com", svg: "vpn", color: "#1D4ED8", abbr: "NV" },
    "notion": { domain: "notion.so", color: "#0F172A", abbr: "Nt" },
    "picsart": { domain: "picsart.com", color: "#DB2777", abbr: "PA" },
    "prime video": { domain: "primevideo.com", color: "#0284C7", abbr: "PV" },
    "proton": { domain: "proton.me", color: "#1D4ED8", abbr: "Pr" },
    "proxy services": { svg: "proxy", color: "#0369A1", abbr: "PX" },
    "quizlet": { domain: "quizlet.com", color: "#2563EB", abbr: "Qz" },
    "qwen/api": { domain: "qwen.ai", color: "#1D4ED8", abbr: "Qw" },
    "railway": { domain: "railway.app", color: "#0F172A", abbr: "Rw" },
    "reelshot": { domain: "reelshort.com", color: "#DC2626", abbr: "RS" },
    "replit": { domain: "replit.com", color: "#EA580C", abbr: "Rp" },
    "scribd": { domain: "scribd.com", color: "#0F766E", abbr: "Sc" },
    "spotify": { domain: "spotify.com", svg: "spotify", color: "#16A34A", abbr: "Sp" },
    "supabase": { domain: "supabase.com", color: "#059669", abbr: "Sb" },
    "supercut pro": { domain: "supercut.video", color: "#E11D48", abbr: "SC" },
    "surfshark": { domain: "surfshark.com", svg: "vpn", color: "#0D9488", abbr: "SS" },
    "video": { domain: "vidio.com", color: "#E11D48", abbr: "Vd" },
    "viu": { domain: "viu.com", color: "#CA8A04", abbr: "Vi" },
    "wink": { domain: "meitu.com", color: "#0F172A", abbr: "Wk" },
    "wispr flow": { domain: "wisprflow.ai", color: "#1D4ED8", abbr: "WF" },
    "youtube": { domain: "youtube.com", svg: "youtube", color: "#DC2626", abbr: "YT" },
    "zoom": { domain: "zoom.us", color: "#2563EB", abbr: "Zm" },
  };

  function getBrandMeta(categoryName) {
    const raw = String(categoryName || "Digital").trim();
    const key = raw.toLowerCase();
    if (BRAND_MAP[key]) {
      return BRAND_MAP[key];
    }

    for (const [k, meta] of Object.entries(BRAND_MAP)) {
      if (key.includes(k) || k.includes(key)) {
        return meta;
      }
    }

    const words = raw.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
    const abbr =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : raw.slice(0, 2).toUpperCase() || "DG";
    return { domain: "", color: "#1D4ED8", abbr };
  }

  function createFallbackNode(meta) {
    if (meta.svg && CUSTOM_SVGS[meta.svg]) {
      const span = document.createElement("span");
      span.className = "brand-app-svg";
      span.innerHTML = CUSTOM_SVGS[meta.svg];
      return span;
    }
    const fallback = document.createElement("span");
    fallback.className = "brand-app-fallback";
    fallback.style.backgroundColor = meta.color;
    fallback.textContent = meta.abbr;
    return fallback;
  }

  function createBrandIconEl(categoryName, sizeClass = "") {
    const meta = getBrandMeta(categoryName);
    const wrap = document.createElement("span");
    wrap.className = `brand-app-icon${sizeClass ? ` ${sizeClass}` : ""}`;
    wrap.setAttribute("aria-hidden", "true");

    // If pure custom SVG (no domain needed, e.g. Gemini, Microsoft, Proxy), render immediately
    if (meta.svg && !meta.domain) {
      wrap.appendChild(createFallbackNode(meta));
      return wrap;
    }

    if (meta.domain) {
      const img = document.createElement("img");
      img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(meta.domain)}&sz=128`;
      img.alt = "";
      img.width = 28;
      img.height = 28;
      img.loading = "lazy";
      img.decoding = "async";

      const useFallback = () => {
        if (!img.parentNode) return;
        img.remove();
        wrap.appendChild(createFallbackNode(meta));
      };

      img.addEventListener("error", useFallback);
      // Detect Google's default 16x16 blank globe icon and replace with crisp custom SVG/monogram
      img.addEventListener("load", () => {
        if (img.naturalWidth <= 16 && img.naturalHeight <= 16) {
          useFallback();
        }
      });

      wrap.appendChild(img);
    } else {
      wrap.appendChild(createFallbackNode(meta));
    }

    return wrap;
  }

  window.MustyxBrands = {
    getBrandMeta,
    createBrandIconEl,
  };
})();
