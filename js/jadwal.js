/**
 * jadwal.js — Jadwal Pengiriman (Admin dapat mengatur, Pimpinan hanya melihat)
 */

(function (window) {
  'use strict';

  let currentRole = 'admin';
  let statusFilter = '';
  const esc = function (v) { return window.UI.escapeHtml(v); };

  function buildScheduleRows() {
    const S = window.StorageAPI;
    const buyers = S.getPembeli();
    const barangKeluar = S.getBarangKeluar();

    return S.getPesanan().map(function (p) {
      const buyer = buyers.find(function (b) { return b.id === p.pembeliId; });
      const related = barangKeluar.filter(function (bk) { return bk.pesananId === p.id; });
      const alamat = p.jenisPengiriman === 'Ambil di Pabrik'
        ? 'Diambil di pabrik'
        : (buyer ? buyer.alamat : (related[0] ? related[0].tujuan : '-'));

      return {
        pesananId: p.id,
        namaPembeli: p.namaPembeli,
        namaBarang: p.namaBarang,
        jumlah: p.jumlah,
        satuan: p.satuan || '',
        alamat: alamat,
        tanggalPengiriman: p.jadwalPengiriman || (related[0] ? related[0].tanggalKeluar : ''),
        statusPengiriman: S.deliveryStatusOf(p, barangKeluar)
      };
    }).sort(function (a, b) {
      return String(a.tanggalPengiriman || '9999-99-99').localeCompare(String(b.tanggalPengiriman || '9999-99-99'));
    });
  }

  function renderStatusTabs(rows) {
    const container = document.getElementById('jadwalStatusTabs');
    if (!container) return;
    container.innerHTML = [''].concat(window.StorageAPI.DELIVERY_STATUSES).map(function (st) {
      const label = st || 'Semua';
      const count = st ? rows.filter(function (r) { return r.statusPengiriman === st; }).length : rows.length;
      return `
        <button type="button" class="seg-tab${statusFilter === st ? ' active' : ''}" data-jadwal-tab="${esc(st)}">
          <span>${esc(label)}</span>
          <span class="seg-count">${count}</span>
        </button>
      `;
    }).join('');
  }

  function renderTable() {
    const rows = buildScheduleRows();
    renderStatusTabs(rows);

    const keyword = (document.getElementById('searchJadwal').value || '').trim().toLowerCase();
    const dateFilter = document.getElementById('filterTanggalJadwal').value;
    const today = window.StorageAPI.getTodayString(0);

    const filtered = rows.filter(function (r) {
      const matchKey = !keyword ||
        String(r.pesananId).toLowerCase().includes(keyword) ||
        String(r.namaPembeli).toLowerCase().includes(keyword) ||
        String(r.namaBarang).toLowerCase().includes(keyword);
      const matchDate = !dateFilter || r.tanggalPengiriman === dateFilter;
      const matchStatus = !statusFilter || r.statusPengiriman === statusFilter;
      return matchKey && matchDate && matchStatus;
    });

    document.getElementById('jadwalCountLabel').textContent =
      rows.length === 0 ? 'Belum ada jadwal' : `Menampilkan ${filtered.length} dari ${rows.length} jadwal`;

    const isAdmin = currentRole === 'admin';
    document.getElementById('jadwalActionHeader').style.display = isAdmin ? '' : 'none';

    const tbody = document.getElementById('jadwalTableBody');
    const colSpan = isAdmin ? 6 : 5;

    if (filtered.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(
        colSpan,
        rows.length === 0 ? 'Belum ada jadwal pengiriman' : 'Jadwal tidak ditemukan',
        rows.length === 0
          ? 'Jadwal muncul otomatis setelah ada pesanan yang dicatat.'
          : 'Coba ubah pencarian, tanggal, atau pilih status "Semua".'
      );
      return;
    }

    tbody.innerHTML = filtered.map(function (r) {
      const isToday = r.tanggalPengiriman === today;
      const action = isAdmin
        ? `<td><button type="button" class="btn btn-secondary btn-sm" data-edit-jadwal="${esc(r.pesananId)}">Atur Jadwal</button></td>`
        : '';
      return `
        <tr${isToday ? ' class="row-today"' : ''}>
          <td>
            <strong>${r.tanggalPengiriman ? window.UI.formatDateID(r.tanggalPengiriman) : 'Belum dijadwalkan'}</strong>
            ${isToday ? '<span class="sub-text"><span class="badge badge-warning">Hari ini</span></span>' : ''}
          </td>
          <td><span class="code-id">${esc(r.pesananId)}</span></td>
          <td>
            <strong>${esc(r.namaPembeli)}</strong>
            <span class="sub-text">${esc(r.namaBarang)}, ${esc(r.jumlah)} ${esc(r.satuan)}</span>
          </td>
          <td>${esc(r.alamat)}</td>
          <td>${window.UI.statusBadge(r.statusPengiriman)}</td>
          ${action}
        </tr>
      `;
    }).join('');
  }

  function openEditModal(orderId) {
    if (currentRole !== 'admin') return;
    const S = window.StorageAPI;
    const order = S.getPesanan().find(function (p) { return p.id === orderId; });
    if (!order) return;

    document.getElementById('jadwalOrderId').value = order.id;
    document.getElementById('jadwalOrderInfo').value = `${order.id} — ${order.namaPembeli}`;
    document.getElementById('jadwalDateInput').value = order.jadwalPengiriman || S.getTodayString(0);
    document.getElementById('jadwalStatusInput').value = S.deliveryStatusOf(order, S.getBarangKeluar());
    window.UI.openModal('jadwalEditModal');
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    if (currentRole !== 'admin') return;

    const orderId = document.getElementById('jadwalOrderId').value;
    const newDate = document.getElementById('jadwalDateInput').value;
    const newStatus = document.getElementById('jadwalStatusInput').value;

    if (!newDate) {
      window.UI.showToast('Tanggal pengiriman belum diisi.', 'error');
      return;
    }

    const S = window.StorageAPI;
    S.savePesanan(S.getPesanan().map(function (o) {
      return o.id === orderId ? Object.assign({}, o, { jadwalPengiriman: newDate }) : o;
    }));
    S.applyDeliveryStatus(orderId, newStatus);

    S.logActivity(`Jadwal pengiriman ${orderId} diatur ke ${window.UI.formatDateID(newDate)} (${newStatus}).`, 'jadwal');
    window.UI.showToast('Jadwal pengiriman berhasil disimpan.', 'success');
    window.UI.closeModal('jadwalEditModal');
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'jadwal-pengiriman',
      title: 'Jadwal Pengiriman',
      subtitle: 'Tanggal dan status pengiriman setiap pesanan',
      allowedRoles: ['admin', 'pimpinan']
    });
    if (!session) return;

    currentRole = session.role;
    window.UI.bindModalCloseHandlers('jadwalEditModal');

    document.getElementById('searchJadwal').addEventListener('input', renderTable);
    document.getElementById('filterTanggalJadwal').addEventListener('change', renderTable);

    document.getElementById('jadwalStatusTabs').addEventListener('click', function (e) {
      const tab = e.target.closest('[data-jadwal-tab]');
      if (!tab) return;
      statusFilter = tab.getAttribute('data-jadwal-tab');
      renderTable();
    });

    document.getElementById('btnResetJadwalFilter').addEventListener('click', function () {
      document.getElementById('searchJadwal').value = '';
      document.getElementById('filterTanggalJadwal').value = '';
      statusFilter = '';
      renderTable();
    });

    if (currentRole === 'admin') {
      document.getElementById('jadwalTableBody').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-edit-jadwal]');
        if (btn) openEditModal(btn.getAttribute('data-edit-jadwal'));
      });
      document.getElementById('jadwalEditForm').addEventListener('submit', handleEditSubmit);
    }

    renderTable();
  });
})(window);
