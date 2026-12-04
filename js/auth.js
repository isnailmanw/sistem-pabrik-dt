/**
 * auth.js — Login, logout, dan hak akses pengguna (Admin dan Pimpinan)
 */

(function (window) {
  'use strict';

  const ROLE_LABELS = {
    admin: 'Admin',
    pimpinan: 'Pimpinan'
  };

  const BASE_USERS = [
    {
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      displayName: 'Budi Santoso',
      homePage: 'pages/dashboard-admin.html'
    },
    {
      username: 'pimpinan',
      password: 'pimpinan123',
      role: 'pimpinan',
      displayName: 'Hendra Wijaya',
      homePage: 'pages/dashboard-pimpinan.html'
    }
  ];

  function storageKey(name, fallback) {
    return window.StorageAPI ? window.StorageAPI.KEYS[name] : fallback;
  }

  function makeInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function readOverrides() {
    try {
      const raw = localStorage.getItem(storageKey('AKUN', 'duaudang_v1_akun'));
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeOverrides(data) {
    localStorage.setItem(storageKey('AKUN', 'duaudang_v1_akun'), JSON.stringify(data));
  }

  function getUsers() {
    const overrides = readOverrides();
    return BASE_USERS.map(function (u) {
      const o = overrides[u.username] || {};
      return Object.assign({}, u, {
        displayName: o.displayName || u.displayName,
        password: o.password || u.password,
        roleLabel: ROLE_LABELS[u.role]
      });
    });
  }

  function findUser(username) {
    return getUsers().find(function (u) { return u.username === username; }) || null;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(storageKey('SESSION', 'duaudang_v1_session'));
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !s.role) return null;
      const user = findUser(s.username);
      if (user) {
        s.displayName = user.displayName;
        s.initials = makeInitials(user.displayName);
      }
      s.roleLabel = ROLE_LABELS[s.role] || s.roleLabel;
      return s;
    } catch (e) {
      return null;
    }
  }

  function setSession(user) {
    const sessionData = {
      username: user.username,
      role: user.role,
      displayName: user.displayName,
      roleLabel: ROLE_LABELS[user.role],
      initials: makeInitials(user.displayName),
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(storageKey('SESSION', 'duaudang_v1_session'), JSON.stringify(sessionData));
    return sessionData;
  }

  function clearSession() {
    localStorage.removeItem(storageKey('SESSION', 'duaudang_v1_session'));
  }

  function login(username, password) {
    const cleanName = String(username || '').trim().toLowerCase();
    const cleanPass = String(password || '');

    if (!cleanName || !cleanPass) {
      return { ok: false, message: 'Username dan password harus diisi.' };
    }

    const found = getUsers().find(function (u) {
      return u.username.toLowerCase() === cleanName && u.password === cleanPass;
    });

    if (!found) {
      return { ok: false, message: 'Username atau password salah. Silakan periksa kembali.' };
    }

    const session = setSession(found);
    return { ok: true, user: session, redirectTo: found.homePage };
  }

  function updateDisplayName(username, newName) {
    const name = String(newName || '').trim();
    if (name.length < 3) {
      return { ok: false, message: 'Nama minimal 3 huruf.' };
    }
    const overrides = readOverrides();
    overrides[username] = Object.assign({}, overrides[username], { displayName: name });
    writeOverrides(overrides);
    return { ok: true };
  }

  function changePassword(username, oldPassword, newPassword) {
    const user = findUser(username);
    if (!user || user.password !== String(oldPassword || '')) {
      return { ok: false, message: 'Password lama tidak sesuai.' };
    }
    if (String(newPassword || '').length < 6) {
      return { ok: false, message: 'Password baru minimal 6 karakter.' };
    }
    const overrides = readOverrides();
    overrides[username] = Object.assign({}, overrides[username], { password: String(newPassword) });
    writeOverrides(overrides);
    return { ok: true };
  }

  function getHomeUrl(role, basePath) {
    const prefix = typeof basePath === 'string' ? basePath : '../';
    if (role === 'pimpinan') {
      return prefix + 'pages/dashboard-pimpinan.html';
    }
    return prefix + 'pages/dashboard-admin.html';
  }

  function requireAuth(allowedRoles, basePath) {
    const prefix = typeof basePath === 'string' ? basePath : '../';
    const session = getSession();

    if (!session) {
      window.location.replace(prefix + 'login.html');
      return null;
    }

    if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
      if (allowedRoles.indexOf(session.role) === -1) {
        window.location.replace(getHomeUrl(session.role, prefix));
        return null;
      }
    }

    return session;
  }

  function logout(basePath) {
    const prefix = typeof basePath === 'string' ? basePath : '../';
    clearSession();
    window.location.href = prefix + 'login.html';
  }

  window.AuthAPI = {
    getSession: getSession,
    login: login,
    logout: logout,
    requireAuth: requireAuth,
    getHomeUrl: getHomeUrl,
    updateDisplayName: updateDisplayName,
    changePassword: changePassword
  };
})(window);
