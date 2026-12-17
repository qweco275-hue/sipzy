const CART_KEY = "sipzy_active_cart";

const EMPTY_CART = {
  items: [],
  merchantId: null,
  merchantName: null,
};

const normalizeCart = (data) => {
  if (!data || !Array.isArray(data.items)) return { ...EMPTY_CART };

  const items = data.items.filter((item) =>
    item?.product?.id &&
    Number.isInteger(Number(item.quantity)) &&
    Number(item.quantity) > 0 &&
    Number(item.quantity) <= 99 &&
    Number.isFinite(Number(item.product.price)) &&
    Number(item.product.price) >= 0
  ).map((item) => ({
    ...item,
    quantity: Number(item.quantity),
    notes: String(item.notes || "").slice(0, 160),
  }));

  return {
    items,
    merchantId: items.length ? data.merchantId : null,
    merchantName: items.length ? data.merchantName : null,
  };
};

export const cartService = {
  getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? normalizeCart(JSON.parse(raw)) : { ...EMPTY_CART };
    } catch {
      localStorage.removeItem(CART_KEY);
      return { ...EMPTY_CART };
    }
  },

  saveCart(data) {
    const normalized = normalizeCart(data);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(normalized));
      return normalized;
    } catch (error) {
      console.error("Gagal menyimpan keranjang:", error);
      return null;
    }
  },

  addItem(product, merchantId, merchantName, quantity = 1, notes = "") {
    if (!product?.id || !merchantId || !merchantName) {
      return { success: false, error: "Data produk atau kedai tidak lengkap." };
    }

    const amount = Math.floor(Number(quantity));
    const price = Number(product.price);
    if (!Number.isFinite(amount) || amount < 1 || amount > 99) {
      return { success: false, error: "Jumlah produk harus antara 1 sampai 99." };
    }
    if (!Number.isFinite(price) || price < 0) {
      return { success: false, error: "Harga produk tidak valid." };
    }

    const current = this.getCart();
    if (current.merchantId && current.merchantId !== merchantId && current.items.length) {
      return {
        success: false,
        requiresReset: true,
        previousMerchant: current.merchantName,
      };
    }

    const index = current.items.findIndex((item) => item.product.id === product.id);
    const updatedItems = [...current.items];
    if (index >= 0) {
      const existing = updatedItems[index];
      const nextQuantity = existing.quantity + amount;
      if (nextQuantity > 99) {
        return { success: false, error: "Maksimal pembelian produk adalah 99 item." };
      }
      updatedItems[index] = {
        ...existing,
        product: { ...existing.product, ...product },
        quantity: nextQuantity,
        notes: String(notes || existing.notes || "").trim().slice(0, 160),
      };
    } else {
      updatedItems.push({
        product: { ...product, price },
        quantity: amount,
        merchantId,
        merchantName,
        notes: String(notes || "").trim().slice(0, 160),
      });
    }

    const saved = this.saveCart({ items: updatedItems, merchantId, merchantName });
    return saved
      ? { success: true }
      : { success: false, error: "Keranjang gagal disimpan." };
  },

  updateQuantity(productId, quantity) {
    const amount = Math.floor(Number(quantity));
    if (!Number.isFinite(amount)) return;
    if (amount <= 0) return this.removeItem(productId);
    if (amount > 99) return;

    const current = this.getCart();
    const updatedItems = current.items.map((item) =>
      item.product.id === productId ? { ...item, quantity: amount } : item
    );
    this.saveCart({ ...current, items: updatedItems });
  },

  updateNotes(productId, notes) {
    const current = this.getCart();
    const updatedItems = current.items.map((item) =>
      item.product.id === productId
        ? { ...item, notes: String(notes || "").trim().slice(0, 160) }
        : item
    );
    this.saveCart({ ...current, items: updatedItems });
  },

  removeItem(productId) {
    const current = this.getCart();
    const updatedItems = current.items.filter((item) => item.product.id !== productId);
    this.saveCart({
      items: updatedItems,
      merchantId: updatedItems.length ? current.merchantId : null,
      merchantName: updatedItems.length ? current.merchantName : null,
    });
  },

  clearCart() {
    localStorage.removeItem(CART_KEY);
  },
};
