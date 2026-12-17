
import { MERCHANTS_DATA, PRODUCTS_DATA } from "../data/mockData";

const FAVORITES_KEY = "sipzy_favorites";

const getStoredFavorites = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    // Hanya simpan ID kedai yang benar-benar tersedia.
    const validIds = new Set(MERCHANTS_DATA.map((merchant) => merchant.id));
    return parsed.filter((id) => validIds.has(id));
  } catch {
    return [];
  }
};

const saveFavorites = (favorites) => {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error("Gagal menyimpan favorit:", error);
  }
};

const getDistanceValue = (distance) => {
  const value = Number.parseFloat(String(distance || "").replace(",", "."));
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
};

export const merchantService = {
  getAllMerchants() {
    return [...MERCHANTS_DATA];
  },

  getMerchantById(id) {
    return MERCHANTS_DATA.find((merchant) => merchant.id === id) || null;
  },

  getProductsByMerchant(merchantId) {
    return PRODUCTS_DATA.filter(
      (product) => product.merchantId === merchantId
    );
  },

  getAllProducts() {
    return [...PRODUCTS_DATA];
  },

  filterMerchants(params = {}) {
    const {
      query = "",
      category = "Semua",
      location,
      minRating = 0,
      sortBy = "popular",
    } = params;

    let result = [...MERCHANTS_DATA];

    // Pencarian berdasarkan nama, lokasi, kategori, alamat, dan tag.
    const keyword = query.trim().toLowerCase();

    if (keyword) {
      result = result.filter((merchant) => {
        const searchableText = [
          merchant.name,
          merchant.category,
          merchant.location,
          merchant.address,
          merchant.description,
          merchant.openingHours,
          merchant.priceRange,
          ...(merchant.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(keyword);
      });
    }

    // Filter kategori.
    if (category && category !== "Semua") {
      const knownCategories = [
        "Kopi Spesialti",
        "Roastery",
        "Kafe",
        "Coffee Shop",
      ];

      if (category === "Lainnya") {
        result = result.filter(
          (merchant) => !knownCategories.includes(merchant.category)
        );
      } else {
        result = result.filter(
          (merchant) => merchant.category === category
        );
      }
    }

    // Filter lokasi.
    if (location && location !== "Semua") {
      result = result.filter((merchant) =>
        merchant.location
          .toLowerCase()
          .includes(location.toLowerCase())
      );
    }

    // Filter rating minimum.
    if (Number(minRating) > 0) {
      result = result.filter(
        (merchant) => Number(merchant.rating) >= Number(minRating)
      );
    }

    // Pengurutan hasil.
    switch (sortBy) {
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;

      case "nearest":
        result.sort(
          (a, b) =>
            getDistanceValue(a.distance) -
            getDistanceValue(b.distance)
        );
        break;

      case "popular":
      default:
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
    }

    return result;
  },

  getFavorites() {
    return getStoredFavorites();
  },

  toggleFavorite(merchantId) {
    const merchantExists = MERCHANTS_DATA.some(
      (merchant) => merchant.id === merchantId
    );

    if (!merchantExists) return getStoredFavorites();

    const favorites = getStoredFavorites();

    const updated = favorites.includes(merchantId)
      ? favorites.filter((id) => id !== merchantId)
      : [...favorites, merchantId];

    saveFavorites(updated);

    return updated;
  },

  isFavorite(merchantId) {
    return getStoredFavorites().includes(merchantId);
  },
};
