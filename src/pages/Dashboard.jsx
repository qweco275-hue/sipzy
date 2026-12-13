
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  ShoppingBag,
  Gift,
  Award,
  Wallet,
  Compass,
  ChevronRight,
  Coffee,
  ArrowUpRight,
  Clock3,
  TrendingUp,
  MapPin,
  Star,
  Zap
} from "lucide-react";

import { DigitalLoyaltyCard } from "../components/loyalty/DigitalLoyaltyCard";
import { MerchantCard } from "../components/cards/MerchantCard";
import { RewardCard } from "../components/cards/RewardCard";
import { PromoCard } from "../components/cards/PromoCard";

import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import {
  MERCHANTS_DATA,
  REWARDS_DATA,
  PROMOTIONS_DATA
} from "../data/mockData";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09
    }
  }
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 24
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

const MotionCard = ({ children, className = "", delay = 0 }) => (
  <motion.div
    variants={itemVariants}
    transition={{ delay }}
    whileHover={{
      y: -5,
      transition: { duration: 0.25 }
    }}
    className={className}
  >
    {children}
  </motion.div>
);

const StatCard = ({ title, value, description, icon: Icon, accent, suffix }) => (
  <MotionCard className="group relative overflow-hidden rounded-[24px] border border-white/70 bg-white/75 p-5 shadow-[0_8px_30px_rgba(80,43,25,0.05)] backdrop-blur-xl transition-shadow hover:shadow-[0_16px_40px_rgba(80,43,25,0.10)]">
    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#F5B18B]/10 blur-2xl transition-all duration-500 group-hover:scale-150" />

    <div className="relative flex items-center justify-between">
      <span className="text-xs font-semibold tracking-wide text-[#987E70]">
        {title}
      </span>

      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${accent}`}>
        <Icon size={19} />
      </div>
    </div>

    <div className="relative mt-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="text-3xl font-black tracking-tight text-[#43291E]"
      >
        {value}
        {suffix && <span className="ml-1 text-sm font-bold">{suffix}</span>}
      </motion.div>

      <p className="mt-1.5 text-[11px] text-[#A28D80]">
        {description}
      </p>
    </div>
  </MotionCard>
);

export const Dashboard = () => {
  const { user } = useAuth();
  const { orders, redemptions } = useApp();
  const navigate = useNavigate();

  if (!user) return null;

  const totalOrders = orders.length;
  const activeRewardsCount = redemptions.filter(
    (r) => r.status === "Aktif"
  ).length;

  const recommendedMerchants = MERCHANTS_DATA.slice(0, 3);
  const featuredRewards = REWARDS_DATA.slice(0, 2);
  const latestPromo = PROMOTIONS_DATA[0];

  const latestOrders = orders.slice(0, 3);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative space-y-8 pb-8"
    >
      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none fixed right-0 top-20 -z-10 h-72 w-72 rounded-full bg-[#F4B18B]/10 blur-[100px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 -z-10 h-72 w-72 rounded-full bg-[#D9A47F]/10 blur-[100px]" />

      {/* HERO WELCOME */}
      <MotionCard>
        <section className="relative isolate overflow-hidden rounded-[30px] bg-gradient-to-br from-[#9D4728] via-[#C96537] to-[#E98B56] p-6 text-white shadow-[0_20px_50px_rgba(157,71,40,0.20)] sm:p-8 lg:p-10">
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -right-2 -top-10 h-48 w-48 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-[#FFD0A8]/15 blur-3xl" />

          <motion.div
            animate={{ y: [0, -9, 0], rotate: [0, 3, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute right-8 top-8 hidden opacity-20 sm:block"
          >
            <Coffee size={110} strokeWidth={0.8} />
          </motion.div>

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md">
                  <Sparkles size={12} />
                  SIPZY Member Area
                </span>

                <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B9F6CA]" />
                  Akun Aktif
                </span>
              </div>

              <p className="text-sm font-medium text-white/75">
                Selamat datang kembali,
              </p>

              <h1 className="mt-1 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {user.name}
                <span className="ml-2 inline-block">☕</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
                Setiap tegukan punya cerita. Nikmati kopi favoritmu,
                kumpulkan poin, dan dapatkan lebih banyak keuntungan
                bersama SIPZY.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/discover"
                  className="group flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs font-bold text-[#9B421F] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFF5EC]"
                >
                  <Compass size={16} />
                  Jelajahi Kedai
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>

                <Link
                  to="/wallet"
                  className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3 text-xs font-bold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20"
                >
                  <Wallet size={16} />
                  Buka Wallet
                </Link>
              </div>
            </div>

            {/* Membership glass card */}
            <motion.div
              whileHover={{ scale: 1.035, rotate: -1 }}
              transition={{ duration: 0.3 }}
              className="relative w-full max-w-[290px] rounded-[26px] border border-white/25 bg-white/15 p-5 shadow-xl backdrop-blur-xl lg:mr-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                  Membership
                </span>
                <Award size={21} className="text-[#FFE1A9]" />
              </div>

              <p className="mt-5 text-2xl font-black tracking-wide">
                {user.membershipLevel}
              </p>

              <div className="mt-5 flex items-end justify-between border-t border-white/20 pt-4">
                <div>
                  <p className="text-[10px] text-white/65">Total poin kamu</p>
                  <p className="mt-1 text-xl font-black">
                    {user.points.toLocaleString("id-ID")}
                  </p>
                </div>

                <Sparkles size={25} className="text-[#FFE1A9]" />
              </div>

              <div className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-[#F8C18C]/50 blur-md" />
            </motion.div>
          </div>
        </section>
      </MotionCard>

      {/* STATISTICS */}
      <section className="space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C47751]">
              Overview
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-[#43291E] sm:text-2xl">
              Ringkasan Aktivitas
            </h2>
          </div>

          <span className="hidden items-center gap-1 text-[11px] font-medium text-[#9B8173] sm:flex">
            <TrendingUp size={14} />
            Aktivitas akunmu
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="Total Pesanan"
            value={totalOrders}
            description="Pesanan kopi kamu"
            icon={ShoppingBag}
            accent="bg-[#FFF0E5] text-[#C96537]"
          />

          <StatCard
            title="Poin Loyalitas"
            value={user.points.toLocaleString("id-ID")}
            description={`Estimasi Rp ${(user.points * 100).toLocaleString("id-ID")}`}
            icon={Sparkles}
            accent="bg-[#FFF4D9] text-[#C38A27]"
          />

          <StatCard
            title="Voucher Aktif"
            value={activeRewardsCount}
            description="Siap digunakan"
            icon={Gift}
            accent="bg-[#FCEAF0] text-[#CA6688]"
          />

          <StatCard
            title="Level Member"
            value={user.membershipLevel}
            description="Keuntungan membership"
            icon={Award}
            accent="bg-[#F0EAFE] text-[#8966C9]"
          />
        </div>
      </section>

      {/* WALLET AND RECENT ACTIVITY */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <MotionCard className="space-y-4 xl:col-span-5">
          <div className="flex items-center justify-between px-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C47751]">
                Your membership
              </p>
              <h2 className="mt-1 text-lg font-black text-[#43291E]">
                Pass Digital SIPZY
              </h2>
            </div>

            <Link
              to="/wallet"
              className="flex items-center gap-1 text-[11px] font-bold text-[#A04A2A] transition-colors hover:text-[#D87543]"
            >
              Detail
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="transition-transform duration-300 hover:scale-[1.015]">
            <DigitalLoyaltyCard
              userName={user.name}
              memberId={user.memberId}
              memberSince={user.memberSince}
              membershipLevel={user.membershipLevel}
              points={user.points}
              compact
              onViewWallet={() => navigate("/wallet")}
            />
          </div>
        </MotionCard>

        <MotionCard className="xl:col-span-7">
          <div className="flex h-full flex-col overflow-hidden rounded-[26px] border border-white/80 bg-white/75 p-5 shadow-[0_8px_30px_rgba(80,43,25,0.05)] backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C47751]">
                  Recent activity
                </p>
                <h2 className="mt-1 text-lg font-black text-[#43291E]">
                  Pesanan Terakhir
                </h2>
              </div>

              <Link
                to="/history"
                className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#A04A2A] hover:text-[#D87543]"
              >
                Lihat semua
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="mt-5 flex-1">
              {latestOrders.length > 0 ? (
                <div className="divide-y divide-[#F1E5DB]">
                  {latestOrders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.4 }}
                      className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#C96537]">
                          <Coffee size={19} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-xs font-bold text-[#43291E]">
                              {order.merchantName}
                            </p>

                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                              {order.status}
                            </span>
                          </div>

                          <p className="mt-1 flex items-center gap-1 text-[10px] text-[#A18A7B]">
                            <Clock3 size={11} />
                            {order.date} · {order.orderType}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs font-black text-[#43291E]">
                          Rp {order.totalPayment.toLocaleString("id-ID")}
                        </p>
                        <p className="mt-1 text-[10px] font-bold text-[#C47751]">
                          +{order.pointsEarned} poin
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#C96537]">
                    <ShoppingBag size={24} />
                  </div>
                  <p className="mt-4 text-sm font-bold text-[#43291E]">
                    Belum ada pesanan
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#A18A7B]">
                    Pesanan pertamamu akan muncul di sini. Yuk, temukan kopi favoritmu!
                  </p>
                  <Link
                    to="/discover"
                    className="mt-4 rounded-xl bg-[#9B421F] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#803517]"
                  >
                    Cari Kedai Kopi
                  </Link>
                </div>
              )}
            </div>

            {latestOrders.length > 0 && (
              <Link
                to="/history"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#F0DFD2] bg-[#FFF9F3] py-3 text-[11px] font-bold text-[#9B421F] transition-all hover:border-[#E8B28D] hover:bg-[#FFF0E5]"
              >
                Lihat Seluruh Riwayat
                <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        </MotionCard>
      </section>

      {/* MERCHANT RECOMMENDATIONS */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C47751]">
              Discover coffee
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-[#43291E] sm:text-2xl">
              Kedai Pilihan untukmu
            </h2>
            <p className="mt-1 text-xs text-[#9B8173]">
              Temukan tempat ngopi menarik di Sleman.
            </p>
          </div>

          <Link
            to="/discover"
            className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#A04A2A] transition hover:text-[#D87543]"
          >
            Jelajahi semua
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {recommendedMerchants.map((merchant, index) => (
            <motion.div
              key={merchant.id}
              variants={itemVariants}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.25, delay: index * 0.06 }}
            >
              <MerchantCard merchant={merchant} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* REWARDS AND PROMOTIONS */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <div className="flex items-center justify-between px-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C47751]">
                SIPZY rewards
              </p>
              <h2 className="mt-1 text-lg font-black text-[#43291E]">
                Hadiah untukmu
              </h2>
            </div>

            <Link
              to="/rewards"
              className="flex items-center gap-1 text-[11px] font-bold text-[#A04A2A] hover:text-[#D87543]"
            >
              Semua hadiah
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {featuredRewards.map((reward, index) => (
              <motion.div
                key={reward.id}
                variants={itemVariants}
                whileHover={{ y: -5 }}
              >
                <RewardCard reward={reward} />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-4 xl:col-span-5">
          <div className="flex items-center justify-between px-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C47751]">
                Special offers
              </p>
              <h2 className="mt-1 text-lg font-black text-[#43291E]">
                Promo Spesial
              </h2>
            </div>

            <Link
              to="/promotions"
              className="flex items-center gap-1 text-[11px] font-bold text-[#A04A2A] hover:text-[#D87543]"
            >
              Semua promo
              <ChevronRight size={14} />
            </Link>
          </div>

          {latestPromo ? (
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -5 }}
            >
              <PromoCard promo={latestPromo} />
            </motion.div>
          ) : (
            <div className="flex min-h-[180px] flex-col items-center justify-center rounded-[24px] border border-dashed border-[#EAD8C9] bg-white/60 p-6 text-center">
              <Gift size={28} className="text-[#C47751]" />
              <p className="mt-3 text-sm font-bold text-[#43291E]">
                Belum ada promo
              </p>
              <p className="mt-1 text-xs text-[#9B8173]">
                Nantikan penawaran menarik dari SIPZY.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <MotionCard>
        <div className="relative overflow-hidden rounded-[26px] border border-[#F0D8C6] bg-gradient-to-r from-[#FFF2E7] via-[#FFF8F1] to-[#FCE9DB] p-6 sm:p-8">
          <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#E9A77F]/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-[#C47751]">
                <Zap size={15} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  More coffee, more rewards
                </span>
              </div>

              <h2 className="mt-2 text-xl font-black text-[#43291E] sm:text-2xl">
                Sudah tahu mau ngopi di mana?
              </h2>

              <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#987E70]">
                Temukan kedai kopi favoritmu, nikmati pengalaman baru,
                dan kumpulkan poin di setiap pesanan.
              </p>
            </div>

            <Link
              to="/discover"
              className="group flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#9B421F] px-5 py-3.5 text-xs font-bold text-white shadow-lg shadow-[#9B421F]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#803517]"
            >
              Mulai Jelajahi
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </MotionCard>
    </motion.div>
  );
};
