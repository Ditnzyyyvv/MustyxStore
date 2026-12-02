const {
  computeSellingPrice,
  htmlToPlainText,
  sendJson,
  fetchAllProducts,
} = require("./_lib/berrygrow");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, {
      success: false,
      error_code: "METHOD_NOT_ALLOWED",
      error: "Gunakan metode GET.",
    });
  }

  const result = await fetchAllProducts();
  if (!result.ok) {
    return sendJson(res, result.status, result.data, {
      "Cache-Control": "no-store",
    });
  }

  const rawProducts = result.data.products || [];
  const categoryCounts = new Map();

  // Sanitize & apply reseller markup; NEVER expose raw modal price or API key publicly
  const publicProducts = rawProducts
    .map((item) => {
      const category = String(item.category || "Lainnya").trim() || "Lainnya";
      const sellingPrice = computeSellingPrice(item.unit_price);
      const description = htmlToPlainText(item.description_html || "");
      const available = Boolean(item.available) && Number(item.stock || 0) > 0;

      const prev = categoryCounts.get(category) || { total: 0, available: 0 };
      prev.total += 1;
      if (available) prev.available += 1;
      categoryCounts.set(category, prev);

      return {
        id: String(item.id || ""),
        name: String(item.name || "").trim(),
        category,
        description,
        price: sellingPrice,
        currency: "IDR",
        stock: Number(item.stock || 0),
        available,
        minimum_quantity: Number(item.minimum_quantity || 1),
        maximum_quantity: Number(item.maximum_quantity || 10),
        input_fields: Array.isArray(item.input_fields) ? item.input_fields : [],
      };
    })
    .sort((a, b) => {
      if (a.available !== b.available) return a.available ? -1 : 1;
      if (a.category !== b.category) return a.category.localeCompare(b.category, "id");
      return a.price - b.price;
    });

  const categories = Array.from(categoryCounts.entries())
    .map(([name, counts]) => ({
      name,
      total: counts.total,
      available: counts.available,
    }))
    .sort((a, b) => {
      if (b.available !== a.available) return b.available - a.available;
      return a.name.localeCompare(b.name, "id");
    });

  const availableCount = publicProducts.filter((p) => p.available).length;

  return sendJson(
    res,
    200,
    {
      success: true,
      currency: "IDR",
      total: publicProducts.length,
      available_count: availableCount,
      categories,
      products: publicProducts,
      synced_at: new Date().toISOString(),
    },
    {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    }
  );
};
