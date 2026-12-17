const USER_STORAGE_KEY = "sipzy_user_session";
const ALL_USERS_KEY = "sipzy_registered_users";

const readUsers = () => {
  try {
    const users = JSON.parse(localStorage.getItem(ALL_USERS_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch {
    localStorage.removeItem(ALL_USERS_KEY);
    return [];
  }
};

// PBKDF2 prevents storing raw passwords in browser storage. This is still
// prototype/local authentication; production credentials must be verified server-side.
const hashPassword = async (password, saltHex) => {
  if (!globalThis.crypto?.subtle) throw new Error("Secure password hashing requires HTTPS or localhost.");
  const encoder = new TextEncoder();
  const salt = saltHex
    ? Uint8Array.from(saltHex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)))
    : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" }, key, 256);
  const hash = Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const saltValue = Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { hash, salt: saltValue };
};

const publicUser = ({ passwordHash, passwordSalt, ...user }) => user;

export const authService = {
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  },

  async login(email, password) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail.includes("@") || !password) {
      return { success: false, error: "Masukkan email dan kata sandi yang valid." };
    }
    const user = readUsers().find((item) => String(item.email).toLowerCase() === normalizedEmail);
    if (!user) return { success: false, error: "Akun tidak ditemukan. Silakan daftar terlebih dahulu." };
    if (!user.passwordHash || !user.passwordSalt) {
      return { success: false, error: "Akun lama belum memiliki verifikasi kata sandi. Silakan daftar ulang menggunakan email yang berbeda." };
    }
    try {
      const result = await hashPassword(password, user.passwordSalt);
      if (result.hash !== user.passwordHash) return { success: false, error: "Email atau kata sandi tidak sesuai." };
      const sessionUser = publicUser(user);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(sessionUser));
      return { success: true, user: sessionUser };
    } catch {
      return { success: false, error: "Perangkat tidak mendukung proses autentikasi aman. Coba gunakan browser terbaru." };
    }
  },

  async register(name, email, phone, password) {
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPhone = String(phone || "").trim();
    if (!cleanName) return { success: false, error: "Nama lengkap wajib diisi." };
    if (!cleanEmail.includes("@")) return { success: false, error: "Alamat email yang valid wajib diisi." };
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return { success: false, error: "Format email belum benar." };
    if (!password || password.length < 6) return { success: false, error: "Kata sandi minimal 6 karakter." };
    const users = readUsers();
    if (users.some((item) => String(item.email).toLowerCase() === cleanEmail)) {
      return { success: false, error: "Email sudah terdaftar. Silakan login." };
    }
    let credentials;
    try { credentials = await hashPassword(password); }
    catch { return { success: false, error: "Tidak dapat memproses kata sandi di browser ini. Gunakan browser terbaru melalui HTTPS." }; }

    const user = {
      id: `usr_${crypto.randomUUID?.() || Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      location: "Sleman, D.I. Yogyakarta",
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
      memberId: `SIP-${Math.floor(1000 + Math.random() * 9000)}-SLM`,
      memberSince: new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" }),
      membershipLevel: "Bronze",
      points: 150,
      notificationsEnabled: true,
      emailUpdates: true,
      ...{ passwordHash: credentials.hash, passwordSalt: credentials.salt }
    };
    users.push(user);
    localStorage.setItem(ALL_USERS_KEY, JSON.stringify(users));
    const sessionUser = publicUser(user);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(sessionUser));
    return { success: true, user: sessionUser };
  },

  updateProfile(updates) {
    const current = this.getCurrentUser();
    if (!current) return null;
    const updated = { ...current, ...updates };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
    const users = readUsers();
    const index = users.findIndex((item) => item.id === updated.id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      localStorage.setItem(ALL_USERS_KEY, JSON.stringify(users));
    }
    return updated;
  },

  updatePoints(newPoints) {
    const current = this.getCurrentUser();
    if (!current) return null;
    let level = "Bronze";
    if (newPoints >= 2000) level = "Black Diamond";
    else if (newPoints >= 1000) level = "Gold";
    else if (newPoints >= 400) level = "Silver";
    return this.updateProfile({ points: newPoints, membershipLevel: level });
  },

  logout() {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
};
