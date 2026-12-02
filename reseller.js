(() => {
  const SESSION_KEY = "mustyx_admin_pw";

  let adminPassword = sessionStorage.getItem(SESSION_KEY) || "";
  let catalogProducts = [];
  let catalogCategories = [];
  let activeCategory = "ALL";
  let showAllApps = false;
  let selectedProductId = "";
  let activeQuote = null;
  let lastDeliveredText = "";

  // DOM
  const loginView = document.getElementById("adminLoginView");
  const dashboardView = document.getElementById("adminDashboardView");
  const loginForm = document.getElementById("adminLoginForm");
  const passwordInput = document.getElementById("adminPasswordInput");
  const loginError = document.getElementById("adminLoginError");
  const logoutBtn = document.getElementById("adminLogoutBtn");
  const refreshBtn = document.getElementById("adminRefreshBtn");

  const accountMeta = document.getElementById("adminAccountMeta");
  const statBalance = document.getElementById("statBalance");
  const statPaidOrders = document.getElementById("statPaidOrders");
  const statPaidTotal = document.getElementById("statPaidTotal");
  const statMarkup = document.getElementById("statMarkup");

  const productSearch = document.getElementById("adminProductSearch");
  const readyOnlyToggle = document.getElementById("adminReadyOnly");
  const appGrid = document.getElementById("adminAppGrid");
  const appCountLabel = document.getElementById("adminAppCountLabel");
  const appsToggleBtn = document.getElementById("adminAppsToggleBtn");
  const productGrid = document.getElementById("adminProductGrid");

  const orderPanel = document.getElementById("adminOrderPanel");
  const selectedProductIdInput = document.getElementById("adminSelectedProductId");
  const selectedIconSlot = document.getElementById("adminSelectedIconSlot");
  const selectedNameEl = document.getElementById("adminSelectedName");
  const selectedMetaEl = document.getElementById("adminSelectedMeta");

  const qtyInput = document.getElementById("adminQtyInput");
  const refInput = document.getElementById("adminRefInput");
  const dynamicInputsWrap = document.getElementById("adminDynamicInputs");
  const checkQuoteBtn = document.getElementById("checkQuoteBtn");
  const submitOrderBtn = document.getElementById("submitOrderBtn");
  const fulfillForm = document.getElementById("fulfillOrderForm");

  const orderActionError = document.getElementById("orderActionError");
  const quoteResultBox = document.getElementById("quoteResultBox");
  const quoteSummaryText = document.getElementById("quoteSummaryText");
  const quoteBalanceStatus = document.getElementById("quoteBalanceStatus");

  const orderResultBox = document.getElementById("orderResultBox");
  const orderResultTitle = document.getElementById("orderResultTitle");
  const orderResultMeta = document.getElementById("orderResultMeta");
  const orderResultContent = document.getElementById("orderResultContent");
  const copyDeliveredBtn = document.getElementById("copyDeliveredBtn");

  const lookupForm = document.getElementById("lookupOrderForm");
  const lookupInput = document.getElementById("lookupOrderInput");
  const ordersList = document.getElementById("adminOrdersList");
  const ledgerList = document.getElementById("adminLedgerList");

  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  let toastTimer = null;

  function showToast(msg) {
    if (!toast || !toastText) return;
    toastText.textContent = msg;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  function formatIdr(value) {
    const num = Math.round(Number.parseFloat(String(value || "0")) || 0);
    return `Rp ${num.toLocaleString("id-ID")}`;
  }

  function generateReference() {
    const now = new Date();
    const stamp = now.toISOString().replace(/[-:TZ.]/g, "").slice(2, 14);
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `mustyx-${stamp}-${rand}`;
  }

  async function adminFetch(path, options = {}) {
    const headers = {
      Accept: "application/json",
      "X-Admin-Password": adminPassword,
      ...(options.headers || {}),
    };
    const fetchOpts = { method: options.method || "GET", headers };
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      fetchOpts.body = JSON.stringify(options.body);
    }

    const res = await fetch(path, fetchOpts);
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      logout(data.error || "Sesi admin tidak valid.");
      throw new Error(data.error || "Unauthorized");
    }
    if (!res.ok || !data.success) {
      throw new Error(data.error || `Gagal memproses permintaan (${res.status})`);
    }
    return data;
  }

  function logout(message) {
    adminPassword = "";
    sessionStorage.removeItem(SESSION_KEY);
    if (dashboardView) dashboardView.hidden = true;
    if (loginView) loginView.hidden = false;
    if (logoutBtn) logoutBtn.hidden = true;
    if (message && loginError) {
      loginError.textContent = message;
      loginError.hidden = false;
    }
  }

  function showOrderResult(order) {
    if (!order || !orderResultBox) return;
    orderResultBox.hidden = false;
    if (orderResultTitle) {
      orderResultTitle.textContent = `Order ${order.number} (${order.status || "-"})`;
    }
    if (orderResultMeta) {
      orderResultMeta.textContent = `${order.product_name} ×${order.quantity} · Total ${formatIdr(order.total)} · Ref: ${order.customer_reference || "-"}`;
    }
    const items = Array.isArray(order.items) ? order.items : [];
    const contentText = items.length
      ? items.map((it, idx) => (items.length > 1 ? `--- Item ${idx + 1} ---\n${it.content}` : it.content)).join("\n\n")
      : `Status pengiriman: ${order.delivery_status || order.status}. Klik "Cek Detail Order" beberapa detik lagi bila masih processing.`;
    lastDeliveredText = contentText;
    if (orderResultContent) orderResultContent.textContent = contentText;
  }

  function renderDynamicInputs(product) {
    if (!dynamicInputsWrap) return;
    dynamicInputsWrap.innerHTML = "";
    const fields = product && Array.isArray(product.input_fields) ? product.input_fields : [];
    fields.forEach((field) => {
      const name = typeof field === "string" ? field : field.name || field.key || "";
      if (!name) return;
      const labelText = (typeof field === "object" && (field.label || field.title)) || name;
      const div = document.createElement("div");
      div.className = "admin-field";
      const lbl = document.createElement("label");
      lbl.textContent = `Input Produk: ${labelText}`;
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "admin-input";
      inp.dataset.productInputKey = name;
      inp.placeholder = (typeof field === "object" && field.placeholder) || `Masukkan ${name}`;
      if (typeof field === "object" && field.required) inp.required = true;
      div.append(lbl, inp);
      dynamicInputsWrap.appendChild(div);
    });
  }

  function selectProduct(product, scrollToOrder = false) {
    if (!product) return;
    selectedProductId = product.id;
    activeQuote = null;
    if (selectedProductIdInput) selectedProductIdInput.value = product.id;
    if (submitOrderBtn) submitOrderBtn.disabled = true;
    if (checkQuoteBtn) checkQuoteBtn.disabled = false;
    if (quoteResultBox) quoteResultBox.hidden = true;
    if (orderActionError) orderActionError.hidden = true;

    if (selectedIconSlot) {
      selectedIconSlot.innerHTML = "";
      if (window.MustyxBrands) {
        selectedIconSlot.appendChild(window.MustyxBrands.createBrandIconEl(product.category, "is-lg-icon"));
      }
    }
    if (selectedNameEl) {
      selectedNameEl.textContent = `${product.name} (${product.id})`;
    }
    if (selectedMetaEl) {
      selectedMetaEl.textContent = `${product.category} · Modal ${formatIdr(product.modal_price)} · Jual ${formatIdr(product.selling_price)} · Untung +${formatIdr(product.profit)} · Stok ${product.stock}`;
    }

    renderDynamicInputs(product);
    renderAdminProductGrid();

    if (scrollToOrder && orderPanel) {
      orderPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function buildCategories() {
    const map = new Map();
    catalogProducts.forEach((p) => {
      const cat = p.category || "Lainnya";
      const entry = map.get(cat) || { name: cat, total: 0, available: 0 };
      entry.total += 1;
      if (p.available) entry.available += 1;
      map.set(cat, entry);
    });
    catalogCategories = Array.from(map.values()).sort((a, b) => {
      if ((b.available > 0) !== (a.available > 0)) return b.available > 0 ? 1 : -1;
      if (b.available !== a.available) return b.available - a.available;
      return a.name.localeCompare(b.name, "id");
    });
  }

  function renderAdminAppGrid() {
    if (!appGrid) return;
    const readyOnly = readyOnlyToggle ? readyOnlyToggle.checked : true;
    const list = readyOnly
      ? catalogCategories.filter((c) => c.available > 0)
      : catalogCategories;

    if (appCountLabel) {
      appCountLabel.textContent = `Daftar Aplikasi (${list.length} kategori)`;
    }

    appGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    // "Semua" tile
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `app-tile is-all${activeCategory === "ALL" ? " is-active" : ""}`;
    allBtn.innerHTML = `<span class="brand-app-icon is-all-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span><span class="app-tile-name">Semua</span>`;
    allBtn.addEventListener("click", () => {
      activeCategory = "ALL";
      renderAdminAppGrid();
      renderAdminProductGrid();
    });
    fragment.appendChild(allBtn);

    const limit = showAllApps ? list.length : 18;
    list.slice(0, limit).forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isReady = cat.available > 0;
      btn.className = `app-tile${isReady ? " is-ready" : " is-empty"}${activeCategory === cat.name ? " is-active" : ""}`;

      if (window.MustyxBrands) {
        btn.appendChild(window.MustyxBrands.createBrandIconEl(cat.name));
      }

      const nameSpan = document.createElement("span");
      nameSpan.className = "app-tile-name";
      nameSpan.textContent = cat.name;

      const countSpan = document.createElement("span");
      countSpan.className = `app-tile-count tabular${isReady ? " is-ready" : ""}`;
      countSpan.textContent = String(cat.available);

      btn.append(nameSpan, countSpan);
      btn.addEventListener("click", () => {
        activeCategory = cat.name;
        renderAdminAppGrid();
        renderAdminProductGrid();
      });

      fragment.appendChild(btn);
    });

    appGrid.appendChild(fragment);

    if (appsToggleBtn) {
      if (list.length > 18) {
        appsToggleBtn.hidden = false;
        appsToggleBtn.textContent = showAllApps
          ? "Ringkas daftar aplikasi"
          : `Lihat semua aplikasi (${list.length})`;
      } else {
        appsToggleBtn.hidden = true;
      }
    }
  }

  function renderAdminProductGrid() {
    if (!productGrid) return;
    const q = (productSearch ? productSearch.value : "").trim().toLowerCase();
    const readyOnly = readyOnlyToggle ? readyOnlyToggle.checked : true;

    const filtered = catalogProducts.filter((p) => {
      if (readyOnly && !p.available) return false;
      if (activeCategory !== "ALL" && p.category !== activeCategory) return false;
      if (q && !`${p.name} ${p.category} ${p.id}`.toLowerCase().includes(q)) return false;
      return true;
    });

    productGrid.innerHTML = "";

    if (filtered.length === 0) {
      productGrid.innerHTML =
        '<p class="admin-panel-sub">Tidak ada produk yang cocok. Coba pilih aplikasi lain atau matikan filter Ready saja.</p>';
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.slice(0, 48).forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `admin-prod-card${p.id === selectedProductId ? " is-selected" : ""}${p.available ? "" : " is-out"}`;

      const head = document.createElement("div");
      head.className = "admin-prod-head";

      const brandWrap = document.createElement("div");
      brandWrap.className = "catalog-brand-group";
      if (window.MustyxBrands) {
        brandWrap.appendChild(window.MustyxBrands.createBrandIconEl(p.category, "is-card-icon"));
      }
      const catTag = document.createElement("span");
      catTag.className = "catalog-cat-pill";
      catTag.textContent = `${p.category} · ${p.id}`;
      brandWrap.appendChild(catTag);

      const stockPill = document.createElement("span");
      stockPill.className = `catalog-stock-pill${p.available ? " is-ready" : " is-empty"} tabular`;
      stockPill.textContent = p.available ? `Stok ${p.stock}` : "Habis";

      head.append(brandWrap, stockPill);

      const title = document.createElement("strong");
      title.className = "admin-prod-title";
      title.textContent = p.name;

      const prices = document.createElement("div");
      prices.className = "admin-prod-prices tabular";
      prices.innerHTML = `<span>Modal <b>${formatIdr(p.modal_price)}</b></span><span>Jual <b class="is-blue-txt">${formatIdr(p.selling_price)}</b></span><span class="is-profit-txt">+${formatIdr(p.profit)}</span>`;

      btn.append(head, title, prices);
      btn.addEventListener("click", () => selectProduct(p, true));
      fragment.appendChild(btn);
    });

    productGrid.appendChild(fragment);
  }

  async function loadDashboard() {
    try {
      const [overview, catalog, ordersRes] = await Promise.all([
        adminFetch("/api/admin/overview"),
        adminFetch("/api/admin/catalog"),
        adminFetch("/api/admin/orders?limit=15"),
      ]);

      const acc = overview.account || {};
      const stats = overview.stats || {};
      const markup = overview.markup || { percent: 15, fixed: 0 };

      if (accountMeta) {
        accountMeta.textContent = `Akun: ${acc.name || "-"} (Kode #${acc.customer_code || "-"}) · Key: ${acc.key_prefix || "-"}`;
      }
      if (statBalance) statBalance.textContent = formatIdr(acc.balance);
      if (statPaidOrders) statPaidOrders.textContent = String(stats.paid_orders ?? 0);
      if (statPaidTotal) statPaidTotal.textContent = formatIdr(stats.paid_total ?? 0);
      if (statMarkup) {
        statMarkup.textContent = markup.fixed > 0 ? `+${markup.percent}% + ${formatIdr(markup.fixed)}` : `+${markup.percent}%`;
      }

      catalogProducts = Array.isArray(catalog.products) ? catalog.products : [];
      buildCategories();
      renderAdminAppGrid();

      const currentProduct =
        catalogProducts.find((p) => p.id === selectedProductId) ||
        catalogProducts.find((p) => p.available) ||
        catalogProducts[0];
      if (currentProduct) {
        selectProduct(currentProduct, false);
      } else {
        renderAdminProductGrid();
      }

      if (refInput && !refInput.value) refInput.value = generateReference();

      // Render Orders
      if (ordersList) {
        const orders = Array.isArray(ordersRes.orders) ? ordersRes.orders : [];
        ordersList.innerHTML = "";
        if (orders.length === 0) {
          ordersList.innerHTML = '<p class="admin-panel-sub">Belum ada pesanan API.</p>';
        } else {
          orders.forEach((ord) => {
            const row = document.createElement("div");
            row.className = "admin-list-item";

            const info = document.createElement("div");
            const strong = document.createElement("strong");
            strong.textContent = `${ord.number} · ${ord.product_name}`;
            const sub = document.createElement("span");
            sub.textContent = `Qty ${ord.quantity} · ${formatIdr(ord.total)} · Status: ${ord.status}`;
            info.append(strong, sub);

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-outline btn-sm";
            btn.textContent = "Detail";
            btn.addEventListener("click", async () => {
              try {
                const detail = await adminFetch(`/api/admin/orders?number=${encodeURIComponent(ord.number)}`);
                if (detail.order) {
                  showOrderResult(detail.order);
                  showToast(`Detail ${ord.number} dimuat.`);
                }
              } catch (err) {
                showToast(err.message);
              }
            });

            row.append(info, btn);
            ordersList.appendChild(row);
          });
        }
      }

      // Render Ledger
      if (ledgerList) {
        const entries = Array.isArray(overview.ledger) ? overview.ledger : [];
        ledgerList.innerHTML = "";
        if (entries.length === 0) {
          ledgerList.innerHTML = '<p class="admin-panel-sub">Belum ada riwayat mutasi saldo.</p>';
        } else {
          entries.slice(0, 12).forEach((entry) => {
            const row = document.createElement("div");
            row.className = "admin-list-item";
            const info = document.createElement("div");
            const strong = document.createElement("strong");
            strong.textContent = entry.reason || "Mutasi Saldo";
            const sub = document.createElement("span");
            sub.textContent = entry.created_at ? new Date(entry.created_at).toLocaleString("id-ID") : "";
            info.append(strong, sub);

            const amount = document.createElement("strong");
            amount.className = "tabular";
            amount.textContent = formatIdr(entry.amount);

            row.append(info, amount);
            ledgerList.appendChild(row);
          });
        }
      }

      if (loginView) loginView.hidden = true;
      if (dashboardView) dashboardView.hidden = false;
      if (logoutBtn) logoutBtn.hidden = false;
      if (loginError) loginError.hidden = true;
    } catch (err) {
      if (loginError && loginView && !loginView.hidden) {
        loginError.textContent = err.message;
        loginError.hidden = false;
      } else {
        showToast(err.message);
      }
    }
  }

  // Login Handler
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      adminPassword = (passwordInput ? passwordInput.value : "").trim();
      if (!adminPassword) return;
      sessionStorage.setItem(SESSION_KEY, adminPassword);
      await loadDashboard();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => logout());
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      await loadDashboard();
      showToast("Data reseller diperbarui.");
    });
  }

  if (productSearch) {
    productSearch.addEventListener("input", renderAdminProductGrid);
  }

  if (readyOnlyToggle) {
    readyOnlyToggle.addEventListener("change", () => {
      renderAdminAppGrid();
      renderAdminProductGrid();
    });
  }

  if (appsToggleBtn) {
    appsToggleBtn.addEventListener("click", () => {
      showAllApps = !showAllApps;
      renderAdminAppGrid();
    });
  }

  // Step 1: Check Quote
  if (checkQuoteBtn) {
    checkQuoteBtn.addEventListener("click", async () => {
      if (orderActionError) orderActionError.hidden = true;
      const productId = selectedProductId;
      const quantity = Number.parseInt(qtyInput ? qtyInput.value : "1", 10) || 1;
      if (!productId) {
        showToast("Pilih produk terlebih dahulu.");
        return;
      }

      checkQuoteBtn.disabled = true;
      try {
        const res = await adminFetch("/api/admin/quote", {
          method: "POST",
          body: { product_id: productId, quantity },
        });
        activeQuote = res.quote;
        if (quoteResultBox) quoteResultBox.hidden = false;
        if (quoteSummaryText) {
          quoteSummaryText.textContent = `Harga Modal: ${formatIdr(activeQuote.unit_price)} × ${activeQuote.quantity} = ${formatIdr(activeQuote.total)} · Stok tersedia: ${activeQuote.stock ?? "-"}`;
        }
        const canBuy = activeQuote.sufficient_balance !== false && activeQuote.available !== false;
        if (quoteBalanceStatus) {
          quoteBalanceStatus.textContent = canBuy
            ? "Saldo & stok mencukupi. Siap diproses."
            : "Saldo BerryGrow tidak mencukupi atau stok habis. Isi saldo terlebih dahulu di BerryGrowID.";
        }
        if (submitOrderBtn) submitOrderBtn.disabled = !canBuy;
      } catch (err) {
        activeQuote = null;
        if (submitOrderBtn) submitOrderBtn.disabled = true;
        if (orderActionError) {
          orderActionError.textContent = err.message;
          orderActionError.hidden = false;
        }
      } finally {
        checkQuoteBtn.disabled = false;
      }
    });
  }

  // Step 2: Submit Purchase Order
  if (fulfillForm) {
    fulfillForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!activeQuote || !selectedProductId) {
        showToast("Cek quote terlebih dahulu sebelum membeli.");
        return;
      }
      if (orderActionError) orderActionError.hidden = true;

      const quantity = Number.parseInt(qtyInput ? qtyInput.value : "1", 10) || 1;
      const reference = (refInput ? refInput.value : "").trim() || generateReference();

      const productInput = {};
      if (dynamicInputsWrap) {
        dynamicInputsWrap.querySelectorAll("[data-product-input-key]").forEach((el) => {
          const k = el.dataset.productInputKey;
          const v = el.value.trim();
          if (k && v) productInput[k] = v;
        });
      }

      if (submitOrderBtn) submitOrderBtn.disabled = true;
      try {
        const res = await adminFetch("/api/admin/orders", {
          method: "POST",
          headers: { "Idempotency-Key": reference },
          body: {
            product_id: selectedProductId,
            quantity,
            expected_unit_price: activeQuote.unit_price,
            customer_reference: reference,
            product_input: productInput,
          },
        });
        if (res.order) {
          showOrderResult(res.order);
          showToast(`Pesanan ${res.order.number} berhasil diproses!`);
          if (refInput) refInput.value = generateReference();
          activeQuote = null;
          await loadDashboard();
        }
      } catch (err) {
        if (orderActionError) {
          orderActionError.textContent = `${err.message} (Referensi ${reference} dipertahankan agar aman bila ingin mencoba ulang).`;
          orderActionError.hidden = false;
        }
        if (submitOrderBtn) submitOrderBtn.disabled = false;
      }
    });
  }

  // Lookup Order by Number or Reference
  if (lookupForm) {
    lookupForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const q = (lookupInput ? lookupInput.value : "").trim();
      if (!q) return;
      try {
        const isOrderNum = /^Berry-/i.test(q);
        const param = isOrderNum ? `number=${encodeURIComponent(q)}` : `reference=${encodeURIComponent(q)}`;
        const res = await adminFetch(`/api/admin/orders?${param}`);
        if (res.order) {
          showOrderResult(res.order);
          showToast(`Pesanan ${res.order.number} ditemukan.`);
        }
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  // Copy Delivered Account Data
  if (copyDeliveredBtn) {
    copyDeliveredBtn.addEventListener("click", async () => {
      if (!lastDeliveredText) return;
      try {
        await navigator.clipboard.writeText(lastDeliveredText);
        showToast("Data produk berhasil disalin! Siap kirim ke pembeli.");
      } catch {
        showToast("Silakan blok dan salin teks pada kotak hasil.");
      }
    });
  }

  // Auto-load if already authenticated in session
  if (adminPassword) {
    loadDashboard();
  }
})();
