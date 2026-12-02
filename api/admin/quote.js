const {
  sendJson,
  readJsonBody,
  verifyAdmin,
  berrygrowRequest,
} = require("../_lib/berrygrow");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, {
      success: false,
      error_code: "METHOD_NOT_ALLOWED",
      error: "Gunakan metode POST.",
    });
  }

  if (!verifyAdmin(req, res)) return;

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

  const productId = String(body.product_id || "").trim();
  const quantity = Number.parseInt(String(body.quantity || "1"), 10);

  if (!/^p-[1-9]\d{0,11}$/.test(productId)) {
    return sendJson(res, 400, {
      success: false,
      error_code: "INVALID_PRODUCT_ID",
      error: "Format product_id tidak valid (contoh: p-123).",
    });
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return sendJson(res, 400, {
      success: false,
      error_code: "INVALID_QUANTITY",
      error: "Quantity harus bilangan bulat 1–99.",
    });
  }

  const result = await berrygrowRequest("/quote", {
    method: "POST",
    body: { product_id: productId, quantity },
  });

  return sendJson(res, result.status, result.data, {
    "Cache-Control": "no-store, private",
  });
};
