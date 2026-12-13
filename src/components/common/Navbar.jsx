
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Coffee,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Wallet,
  CreditCard,
  ChevronDown,
  Sparkles,
  Home,
  Compass,
  Gift,
  Tag,
  Info
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartTotalCount } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navLinks = [
    { label: "Beranda", path: "/", icon: Home },
    { label: "Jelajah Kedai", path: "/discover", icon: Compass },
    { label: "Rewards", path: "/rewards", icon: Gift },
    { label: "Promosi", path: "/promotions", icon: Tag },
    { label: "Tentang Kami", path: "/about", icon: Info }
  ];

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate("/");
  };

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  const mobileLinks = [
    {
      label: "Beranda",
      path: "/",
      icon: Home
    },
    {
      label: "Jelajah",
      path: "/discover",
      icon: Compass
    },
    {
      label: isAuthenticated ? "Wallet" : "Rewards",
      path: isAuthenticated ? "/wallet" : "/rewards",
      icon: Wallet
    },
    {
      label: isAuthenticated ? "Riwayat" : "Promosi",
      path: isAuthenticated ? "/history" : "/promotions",
      icon: CreditCard
    },
    {
      label: "Profil",
      path: isAuthenticated ? "/profile" : "/login",
      icon: UserIcon
    }
  ];

  return (
    <>
      {/* ================================
          DESKTOP & MOBILE TOP NAVBAR
      ================================= */}

      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">

        <div className="
          relative mx-auto flex h-[66px] max-w-[1450px]
          items-center justify-between gap-3
          rounded-full border border-white/80
          bg-white/90 px-3 sm:px-5
          shadow-[0_8px_35px_rgba(61,33,23,0.09)]
          backdrop-blur-2xl
        ">

          {/* LOGO */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <motion.div
              whileHover={{ rotate: 10, scale: 1.08 }}
              className="
                flex h-10 w-10 items-center justify-center
                rounded-full bg-gradient-to-br
                from-[#9B421F] to-[#E87832]
                text-white shadow-md shadow-orange-950/20
              "
            >
              <Coffee size={21} />
            </motion.div>

            <div className="flex flex-col">
              <span className="
                text-lg font-black leading-none
                tracking-[0.12em] text-[#3D2117]
                transition-colors group-hover:text-[#9B421F]
              ">
                SIPZY
              </span>

              <span className="
                mt-1 text-[9px] font-semibold
                uppercase tracking-[0.12em] text-[#A28B7D]
              ">
                Satu Platform Kopi
              </span>
            </div>
          </Link>

          {/* DESKTOP FLOATING PILL MENU */}
          <nav className="
            hidden flex-1 items-center justify-center
            lg:flex
          ">
            <div className="
              flex items-center gap-1
              rounded-full bg-[#F8F5F0]/80 p-1.5
            ">

              {navLinks.map((link) => {
                const active = isActive(link.path);
                const Icon = link.icon;

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="
                      relative flex items-center gap-2
                      whitespace-nowrap rounded-full
                      px-4 py-2.5 text-[11px]
                      font-semibold transition-colors
                    "
                  >

                    {active && (
                      <motion.div
                        layoutId="sipzy-public-navbar"
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 28
                        }}
                        className="
                          absolute inset-0 rounded-full
                          bg-gradient-to-r
                          from-[#9B421F] to-[#C96839]
                          shadow-md shadow-orange-900/15
                        "
                      />
                    )}

                    <Icon
                      size={15}
                      className={`
                        relative z-10
                        ${active ? "text-white" : "text-[#A28B7D]"}
                      `}
                    />

                    <span className={`
                      relative z-10
                      ${active ? "text-white" : "text-[#806B5F]"}
                    `}>
                      {link.label}
                    </span>

                  </Link>
                );
              })}

            </div>
          </nav>

          {/* RIGHT ACTIONS */}
          <div className="flex shrink-0 items-center gap-2">

            {/* CART */}
            <Link
              to="/cart"
              aria-label="Buka keranjang"
              className="
                relative flex h-10 w-10 items-center
                justify-center rounded-full
                text-[#3D2117] transition
                hover:bg-[#FFF0E5] hover:text-[#9B421F]
              "
            >
              <ShoppingBag size={19} />

              {cartTotalCount > 0 && (
                <span className="
                  absolute right-0 top-0 flex h-[17px]
                  min-w-[17px] items-center justify-center
                  rounded-full bg-[#E87832] px-1
                  text-[9px] font-black text-white
                  ring-2 ring-white
                ">
                  {cartTotalCount}
                </span>
              )}
            </Link>

            {/* AUTHENTICATED USER */}
            {isAuthenticated && user ? (
              <div className="relative">

                <button
                  onClick={() =>
                    setProfileDropdownOpen(!profileDropdownOpen)
                  }
                  className="
                    flex items-center gap-2 rounded-full
                    border border-[#F0E5DA] bg-white
                    py-1.5 pl-3 pr-1.5
                    transition hover:border-[#E87832]/50
                    hover:shadow-sm
                  "
                >
                  <div className="hidden text-right sm:block">
                    <p className="text-[11px] font-bold text-[#3D2117]">
                      {user.name.split(" ")[0]}
                    </p>

                    <p className="text-[9px] font-semibold text-[#9B421F]">
                      {(user.points ?? 0).toLocaleString("id-ID")} poin
                    </p>
                  </div>

                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="
                      h-8 w-8 rounded-full
                      border border-[#F0E5DA]
                      object-cover
                    "
                  />

                  <ChevronDown
                    size={13}
                    className="mr-1 text-[#A28B7D]"
                  />
                </button>

                {/* PROFILE DROPDOWN */}
                <AnimatePresence>
                  {profileDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setProfileDropdownOpen(false)}
                      />

                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="
                          absolute right-0 top-full z-50 mt-3
                          w-60 overflow-hidden rounded-2xl
                          border border-[#F0E5DA]
                          bg-white shadow-xl
                        "
                      >

                        <div className="border-b border-[#F5E7DA] px-4 py-3">
                          <p className="truncate text-xs font-black text-[#3D2117]">
                            {user.name}
                          </p>

                          <p className="mt-1 truncate text-[10px] text-[#A28B7D]">
                            {user.email}
                          </p>

                          <div className="
                            mt-2 inline-flex items-center gap-1
                            rounded-full border border-[#F5E7DA]
                            bg-[#FFF9F3] px-2 py-1
                            text-[9px] font-bold text-[#9B421F]
                          ">
                            <Sparkles size={11} className="text-[#E87832]" />
                            Member {user.membershipLevel}
                          </div>
                        </div>

                        <div className="space-y-1 p-2">

                          {[
                            {
                              label: "Dasbor Member",
                              path: "/dashboard",
                              icon: LayoutDashboard
                            },
                            {
                              label: "Loyalty Wallet",
                              path: "/wallet",
                              icon: Wallet
                            },
                            {
                              label: "Riwayat Pesanan",
                              path: "/history",
                              icon: CreditCard
                            },
                            {
                              label: "Profil & Pengaturan",
                              path: "/profile",
                              icon: UserIcon
                            }
                          ].map((item) => {
                            const Icon = item.icon;

                            return (
                              <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setProfileDropdownOpen(false)}
                                className="
                                  flex items-center gap-3
                                  rounded-xl px-3 py-2.5
                                  text-[11px] font-semibold
                                  text-[#6F594C] transition
                                  hover:bg-[#FFF3E9] hover:text-[#9B421F]
                                "
                              >
                                <Icon size={16} className="text-[#C85A2A]" />
                                {item.label}
                              </Link>
                            );
                          })}

                        </div>

                        <div className="border-t border-[#F5E7DA] p-2">
                          <button
                            onClick={handleLogout}
                            className="
                              flex w-full items-center gap-3
                              rounded-xl px-3 py-2.5
                              text-[11px] font-bold text-red-500
                              transition hover:bg-red-50
                            "
                          >
                            <LogOut size={16} />
                            Keluar Akun
                          </button>
                        </div>

                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">

                <Link
                  to="/login"
                  className="
                    rounded-full px-3 py-2
                    text-[11px] font-bold text-[#3D2117]
                    transition hover:text-[#9B421F]
                  "
                >
                  Masuk
                </Link>

                <Link
                  to="/register"
                  className="
                    rounded-full bg-gradient-to-r
                    from-[#9B421F] to-[#C96839]
                    px-4 py-2.5 text-[11px]
                    font-bold text-white shadow-md
                    transition hover:-translate-y-0.5
                    hover:shadow-lg
                  "
                >
                  Gabung SIPZY
                </Link>

              </div>
            )}

          </div>

        </div>
      </header>

      {/* ================================
          MOBILE BOTTOM TAB BAR
      ================================= */}

      <nav
        className="
          fixed bottom-0 left-0 right-0 z-[70]
          px-3 pb-[max(9px,env(safe-area-inset-bottom))]
          pt-2 md:hidden
        "
      >

        <div className="
          mx-auto grid max-w-[520px] grid-cols-5
          rounded-[25px] border border-white/80
          bg-white/95 p-2
          shadow-[0_-8px_30px_rgba(61,33,23,0.12)]
          backdrop-blur-2xl
        ">

          {mobileLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.label}
                to={item.path}
                className="
                  relative flex min-w-0 flex-col
                  items-center justify-center
                  gap-1 rounded-2xl py-2
                "
              >

                {active && (
                  <motion.div
                    layoutId="sipzy-mobile-navbar"
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 28
                    }}
                    className="
                      absolute inset-0 rounded-2xl
                      bg-[#FFF0E5]
                    "
                  />
                )}

                <motion.div
                  whileTap={{ scale: 0.82 }}
                  className={`
                    relative z-10 flex h-6 items-center
                    justify-center
                    ${active ? "text-[#9B421F]" : "text-[#A89487]"}
                  `}
                >
                  <Icon
                    size={20}
                    strokeWidth={active ? 2.5 : 1.8}
                  />
                </motion.div>

                <span className={`
                  relative z-10 whitespace-nowrap
                  text-[9px] tracking-wide
                  ${
                    active
                      ? "font-black text-[#9B421F]"
                      : "font-medium text-[#A89487]"
                  }
                `}>
                  {item.label}
                </span>

                {active && (
                  <motion.div
                    layoutId="sipzy-mobile-indicator"
                    className="
                      absolute bottom-1 h-1 w-1
                      rounded-full bg-[#E87832]
                    "
                  />
                )}

              </Link>
            );
          })}

        </div>
      </nav>

    </>
  );
};
