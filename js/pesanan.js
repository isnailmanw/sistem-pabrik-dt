/**
 * pesanan.js — Pengelolaan Data Pesanan (terhubung ke Data Pembeli)
 */

(function (window) {
  'use strict';

  const STATUSES = ['Menunggu Diproses', 'Diproses', 'Siap Dikirim', 'Selesai'];
  let editingId = null;
  let statusFilter = '';
  const esc = function (v) { return window.UI.escapeHtml(v); };

  function renderStatusTabs(list) {
    const container = document.getElementById('pesananStatusTabs');
    if (!container) return;
    container.innerHTML = [''].concat(STATUSES).map(function (st) {
      const label = st || 'Semua';
      const count = st ? list.filter(function (p) { return p.status === st; }).length : list.length;
      return `
        <button type="button" class="seg-tab${statusFilter === st ? ' active' : ''}" data-tab-status="${esc(st)}">
          <span>${esc(label)}</span>
          <span class="seg-count">${count}</span>
        </button>
      `;
    }).join('');
  }

  function populateBuyerSelect(selectedId) {
    const select = document.getElementById('pesananPembeliSelect');
    const buyers = window.StorageAPI.getPembeli();
    if (buyers.length === 0) {
      select.innerHTML = '<option value="">Belum ada pembeli terdaftar</option>';
      return;
    }
    select.innerHTML = '<option value="">Pilih pembeli</option>' + buyers.map(function (b) {
      return `<option value="${esc(b.id)}"${b.id === selectedId ? ' selected' : ''}>${esc(b.nama)}</option>`;
    }).join('');
  }

  function renderTable() {
    const keyword = (document.getElementById('searchPesanan').value || '').trim().toLowerCase();
    const list = window.StorageAPI.getPesanan().slice().sort(function (a, b) {
      const byDate = String(b.tanggalPesanan).localeCompare(String(a.tanggalPesanan));
      return byDate !== 0 ? byDate : String(b.id).localeCompare(String(a.id));
    });

    renderStatusTabs(list);

    const filtered = list.filter(function (item) {
      const matchStatus = !statusFilter || item.status === statusFilter;
      const matchKey = !keyword ||
        String(item.id).toLowerCase().includes(keyword) ||
        String(item.namaPembeli).toLowerCase().includes(keyword) ||
        String(item.namaBarang).toLowerCase().includes(keyword);
      return matchStatus && matchKey;
    });

    document.getElementById('pesananCountLabel').textContent =
      list.length === 0 ? 'Belum ada pesanan' : `Menampilkan ${filtered.length} dari ${list.length} pesanan`;

    const tbody = document.getElementById('pesananTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(
        6,
        list.length === 0 ? 'Belum ada pesanan' : 'Pesanan tidak ditemukan',
        list.length === 0
          ? 'Klik "Tambah Pesanan" untuk mencatat pesanan pertama.'
          : 'Coba kata kunci lain atau pilih status "Semua".'
      );
      return;
    }

    tbody.innerHTML = filtered.map(function (p) {
      return `
        <tr>
          <td><span class="code-id">${esc(p.id)}</span></td>
          <td>${window.UI.formatDateID(p.tanggalPesanan)}</td>
          <td>
            <strong>${esc(p.namaPembeli)}</strong>
            <span class="sub-text">${esc(p.jenisPengiriman || '-')}</span>
          </td>
          <td>
            ${esc(p.namaBarang)}
            <span class="sub-text">${esc(p.jumlah)} ${esc(p.satuan || '')}</span>
          </td>
          <td>${window.UI.statusBadge(p.status)}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="detail" data-id="${esc(p.id)}">Detail</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${esc(p.id)}">Ubah</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${esc(p.id)}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openAddModal() {
    editingId = null;
    document.getElementById('pesananModalTitle').textContent = 'Tambah Pesanan';
    populateBuyerSelect('');
    document.getElementById('pesananTanggalInput').value = window.StorageAPI.getTodayString(0);
    document.getElementById('pesananJadwalInput').value = window.StorageAPI.getTodayString(1);
    document.getElementById('pesananBarangInput').value = '';
    document.getElementById('pesananJumlahInput').value = '';
    document.getElementById('pesananSatuanInput').value = 'Karung';
    document.getElementById('pesananJenisKirimInput').value = 'Truk Luar Kota';
    document.getElementById('pesananNilaiInput').value = '';
    document.getElementById('pesananCatatanInput').value = '';
    window.UI.openModal('pesananFormModal');
  }

  function openEditModal(id) {
    const item = window.StorageAPI.getPesanan().find(function (p) { return p.id === id; });
    if (!item) return;

    editingId = id;
    document.getElementById('pesananModalTitle').textContent = 'Ubah Pesanan ' + item.id;
    populateBuyerSelect(item.pembeliId);
    document.getElementById('pesananTanggalInput').value = item.tanggalPesanan;
    document.getElementById('pesananJadwalInput').value = item.jadwalPengiriman || '';
    document.getElementById('pesananBarangInput').value = item.namaBarang;
    document.getElementById('pesananJumlahInput').value = item.jumlah;
    document.getElementById('pesananSatuanInput').value = item.satuan || 'Karung';
    document.getElementById('pesananJenisKirimInput').value = item.jenisPengiriman || 'Truk Luar Kota';
    document.getElementById('pesananNilaiInput').value = item.nilaiPesanan || '';
    document.getElementById('pesananCatatanInput').value = item.catatan || '';
    window.UI.openModal('pesananFormModal');
  }

  function openDetailModal(id) {
    const p = window.StorageAPI.getPesanan().find(function (o) { return o.id === id; });
    if (!p) return;

    const buyer = window.StorageAPI.getPembeli().find(function (b) { return b.id === p.pembeliId; });
    const outgoing = window.StorageAPI.getBarangKeluar().filter(function (bk) { return bk.pesananId === p.id; });
    const deliveryStatus = window.StorageAPI.deliveryStatusOf(p, window.StorageAPI.getBarangKeluar());

    const outgoingHtml = outgoing.length === 0
      ? '<p class="text-muted">Belum ada barang keluar untuk pesanan ini.</p>'
      : '<ul>' + outgoing.map(function (bk) {
        return `<li>${window.UI.formatDateID(bk.tanggalKeluar)} — ${esc(bk.jumlah)} ${esc(bk.satuan || '')} ${window.UI.statusBadge(bk.statusPengiriman)}</li>`;
      }).join('') + '</ul>';

    document.getElementById('pesananDetailTitle').textContent = 'Detail Pesanan ' + p.id;
    document.getElementById('pesananDetailBody').innerHTML = `
      <div class="detail-list">
        <div class="detail-label">Pembeli</div>
        <div class="detail-value"><strong>${esc(p.namaPembeli)}</strong>${buyer ? `<span class="sub-text">${esc(buyer.telepon)}</span>` : ''}</div>
        <div class="detail-label">Alamat</div>
        <div class="detail-value">${buyer ? esc(buyer.alamat) : '-'}</div>
        <div class="detail-label">Tanggal Pesanan</div>
        <div class="detail-value">${window.UI.formatDateID(p.tanggalPesanan)}</div>
        <div class="detail-label">Barang</div>
        <div class="detail-value">${esc(p.namaBarang)}</div>
        <div class="detail-label">Jumlah</div>
        <div class="detail-value">${esc(p.jumlah)} ${esc(p.satuan || '')}</div>
        <div class="detail-label">Nilai Pesanan</div>
        <div class="detail-value">${p.nilaiPesanan ? window.UI.formatRupiah(p.nilaiPesanan) : '-'}</div>
        <div class="detail-label">Pengiriman</div>
        <div class="detail-value">${esc(p.jenisPengiriman || '-')}, tanggal ${window.UI.formatDateID(p.jadwalPengiriman)}</div>
        <div class="detail-label">Status Pengiriman</div>
        <div class="detail-value">${window.UI.statusBadge(deliveryStatus)}</div>
        <div class="detail-label">Catatan</div>
        <div class="detail-value">${esc(p.catatan || '-')}</div>
        <div class="detail-label"><label for="detailStatusSelect">Status Pesanan</label></div>
        <div class="detail-value">
          <select id="detailStatusSelect" class="form-control" data-order-id="${esc(p.id)}">
            ${STATUSES.map(function (st) {
              return `<option value="${esc(st)}"${p.status === st ? ' selected' : ''}>${esc(st)}</option>`;
            }).join('')}
          </select>
          <span class="form-hint">Status tersimpan otomatis saat dipilih.</span>
        </div>
      </div>
      <div class="detail-section">
        <div class="flex-between mb-2">
          <h4 style="margin:0;">Barang keluar untuk pesanan ini</h4>
          <a href="barang-keluar.html?pesanan=${encodeURIComponent(p.id)}" class="btn btn-primary btn-sm">Catat Barang Keluar</a>
        </div>
        ${outgoingHtml}
      </div>
    `;
    window.UI.openModal('pesananDetailModal');
  }

  function handleStatusChange(id, newStatus) {
    window.StorageAPI.setOrderStatus(id, newStatus);
    window.StorageAPI.logActivity(`Status pesanan ${id} diubah menjadi "${newStatus}".`, 'pesanan');
    window.UI.showToast(`Status pesanan ${id} diubah menjadi ${newStatus}.`, 'success');
    renderTable();
    openDetailModal(id);
  }

  function handleDelete(id) {
    const list = window.StorageAPI.getPesanan();
    const item = list.find(function (p) { return p.id === id; });
    if (!item) return;

    const linkedBk = window.StorageAPI.getBarangKeluar().filter(function (bk) { return bk.pesananId === id; });
    const linkedTrx = window.StorageAPI.getTransaksi().filter(function (t) { return t.pesananId === id; });
    const notes = [];
    if (linkedBk.length > 0) notes.push(`${linkedBk.length} catatan barang keluar`);
    if (linkedTrx.length > 0) notes.push(`${linkedTrx.length} riwayat transaksi`);
    const warning = notes.length > 0
      ? ` Pesanan ini terhubung dengan ${notes.join(' dan ')}; catatan tersebut tidak ikut terhapus.`
      : '';

    window.UI.showConfirm({
      title: 'Hapus Pesanan',
      message: `Hapus pesanan ${item.id} (${item.namaPembeli})?${warning}`,
      confirmText: 'Ya, Hapus',
      onConfirm: function () {
        window.StorageAPI.savePesanan(list.filter(function (p) { return p.id !== id; }));
        window.StorageAPI.logActivity(`Pesanan ${item.id} (${item.namaPembeli}) dihapus.`, 'pesanan');
        window.UI.showToast('Pesanan berhasil dihapus.', 'success');
        renderTable();
      }
    });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const tanggalPesanan = document.getElementById('pesananTanggalInput').value;
    const pembeliId = document.getElementById('pesananPembeliSelect').value;
    const namaBarang = document.getElementById('pesananBarangInput').value.trim();
    const jumlah = Number(document.getElementById('pesananJumlahInput').value);
    const satuan = document.getElementById('pesananSatuanInput').value;
    const nilaiPesanan = Number(document.getElementById('pesananNilaiInput').value) || 0;
    const jenisPengiriman = document.getElementById('pesananJenisKirimInput').value;
    const jadwalPengiriman = document.getElementById('pesananJadwalInput').value;
    const catatan = document.getElementById('pesananCatatanInput').value.trim();

    if (!pembeliId) {
      window.UI.showToast('Pilih pembeli terlebih dahulu. Jika belum terdaftar, tambahkan di Data Pembeli.', 'error');
      return;
    }
    if (!tanggalPesanan) {
      window.UI.showToast('Tanggal pesanan belum diisi.', 'error');
      return;
    }
    if (!namaBarang) {
      window.UI.showToast('Nama barang belum diisi.', 'error');
      return;
    }
    if (!jumlah || jumlah <= 0) {
      window.UI.showToast('Jumlah pesanan harus lebih dari 0.', 'error');
      return;
    }
    if (jadwalPengiriman && jadwalPengiriman < tanggalPesanan) {
      window.UI.showToast('Tanggal pengiriman tidak boleh lebih awal dari tanggal pesanan.', 'error');
      return;
    }

    const buyer = window.StorageAPI.getPembeli().find(function (b) { return b.id === pembeliId; });
    const namaPembeli = buyer ? buyer.nama : '-';
    const list = window.StorageAPI.getPesanan();

    const fields = {
      pembeliId: pembeliId,
      namaPembeli: namaPembeli,
      tanggalPesanan: tanggalPesanan,
      namaBarang: namaBarang,
      jumlah: jumlah,
      satuan: satuan,
      nilaiPesanan: nilaiPesanan,
      jenisPengiriman: jenisPengiriman,
      jadwalPengiriman: jadwalPengiriman,
      catatan: catatan
    };

    if (editingId) {
      window.StorageAPI.savePesanan(list.map(function (item) {
        return item.id === editingId ? Object.assign({}, item, fields) : item;
      }));
      window.StorageAPI.saveBarangKeluar(window.StorageAPI.getBarangKeluar().map(function (bk) {
        return bk.pesananId === editingId ? Object.assign({}, bk, { namaPembeli: namaPembeli }) : bk;
      }));
      window.StorageAPI.saveTransaksi(window.StorageAPI.getTransaksi().map(function (t) {
        return t.pesananId === editingId ? Object.assign({}, t, { namaPembeli: namaPembeli }) : t;
      }));
      window.StorageAPI.logActivity(`Pesanan ${editingId} (${namaPembeli}) diperbarui.`, 'pesanan');
      window.UI.showToast('Pesanan berhasil diperbarui.', 'success');
    } else {
      const year = window.StorageAPI.getTodayString(0).slice(0, 4);
      const id = window.StorageAPI.generateNextId(list, `PSN-${year}-`, 3);
      list.unshift(Object.assign({ id: id, status: 'Menunggu Diproses' }, fields));
      window.StorageAPI.savePesanan(list);
      window.StorageAPI.logActivity(`Pesanan baru ${id} dari ${namaPembeli} dicatat.`, 'pesanan');
      window.UI.showToast(`Pesanan ${id} berhasil disimpan.`, 'success');
    }

    window.UI.closeModal('pesananFormModal');
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'pesanan',
      title: 'Data Pesanan',
      subtitle: 'Catatan pesanan dari pembeli',
      allowedRoles: ['admin']
    });
    if (!session) return;

    window.UI.bindModalCloseHandlers('pesananFormModal');
    window.UI.bindModalCloseHandlers('pesananDetailModal');

    document.getElementById('btnAddPesanan').addEventListener('click', openAddModal);
    document.getElementById('pesananForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('searchPesanan').addEventListener('input', renderTable);

    document.getElementById('pesananStatusTabs').addEventListener('click', function (e) {
      const tab = e.target.closest('[data-tab-status]');
      if (!tab) return;
      statusFilter = tab.getAttribute('data-tab-status');
      renderTable();
    });

    document.getElementById('pesananTableBody').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      if (action === 'detail') openDetailModal(id);
      if (action === 'edit') openEditModal(id);
      if (action === 'delete') handleDelete(id);
    });

    document.getElementById('pesananDetailBody').addEventListener('change', function (e) {
      const sel = e.target.closest('#detailStatusSelect');
      if (!sel) return;
      handleStatusChange(sel.getAttribute('data-order-id'), sel.value);
    });

    renderTable();

    if (new URLSearchParams(window.location.search).get('tambah')) {
      window.UI.clearQueryString();
      openAddModal();
    }
  });
})(window);
