import { REWARDS_DATA, PROMOTIONS_DATA } from "../data/mockData";
import { authService } from "./authService";

const TRANSACTIONS_KEY = "sipzy_loyalty_transactions";
const REDEMPTIONS_KEY = "sipzy_user_redemptions";
const CLAIMED_PROMOS_KEY = "sipzy_claimed_promos";

const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    localStorage.removeItem(key);
    return [];
  }
};

const writeArray = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const loyaltyService = {
  getRewards() {
    return REWARDS_DATA;
  },

  getRewardById(id) {
    return REWARDS_DATA.find((reward) => reward.id === id);
  },

  getPromotions() {
    return PROMOTIONS_DATA;
  },

  getTransactions(userId) {
    if (!userId) return [];
    return readArray(TRANSACTIONS_KEY)
      .filter((item) => item.userId === userId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  addTransaction(transaction) {
    if (!transaction?.userId) return null;
    const all = readArray(TRANSACTIONS_KEY);
    const newTransaction = {
      ...transaction,
      id: makeId("tx"),
      createdAt: Date.now(),
      date: new Date().toLocaleDateString("id-ID", {
        day: "2-digit", month: "short", year: "numeric",
      }),
    };
    writeArray(TRANSACTIONS_KEY, [newTransaction, ...all]);
    return newTransaction;
  },

  getRedemptions(userId) {
    if (!userId) return [];
    return readArray(REDEMPTIONS_KEY)
      .filter((item) => item.userId === userId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  redeemReward(rewardId, requestedUser) {
    const currentUser = authService.getCurrentUser();
    if (!currentUser?.id || !requestedUser?.id || currentUser.id !== requestedUser.id) {
      return { success: false, error: "Sesi akun tidak valid. Silakan masuk kembali." };
    }

    const reward = this.getRewardById(rewardId);
    if (!reward) return { success: false, error: "Reward tidak ditemukan." };

    const cost = Number(reward.pointsRequired);
    const balance = Number(currentUser.points) || 0;
    if (!Number.isFinite(cost) || cost <= 0) {
      return { success: false, error: "Jumlah poin reward tidak valid." };
    }
    if (balance < cost) {
      return {
        success: false,
        error: `Saldo poin tidak mencukupi. Anda memiliki ${balance.toLocaleString("id-ID")} poin, sedangkan reward ini membutuhkan ${cost.toLocaleString("id-ID")} poin.`,
      };
    }

    const updatedUser = authService.updatePoints(balance - cost);
    if (!updatedUser) {
      return { success: false, error: "Saldo gagal diperbarui. Silakan coba lagi." };
    }

    const redemption = {
      id: makeId("rdm"),
      userId: currentUser.id,
      rewardId: reward.id,
      title: reward.title,
      pointsSpent: cost,
      code: `${reward.voucherCode}-${Math.floor(100 + Math.random() * 900)}`,
      redeemedAt: new Date().toLocaleDateString("id-ID", {
        day: "2-digit", month: "short", year: "numeric",
      }),
      createdAt: Date.now(),
      expiresAt: "Berlaku 30 hari ke depan",
      status: "Aktif",
    };

    writeArray(REDEMPTIONS_KEY, [redemption, ...readArray(REDEMPTIONS_KEY)]);
    this.addTransaction({
      userId: currentUser.id,
      type: "DITUKARKAN",
      title: `Penukaran ${reward.title}`,
      points: -cost,
      status: "Selesai",
      referenceId: redemption.id,
    });

    return { success: true, redemption, updatedUser };
  },

  getClaimedPromos(userId) {
    if (!userId) return [];
    return readArray(CLAIMED_PROMOS_KEY)
      .filter((item) => item.userId === userId)
      .map((item) => item.promoCode);
  },

  claimPromo(promoCode, userId) {
    const code = String(promoCode || "").trim().toUpperCase();
    if (!code || !userId) return this.getClaimedPromos(userId);

    const all = readArray(CLAIMED_PROMOS_KEY);
    const alreadyClaimed = all.some((item) => item.userId === userId && item.promoCode === code);
    if (!alreadyClaimed) {
      writeArray(CLAIMED_PROMOS_KEY, [
        { userId, promoCode: code, claimedAt: Date.now() },
        ...all,
      ]);
    }
    return this.getClaimedPromos(userId);
  },

  getNextTierInfo(currentPoints, tier) {
    const points = Math.max(0, Number(currentPoints) || 0);
    const tiers = {
      Bronze: { nextTier: "Silver", threshold: 400, previousThreshold: 0 },
      Silver: { nextTier: "Gold", threshold: 1000, previousThreshold: 400 },
      Gold: { nextTier: "Black Diamond", threshold: 2000, previousThreshold: 1000 },
    };
    const current = tiers[tier];
    if (!current) {
      return {
        currentTier: "Black Diamond",
        nextTier: "Level Puncak (VIP)",
        pointsNeeded: 0,
        threshold: 2000,
        progress: 100,
      };
    }
    const range = current.threshold - current.previousThreshold;
    return {
      currentTier: tier,
      nextTier: current.nextTier,
      pointsNeeded: Math.max(0, current.threshold - points),
      threshold: current.threshold,
      progress: Math.max(0, Math.min(100, Math.round(((points - current.previousThreshold) / range) * 100))),
    };
  },
};
