/**
 * pembeli.js — Pengelolaan Data Pembeli (tambah, ubah, hapus, cari)
 */

(function (window) {
  'use strict';

  let editingId = null;
  const esc = function (v) { return window.UI.escapeHtml(v); };

  function renderTable() {
    const keyword = (document.getElementById('searchPembeli').value || '').trim().toLowerCase();
    const list = window.StorageAPI.getPembeli();
    const filtered = list.filter(function (item) {
      if (!keyword) return true;
      return (
        String(item.nama).toLowerCase().includes(keyword) ||
        String(item.telepon).toLowerCase().includes(keyword) ||
        String(item.alamat).toLowerCase().includes(keyword)
      );
    });

    document.getElementById('pembeliCountLabel').textContent =
      list.length === 0 ? 'Belum ada pembeli' : `Menampilkan ${filtered.length} dari ${list.length} pembeli`;

    const tbody = document.getElementById('pembeliTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(
        4,
        list.length === 0 ? 'Belum ada data pembeli' : 'Pembeli tidak ditemukan',
        list.length === 0
          ? 'Klik "Tambah Pembeli" untuk mencatat pembeli pertama.'
          : 'Coba kata kunci lain, misalnya nama toko atau kota.'
      );
      return;
    }

    tbody.innerHTML = filtered.map(function (item) {
      return `
        <tr>
          <td>
            <strong>${esc(item.nama)}</strong>
            ${item.keterangan ? `<span class="sub-text">${esc(item.keterangan)}</span>` : ''}
          </td>
          <td>${esc(item.telepon)}</td>
          <td>${esc(item.alamat)}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="detail" data-id="${esc(item.id)}">Detail</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${esc(item.id)}">Ubah</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${esc(item.id)}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openAddModal() {
    editingId = null;
    document.getElementById('pembeliModalTitle').textContent = 'Tambah Pembeli';
    document.getElementById('pembeliNamaInput').value = '';
    document.getElementById('pembeliTeleponInput').value = '';
    document.getElementById('pembeliAlamatInput').value = '';
    document.getElementById('pembeliKetInput').value = '';
    window.UI.openModal('pembeliFormModal');
    document.getElementById('pembeliNamaInput').focus();
  }

  function openEditModal(id) {
    const item = window.StorageAPI.getPembeli().find(function (p) { return p.id === id; });
    if (!item) return;

    editingId = id;
    document.getElementById('pembeliModalTitle').textContent = 'Ubah Data Pembeli';
    document.getElementById('pembeliNamaInput').value = item.nama;
    document.getElementById('pembeliTeleponInput').value = item.telepon;
    document.getElementById('pembeliAlamatInput').value = item.alamat;
    document.getElementById('pembeliKetInput').value = item.keterangan || '';
    window.UI.openModal('pembeliFormModal');
  }

  function openDetailModal(id) {
    const item = window.StorageAPI.getPembeli().find(function (p) { return p.id === id; });
    if (!item) return;

    const orders = window.StorageAPI.getPesanan().filter(function (o) { return o.pembeliId === item.id; });
    const ordersHtml = orders.length === 0
      ? '<p class="text-muted">Belum ada pesanan dari pembeli ini.</p>'
      : '<ul>' + orders.map(function (o) {
        return `<li><span class="code-id">${esc(o.id)}</span> — ${esc(o.namaBarang)} (${esc(o.jumlah)} ${esc(o.satuan || '')}) ${window.UI.statusBadge(o.status)}</li>`;
      }).join('') + '</ul>';

    document.getElementById('pembeliDetailBody').innerHTML = `
      <div class="detail-list">
        <div class="detail-label">Nama</div>
        <div class="detail-value"><strong>${esc(item.nama)}</strong></div>
        <div class="detail-label">Nomor Telepon</div>
        <div class="detail-value">${esc(item.telepon)}</div>
        <div class="detail-label">Alamat</div>
        <div class="detail-value">${esc(item.alamat)}</div>
        <div class="detail-label">Catatan</div>
        <div class="detail-value">${esc(item.keterangan || '-')}</div>
      </div>
      <div class="detail-section">
        <h4>Pesanan dari pembeli ini (${orders.length})</h4>
        ${ordersHtml}
      </div>
    `;
    window.UI.openModal('pembeliDetailModal');
  }

  function handleDelete(id) {
    const list = window.StorageAPI.getPembeli();
    const item = list.find(function (p) { return p.id === id; });
    if (!item) return;

    const linked = window.StorageAPI.getPesanan().filter(function (o) { return o.pembeliId === id; });
    const warning = linked.length > 0
      ? ` Pembeli ini masih memiliki ${linked.length} pesanan. Pesanan tersebut tidak ikut terhapus.`
      : '';

    window.UI.showConfirm({
      title: 'Hapus Pembeli',
      message: `Hapus data pembeli "${item.nama}"?${warning}`,
      confirmText: 'Ya, Hapus',
      onConfirm: function () {
        window.StorageAPI.savePembeli(list.filter(function (p) { return p.id !== id; }));
        window.StorageAPI.logActivity(`Data pembeli ${item.nama} dihapus.`, 'pembeli');
        window.UI.showToast('Data pembeli berhasil dihapus.', 'success');
        renderTable();
      }
    });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const nama = document.getElementById('pembeliNamaInput').value.trim();
    const telepon = document.getElementById('pembeliTeleponInput').value.trim();
    const alamat = document.getElementById('pembeliAlamatInput').value.trim();
    const keterangan = document.getElementById('pembeliKetInput').value.trim();

    if (!nama) {
      window.UI.showToast('Nama pembeli belum diisi.', 'error');
      return;
    }
    if (!telepon) {
      window.UI.showToast('Nomor telepon belum diisi.', 'error');
      return;
    }
    if (!/^[0-9+()\-\s]{6,}$/.test(telepon)) {
      window.UI.showToast('Nomor telepon hanya boleh berisi angka, spasi, tanda + atau -.', 'error');
      return;
    }
    if (!alamat) {
      window.UI.showToast('Alamat belum diisi.', 'error');
      return;
    }

    const list = window.StorageAPI.getPembeli();
    if (editingId) {
      window.StorageAPI.savePembeli(list.map(function (item) {
        return item.id === editingId
          ? Object.assign({}, item, { nama: nama, telepon: telepon, alamat: alamat, keterangan: keterangan })
          : item;
      }));

      // Samakan nama pembeli pada pesanan, barang keluar, dan transaksi terkait
      const linkedOrderIds = {};
      window.StorageAPI.savePesanan(window.StorageAPI.getPesanan().map(function (o) {
        if (o.pembeliId === editingId) {
          linkedOrderIds[o.id] = true;
          return Object.assign({}, o, { namaPembeli: nama });
        }
        return o;
      }));
      window.StorageAPI.saveBarangKeluar(window.StorageAPI.getBarangKeluar().map(function (bk) {
        return linkedOrderIds[bk.pesananId] ? Object.assign({}, bk, { namaPembeli: nama }) : bk;
      }));
      window.StorageAPI.saveTransaksi(window.StorageAPI.getTransaksi().map(function (t) {
        return linkedOrderIds[t.pesananId] ? Object.assign({}, t, { namaPembeli: nama }) : t;
      }));

      window.StorageAPI.logActivity(`Data pembeli ${nama} diperbarui.`, 'pembeli');
      window.UI.showToast('Data pembeli berhasil diperbarui.', 'success');
    } else {
      const id = window.StorageAPI.generateNextId(list, 'PBL-', 3);
      list.push({ id: id, nama: nama, telepon: telepon, alamat: alamat, keterangan: keterangan });
      window.StorageAPI.savePembeli(list);
      window.StorageAPI.logActivity(`Pembeli baru ${nama} ditambahkan.`, 'pembeli');
      window.UI.showToast('Pembeli baru berhasil disimpan.', 'success');
    }

    window.UI.closeModal('pembeliFormModal');
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'pembeli',
      title: 'Data Pembeli',
      subtitle: 'Daftar pembeli dan alamat pengiriman',
      allowedRoles: ['admin']
    });
    if (!session) return;

    window.UI.bindModalCloseHandlers('pembeliFormModal');
    window.UI.bindModalCloseHandlers('pembeliDetailModal');

    document.getElementById('btnAddPembeli').addEventListener('click', openAddModal);
    document.getElementById('pembeliForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('searchPembeli').addEventListener('input', renderTable);

    document.getElementById('pembeliTableBody').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      if (action === 'detail') openDetailModal(id);
      if (action === 'edit') openEditModal(id);
      if (action === 'delete') handleDelete(id);
    });

    renderTable();

    if (new URLSearchParams(window.location.search).get('tambah')) {
      window.UI.clearQueryString();
      openAddModal();
    }
  });
})(window);
