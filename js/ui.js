/**
 * ui.js — Komponen tampilan bersama (sidebar, header, modal, notifikasi, format)
 */

(function (window) {
  'use strict';

  function icon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  const ICONS = {
    dashboard: icon('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
    users: icon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    orders: icon('<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>'),
    inbox: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
    outbox: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'),
    truck: icon('<rect x="1" y="4" width="15" height="12" rx="1.5"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>'),
    history: icon('<path d="M4 4v6h6"/><path d="M3.5 13a8.5 8.5 0 1 0 2-6.5L4 10"/><polyline points="12 8 12 12.5 15 14"/>'),
    user: icon('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    logout: icon('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'),
    menu: icon('<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>'),
    plus: icon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
    search: icon('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'),
    box: icon('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><polyline points="3.3 7.5 12 12.5 20.7 7.5"/><line x1="12" y1="22" x2="12" y2="12.5"/>'),
    alert: icon('<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12.5"/><line x1="12" y1="16" x2="12.01" y2="16"/>'),
    check: icon('<circle cx="12" cy="12" r="9"/><polyline points="8 12.5 11 15.5 16 9.5"/>'),
    wallet: icon('<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>')
  };

  function getMenuItemsForRole(role) {
    if (role === 'pimpinan') {
      return [
        { section: 'Ringkasan' },
        { id: 'dashboard-pimpinan', label: 'Dashboard', href: 'dashboard-pimpinan.html', icon: ICONS.dashboard },
        { section: 'Pengiriman dan Transaksi' },
        { id: 'jadwal-pengiriman', label: 'Jadwal Pengiriman', href: 'jadwal-pengiriman.html', icon: ICONS.truck },
        { id: 'riwayat-transaksi', label: 'Riwayat Transaksi', href: 'riwayat-transaksi.html', icon: ICONS.history },
        { section: 'Akun' },
        { id: 'profil', label: 'Profil', href: 'profil.html', icon: ICONS.user },
        { id: 'keluar', label: 'Keluar', action: 'logout', icon: ICONS.logout }
      ];
    }

    return [
      { section: 'Ringkasan' },
      { id: 'dashboard-admin', label: 'Dashboard', href: 'dashboard-admin.html', icon: ICONS.dashboard },
      { section: 'Data Utama' },
      { id: 'pembeli', label: 'Data Pembeli', href: 'pembeli.html', icon: ICONS.users },
      { id: 'pesanan', label: 'Data Pesanan', href: 'pesanan.html', icon: ICONS.orders },
      { section: 'Persediaan' },
      { id: 'barang-masuk', label: 'Barang Masuk', href: 'barang-masuk.html', icon: ICONS.inbox },
      { id: 'barang-keluar', label: 'Barang Keluar', href: 'barang-keluar.html', icon: ICONS.outbox },
      { section: 'Pengiriman dan Transaksi' },
      { id: 'jadwal-pengiriman', label: 'Jadwal Pengiriman', href: 'jadwal-pengiriman.html', icon: ICONS.truck },
      { id: 'riwayat-transaksi', label: 'Riwayat Transaksi', href: 'riwayat-transaksi.html', icon: ICONS.history },
      { section: 'Akun' },
      { id: 'profil', label: 'Profil', href: 'profil.html', icon: ICONS.user },
      { id: 'keluar', label: 'Keluar', action: 'logout', icon: ICONS.logout }
    ];
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  function formatNumber(amount) {
    return (Number(amount) || 0).toLocaleString('id-ID');
  }

  function formatDateID(dateStr) {
    if (!dateStr) return '-';
    const parts = String(dateStr).split('-');
    if (parts.length !== 3) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
    const mIdx = parseInt(parts[1], 10) - 1;
    const monthName = months[mIdx] || parts[1];
    return `${parseInt(parts[2], 10)} ${monthName} ${parts[0]}`;
  }

  function statusBadge(status) {
    let s = String(status || '').trim();
    if (window.StorageAPI && ['Belum Dikirim', 'Dalam Pengiriman', 'Terkirim'].indexOf(s) !== -1) {
      s = window.StorageAPI.normalizeDelivery(s);
    }
    const map = {
      'Selesai': 'badge-success',
      'Lunas': 'badge-success',
      'Sesuai Pesanan': 'badge-success',
      'Dikirim': 'badge-info',
      'Siap Dikirim': 'badge-info',
      'Dalam Persiapan': 'badge-warning',
      'Diproses': 'badge-warning',
      'Belum Lunas': 'badge-warning',
      'Menunggu': 'badge-neutral',
      'Menunggu Diproses': 'badge-neutral',
      'Perlu Dicek': 'badge-danger'
    };
    const cls = map[s] || 'badge-neutral';
    return `<span class="badge ${cls}">${escapeHtml(s || '-')}</span>`;
  }

  function emptyRow(colspan, title, text) {
    return `
      <tr>
        <td colspan="${colspan}">
          <div class="empty-state">
            ${ICONS.box}
            <h4>${escapeHtml(title)}</h4>
            <p>${escapeHtml(text)}</p>
          </div>
        </td>
      </tr>
    `;
  }

  function ensureToastContainer() {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type) {
    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type || 'success'}`;
    toast.innerHTML = `
      <div>${escapeHtml(message)}</div>
      <button type="button" class="btn-close" aria-label="Tutup">&times;</button>
    `;
    toast.querySelector('.btn-close').addEventListener('click', function () {
      toast.remove();
    });
    container.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 4000);
  }

  function ensureConfirmModal() {
    let modal = document.getElementById('globalConfirmModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'globalConfirmModal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirmModalTitle">
          <div class="modal-header">
            <h3 id="confirmModalTitle">Konfirmasi</h3>
            <button type="button" class="btn-close" id="confirmModalClose" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body">
            <p id="confirmModalMessage" class="confirm-message"></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" id="confirmModalCancel">Batal</button>
            <button type="button" class="btn btn-danger-solid" id="confirmModalOk">Ya, Lanjutkan</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    return modal;
  }

  function showConfirm(options) {
    const modal = ensureConfirmModal();
    const titleEl = modal.querySelector('#confirmModalTitle');
    const msgEl = modal.querySelector('#confirmModalMessage');
    const okBtn = modal.querySelector('#confirmModalOk');
    const cancelBtn = modal.querySelector('#confirmModalCancel');
    const closeBtn = modal.querySelector('#confirmModalClose');

    titleEl.textContent = (options && options.title) || 'Konfirmasi';
    msgEl.textContent = (options && options.message) || 'Apakah Anda yakin ingin melanjutkan?';
    okBtn.textContent = (options && options.confirmText) || 'Ya, Lanjutkan';
    okBtn.className = 'btn ' + ((options && options.confirmClass) || 'btn-danger-solid');

    modal.classList.add('open');
    cancelBtn.focus();

    function cleanup() {
      modal.classList.remove('open');
      okBtn.onclick = null;
      cancelBtn.onclick = null;
      closeBtn.onclick = null;
    }

    okBtn.onclick = function () {
      cleanup();
      if (options && typeof options.onConfirm === 'function') {
        options.onConfirm();
      }
    };
    cancelBtn.onclick = cleanup;
    closeBtn.onclick = cleanup;
  }

  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.add('open');
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove('open');
  }

  function bindModalCloseHandlers(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.addEventListener('click', function (e) {
      if (e.target === el) {
        closeModal(modalId);
      }
    });
    el.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(modalId);
      });
    });
  }

  // Hapus parameter ?tambah=1 / ?pesanan=... dari alamat setelah dipakai
  function clearQueryString() {
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch (e) { /* diabaikan */ }
  }

  function initPageShell(config) {
    const activePage = config.activePage;
    const pageTitle = config.title;
    const pageSubtitle = config.subtitle || '';
    const allowedRoles = config.allowedRoles || ['admin', 'pimpinan'];

    const session = window.AuthAPI.requireAuth(allowedRoles, '../');
    if (!session) return null;

    const sidebarEl = document.getElementById('appSidebar');
    const headerEl = document.getElementById('appHeader');
    const overlayEl = document.getElementById('sidebarOverlay');

    if (sidebarEl) {
      const items = getMenuItemsForRole(session.role);
      const navHtml = items.map(function (item) {
        if (item.section) {
          return `<div class="nav-section-label">${escapeHtml(item.section)}</div>`;
        }
        if (item.action === 'logout') {
          return `
            <button type="button" class="nav-link nav-button" id="btnLogout">
              ${item.icon}
              <span>${escapeHtml(item.label)}</span>
            </button>
          `;
        }
        const isActive = item.id === activePage;
        return `
          <a href="${item.href}" class="nav-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>
            ${item.icon}
            <span>${escapeHtml(item.label)}</span>
          </a>
        `;
      }).join('');

      sidebarEl.innerHTML = `
        <div class="sidebar-brand">
          <div class="sidebar-brand-logo">
            <img src="../assets/images/logo-dua-udang.svg" alt="Logo CV. Dua Udang">
          </div>
          <div class="sidebar-brand-text">
            <h1>CV. Dua Udang</h1>
            <span>Sistem Informasi Operasional Pabrik</span>
          </div>
        </div>
        <nav class="sidebar-nav" aria-label="Menu utama">
          ${navHtml}
        </nav>
      `;

      const logoutBtn = sidebarEl.querySelector('#btnLogout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          showConfirm({
            title: 'Keluar dari Sistem',
            message: 'Apakah Anda yakin ingin keluar?',
            confirmText: 'Ya, Keluar',
            confirmClass: 'btn-primary',
            onConfirm: function () {
              window.AuthAPI.logout('../');
            }
          });
        });
      }
    }

    if (headerEl) {
      const readOnlyNote = session.role === 'pimpinan'
        ? '<span class="readonly-pill">Hanya melihat data</span>'
        : '';

      headerEl.innerHTML = `
        <div class="header-left">
          <button type="button" class="btn-menu-toggle" id="btnMenuToggle" aria-label="Buka menu">
            ${ICONS.menu}
          </button>
          <div class="page-title-group">
            <h2>${escapeHtml(pageTitle)}</h2>
            <p>${escapeHtml(pageSubtitle)}</p>
          </div>
        </div>
        <div class="header-right">
          ${readOnlyNote}
          <a href="profil.html" class="header-profile" title="Buka profil">
            <div class="header-profile-meta">
              <strong>${escapeHtml(session.displayName)}</strong>
              <span>${escapeHtml(session.roleLabel)}</span>
            </div>
            <div class="user-avatar">${escapeHtml(session.initials)}</div>
          </a>
        </div>
      `;

      const menuBtn = headerEl.querySelector('#btnMenuToggle');
      if (menuBtn && sidebarEl && overlayEl) {
        menuBtn.addEventListener('click', function () {
          sidebarEl.classList.toggle('open');
          overlayEl.classList.toggle('open');
        });
      }
    }

    if (overlayEl && sidebarEl) {
      overlayEl.addEventListener('click', function () {
        sidebarEl.classList.remove('open');
        overlayEl.classList.remove('open');
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      document.querySelectorAll('.modal-backdrop.open').forEach(function (m) {
        m.classList.remove('open');
      });
    });

    return session;
  }

  window.UI = {
    ICONS: ICONS,
    escapeHtml: escapeHtml,
    formatRupiah: formatRupiah,
    formatNumber: formatNumber,
    formatDateID: formatDateID,
    statusBadge: statusBadge,
    emptyRow: emptyRow,
    showToast: showToast,
    showConfirm: showConfirm,
    openModal: openModal,
    closeModal: closeModal,
    bindModalCloseHandlers: bindModalCloseHandlers,
    clearQueryString: clearQueryString,
    initPageShell: initPageShell
  };
})(window);
