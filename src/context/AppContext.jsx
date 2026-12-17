import { createContext, useContext, useState, useEffect } from "react";
import { cartService } from "../services/cartService";
import { orderService } from "../services/orderService";
import { loyaltyService } from "../services/loyaltyService";
import { merchantService } from "../services/merchantService";
import { authService } from "../services/authService";
import { useAuth } from "./AuthContext";

const AppContext = createContext(undefined);

export const AppProvider = ({ children }) => {
  const { user, refreshUser } = useAuth();
  const userId = user?.id || null;

  const [cart, setCart] = useState(() => cartService.getCart());
  const [favorites, setFavorites] = useState(() => merchantService.getFavorites());
  const [orders, setOrders] = useState(() => orderService.getOrders(userId));
  const [transactions, setTransactions] = useState(() => loyaltyService.getTransactions(userId));
  const [redemptions, setRedemptions] = useState(() => loyaltyService.getRedemptions(userId));
  const [claimedPromos, setClaimedPromos] = useState(() => loyaltyService.getClaimedPromos(userId));
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    setOrders(orderService.getOrders(userId));
    setTransactions(loyaltyService.getTransactions(userId));
    setRedemptions(loyaltyService.getRedemptions(userId));
    setClaimedPromos(loyaltyService.getClaimedPromos(userId));
  }, [userId]);

  const showToast = (title, message, type = "success") => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((previous) => [...previous, { id, title, message, type }]);
    window.setTimeout(() => dismissToast(id), 4500);
  };

  const dismissToast = (id) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  };

  const cartSubtotal = cart.items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const cartTotalCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product, merchantId, merchantName, quantity = 1, notes = "") => {
    const result = cartService.addItem(product, merchantId, merchantName, quantity, notes);
    if (result.success) {
      setCart(cartService.getCart());
      showToast("Ditambahkan ke Keranjang", `${product.name} (x${quantity}) berhasil ditambahkan.`);
    }
    return result;
  };

  const resetCartAndAdd = (product, merchantId, merchantName, quantity = 1, notes = "") => {
    cartService.clearCart();
    const result = cartService.addItem(product, merchantId, merchantName, quantity, notes);
    setCart(cartService.getCart());
    if (result.success) showToast("Keranjang Baru Dibuat", `${product.name} ditambahkan dari ${merchantName}.`, "info");
    return result;
  };

  const updateCartQty = (productId, quantity) => {
    cartService.updateQuantity(productId, quantity);
    setCart(cartService.getCart());
  };

  const updateCartNotes = (productId, notes) => {
    cartService.updateNotes(productId, notes);
    setCart(cartService.getCart());
  };

  const removeFromCart = (productId) => {
    cartService.removeItem(productId);
    setCart(cartService.getCart());
    showToast("Item Dihapus", "Produk telah dihapus dari keranjang pesanan.", "info");
  };

  const clearCart = () => {
    cartService.clearCart();
    setCart({ items: [], merchantId: null, merchantName: null });
  };

  const toggleFavorite = (merchantId) => {
    const updated = merchantService.toggleFavorite(merchantId);
    setFavorites(updated);
    const isNowFavorite = updated.includes(merchantId);
    showToast(
      isNowFavorite ? "Ditambahkan ke Favorit" : "Dihapus dari Favorit",
      isNowFavorite ? "Coffee shop disimpan ke daftar favorit Anda." : "Coffee shop dihapus dari daftar favorit.",
      "info"
    );
  };

  const isFavorite = (merchantId) => favorites.includes(merchantId);

  const placeOrder = (params) => {
    if (!userId) {
      showToast("Perlu Masuk Akun", "Silakan login sebelum membuat pesanan.", "warning");
      throw new Error("Silakan login sebelum membuat pesanan.");
    }

    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.id !== userId) {
      throw new Error("Sesi akun berubah. Silakan masuk kembali.");
    }

    const order = orderService.createOrder({ ...params, userId });

    if (order.pointsEarned > 0) {
      const updatedUser = authService.updatePoints((Number(currentUser.points) || 0) + order.pointsEarned);
      if (!updatedUser) throw new Error("Pesanan tercatat, tetapi saldo poin gagal diperbarui. Hubungi pengelola.");

      loyaltyService.addTransaction({
        userId,
        type: "DIPEROLEH",
        title: `Pesanan di ${order.merchantName}`,
        points: order.pointsEarned,
        status: "Selesai",
        referenceId: order.id,
      });
      refreshUser();
    }

    clearCart();
    setOrders(orderService.getOrders(userId));
    setTransactions(loyaltyService.getTransactions(userId));
    showToast(
      "Pesanan Berhasil Dibuat!",
      `Order ${order.id} sedang dipersiapkan. Anda mendapat +${order.pointsEarned} poin loyalitas!`,
      "success"
    );
    return order;
  };

  const redeemReward = (rewardId) => {
    if (!userId) {
      showToast("Perlu Masuk Akun", "Silakan masuk akun untuk menukarkan rewards.", "warning");
      return { success: false, error: "Pengguna belum login." };
    }
    const result = loyaltyService.redeemReward(rewardId, user);
    if (!result.success) {
      showToast("Penukaran Gagal", result.error || "Tidak dapat menukarkan reward.", "error");
      return { success: false, error: result.error };
    }
    refreshUser();
    setRedemptions(loyaltyService.getRedemptions(userId));
    setTransactions(loyaltyService.getTransactions(userId));
    showToast("Reward Berhasil Ditukarkan!", `Kode voucher: ${result.redemption.code}`, "success");
    return { success: true, code: result.redemption.code };
  };

  const claimPromo = (promoCode) => {
    if (!userId) {
      showToast("Perlu Masuk Akun", "Silakan login untuk menyimpan promo.", "warning");
      return [];
    }
    const updated = loyaltyService.claimPromo(promoCode, userId);
    setClaimedPromos(updated);
    showToast("Promo Diklaim!", `Kode "${promoCode}" siap digunakan saat checkout.`, "success");
    return updated;
  };

  return (
    <AppContext.Provider value={{
      cart, cartSubtotal, cartTotalCount, favorites, orders, transactions,
      redemptions, claimedPromos, toasts, addToCart, resetCartAndAdd,
      updateCartQty, updateCartNotes, removeFromCart, clearCart,
      toggleFavorite, isFavorite, placeOrder, redeemReward, claimPromo,
      showToast, dismissToast,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
};
