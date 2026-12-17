
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  Coffee,
  QrCode,
  Banknote,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Building2,
  AlertCircle,
} from "lucide-react";

import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";

export const Checkout = () => {
  const { cart, cartSubtotal, placeOrder } = useApp();
  const { user } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const promoCode = location.state?.promoCode || null;
  const discountAmount = Math.max(
    0,
    Number(location.state?.discountAmount || 0)
  );

  const [orderType, setOrderType] = useState("Pickup (Bawa Pulang)");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [pickupNotes, setPickupNotes] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  const finalTotal = Math.max(
    0,
    cartSubtotal - Math.min(discountAmount, cartSubtotal)
  );

  const pointsToEarn = Math.floor(finalTotal / 10000);

  const handlePlaceOrder = (event) => {
    event.preventDefault();
    setError("");

    if (isSubmitting) return;

    if (!cart.items.length) {
      setError("Keranjang masih kosong.");
      return;
    }

    if (!cart.merchantId || !cart.merchantName) {
      setError("Informasi coffee shop tidak ditemukan.");
      return;
    }

    if (!customerName.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    const phoneDigits = customerPhone.replace(/\D/g, "");

    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      setError("Masukkan nomor HP atau WhatsApp yang valid.");
      return;
    }

    if (!paymentMethod) {
      setError("Silakan pilih metode pembayaran.");
      return;
    }

    setIsSubmitting(true);

    try {
      const order = placeOrder({
        merchantId: cart.merchantId,
        merchantName: cart.merchantName,
        items: cart.items,

        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        pickupNotes: pickupNotes.trim(),

        orderType,
        paymentMethod,

        subtotal: cartSubtotal,
        discount: Math.min(discountAmount, cartSubtotal),
        promoCode,
      });

      setCompletedOrder(order);
    } catch (err) {
      setError(err.message || "Pesanan gagal dibuat. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.items.length === 0 && !completedOrder) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-[#FFF9F3] text-[#9B421F] mx-auto flex items-center justify-center">
          <Coffee className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-bold text-[#3D2117]">
          Belum Ada Pesanan
        </h2>

        <p className="text-sm text-[#8B7468]">
          Silakan pilih menu terlebih dahulu sebelum melanjutkan checkout.
        </p>

        <Link
          to="/discover"
          className="inline-flex py-3 px-5 rounded-xl bg-[#9B421F] text-white text-xs font-bold"
        >
          Jelajahi Coffee Shop
        </Link>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <span className="text-xs font-bold text-[#9B421F] uppercase">
            Pesanan Berhasil Dibuat
          </span>

          <h1 className="text-3xl font-black text-[#3D2117] mt-2">
            Pesanan Sedang Diproses!
          </h1>

          <p className="text-sm text-[#8B7468] mt-3">
            Terima kasih, {completedOrder.customerName}. Pesananmu di{" "}
            <strong>{completedOrder.merchantName}</strong> sudah tercatat.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-[#3D2117] text-white space-y-2">
          <p className="text-xs text-white/70">Nomor pesanan</p>
          <p className="text-xl font-bold">{completedOrder.id}</p>

          <div className="pt-3 border-t border-white/15">
            <p className="text-xs text-white/70">Estimasi poin</p>
            <p className="text-3xl font-black text-[#F5B27D]">
              +{completedOrder.pointsEarned}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#F5E7DA] p-5 text-left space-y-3">
          <div className="flex justify-between text-xs gap-3">
            <span className="text-[#8B7468]">Pelanggan</span>
            <strong className="text-[#3D2117]">
              {completedOrder.customerName}
            </strong>
          </div>

          <div className="flex justify-between text-xs gap-3">
            <span className="text-[#8B7468]">Nomor HP</span>
            <strong className="text-[#3D2117]">
              {completedOrder.customerPhone}
            </strong>
          </div>

          <div className="flex justify-between text-xs gap-3">
            <span className="text-[#8B7468]">Pengambilan</span>
            <strong className="text-[#3D2117]">
              {completedOrder.orderType}
            </strong>
          </div>

          <div className="flex justify-between text-xs gap-3">
            <span className="text-[#8B7468]">Pembayaran</span>
            <strong className="text-[#3D2117]">
              {completedOrder.paymentMethod}
            </strong>
          </div>

          <div className="flex justify-between text-sm border-t border-[#F5E7DA] pt-3">
            <span className="font-bold text-[#3D2117]">Total</span>
            <strong className="text-[#9B421F]">
              Rp {completedOrder.totalPayment.toLocaleString("id-ID")}
            </strong>
          </div>

          <p className="text-[10px] text-[#8B7468] pt-2">
            Status pembayaran: simulasi lokal. Belum ada transaksi uang
            sungguhan yang diproses.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/history"
            className="flex-1 py-3 rounded-xl bg-[#9B421F] text-white text-xs font-bold"
          >
            Riwayat Pesanan
          </Link>

          <Link
            to="/discover"
            className="flex-1 py-3 rounded-xl bg-[#FFF9F3] border border-[#F5E7DA] text-[#3D2117] text-xs font-bold"
          >
            Pesan Lagi
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handlePlaceOrder}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
    >
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#9B421F]">
          Langkah Terakhir
        </span>

        <h1 className="text-3xl font-extrabold text-[#3D2117] mt-1">
          Pembayaran & Konfirmasi
        </h1>

        <p className="text-sm text-[#8B7468] mt-2">
          Periksa pesanan dan lengkapi informasi sebelum membuat pesanan.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Pengambilan */}
          <section className="bg-white rounded-3xl p-6 border border-[#F5E7DA] space-y-4">
            <h3 className="font-bold text-sm text-[#3D2117]">
              1. Pilihan Pengambilan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {["Pickup (Bawa Pulang)", "Dine-in (Makan di Tempat)"].map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`p-3 rounded-xl border text-xs font-bold transition ${
                      orderType === type
                        ? "bg-[#9B421F] text-white border-[#9B421F]"
                        : "bg-[#FFF9F3] text-[#8B7468] border-[#F5E7DA]"
                    }`}
                  >
                    <Coffee className="w-4 h-4 inline mr-2" />
                    {type}
                  </button>
                )
              )}
            </div>
          </section>

          {/* Data pelanggan */}
          <section className="bg-white rounded-3xl p-6 border border-[#F5E7DA] space-y-4">
            <h3 className="font-bold text-sm text-[#3D2117]">
              2. Data Pelanggan
            </h3>

            <div>
              <label className="block text-xs font-semibold text-[#3D2117] mb-2">
                Nama Lengkap
              </label>

              <input
                required
                maxLength={80}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="w-full p-3 rounded-xl bg-[#FFF9F3] border border-[#F5E7DA] text-sm outline-none focus:border-[#9B421F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3D2117] mb-2">
                Nomor HP / WhatsApp
              </label>

              <input
                required
                type="tel"
                maxLength={20}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full p-3 rounded-xl bg-[#FFF9F3] border border-[#F5E7DA] text-sm outline-none focus:border-[#9B421F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3D2117] mb-2">
                Catatan untuk Barista
              </label>

              <textarea
                rows={3}
                maxLength={250}
                value={pickupNotes}
                onChange={(e) => setPickupNotes(e.target.value)}
                placeholder="Contoh: Less ice, less sugar, atau catatan lainnya."
                className="w-full p-3 rounded-xl bg-[#FFF9F3] border border-[#F5E7DA] text-sm outline-none resize-y focus:border-[#9B421F]"
              />

              <p className="text-[10px] text-[#8B7468] mt-1">
                {pickupNotes.length}/250 karakter
              </p>
            </div>
          </section>

          {/* Pembayaran */}
          <section className="bg-white rounded-3xl p-6 border border-[#F5E7DA] space-y-4">
            <div className="flex justify-between items-center gap-2">
              <h3 className="font-bold text-sm text-[#3D2117]">
                3. Metode Pembayaran
              </h3>

              <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-1 rounded-lg font-semibold">
                Simulasi
              </span>
            </div>

            {[
              {
                id: "QRIS",
                title: "QRIS",
                desc: "Simulasi pembayaran melalui QRIS",
                icon: QrCode,
              },
              {
                id: "Transfer Bank",
                title: "Transfer Bank",
                desc: "Simulasi transfer bank",
                icon: Building2,
              },
              {
                id: "Bayar di Kasir",
                title: "Bayar di Kasir",
                desc: "Pembayaran langsung di kedai",
                icon: Banknote,
              },
            ].map((method) => {
              const Icon = method.icon;
              const active = paymentMethod === method.id;

              return (
                <label
                  key={method.id}
                  className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer ${
                    active
                      ? "border-[#9B421F] bg-[#FFF9F3]"
                      : "border-[#F5E7DA]"
                  }`}
                >
                  <Icon className="w-5 h-5 text-[#9B421F]" />

                  <span className="flex-1">
                    <span className="block text-xs font-bold text-[#3D2117]">
                      {method.title}
                    </span>
                    <span className="block text-[10px] text-[#8B7468] mt-1">
                      {method.desc}
                    </span>
                  </span>

                  <input
                    type="radio"
                    name="payment"
                    checked={active}
                    onChange={() => setPaymentMethod(method.id)}
                    className="accent-[#9B421F]"
                  />
                </label>
              );
            })}

            <p className="text-[10px] text-amber-800 bg-amber-50 rounded-xl p-3">
              Pembayaran pada versi ini hanya simulasi untuk keperluan
              demonstrasi aplikasi. Belum terhubung dengan penyedia
              pembayaran.
            </p>
          </section>
        </div>

        {/* Ringkasan */}
        <aside className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#F5E7DA] space-y-5">
          <div>
            <h3 className="font-bold text-sm text-[#3D2117]">
              Ringkasan Pesanan
            </h3>

            <p className="text-xs text-[#8B7468] mt-1">
              Dari {cart.merchantName}
            </p>
          </div>

          <div className="divide-y divide-[#F5E7DA]">
            {cart.items.map((item) => (
              <div
                key={item.product.id}
                className="py-3 flex justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#3D2117]">
                    {item.quantity}x {item.product.name}
                  </p>

                  {item.notes && (
                    <p className="text-[10px] text-[#8B7468] mt-1">
                      Catatan: {item.notes}
                    </p>
                  )}
                </div>

                <span className="font-bold text-[#3D2117] whitespace-nowrap">
                  Rp{" "}
                  {(
                    item.product.price * item.quantity
                  ).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-[#F5E7DA] pt-4 text-xs">
            <div className="flex justify-between text-[#8B7468]">
              <span>Subtotal</span>
              <span>Rp {cartSubtotal.toLocaleString("id-ID")}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Diskon ({promoCode || "Promo"})</span>
                <span>
                  -Rp{" "}
                  {Math.min(discountAmount, cartSubtotal).toLocaleString(
                    "id-ID"
                  )}
                </span>
              </div>
            )}

            <div className="flex justify-between text-[#8B7468]">
              <span>Biaya layanan</span>
              <span>Gratis</span>
            </div>

            <div className="flex justify-between items-center border-t border-[#F5E7DA] pt-3">
              <span className="font-bold text-[#3D2117]">
                Total Pembayaran
              </span>

              <span className="text-xl font-black text-[#9B421F]">
                Rp {finalTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFF9F3] border border-[#F5E7DA]">
            <div className="flex items-center gap-2 text-[#9B421F] font-bold text-xs">
              <Sparkles className="w-4 h-4" />
              Estimasi Poin
            </div>

            <p className="text-sm text-[#3D2117] mt-2">
              +{pointsToEarn} poin
            </p>

            <p className="text-[10px] text-[#8B7468] mt-1">
              Perhitungan 1 poin setiap Rp10.000 transaksi.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full p-4 rounded-xl bg-[#9B421F] hover:bg-[#803517] text-white font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? (
              "Memproses Pesanan..."
            ) : (
              <>
                Buat Pesanan
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </aside>
      </div>
    </form>
  );
};
