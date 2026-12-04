/**
 * transaksi.js — Riwayat Transaksi (Admin mencatat dan mengubah, Pimpinan hanya melihat)
 */

(function (window) {
  'use strict';

  let currentRole = 'admin';
  let editingId = null;
  let statusFilter = '';
  const esc = function (v) { return window.UI.escapeHtml(v); };

  function renderStatusTabs(list) {
    const container = document.getElementById('trxStatusTabs');
    if (!container) return;
    container.innerHTML = ['', 'Belum Lunas', 'Lunas'].map(function (st) {
      const label = st || 'Semua';
      const count = st ? list.filter(function (t) { return t.statusPembayaran === st; }).length : list.length;
      return `
        <button type="button" class="seg-tab${statusFilter === st ? ' active' : ''}" data-trx-tab="${esc(st)}">
          <span>${esc(label)}</span>
          <span class="seg-count">${count}</span>
        </button>
      `;
    }).join('');
  }

  function computeRemaining() {
    const tagihan = Number(document.getElementById('trxTagihanInput').value) || 0;
    const bayar = Number(document.getElementById('trxBayarInput').value) || 0;
    const sisa = Math.max(0, tagihan - bayar);
    document.getElementById('trxSisaInput').value = window.UI.formatRupiah(sisa);
  }

  function populateOrderSelect(selectedId) {
    const select = document.getElementById('trxPesananSelect');
    const orders = window.StorageAPI.getPesanan();
    if (orders.length === 0) {
      select.innerHTML = '<option value="">Belum ada pesanan tercatat</option>';
      return;
    }
    select.innerHTML = '<option value="">Pilih nomor pesanan</option>' + orders.map(function (o) {
      return `<option value="${esc(o.id)}"${o.id === selectedId ? ' selected' : ''}>${esc(o.id)} — ${esc(o.namaPembeli)}</option>`;
    }).join('');
  }

  function handleOrderSelectChange() {
    const orderId = document.getElementById('trxPesananSelect').value;
    const hint = document.getElementById('trxPembeliHint');
    const order = window.StorageAPI.getPesanan().find(function (o) { return o.id === orderId; });
    if (!order) {
      hint.textContent = '';
      return;
    }
    hint.textContent = `Pembeli: ${order.namaPembeli}`;
    if (!editingId) {
      document.getElementById('trxTagihanInput').value = Number(order.nilaiPesanan) || '';
      document.getElementById('trxBayarInput').value = 0;
      computeRemaining();
    }
  }

  function renderTable() {
    const list = window.StorageAPI.getTransaksi().slice().sort(function (a, b) {
      const byDate = String(b.tanggalTransaksi).localeCompare(String(a.tanggalTransaksi));
      return byDate !== 0 ? byDate : String(b.id).localeCompare(String(a.id));
    });

    const keyword = (document.getElementById('searchTransaksi').value || '').trim().toLowerCase();
    const dateFilter = document.getElementById('filterTanggalTransaksi').value;

    renderStatusTabs(list);

    const filtered = list.filter(function (t) {
      const matchKey = !keyword ||
        String(t.id).toLowerCase().includes(keyword) ||
        String(t.pesananId).toLowerCase().includes(keyword) ||
        String(t.namaPembeli).toLowerCase().includes(keyword);
      const matchDate = !dateFilter || t.tanggalTransaksi === dateFilter;
      const matchStatus = !statusFilter || t.statusPembayaran === statusFilter;
      return matchKey && matchDate && matchStatus;
    });

    const totalSisa = filtered.reduce(function (s, t) { return s + (Number(t.sisaTagihan) || 0); }, 0);
    document.getElementById('trxCountLabel').textContent = list.length === 0
      ? 'Belum ada transaksi'
      : `Menampilkan ${filtered.length} dari ${list.length} transaksi. Sisa tagihan: ${window.UI.formatRupiah(totalSisa)}`;

    const isAdmin = currentRole === 'admin';
    document.getElementById('trxActionHeader').style.display = isAdmin ? '' : 'none';

    const tbody = document.getElementById('trxTableBody');
    const colSpan = isAdmin ? 7 : 6;

    if (filtered.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(
        colSpan,
        list.length === 0 ? 'Belum ada transaksi' : 'Transaksi tidak ditemukan',
        list.length === 0
          ? (isAdmin ? 'Klik "Catat Transaksi" untuk menambah transaksi pertama.' : 'Transaksi akan muncul setelah dicatat oleh admin.')
          : 'Coba ubah pencarian, tanggal, atau pilih status "Semua".'
      );
      return;
    }

    tbody.innerHTML = filtered.map(function (t) {
      const total = Number(t.totalTagihan) || 0;
      const paid = Number(t.jumlahPembayaran) || 0;
      const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
      const fillClass = pct === 100 ? '' : (pct > 0 ? 'partial' : 'unpaid');

      const action = isAdmin
        ? `<td>
            <div class="table-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${esc(t.id)}">Ubah</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${esc(t.id)}">Hapus</button>
            </div>
          </td>`
        : '';

      return `
        <tr>
          <td>
            ${window.UI.formatDateID(t.tanggalTransaksi)}
            <span class="sub-text">${esc(t.id)}</span>
          </td>
          <td><span class="code-id">${esc(t.pesananId)}</span></td>
          <td>
            <strong>${esc(t.namaPembeli)}</strong>
            ${t.keterangan ? `<span class="sub-text">${esc(t.keterangan)}</span>` : ''}
          </td>
          <td>${window.UI.formatRupiah(total)}</td>
          <td>
            <div class="pay-progress-wrap">
              ${window.UI.formatRupiah(paid)}
              <div class="pay-progress-bar" role="img" aria-label="${pct}% sudah dibayar"><div class="pay-progress-fill ${fillClass}" style="width:${pct}%"></div></div>
            </div>
          </td>
          <td>
            ${window.UI.statusBadge(t.statusPembayaran)}
            ${Number(t.sisaTagihan) > 0 ? `<span class="sub-text">Sisa ${window.UI.formatRupiah(t.sisaTagihan)}</span>` : ''}
          </td>
          ${action}
        </tr>
      `;
    }).join('');
  }

  function openAddModal() {
    if (currentRole !== 'admin') return;
    editingId = null;
    document.getElementById('trxModalTitle').textContent = 'Catat Transaksi';
    document.getElementById('trxTanggalInput').value = window.StorageAPI.getTodayString(0);
    populateOrderSelect('');
    document.getElementById('trxPembeliHint').textContent = '';
    document.getElementById('trxTagihanInput').value = '';
    document.getElementById('trxBayarInput').value = '';
    document.getElementById('trxSisaInput').value = '';
    document.getElementById('trxKetInput').value = '';
    window.UI.openModal('trxFormModal');
  }

  function openEditModal(id) {
    if (currentRole !== 'admin') return;
    const item = window.StorageAPI.getTransaksi().find(function (t) { return t.id === id; });
    if (!item) return;

    editingId = id;
    document.getElementById('trxModalTitle').textContent = 'Ubah Transaksi';
    document.getElementById('trxTanggalInput').value = item.tanggalTransaksi;
    populateOrderSelect(item.pesananId);
    document.getElementById('trxPembeliHint').textContent = `Pembeli: ${item.namaPembeli}`;
    document.getElementById('trxTagihanInput').value = item.totalTagihan;
    document.getElementById('trxBayarInput').value = item.jumlahPembayaran;
    document.getElementById('trxKetInput').value = item.keterangan || '';
    computeRemaining();
    window.UI.openModal('trxFormModal');
  }

  function handleDelete(id) {
    if (currentRole !== 'admin') return;
    const list = window.StorageAPI.getTransaksi();
    const item = list.find(function (t) { return t.id === id; });
    if (!item) return;

    window.UI.showConfirm({
      title: 'Hapus Transaksi',
      message: `Hapus transaksi pesanan ${item.pesananId} (${item.namaPembeli})?`,
      confirmText: 'Ya, Hapus',
      onConfirm: function () {
        window.StorageAPI.saveTransaksi(list.filter(function (t) { return t.id !== id; }));
        window.StorageAPI.logActivity(`Transaksi pesanan ${item.pesananId} dihapus.`, 'transaksi');
        window.UI.showToast('Transaksi berhasil dihapus.', 'success');
        renderTable();
      }
    });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (currentRole !== 'admin') return;

    const tanggalTransaksi = document.getElementById('trxTanggalInput').value;
    const pesananId = document.getElementById('trxPesananSelect').value;
    const totalTagihan = Number(document.getElementById('trxTagihanInput').value);
    const jumlahPembayaran = Number(document.getElementById('trxBayarInput').value) || 0;
    const keterangan = document.getElementById('trxKetInput').value.trim();

    if (!pesananId) {
      window.UI.showToast('Pilih nomor pesanan terlebih dahulu.', 'error');
      return;
    }
    if (!tanggalTransaksi) {
      window.UI.showToast('Tanggal transaksi belum diisi.', 'error');
      return;
    }
    if (isNaN(totalTagihan) || totalTagihan <= 0) {
      window.UI.showToast('Total tagihan harus lebih dari 0.', 'error');
      return;
    }
    if (jumlahPembayaran < 0 || jumlahPembayaran > totalTagihan) {
      window.UI.showToast('Jumlah dibayar tidak boleh kurang dari 0 atau melebihi total tagihan.', 'error');
      return;
    }

    const order = window.StorageAPI.getPesanan().find(function (o) { return o.id === pesananId; });
    const sisaTagihan = Math.max(0, totalTagihan - jumlahPembayaran);
    const statusPembayaran = sisaTagihan === 0 ? 'Lunas' : 'Belum Lunas';
    const list = window.StorageAPI.getTransaksi();

    const fields = {
      pesananId: pesananId,
      namaPembeli: order ? order.namaPembeli : '',
      tanggalTransaksi: tanggalTransaksi,
      totalTagihan: totalTagihan,
      jumlahPembayaran: jumlahPembayaran,
      sisaTagihan: sisaTagihan,
      statusPembayaran: statusPembayaran,
      keterangan: keterangan
    };

    if (editingId) {
      window.StorageAPI.saveTransaksi(list.map(function (t) {
        return t.id === editingId ? Object.assign({}, t, fields) : t;
      }));
      window.StorageAPI.logActivity(`Transaksi pesanan ${pesananId} diperbarui (${statusPembayaran}).`, 'transaksi');
      window.UI.showToast('Transaksi berhasil diperbarui.', 'success');
    } else {
      const year = window.StorageAPI.getTodayString(0).slice(0, 4);
      list.unshift(Object.assign({ id: window.StorageAPI.generateNextId(list, `TRX-${year}-`, 3) }, fields));
      window.StorageAPI.saveTransaksi(list);
      window.StorageAPI.logActivity(`Transaksi pesanan ${pesananId} dicatat (${statusPembayaran}).`, 'transaksi');
      window.UI.showToast('Transaksi berhasil disimpan.', 'success');
    }

    window.UI.closeModal('trxFormModal');
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'riwayat-transaksi',
      title: 'Riwayat Transaksi',
      subtitle: 'Catatan tagihan dan pembayaran pesanan',
      allowedRoles: ['admin', 'pimpinan']
    });
    if (!session) return;

    currentRole = session.role;

    const addWrap = document.getElementById('trxAddBtnWrap');
    if (addWrap && currentRole === 'admin') {
      addWrap.innerHTML = `<button type="button" id="btnAddTransaksi" class="btn btn-primary">${window.UI.ICONS.plus}<span>Catat Transaksi</span></button>`;
      document.getElementById('btnAddTransaksi').addEventListener('click', openAddModal);
    }

    window.UI.bindModalCloseHandlers('trxFormModal');

    document.getElementById('searchTransaksi').addEventListener('input', renderTable);
    document.getElementById('filterTanggalTransaksi').addEventListener('change', renderTable);
    document.getElementById('btnResetTrxFilter').addEventListener('click', function () {
      document.getElementById('searchTransaksi').value = '';
      document.getElementById('filterTanggalTransaksi').value = '';
      statusFilter = '';
      renderTable();
    });

    document.getElementById('trxStatusTabs').addEventListener('click', function (e) {
      const tab = e.target.closest('[data-trx-tab]');
      if (!tab) return;
      statusFilter = tab.getAttribute('data-trx-tab');
      renderTable();
    });

    if (currentRole === 'admin') {
      document.getElementById('trxPesananSelect').addEventListener('change', handleOrderSelectChange);
      document.getElementById('trxTagihanInput').addEventListener('input', computeRemaining);
      document.getElementById('trxBayarInput').addEventListener('input', computeRemaining);
      document.getElementById('trxForm').addEventListener('submit', handleFormSubmit);

      document.getElementById('trxTableBody').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');
        if (action === 'edit') openEditModal(id);
        if (action === 'delete') handleDelete(id);
      });
    }

    renderTable();
  });
})(window);
