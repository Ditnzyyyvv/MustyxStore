const {
  getMarkupConfig,
  sendJson,
  verifyAdmin,
  berrygrowRequest,
} = require("../_lib/berrygrow");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, {
      success: false,
      error_code: "METHOD_NOT_ALLOWED",
      error: "Gunakan metode GET.",
    });
  }

  if (!verifyAdmin(req, res)) return;

  const [meRes, statsRes, ledgerRes] = await Promise.all([
    berrygrowRequest("/me"),
    berrygrowRequest("/stats"),
    berrygrowRequest("/ledger?limit=20"),
  ]);

  if (!meRes.ok) {
    return sendJson(res, meRes.status, meRes.data, { "Cache-Control": "no-store, private" });
  }

  return sendJson(
    res,
    200,
    {
      success: true,
      account: meRes.data,
      stats: statsRes.ok ? statsRes.data : null,
      ledger: ledgerRes.ok ? ledgerRes.data.entries || [] : [],
      markup: getMarkupConfig(),
      synced_at: new Date().toISOString(),
    },
    { "Cache-Control": "no-store, private" }
  );
};
