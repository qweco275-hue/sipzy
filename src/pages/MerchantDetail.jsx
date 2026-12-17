
import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Star,
  MapPin,
  Heart,
  ArrowLeft,
  ShoppingBag,
  Sparkles,
  Share2,
  Check,
  Search,
  Coffee,
  Clock,
  Utensils,
} from "lucide-react";

import { merchantService } from "../services/merchantService";
import { ProductCard } from "../components/cards/ProductCard";
import { useApp } from "../context/AppContext";

export const MerchantDetail = () => {
  const { id } = useParams();

  const merchant = merchantService.getMerchantById(id || "");

  const products = merchant
    ? merchantService.getProductsByMerchant(merchant.id)
    : [];

  const { isFavorite, toggleFavorite, cartTotalCount } = useApp();

  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedShare, setCopiedShare] = useState(false);

  const productCategories = useMemo(() => {
    const categories = [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ];

    return ["Semua", ...categories];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "Semua") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    const keyword = searchQuery.trim().toLowerCase();

    if (keyword) {
      result = result.filter((product) => {
        const searchableText = [
          product.name,
          product.category,
          product.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(keyword);
      });
    }

    return result;
  }, [products, selectedCategory, searchQuery]);

  if (!merchant) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF0E4] flex items-center justify-center">
            <Coffee className="w-7 h-7 text-[#9B421F]" />
          </div>

          <h2 className="text-2xl font-bold text-[#3D2117]">
            Kedai Tidak Ditemukan
          </h2>

          <p className="text-sm text-[#8B7468]">
            Kedai kopi yang Anda cari tidak tersedia atau mungkin sudah
            tidak terdaftar.
          </p>

          <Link
            to="/discover"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#9B421F] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Jelajah
          </Link>
        </div>
      </div>
    );
  }

  const favorited = isFavorite(merchant.id);

  const handleShare = async () => {
    const shareData = {
      title: `${merchant.name} - SIPZY`,
      text: merchant.description,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2000);
      } else {
        window.prompt("Salin tautan kedai ini:", window.location.href);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Gagal membagikan kedai:", error);
      }
    }
  };

  return (
    <div className="pb-28">
      {/* COVER KEDAI */}
      <section className="relative h-[300px] sm:h-[380px] md:h-[440px] bg-[#3D2117]">
        <img
          src={merchant.coverImage}
          alt={merchant.name}
          className="w-full h-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />

        {/* Navigasi */}
        <div className="absolute top-5 left-4 right-4 sm:left-8 sm:right-8 flex justify-between z-10">
          <Link
            to="/discover"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/95 text-[#3D2117] text-xs font-bold shadow-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </Link>

          <div className="flex gap-2">
            <button
              onClick={handleShare}
              aria-label="Bagikan kedai"
              className="w-10 h-10 rounded-full bg-white/95 text-[#3D2117] flex items-center justify-center shadow-lg"
            >
              {copiedShare ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => toggleFavorite(merchant.id)}
              aria-label={
                favorited ? "Hapus dari favorit" : "Tambah ke favorit"
              }
              className="w-10 h-10 rounded-full bg-white/95 text-[#3D2117] flex items-center justify-center shadow-lg"
            >
              <Heart
                className={`w-4 h-4 ${
                  favorited ? "fill-[#E87832] text-[#E87832]" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Informasi Kedai */}
        <div className="absolute bottom-7 left-4 right-4 sm:left-8 sm:right-8 text-white">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-lg bg-[#E87832] text-white text-[10px] font-bold uppercase tracking-wider">
              {merchant.category}
            </span>

            <span className="flex items-center gap-1 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {Number(merchant.rating || 0).toFixed(1)}
              <span className="text-white/70">
                ({merchant.reviewCount || 0} ulasan)
              </span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-3xl">
            {merchant.name}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-white/85">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E87832]" />
              {merchant.address}
            </span>

            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E87832]" />
              {merchant.openingHours}
            </span>
          </div>
        </div>
      </section>

      {/* KONTEN */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* INFORMASI DAN LOYALITAS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-[#F5E7DA] shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Coffee className="w-5 h-5 text-[#9B421F]" />
              <h2 className="font-bold text-lg text-[#3D2117]">
                Tentang Kedai
              </h2>
            </div>

            <p className="text-sm text-[#8B7468] leading-relaxed">
              {merchant.description}
            </p>

            {merchant.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#F5E7DA]">
                {merchant.tags.map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="px-3 py-1.5 rounded-lg bg-[#FFF9F3] text-xs font-medium text-[#9B421F] border border-[#F5E7DA]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                merchant.address
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-xs font-bold text-[#9B421F] hover:text-[#803517]"
            >
              <MapPin className="w-4 h-4" />
              Lihat lokasi di Google Maps
            </a>
          </div>

          <div className="lg:col-span-4 rounded-3xl p-6 bg-gradient-to-br from-[#24130D] to-[#56301E] text-white shadow-sm">
            <div className="flex items-center gap-2 text-[#E87832] text-xs font-bold">
              <Sparkles className="w-4 h-4" />
              PROGRAM LOYALITAS SIPZY
            </div>

            <h3 className="text-xl font-extrabold mt-4 leading-snug">
              Setiap transaksi punya nilai lebih.
            </h3>

            <p className="text-xs text-white/75 mt-3 leading-relaxed">
              Kumpulkan poin dari transaksi di kedai mitra dan tukarkan
              dengan berbagai reward menarik.
            </p>

            <div className="mt-5 py-3 px-4 rounded-xl bg-white/10 border border-white/10">
              <p className="text-xs text-white/70">
                Skema poin
              </p>
              <p className="text-lg font-extrabold text-[#F5B27D] mt-1">
                1 poin / Rp10.000
              </p>
            </div>

            <Link
              to="/rewards"
              className="inline-flex items-center gap-2 mt-5 text-xs font-bold text-[#F5B27D] hover:text-white"
            >
              Lihat katalog hadiah
              <span>→</span>
            </Link>
          </div>
        </section>

        {/* MENU */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#9B421F] text-xs font-bold uppercase tracking-wider">
                <Utensils className="w-4 h-4" />
                Menu Kedai
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3D2117] mt-2">
                Pilih Favoritmu
              </h2>

              <p className="text-sm text-[#8B7468] mt-1">
                {products.length} produk tersedia di {merchant.name}.
              </p>
            </div>

            {/* Pencarian Menu */}
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B7468]" />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari menu..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-[#F5E7DA] text-sm text-[#3D2117] outline-none focus:border-[#9B421F]"
              />
            </div>
          </div>

          {/* Kategori */}
          {products.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {productCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === category
                      ? "bg-[#9B421F] text-white shadow-md"
                      : "bg-white text-[#8B7468] border border-[#F5E7DA] hover:bg-[#FFF0E4]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          {/* Daftar Produk */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  merchantId={merchant.id}
                  merchantName={merchant.name}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#F5E7DA] py-16 px-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF0E4] text-[#9B421F] flex items-center justify-center mx-auto">
                <Coffee className="w-6 h-6" />
              </div>

              <h3 className="font-bold text-[#3D2117] mt-4">
                {products.length === 0
                  ? "Belum Ada Menu"
                  : "Menu Tidak Ditemukan"}
              </h3>

              <p className="text-xs text-[#8B7468] mt-2 max-w-sm mx-auto">
                {products.length === 0
                  ? "Menu dari kedai ini belum tersedia."
                  : "Coba kata kunci atau kategori menu yang berbeda."}
              </p>

              {(searchQuery || selectedCategory !== "Semua") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("Semua");
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#9B421F] text-white text-xs font-bold"
                >
                  Reset pencarian
                </button>
              )}
            </div>
          )}
        </section>
      </main>

      {/* FLOATING CART */}
      {cartTotalCount > 0 && (
        <div className="fixed bottom-5 left-4 right-4 max-w-xl mx-auto z-40">
          <Link
            to="/cart"
            className="w-full py-3.5 px-5 rounded-2xl bg-[#9B421F] hover:bg-[#803517] text-white shadow-2xl flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>

              <div>
                <p className="text-xs font-bold">Lihat Keranjang</p>
                <p className="text-[10px] text-white/75">
                  {cartTotalCount} item dipilih
                </p>
              </div>
            </div>

            <span className="text-xs font-bold">
              Checkout →
            </span>
          </Link>
        </div>
      )}
    </div>
  );
};
