/**
 * barang-masuk.js — Pencatatan material dan barang yang masuk ke pabrik
 */

(function (window) {
  'use strict';

  let editingId = null;
  const esc = function (v) { return window.UI.escapeHtml(v); };

  function renderTable() {
    const keyword = (document.getElementById('searchBarangMasuk').value || '').trim().toLowerCase();
    const list = window.StorageAPI.getBarangMasuk().slice().sort(function (a, b) {
      return String(b.tanggalMasuk).localeCompare(String(a.tanggalMasuk));
    });

    const filtered = list.filter(function (item) {
      if (!keyword) return true;
      return (
        String(item.namaMaterial).toLowerCase().includes(keyword) ||
        String(item.keterangan || '').toLowerCase().includes(keyword)
      );
    });

    document.getElementById('bmCountLabel').textContent =
      list.length === 0 ? 'Belum ada catatan' : `Menampilkan ${filtered.length} dari ${list.length} catatan`;

    const tbody = document.getElementById('bmTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(
        5,
        list.length === 0 ? 'Belum ada barang masuk' : 'Catatan tidak ditemukan',
        list.length === 0
          ? 'Klik "Catat Barang Masuk" untuk menambah catatan pertama.'
          : 'Coba kata kunci lain, misalnya nama material.'
      );
      return;
    }

    tbody.innerHTML = filtered.map(function (item) {
      return `
        <tr>
          <td>${window.UI.formatDateID(item.tanggalMasuk)}</td>
          <td><strong>${esc(item.namaMaterial)}</strong></td>
          <td><strong>${window.UI.formatNumber(item.jumlah)}</strong> ${esc(item.satuan)}</td>
          <td>${esc(item.keterangan || '-')}</td>
          <td>
            <div class="table-actions">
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
    document.getElementById('bmModalTitle').textContent = 'Catat Barang Masuk';
    document.getElementById('bmTanggalInput').value = window.StorageAPI.getTodayString(0);
    document.getElementById('bmMaterialInput').value = '';
    document.getElementById('bmJumlahInput').value = '';
    document.getElementById('bmSatuanInput').value = 'Kg';
    document.getElementById('bmKetInput').value = '';
    window.UI.openModal('bmFormModal');
    document.getElementById('bmMaterialInput').focus();
  }

  function openEditModal(id) {
    const item = window.StorageAPI.getBarangMasuk().find(function (m) { return m.id === id; });
    if (!item) return;

    editingId = id;
    document.getElementById('bmModalTitle').textContent = 'Ubah Catatan Barang Masuk';
    document.getElementById('bmTanggalInput').value = item.tanggalMasuk;
    document.getElementById('bmMaterialInput').value = item.namaMaterial;
    document.getElementById('bmJumlahInput').value = item.jumlah;
    document.getElementById('bmSatuanInput').value = item.satuan;
    document.getElementById('bmKetInput').value = item.keterangan || '';
    window.UI.openModal('bmFormModal');
  }

  function handleDelete(id) {
    const list = window.StorageAPI.getBarangMasuk();
    const item = list.find(function (m) { return m.id === id; });
    if (!item) return;

    window.UI.showConfirm({
      title: 'Hapus Catatan Barang Masuk',
      message: `Hapus catatan "${item.namaMaterial}" (${window.UI.formatNumber(item.jumlah)} ${item.satuan})?`,
      confirmText: 'Ya, Hapus',
      onConfirm: function () {
        window.StorageAPI.saveBarangMasuk(list.filter(function (m) { return m.id !== id; }));
        window.StorageAPI.logActivity(`Catatan barang masuk ${item.namaMaterial} dihapus.`, 'masuk');
        window.UI.showToast('Catatan barang masuk berhasil dihapus.', 'success');
        renderTable();
      }
    });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const tanggalMasuk = document.getElementById('bmTanggalInput').value;
    const namaMaterial = document.getElementById('bmMaterialInput').value.trim();
    const jumlah = Number(document.getElementById('bmJumlahInput').value);
    const satuan = document.getElementById('bmSatuanInput').value;
    const keterangan = document.getElementById('bmKetInput').value.trim();

    if (!namaMaterial) {
      window.UI.showToast('Nama material atau barang belum diisi.', 'error');
      return;
    }
    if (!tanggalMasuk) {
      window.UI.showToast('Tanggal masuk belum diisi.', 'error');
      return;
    }
    if (!jumlah || jumlah <= 0) {
      window.UI.showToast('Jumlah harus lebih dari 0.', 'error');
      return;
    }

    const list = window.StorageAPI.getBarangMasuk();
    if (editingId) {
      window.StorageAPI.saveBarangMasuk(list.map(function (item) {
        return item.id === editingId
          ? Object.assign({}, item, {
            namaMaterial: namaMaterial,
            jumlah: jumlah,
            satuan: satuan,
            tanggalMasuk: tanggalMasuk,
            keterangan: keterangan
          })
          : item;
      }));
      window.StorageAPI.logActivity(`Catatan barang masuk ${namaMaterial} diperbarui.`, 'masuk');
      window.UI.showToast('Catatan barang masuk berhasil diperbarui.', 'success');
    } else {
      list.unshift({
        id: window.StorageAPI.generateNextId(list, 'BM-', 3),
        namaMaterial: namaMaterial,
        jumlah: jumlah,
        satuan: satuan,
        tanggalMasuk: tanggalMasuk,
        keterangan: keterangan
      });
      window.StorageAPI.saveBarangMasuk(list);
      window.StorageAPI.logActivity(`Material masuk: ${window.UI.formatNumber(jumlah)} ${satuan} ${namaMaterial}.`, 'masuk');
      window.UI.showToast('Barang masuk berhasil dicatat.', 'success');
    }

    window.UI.closeModal('bmFormModal');
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'barang-masuk',
      title: 'Barang Masuk',
      subtitle: 'Catatan material dan barang yang diterima pabrik',
      allowedRoles: ['admin']
    });
    if (!session) return;

    window.UI.bindModalCloseHandlers('bmFormModal');

    document.getElementById('btnAddBarangMasuk').addEventListener('click', openAddModal);
    document.getElementById('bmForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('searchBarangMasuk').addEventListener('input', renderTable);

    document.getElementById('bmTableBody').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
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
