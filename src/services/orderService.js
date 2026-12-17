const ORDERS_KEY = "sipzy_user_orders";

const readAllOrders = () => {
  try {
    const value = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    localStorage.removeItem(ORDERS_KEY);
    return [];
  }
};

export const orderService = {
  getAllOrders() {
    return readAllOrders();
  },

  getOrders(userId) {
    if (!userId) return [];
    return readAllOrders()
      .filter((order) => order.userId === userId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  getOrderById(id, userId) {
    if (!userId) return undefined;
    return this.getOrders(userId).find((order) => order.id === id);
  },

  createOrder(params) {
    if (!params?.userId) throw new Error("Silakan login sebelum membuat pesanan.");
    if (!Array.isArray(params.items) || params.items.length === 0) {
      throw new Error("Keranjang masih kosong.");
    }
    if (!params.merchantId || !params.merchantName) {
      throw new Error("Informasi coffee shop tidak ditemukan.");
    }

    const items = params.items.map((item) => {
      const quantity = Number(item?.quantity);
      const price = Number(item?.product?.price);
      if (!item?.product?.id || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        throw new Error("Data jumlah produk tidak valid. Periksa kembali keranjang.");
      }
      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Harga produk tidak valid. Silakan perbarui keranjang.");
      }
      return { ...item, quantity, product: { ...item.product, price } };
    });

    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const requestedDiscount = Math.max(0, Number(params.discount) || 0);
    const discount = Math.min(subtotal, requestedDiscount);
    const totalPayment = Math.max(0, subtotal - discount);

    const newOrder = {
      ...params,
      id: `SIP-ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      items,
      subtotal,
      discount,
      totalPayment,
      pointsEarned: Math.floor(totalPayment / 10000),
      status: "Sedang Diproses",
      paymentStatus: "Simulasi",
      createdAt: Date.now(),
      date: new Date().toLocaleString("id-ID"),
    };

    localStorage.setItem(ORDERS_KEY, JSON.stringify([newOrder, ...readAllOrders()]));
    return newOrder;
  },

  updateOrderStatus(orderId, status, userId) {
    if (!userId) return [];
    const updated = readAllOrders().map((order) =>
      order.id === orderId && order.userId === userId ? { ...order, status } : order
    );
    localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
    return this.getOrders(userId);
  },
};
