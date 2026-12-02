const {
  computeSellingPrice,
  htmlToPlainText,
  sendJson,
  verifyAdmin,
  fetchAllProducts,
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

  const result = await fetchAllProducts();
  if (!result.ok) {
    return sendJson(res, result.status, result.data, { "Cache-Control": "no-store, private" });
  }

  const products = (result.data.products || [])
    .map((item) => {
      const modalPrice = Number.parseFloat(String(item.unit_price || "0")) || 0;
      const sellingPrice = computeSellingPrice(item.unit_price);
      const available = Boolean(item.available) && Number(item.stock || 0) > 0;

      return {
        id: String(item.id || ""),
        name: String(item.name || "").trim(),
        category: String(item.category || "Lainnya").trim() || "Lainnya",
        description: htmlToPlainText(item.description_html || ""),
        unit_price: String(item.unit_price || "0"),
        modal_price: Math.round(modalPrice),
        selling_price: sellingPrice,
        profit: Math.max(0, sellingPrice - Math.round(modalPrice)),
        stock: Number(item.stock || 0),
        available,
        minimum_quantity: Number(item.minimum_quantity || 1),
        maximum_quantity: Number(item.maximum_quantity || 10),
        input_fields: Array.isArray(item.input_fields) ? item.input_fields : [],
      };
    })
    .sort((a, b) => {
      if (a.available !== b.available) return a.available ? -1 : 1;
      return a.name.localeCompare(b.name, "id");
    });

  return sendJson(
    res,
    200,
    {
      success: true,
      total: products.length,
      available_count: products.filter((p) => p.available).length,
      products,
    },
    { "Cache-Control": "no-store, private" }
  );
};
