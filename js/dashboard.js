/**
 * dashboard.js — Dashboard Admin dan Dashboard Pimpinan
 */

(function (window) {
  'use strict';

  const UI = function () { return window.UI; };
  const ORDER_STATUSES = ['Menunggu Diproses', 'Diproses', 'Siap Dikirim', 'Selesai'];

  function formatLongDate() {
    try {
      return new Date().toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
    } catch (e) {
      return window.UI.formatDateID(window.StorageAPI.getTodayString(0));
    }
  }

  function setGreeting(session) {
    const t = document.getElementById('greetingTitle');
    const d = document.getElementById('greetingDate');
    if (t) t.textContent = 'Selamat datang, ' + session.displayName;
    if (d) d.textContent = formatLongDate();
  }

  function statCard(opts) {
    const tag = opts.href ? 'a' : 'div';
    const href = opts.href ? ` href="${opts.href}"` : '';
    return `
      <${tag} class="stat-card${opts.href ? ' stat-link' : ''}"${href}>
        <div class="stat-icon ${opts.tone}">${opts.icon}</div>
        <div class="stat-body">
          <div class="stat-label">${UI().escapeHtml(opts.label)}</div>
          <div class="stat-value${opts.small ? ' stat-value-sm' : ''}">${opts.value}</div>
        </div>
      </${tag}>
    `;
  }

  function renderActivity(listEl, aktivitas) {
    if (!listEl) return;
    if (aktivitas.length === 0) {
      listEl.innerHTML = '<li><div class="empty-state compact"><p>Belum ada aktivitas yang tercatat.</p></div></li>';
      return;
    }
    listEl.innerHTML = aktivitas.slice(0, 6).map(function (act) {
      const dot = act.kategori === 'keluar' ? 'green' : (act.kategori === 'masuk' ? 'amber' : '');
      return `
        <li class="activity-item">
          <span class="activity-dot ${dot}"></span>
          <div>
            <div class="activity-text">${UI().escapeHtml(act.pesan)}</div>
            <div class="activity-time">${UI().escapeHtml(act.waktu)}</div>
          </div>
        </li>
      `;
    }).join('');
  }

  function renderStatusChart(pesanan) {
    const host = document.getElementById('statusBars');
    if (!host) return;
    const counts = ORDER_STATUSES.map(function (st) {
      return pesanan.filter(function (p) { return p.status === st; }).length;
    });
    const max = Math.max.apply(null, counts.concat([1]));
    const tones = ['neutral', 'amber', 'terracotta', 'green'];

    if (pesanan.length === 0) {
      host.innerHTML = '<div class="empty-state compact"><p>Belum ada pesanan untuk ditampilkan.</p></div>';
      return;
    }

    host.innerHTML = ORDER_STATUSES.map(function (label, i) {
      const width = counts[i] === 0 ? 0 : Math.max(6, Math.round((counts[i] / max) * 100));
      return `
        <div class="status-bar-row">
          <div class="status-bar-head">
            <span>${UI().escapeHtml(label)}</span>
            <strong>${counts[i]} pesanan</strong>
          </div>
          <div class="status-bar-track" role="img" aria-label="${UI().escapeHtml(label)}: ${counts[i]} pesanan">
            <div class="status-bar-fill ${tones[i]}" style="width:${width}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function daysBetween(fromStr, toStr) {
    const a = new Date(fromStr + 'T00:00:00');
    const b = new Date(toStr + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function renderAdminDashboard() {
    const session = window.UI.initPageShell({
      activePage: 'dashboard-admin',
      title: 'Dashboard',
      subtitle: 'Ringkasan kondisi pabrik hari ini',
      allowedRoles: ['admin']
    });
    if (!session) return;
    setGreeting(session);

    const S = window.StorageAPI;
    const today = S.getTodayString(0);
    const pembeli = S.getPembeli();
    const pesanan = S.getPesanan();
    const barangMasuk = S.getBarangMasuk();
    const barangKeluar = S.getBarangKeluar();
    const aktivitas = S.getAktivitas();
    const icons = window.UI.ICONS;

    const belumDikirim = pesanan.filter(function (p) { return S.isNotShipped(p, barangKeluar); });

    document.getElementById('adminStatsGrid').innerHTML = [
      statCard({ label: 'Total Pesanan', value: pesanan.length, tone: 'terracotta', icon: icons.orders, href: 'pesanan.html' }),
      statCard({ label: 'Total Pembeli', value: pembeli.length, tone: 'amber', icon: icons.users, href: 'pembeli.html' }),
      statCard({ label: 'Barang Masuk', value: barangMasuk.length, tone: 'green', icon: icons.inbox, href: 'barang-masuk.html' }),
      statCard({ label: 'Barang Keluar', value: barangKeluar.length, tone: 'neutral', icon: icons.outbox, href: 'barang-keluar.html' }),
      statCard({ label: 'Belum Dikirim', value: belumDikirim.length, tone: 'danger', icon: icons.truck, href: 'jadwal-pengiriman.html' })
    ].join('');

    // Pesanan terbaru
    const tbody = document.getElementById('adminRecentOrdersBody');
    const recent = pesanan.slice().sort(function (a, b) {
      const byDate = String(b.tanggalPesanan).localeCompare(String(a.tanggalPesanan));
      return byDate !== 0 ? byDate : String(b.id).localeCompare(String(a.id));
    }).slice(0, 5);

    if (recent.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(4, 'Belum ada pesanan', 'Klik "Tambah Pesanan" untuk mencatat pesanan pertama.');
    } else {
      tbody.innerHTML = recent.map(function (p) {
        return `
          <tr>
            <td><span class="code-id">${UI().escapeHtml(p.id)}</span></td>
            <td><strong>${UI().escapeHtml(p.namaPembeli)}</strong></td>
            <td>${UI().escapeHtml(p.namaBarang)}<span class="sub-text">${UI().escapeHtml(p.jumlah)} ${UI().escapeHtml(p.satuan || '')}</span></td>
            <td>${window.UI.statusBadge(p.status)}</td>
          </tr>
        `;
      }).join('');
    }

    // Perlu diperhatikan
    const attention = [];
    belumDikirim.forEach(function (p) {
      if (!p.jadwalPengiriman || p.jadwalPengiriman > today) return;
      const late = daysBetween(p.jadwalPengiriman, today);
      attention.push({
        order: late,
        title: `${p.id} — ${p.namaPembeli}`,
        text: late === 0 ? 'Dijadwalkan dikirim hari ini' : `Terlambat ${late} hari dari jadwal`,
        badge: late === 0 ? '<span class="badge badge-warning">Hari ini</span>' : '<span class="badge badge-danger">Terlambat</span>',
        href: 'jadwal-pengiriman.html'
      });
    });
    barangKeluar.forEach(function (bk) {
      if (bk.sesuaiPesanan !== false) return;
      attention.push({
        order: -1,
        title: `Barang keluar ${bk.id} (${bk.pesananId})`,
        text: 'Barang atau jumlahnya berbeda dari pesanan',
        badge: '<span class="badge badge-danger">Perlu dicek</span>',
        href: 'barang-keluar.html'
      });
    });
    attention.sort(function (a, b) { return b.order - a.order; });

    const attentionEl = document.getElementById('adminAttentionList');
    if (attention.length === 0) {
      attentionEl.innerHTML = `
        <li>
          <div class="empty-state compact">
            ${icons.check}
            <p>Semua aman. Tidak ada pengiriman terlambat atau barang yang perlu dicek.</p>
          </div>
        </li>`;
    } else {
      attentionEl.innerHTML = attention.slice(0, 5).map(function (a) {
        return `
          <li class="attention-item">
            <div class="attention-text">
              <a href="${a.href}"><strong>${UI().escapeHtml(a.title)}</strong></a>
              <span>${UI().escapeHtml(a.text)}</span>
            </div>
            ${a.badge}
          </li>`;
      }).join('');
    }

    renderStatusChart(pesanan);
    renderActivity(document.getElementById('activityList'), aktivitas);
  }

  function renderPimpinanDashboard() {
    const session = window.UI.initPageShell({
      activePage: 'dashboard-pimpinan',
      title: 'Dashboard',
      subtitle: 'Pantauan kondisi operasional pabrik',
      allowedRoles: ['pimpinan']
    });
    if (!session) return;
    setGreeting(session);

    const S = window.StorageAPI;
    const pesanan = S.getPesanan();
    const barangMasuk = S.getBarangMasuk();
    const barangKeluar = S.getBarangKeluar();
    const transaksi = S.getTransaksi();
    const aktivitas = S.getAktivitas();
    const icons = window.UI.ICONS;

    const belumDikirim = pesanan.filter(function (p) { return S.isNotShipped(p, barangKeluar); });

    const totalTagihan = transaksi.reduce(function (s, t) { return s + (Number(t.totalTagihan) || 0); }, 0);
    const totalBayar = transaksi.reduce(function (s, t) { return s + (Number(t.jumlahPembayaran) || 0); }, 0);
    const totalSisa = transaksi.reduce(function (s, t) { return s + (Number(t.sisaTagihan) || 0); }, 0);
    const belumLunas = transaksi.filter(function (t) { return t.statusPembayaran === 'Belum Lunas'; }).length;
    const pct = totalTagihan > 0 ? Math.min(100, Math.round((totalBayar / totalTagihan) * 100)) : 0;

    document.getElementById('pimpinanStatsGrid').innerHTML = [
      statCard({ label: 'Total Pesanan', value: pesanan.length, tone: 'terracotta', icon: icons.orders }),
      statCard({ label: 'Belum Dikirim', value: belumDikirim.length, tone: 'danger', icon: icons.truck, href: 'jadwal-pengiriman.html' }),
      statCard({ label: 'Barang Masuk', value: barangMasuk.length, tone: 'green', icon: icons.inbox }),
      statCard({ label: 'Barang Keluar', value: barangKeluar.length, tone: 'neutral', icon: icons.outbox }),
      statCard({ label: 'Total Transaksi', value: window.UI.formatRupiah(totalTagihan), tone: 'amber', icon: icons.wallet, small: true, href: 'riwayat-transaksi.html' })
    ].join('');

    const pendingBody = document.getElementById('pimpinanPendingOrdersBody');
    const pending = belumDikirim.slice().sort(function (a, b) {
      return String(a.jadwalPengiriman || '9999').localeCompare(String(b.jadwalPengiriman || '9999'));
    }).slice(0, 8);

    if (pending.length === 0) {
      pendingBody.innerHTML = window.UI.emptyRow(5, 'Semua pesanan sudah dikirim', 'Tidak ada pesanan yang menunggu pengiriman.');
    } else {
      pendingBody.innerHTML = pending.map(function (p) {
        return `
          <tr>
            <td><span class="code-id">${UI().escapeHtml(p.id)}</span></td>
            <td><strong>${UI().escapeHtml(p.namaPembeli)}</strong></td>
            <td>${UI().escapeHtml(p.namaBarang)}<span class="sub-text">${UI().escapeHtml(p.jumlah)} ${UI().escapeHtml(p.satuan || '')}</span></td>
            <td>${window.UI.formatDateID(p.jadwalPengiriman)}</td>
            <td>${window.UI.statusBadge(S.deliveryStatusOf(p, barangKeluar))}</td>
          </tr>
        `;
      }).join('');
    }

    const trxEl = document.getElementById('pimpinanTrxSummary');
    if (transaksi.length === 0) {
      trxEl.innerHTML = '<div class="empty-state compact"><p>Belum ada transaksi yang tercatat.</p></div>';
    } else {
      trxEl.innerHTML = `
        <div class="summary-list">
          <div class="summary-row"><span>Total tagihan</span><strong>${window.UI.formatRupiah(totalTagihan)}</strong></div>
          <div class="summary-row"><span>Sudah dibayar</span><strong>${window.UI.formatRupiah(totalBayar)}</strong></div>
          <div class="summary-row total"><span>Sisa tagihan</span><strong>${window.UI.formatRupiah(totalSisa)}</strong></div>
          <div>
            <div class="pay-progress-bar" role="img" aria-label="${pct}% sudah dibayar"><div class="pay-progress-fill" style="width:${pct}%"></div></div>
            <p class="form-hint" style="margin-top:8px;">${pct}% sudah dibayar. ${belumLunas} transaksi belum lunas.</p>
          </div>
        </div>
      `;
    }

    renderStatusChart(pesanan);
    renderActivity(document.getElementById('activityList'), aktivitas);
  }

  document.addEventListener('DOMContentLoaded', function () {
    const mode = document.body.getAttribute('data-dashboard-mode');
    if (mode === 'pimpinan') {
      renderPimpinanDashboard();
    } else {
      renderAdminDashboard();
    }
  });
})(window);
