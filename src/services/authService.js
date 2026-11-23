
const USER_STORAGE_KEY = "sipzy_user_session";
const ALL_USERS_KEY = "sipzy_registered_users";

export const authService = {
  // Mengambil sesi pengguna tanpa membuat akun demo otomatis
  getCurrentUser() {
    const raw = localStorage.getItem(USER_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  },

  // Login
  login(email, _password) {
    if (!email || !email.includes("@")) {
      return {
        success: false,
        error: "Silakan masukkan alamat email yang valid."
      };
    }

    const savedRaw = localStorage.getItem(ALL_USERS_KEY);
    const users = savedRaw ? JSON.parse(savedRaw) : [];

    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      return {
        success: false,
        error: "Akun tidak ditemukan. Silakan daftar terlebih dahulu."
      };
    }

    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify(user)
    );

    return { success: true, user };
  },

  // Registrasi
  register(name, email, phone) {
    if (!name.trim()) {
      return {
        success: false,
        error: "Nama lengkap wajib diisi."
      };
    }

    if (!email || !email.includes("@")) {
      return {
        success: false,
        error: "Alamat email yang valid wajib diisi."
      };
    }

    const savedRaw = localStorage.getItem(ALL_USERS_KEY);
    const users = savedRaw ? JSON.parse(savedRaw) : [];

    const existingUser = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (existingUser) {
      return {
        success: false,
        error: "Email sudah terdaftar. Silakan login."
      };
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || "+62 812-0000-0000",
      location: "Sleman, D.I. Yogyakarta",
      avatarUrl:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
      memberId: `SIP-${Math.floor(1000 + Math.random() * 9000)}-SLM`,
      memberSince: "November 2026",
      membershipLevel: "Bronze",
      points: 150,
      notificationsEnabled: true,
      emailUpdates: true
    };

    users.push(newUser);

    localStorage.setItem(
      ALL_USERS_KEY,
      JSON.stringify(users)
    );

    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify(newUser)
    );

    return { success: true, user: newUser };
  },

  // Update profil
  updateProfile(updates) {
    const current = this.getCurrentUser();

    if (!current) return null;

    const updated = { ...current, ...updates };

    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify(updated)
    );

    const savedRaw = localStorage.getItem(ALL_USERS_KEY);

    if (savedRaw) {
      const users = JSON.parse(savedRaw);

      const idx = users.findIndex(
        (u) => u.id === updated.id
      );

      if (idx !== -1) {
        users[idx] = updated;

        localStorage.setItem(
          ALL_USERS_KEY,
          JSON.stringify(users)
        );
      }
    }

    return updated;
  },

  // Update poin dan membership
  updatePoints(newPoints) {
    const current = this.getCurrentUser();

    if (!current) return null;

    let level = current.membershipLevel;

    if (newPoints >= 2000) {
      level = "Black Diamond";
    } else if (newPoints >= 1000) {
      level = "Gold";
    } else if (newPoints >= 400) {
      level = "Silver";
    } else {
      level = "Bronze";
    }

    return this.updateProfile({
      points: newPoints,
      membershipLevel: level
    });
  },

  // Logout
  logout() {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
};
