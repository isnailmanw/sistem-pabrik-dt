/**
 * profil.js — Profil pengguna: ubah nama dan ganti password
 */

(function (window) {
  'use strict';

  function fillProfile(session) {
    document.getElementById('profileAvatar').textContent = session.initials;
    document.getElementById('profileName').textContent = session.displayName;
    document.getElementById('profileRole').textContent = session.roleLabel;
    document.getElementById('usernameView').value = session.username;
    document.getElementById('nameInput').value = session.displayName;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'profil',
      title: 'Profil',
      subtitle: 'Data akun dan keamanan',
      allowedRoles: ['admin', 'pimpinan']
    });
    if (!session) return;

    fillProfile(session);

    document.getElementById('nameForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const result = window.AuthAPI.updateDisplayName(session.username, document.getElementById('nameInput').value);
      if (!result.ok) {
        window.UI.showToast(result.message, 'error');
        return;
      }
      window.UI.showToast('Nama berhasil disimpan.', 'success');
      const fresh = window.AuthAPI.getSession();
      fillProfile(fresh);
      const meta = document.querySelector('.header-profile-meta strong');
      const avatar = document.querySelector('.header-profile .user-avatar');
      if (meta) meta.textContent = fresh.displayName;
      if (avatar) avatar.textContent = fresh.initials;
    });

    document.getElementById('passwordForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const oldPass = document.getElementById('oldPasswordInput').value;
      const newPass = document.getElementById('newPasswordInput').value;
      const confirmPass = document.getElementById('confirmPasswordInput').value;

      if (!oldPass || !newPass || !confirmPass) {
        window.UI.showToast('Semua kolom password harus diisi.', 'error');
        return;
      }
      if (newPass !== confirmPass) {
        window.UI.showToast('Password baru dan pengulangannya tidak sama.', 'error');
        return;
      }
      const result = window.AuthAPI.changePassword(session.username, oldPass, newPass);
      if (!result.ok) {
        window.UI.showToast(result.message, 'error');
        return;
      }
      e.target.reset();
      window.UI.showToast('Password berhasil diganti. Gunakan password baru saat masuk berikutnya.', 'success');
    });
  });
})(window);
