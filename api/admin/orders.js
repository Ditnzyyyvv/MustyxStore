const {
  sendJson,
  readJsonBody,
  verifyAdmin,
  berrygrowRequest,
} = require("../_lib/berrygrow");

module.exports = async function handler(req, res) {
  if (!verifyAdmin(req, res)) return;

  const urlObj = new URL(req.url, "http://localhost");

  // GET /api/admin/orders — list orders, get detail (?number=...), or lookup (?reference=...)
  if (req.method === "GET") {
    const number = (urlObj.searchParams.get("number") || "").trim();
    const reference = (urlObj.searchParams.get("reference") || "").trim();

    if (number) {
      if (!/^[A-Za-z0-9_-]{3,80}$/.test(number)) {
        return sendJson(res, 400, {
          success: false,
          error_code: "INVALID_ORDER_NUMBER",
          error: "Format nomor pesanan tidak valid.",
        });
      }
      const result = await berrygrowRequest(`/orders/${encodeURIComponent(number)}`);
      return sendJson(res, result.status, result.data, {
        "Cache-Control": "no-store, private",
      });
    }

    if (reference) {
      const result = await berrygrowRequest(
        `/orders/lookup?customer_reference=${encodeURIComponent(reference)}`
      );
      return sendJson(res, result.status, result.data, {
        "Cache-Control": "no-store, private",
      });
    }

    const limit = Math.min(100, Math.max(1, Number.parseInt(urlObj.searchParams.get("limit") || "30", 10) || 30));
    const before = (urlObj.searchParams.get("before") || "").trim();
    const qs = before
      ? `?limit=${limit}&before=${encodeURIComponent(before)}`
      : `?limit=${limit}`;

    const result = await berrygrowRequest(`/orders${qs}`);
    return sendJson(res, result.status, result.data, {
      "Cache-Control": "no-store, private",
    });
  }

  // POST /api/admin/orders — create purchase using reseller wallet balance
  if (req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, {
        success: false,
        error_code: "INVALID_JSON",
        error: err.message || "Body JSON tidak valid.",
      });
    }

    const idempotencyKey = String(
      req.headers["idempotency-key"] || body.idempotency_key || ""
    ).trim();

    if (!/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,99}$/.test(idempotencyKey)) {
      return sendJson(res, 400, {
        success: false,
        error_code: "MISSING_IDEMPOTENCY_KEY",
        error: "Idempotency-Key wajib diisi (huruf/angka, maksimal 100 karakter).",
      });
    }

    const productId = String(body.product_id || "").trim();
    const quantity = Number.parseInt(String(body.quantity || "1"), 10);
    const expectedUnitPrice = String(body.expected_unit_price ?? "").trim();
    const customerReference = String(body.customer_reference || idempotencyKey).trim().slice(0, 100);
    const productInput =
      body.product_input && typeof body.product_input === "object" && !Array.isArray(body.product_input)
        ? body.product_input
        : {};

    if (!/^p-[1-9]\d{0,11}$/.test(productId)) {
      return sendJson(res, 400, {
        success: false,
        error_code: "INVALID_PRODUCT_ID",
        error: "Format product_id tidak valid.",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return sendJson(res, 400, {
        success: false,
        error_code: "INVALID_QUANTITY",
        error: "Quantity harus bilangan bulat 1–99.",
      });
    }

    if (!expectedUnitPrice) {
      return sendJson(res, 400, {
        success: false,
        error_code: "MISSING_EXPECTED_PRICE",
        error: "expected_unit_price wajib diisi sesuai hasil /quote.",
      });
    }

    const result = await berrygrowRequest("/orders", {
      method: "POST",
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
      body: {
        product_id: productId,
        quantity,
        expected_unit_price: expectedUnitPrice,
        customer_reference: customerReference,
        product_input: productInput,
      },
      timeoutMs: 30000,
    });

    return sendJson(res, result.status, result.data, {
      "Cache-Control": "no-store, private",
    });
  }

  return sendJson(res, 405, {
    success: false,
    error_code: "METHOD_NOT_ALLOWED",
    error: "Gunakan metode GET atau POST.",
  });
};
