
import { useState } from "react";
import {
  Outlet,
  Link,
  useLocation,
  useNavigate,
  Navigate
} from "react-router-dom";

import {
  LayoutDashboard,
  Wallet,
  Compass,
  Gift,
  Tag,
  Clock,
  ShoppingBag,
  User,
  LogOut,
  Coffee,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { ToastContainer } from "../components/common/ToastContainer";

export const DashboardLayout = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartTotalCount } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  const navItems = [
    {
      label: "Dasbor Member",
      path: "/dashboard",
      icon: LayoutDashboard,
      group: "MENU UTAMA"
    },
    {
      label: "Loyalty Wallet",
      path: "/wallet",
      icon: Wallet
    },
    {
      label: "Jelajah Kedai Kopi",
      path: "/discover",
      icon: Compass
    },
    {
      label: "Katalog Hadiah",
      path: "/rewards",
      icon: Gift
    },
    {
      label: "Promosi Sleman",
      path: "/promotions",
      icon: Tag,
      group: "AKTIVITAS"
    },
    {
      label: "Riwayat Pesanan",
      path: "/history",
      icon: Clock
    },
    {
      label: "Keranjang Saya",
      path: "/cart",
      icon: ShoppingBag,
      badge: cartTotalCount
    },
    {
      label: "Profil & Pengaturan",
      path: "/profile",
      icon: User,
      group: "AKUN"
    }
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  const isMobile = sidebarOpen;
  const showLabels = expanded || isMobile;

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#3D2117]">

      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#F4C4A3]/20 blur-[110px]" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#DDA77D]/15 blur-[110px]" />
      </div>

      {/* MOBILE OVERLAY */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-[70] bg-[#28150E]/45 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* FLOATING SIDEBAR */}
      <motion.aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        animate={{
          width: expanded ? 260 : 86
        }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 28
        }}
        className={`
          fixed left-4 top-4 bottom-4 z-[80]
          hidden lg:flex flex-col
          rounded-[28px]
          border border-white/70
          bg-white/75
          backdrop-blur-2xl
          shadow-[0_12px_45px_rgba(61,33,23,0.10)]
          overflow-hidden
        `}
      >

        {/* SIDEBAR BRAND */}
        <div className="relative flex h-[82px] shrink-0 items-center border-b border-[#F0E7DF] px-5">

          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <motion.div
              whileHover={{ rotate: 12, scale: 1.08 }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9B421F] to-[#EA8B51] text-white shadow-lg shadow-orange-900/20"
            >
              <Coffee size={23} />
            </motion.div>

            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  <h1 className="text-xl font-black tracking-[0.12em] text-[#3D2117]">
                    SIPZY
                  </h1>
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A28B7D]">
                    Coffee Loyalty
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>

        </div>

        {/* SIDEBAR PROFILE */}
        <div className="px-3 pt-5 pb-3">

          <motion.div
            layout
            className={`
              flex items-center gap-3 overflow-hidden
              rounded-2xl border border-[#F1E5DB]
              bg-gradient-to-br from-[#FFF9F3] to-[#FFF0E5]
              ${expanded ? "p-3" : "justify-center p-2"}
            `}
          >

            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover shadow-md"
            />

            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="min-w-0 flex-1 overflow-hidden whitespace-nowrap"
                >
                  <p className="truncate text-xs font-black text-[#3D2117]">
                    {user.name}
                  </p>

                  <div className="mt-1 flex items-center gap-1">
                    <Sparkles size={11} className="shrink-0 text-[#E87832]" />
                    <span className="text-[10px] font-bold text-[#9B421F]">
                      {user.membershipLevel}
                    </span>
                    <span className="text-[10px] text-[#A28B7D]">·</span>
                    <span className="text-[10px] font-bold text-[#8B7468]">
                      {user.points.toLocaleString("id-ID")} poin
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3 py-3 sidebar-scroll">

          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <div key={item.path}>

                {item.group && expanded && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-2 mt-4 px-3 text-[9px] font-black tracking-[0.18em] text-[#B49D8E]"
                  >
                    {item.group}
                  </motion.p>
                )}

                <Link
                  to={item.path}
                  title={!expanded ? item.label : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    group relative flex h-[48px] items-center gap-3
                    overflow-hidden rounded-2xl px-3
                    transition-all duration-300
                    ${
                      active
                        ? "bg-gradient-to-r from-[#9B421F] to-[#C96839] text-white shadow-lg shadow-orange-900/20"
                        : "text-[#947D70] hover:bg-[#FFF1E6] hover:text-[#9B421F]"
                    }
                    ${expanded ? "" : "justify-center"}
                  `}
                >

                  {/* ACTIVE INDICATOR */}
                  {active && (
                    <motion.div
                      layoutId="sipzy-active-menu"
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#9B421F] to-[#C96839]"
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 30
                      }}
                    />
                  )}

                  <motion.div
                    whileHover={{ scale: 1.15, rotate: active ? 0 : -5 }}
                    className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center"
                  >
                    <Icon
                      size={19}
                      strokeWidth={active ? 2.5 : 1.9}
                    />
                  </motion.div>

                  <AnimatePresence>
                    {expanded && (
                      <motion.span
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.18 }}
                        className="relative z-10 flex-1 whitespace-nowrap text-[11px] font-bold"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {item.badge > 0 && expanded && (
                    <span className={`
                      relative z-10 flex h-5 min-w-5 items-center justify-center
                      rounded-full px-1 text-[9px] font-black
                      ${active ? "bg-white text-[#9B421F]" : "bg-[#E87832] text-white"}
                    `}>
                      {item.badge}
                    </span>
                  )}

                  {item.badge > 0 && !expanded && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#E87832] ring-2 ring-white" />
                  )}

                </Link>

              </div>
            );
          })}

        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="shrink-0 border-t border-[#F0E7DF] p-3">

          <button
            onClick={handleLogout}
            title={!expanded ? "Keluar Akun" : undefined}
            className={`
              flex h-12 w-full items-center gap-3 rounded-2xl
              px-3 text-red-500 transition-all duration-300
              hover:bg-red-50 hover:text-red-700
              ${expanded ? "" : "justify-center"}
            `}
          >
            <LogOut size={19} className="shrink-0" />

            {expanded && (
              <span className="whitespace-nowrap text-[11px] font-bold">
                Keluar Akun
              </span>
            )}
          </button>

          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-1 flex h-10 w-full items-center justify-center rounded-xl text-[#A28B7D] transition hover:bg-[#FFF1E6] hover:text-[#9B421F]"
            title={expanded ? "Perkecil Sidebar" : "Perbesar Sidebar"}
          >
            {expanded ? (
              <PanelLeftClose size={17} />
            ) : (
              <PanelLeftOpen size={17} />
            )}
          </button>

        </div>

      </motion.aside>

      {/* MOBILE SIDEBAR */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -320, opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0.5 }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 30
            }}
            className="fixed left-0 top-0 bottom-0 z-[90] flex w-[285px] flex-col rounded-r-[28px] border-r border-white/70 bg-[#FFFCF8]/95 shadow-2xl backdrop-blur-2xl lg:hidden"
          >

            <div className="flex h-20 items-center justify-between border-b border-[#F0E7DF] px-5">

              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9B421F] to-[#E87832] text-white">
                  <Coffee size={23} />
                </div>

                <div>
                  <h1 className="text-xl font-black tracking-widest">
                    SIPZY
                  </h1>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-[#A28B7D]">
                    Coffee Loyalty
                  </p>
                </div>
              </Link>

              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-xl p-2 text-[#8B7468] hover:bg-[#F5E7DA]"
              >
                <X size={20} />
              </button>

            </div>

            <div className="p-4">
              <div className="flex items-center gap-3 rounded-2xl border border-[#F1E5DB] bg-[#FFF5ED] p-3">

                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-11 w-11 rounded-full border-2 border-white object-cover"
                />

                <div className="min-w-0">
                  <p className="truncate text-xs font-black">
                    {user.name}
                  </p>

                  <p className="mt-1 text-[10px] font-bold text-[#9B421F]">
                    {user.membershipLevel} Member · {user.points.toLocaleString("id-ID")} poin
                  </p>
                </div>

              </div>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto px-4 py-2">

              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex h-12 items-center justify-between rounded-2xl px-4
                      text-xs font-bold transition-all
                      ${
                        active
                          ? "bg-gradient-to-r from-[#9B421F] to-[#C96839] text-white shadow-lg"
                          : "text-[#8B7468] hover:bg-[#FFF1E6] hover:text-[#9B421F]"
                      }
                    `}
                  >

                    <span className="flex items-center gap-3">
                      <Icon size={18} />
                      {item.label}
                    </span>

                    {item.badge > 0 && (
                      <span className="rounded-full bg-[#E87832] px-2 py-1 text-[9px] font-black text-white">
                        {item.badge}
                      </span>
                    )}

                  </Link>
                );
              })}

            </div>

            <div className="border-t border-[#F0E7DF] p-4">
              <button
                onClick={handleLogout}
                className="flex h-12 w-full items-center gap-3 rounded-2xl px-4 text-xs font-bold text-red-500 transition hover:bg-red-50"
              >
                <LogOut size={18} />
                Keluar Akun
              </button>
            </div>

          </motion.aside>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex min-h-screen min-w-0 flex-col lg:pl-[118px]">

        {/* TOP HEADER */}
        <header className="sticky top-0 z-40 flex h-[76px] items-center justify-between gap-3 border-b border-white/70 bg-[#F8F5F0]/80 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

          <div className="flex min-w-0 items-center gap-3">

            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F0E5DA] bg-white/80 text-[#3D2117] shadow-sm transition hover:bg-[#FFF0E5] lg:hidden"
              aria-label="Buka navigasi"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-[#A28B7D] sm:text-xs">
                Area Member Sleman
              </p>

              <h2 className="truncate text-xs font-black text-[#3D2117] sm:text-sm">
                Ekosistem Kopi Sleman, Yogyakarta
              </h2>
            </div>

          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">

            <Link
              to="/discover"
              className="hidden items-center gap-2 rounded-xl border border-[#F0E5DA] bg-white/80 px-4 py-2.5 text-[11px] font-bold text-[#9B421F] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FFF0E5] md:flex"
            >
              <Compass size={15} />
              Jelajah Kedai
              <ChevronRight size={13} />
            </Link>

            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#F0E5DA] bg-white/80 text-[#3D2117] shadow-sm transition hover:bg-[#FFF0E5]"
              aria-label="Lihat Keranjang"
            >
              <ShoppingBag size={17} />

              {cartTotalCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E87832] px-1 text-[9px] font-black text-white">
                  {cartTotalCount}
                </span>
              )}
            </Link>

            <Link
              to="/wallet"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#9B421F] to-[#C96839] px-3 py-2.5 text-white shadow-md shadow-orange-900/10 transition hover:-translate-y-0.5 sm:px-4"
            >
              <Wallet size={15} />

              <span className="text-[10px] font-black tabular-nums sm:text-xs">
                {user.points.toLocaleString("id-ID")}
                <span className="ml-1 hidden sm:inline">POIN</span>
              </span>
            </Link>

            <Link to="/profile" className="shrink-0">
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-md"
              />
            </Link>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 pb-28 pt-6 sm:px-7 lg:px-9 lg:pb-8 lg:pt-8">
          <Outlet />
        </main>

      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-[60] border-t border-[#F0E5DA] bg-white/90 shadow-[0_-8px_30px_rgba(61,33,23,0.08)] backdrop-blur-2xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >

        <div className="mx-auto grid max-w-lg grid-cols-5 px-2 pb-1 pt-2">

          {[
            {
              label: "Home",
              path: "/dashboard",
              icon: LayoutDashboard
            },
            {
              label: "Jelajah",
              path: "/discover",
              icon: Compass
            },
            {
              label: "Wallet",
              path: "/wallet",
              icon: Wallet
            },
            {
              label: "Riwayat",
              path: "/history",
              icon: Clock
            },
            {
              label: "Profil",
              path: "/profile",
              icon: User
            }
          ].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex flex-col items-center gap-1 py-1"
              >

                <motion.div
                  whileTap={{ scale: 0.85 }}
                  className={`
                    relative flex h-9 w-11 items-center justify-center rounded-xl
                    transition-all duration-300
                    ${
                      active
                        ? "bg-gradient-to-br from-[#9B421F] to-[#C96839] text-white shadow-lg shadow-orange-900/20"
                        : "text-[#A89487]"
                    }
                  `}
                >
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.5 : 1.8}
                  />

                  {active && (
                    <motion.div
                      layoutId="mobile-active-indicator"
                      className="absolute -bottom-1 h-1 w-4 rounded-full bg-[#E87832]"
                    />
                  )}
                </motion.div>

                <span className={`
                  text-[9px] tracking-wide
                  ${active ? "font-black text-[#9B421F]" : "font-medium text-[#A89487]"}
                `}>
                  {item.label}
                </span>

              </Link>
            );
          })}

        </div>

      </nav>

      <ToastContainer />

    </div>
  );
};
