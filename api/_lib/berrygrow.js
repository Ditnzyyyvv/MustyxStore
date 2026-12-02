const crypto = require("crypto");

const BERRYGROW_BASE_URL = "https://shop.berrygrow.cloud/store/v1/reseller";

function getApiKey() {
  return (process.env.BERRYGROW_API_KEY || "").trim();
}

function getMarkupConfig() {
  const percent = Number.parseFloat(process.env.RESELLER_MARKUP_PERCENT ?? "15");
  const fixed = Number.parseFloat(process.env.RESELLER_MARKUP_FIXED ?? "0");
  const roundTo = Number.parseInt(process.env.RESELLER_ROUND_TO ?? "500", 10);
  return {
    percent: Number.isFinite(percent) && percent >= 0 ? percent : 15,
    fixed: Number.isFinite(fixed) && fixed >= 0 ? fixed : 0,
    roundTo: Number.isFinite(roundTo) && roundTo > 0 ? roundTo : 500,
  };
}

function computeSellingPrice(unitPriceStr) {
  const modal = Number.parseFloat(String(unitPriceStr || "0"));
  if (!Number.isFinite(modal) || modal <= 0) return 0;

  const { percent, fixed, roundTo } = getMarkupConfig();
  const raw = modal * (1 + percent / 100) + fixed;
  return Math.ceil(raw / roundTo) * roundTo;
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function htmlToPlainText(html) {
  if (!html) return "";
  let text = String(html);
  // Preserve line breaks for block tags
  text = text.replace(/<\s*br\s*\/?>/gi, "\n");
  text = text.replace(/<\/\s*(p|div|li|blockquote|h[1-6])\s*>/gi, "\n");
  // Strip all HTML & Telegram custom emoji tags safely
  text = text.replace(/<[^>]+>/g, "");
  text = decodeHtmlEntities(text);
  // Normalize excessive blank lines
  text = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return text;
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === "object") {
      resolve(req.body);
      return;
    }
    if (typeof req.body === "string") {
      try {
        resolve(req.body ? JSON.parse(req.body) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
      return;
    }

    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 256) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function verifyAdmin(req, res) {
  const configured = (process.env.ADMIN_PASSWORD || "").trim();
  if (!configured) {
    sendJson(
      res,
      503,
      {
        success: false,
        error_code: "ADMIN_NOT_CONFIGURED",
        error: "ADMIN_PASSWORD belum diatur di Environment Variables server.",
      },
      { "Cache-Control": "no-store, private" }
    );
    return false;
  }

  const provided = String(req.headers["x-admin-password"] || "").trim();
  if (!provided) {
    sendJson(
      res,
      401,
      {
        success: false,
        error_code: "UNAUTHORIZED",
        error: "Masukkan password admin terlebih dahulu.",
      },
      { "Cache-Control": "no-store, private" }
    );
    return false;
  }

  const a = Buffer.from(configured, "utf8");
  const b = Buffer.from(provided, "utf8");
  const isMatch = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!isMatch) {
    sendJson(
      res,
      401,
      {
        success: false,
        error_code: "INVALID_ADMIN_PASSWORD",
        error: "Password admin salah.",
      },
      { "Cache-Control": "no-store, private" }
    );
    return false;
  }

  return true;
}

async function berrygrowRequest(path, options = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      data: {
        success: false,
        error_code: "API_KEY_MISSING",
        error: "BERRYGROW_API_KEY belum diatur di Environment Variables Vercel / .env.local.",
      },
    };
  }

  const url = `${BERRYGROW_BASE_URL}${path}`;
  const headers = {
    "X-API-Key": apiKey,
    Accept: "application/json",
    ...(options.headers || {}),
  };

  const fetchOpts = {
    method: options.method || "GET",
    headers,
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    fetchOpts.body = JSON.stringify(options.body);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 15000);
  fetchOpts.signal = controller.signal;

  try {
    const response = await fetch(url, fetchOpts);
    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { success: false, error_code: "UPSTREAM_PARSE_ERROR", error: text.slice(0, 300) };
    }
    return { ok: response.ok, status: response.status, data };
  } catch (err) {
    const isTimeout = err && err.name === "AbortError";
    return {
      ok: false,
      status: isTimeout ? 504 : 502,
      data: {
        success: false,
        error_code: isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_NETWORK_ERROR",
        error: isTimeout
          ? "Koneksi ke server BerryGrow timeout. Ulangi dengan referensi yang sama bila sedang membuat pesanan."
          : "Gagal terhubung ke server BerryGrow.",
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchAllProducts() {
  const all = [];
  let offset = 0;
  const limit = 200;
  let total = 0;

  for (let page = 0; page < 10; page += 1) {
    const result = await berrygrowRequest(`/products?limit=${limit}&offset=${offset}`);
    if (!result.ok || !result.data || !result.data.success) {
      return result;
    }

    const batch = Array.isArray(result.data.products) ? result.data.products : [];
    total = Number.isFinite(result.data.total) ? result.data.total : batch.length;
    all.push(...batch);

    if (batch.length < limit || all.length >= total) {
      break;
    }
    offset += limit;
  }

  return {
    ok: true,
    status: 200,
    data: {
      success: true,
      currency: "IDR",
      total: all.length,
      products: all,
    },
  };
}

module.exports = {
  BERRYGROW_BASE_URL,
  getMarkupConfig,
  computeSellingPrice,
  htmlToPlainText,
  sendJson,
  readJsonBody,
  verifyAdmin,
  berrygrowRequest,
  fetchAllProducts,
};
