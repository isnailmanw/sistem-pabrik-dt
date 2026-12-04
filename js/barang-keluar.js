/**
 * barang-keluar.js — Pencatatan barang keluar dan pengecekan kesesuaian dengan pesanan
 */

(function (window) {
  'use strict';

  let editingId = null;
  let statusFilter = '';
  const esc = function (v) { return window.UI.escapeHtml(v); };

  function renderStatusTabs(list) {
    const container = document.getElementById('bkStatusTabs');
    if (!container) return;
    container.innerHTML = [''].concat(window.StorageAPI.DELIVERY_STATUSES).map(function (st) {
      const label = st || 'Semua';
      const count = st
        ? list.filter(function (bk) { return window.StorageAPI.normalizeDelivery(bk.statusPengiriman) === st; }).length
        : list.length;
      return `
        <button type="button" class="seg-tab${statusFilter === st ? ' active' : ''}" data-bk-tab="${esc(st)}">
          <span>${esc(label)}</span>
          <span class="seg-count">${count}</span>
        </button>
      `;
    }).join('');
  }

  function getOrderById(orderId) {
    return window.StorageAPI.getPesanan().find(function (p) { return p.id === orderId; }) || null;
  }

  function getBuyerById(buyerId) {
    return window.StorageAPI.getPembeli().find(function (b) { return b.id === buyerId; }) || null;
  }

  function populateOrderSelect(selectedOrderId) {
    const select = document.getElementById('bkPesananSelect');
    const orders = window.StorageAPI.getPesanan();
    if (orders.length === 0) {
      select.innerHTML = '<option value="">Belum ada pesanan tercatat</option>';
      return;
    }
    select.innerHTML = '<option value="">Pilih nomor pesanan</option>' + orders.map(function (o) {
      return `<option value="${esc(o.id)}"${o.id === selectedOrderId ? ' selected' : ''}>${esc(o.id)} — ${esc(o.namaPembeli)} (${esc(o.namaBarang)})</option>`;
    }).join('');
  }

  function renderOrderReferenceCard(order) {
    const wrap = document.getElementById('bkOrderReferenceWrap');
    const card = document.getElementById('bkOrderReferenceCard');
    if (!order) {
      wrap.style.display = 'none';
      return;
    }
    wrap.style.display = '';
    card.innerHTML = `
      <div class="verif-ref-item">
        <span>Pembeli</span>
        <strong>${esc(order.namaPembeli)}</strong>
      </div>
      <div class="verif-ref-item">
        <span>Barang dipesan</span>
        <strong>${esc(order.namaBarang)}</strong>
      </div>
      <div class="verif-ref-item">
        <span>Jumlah dipesan</span>
        <strong>${esc(order.jumlah)} ${esc(order.satuan || '')}</strong>
      </div>
    `;
  }

  function hideVerification() {
    document.getElementById('bkVerifyWrap').style.display = 'none';
    document.getElementById('bkMismatchConfirmWrap').style.display = 'none';
  }

  function evaluateVerification() {
    const orderId = document.getElementById('bkPesananSelect').value;
    const itemName = document.getElementById('bkBarangInput').value.trim();
    const qty = Number(document.getElementById('bkJumlahInput').value);
    const box = document.getElementById('bkVerificationBox');
    const confirmWrap = document.getElementById('bkMismatchConfirmWrap');
    const confirmCheck = document.getElementById('bkMismatchConfirm');
    const verifyWrap = document.getElementById('bkVerifyWrap');

    const order = orderId ? getOrderById(orderId) : null;
    renderOrderReferenceCard(order);

    if (!order) {
      hideVerification();
      confirmCheck.checked = false;
      return { hasOrder: false, matched: false, issues: [] };
    }

    const issues = [];
    if (itemName && itemName.toLowerCase() !== String(order.namaBarang).trim().toLowerCase()) {
      issues.push(`Nama barang berbeda dari pesanan ("${order.namaBarang}").`);
    }
    if (qty > 0 && qty !== Number(order.jumlah)) {
      const diff = qty - Number(order.jumlah);
      issues.push(`Jumlah berbeda: dipesan ${order.jumlah} ${order.satuan || ''}, dicatat ${qty} (selisih ${diff > 0 ? '+' : ''}${diff}).`);
    }

    if (issues.length === 0 && itemName && qty > 0) {
      verifyWrap.style.display = '';
      box.className = 'alert-box success';
      box.innerHTML = `${window.UI.ICONS.check}<div><strong>Sesuai pesanan.</strong> Barang dan jumlah cocok dengan pesanan ${esc(order.id)}.</div>`;
      confirmWrap.style.display = 'none';
      confirmCheck.checked = false;
      return { hasOrder: true, matched: true, issues: [] };
    }

    if (issues.length > 0) {
      verifyWrap.style.display = '';
      box.className = 'alert-box danger';
      box.innerHTML = `${window.UI.ICONS.alert}<div><strong>Periksa kembali, ada perbedaan dengan pesanan.</strong><div>${issues.map(esc).join('<br>')}</div></div>`;
      confirmWrap.style.display = '';
      return { hasOrder: true, matched: false, issues: issues };
    }

    hideVerification();
    return { hasOrder: true, matched: false, issues: [] };
  }

  function handleOrderSelection() {
    const order = getOrderById(document.getElementById('bkPesananSelect').value);
    if (!order) {
      evaluateVerification();
      return;
    }
    const buyer = getBuyerById(order.pembeliId);
    document.getElementById('bkBarangInput').value = order.namaBarang;
    document.getElementById('bkJumlahInput').value = order.jumlah;
    document.getElementById('bkSatuanInput').value = order.satuan || 'Karung';
    document.getElementById('bkTujuanInput').value =
      order.jenisPengiriman === 'Ambil di Pabrik'
        ? 'Diambil langsung di pabrik CV. Dua Udang'
        : (buyer ? buyer.alamat : '');
    document.getElementById('bkMismatchConfirm').checked = false;
    evaluateVerification();
  }

  function renderTable() {
    const keyword = (document.getElementById('searchBarangKeluar').value || '').trim().toLowerCase();
    const list = window.StorageAPI.getBarangKeluar().slice().sort(function (a, b) {
      const byDate = String(b.tanggalKeluar).localeCompare(String(a.tanggalKeluar));
      return byDate !== 0 ? byDate : String(b.id).localeCompare(String(a.id));
    });

    renderStatusTabs(list);

    const filtered = list.filter(function (item) {
      const st = window.StorageAPI.normalizeDelivery(item.statusPengiriman);
      const matchStatus = !statusFilter || st === statusFilter;
      const matchKey = !keyword ||
        String(item.id).toLowerCase().includes(keyword) ||
        String(item.pesananId).toLowerCase().includes(keyword) ||
        String(item.namaPembeli).toLowerCase().includes(keyword) ||
        String(item.namaBarang).toLowerCase().includes(keyword) ||
        String(item.tujuan).toLowerCase().includes(keyword);
      return matchStatus && matchKey;
    });

    document.getElementById('bkCountLabel').textContent =
      list.length === 0 ? 'Belum ada catatan' : `Menampilkan ${filtered.length} dari ${list.length} catatan`;

    const tbody = document.getElementById('bkTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = window.UI.emptyRow(
        6,
        list.length === 0 ? 'Belum ada barang keluar' : 'Catatan tidak ditemukan',
        list.length === 0
          ? 'Klik "Catat Barang Keluar" saat ada barang yang keluar dari pabrik.'
          : 'Coba kata kunci lain atau pilih status "Semua".'
      );
      return;
    }

    tbody.innerHTML = filtered.map(function (item) {
      const check = item.sesuaiPesanan !== false
        ? window.UI.statusBadge('Sesuai Pesanan')
        : window.UI.statusBadge('Perlu Dicek');
      return `
        <tr>
          <td>${window.UI.formatDateID(item.tanggalKeluar)}</td>
          <td><span class="code-id">${esc(item.pesananId)}</span></td>
          <td>
            <strong>${esc(item.namaPembeli)}</strong>
            <span class="sub-text">${esc(item.tujuan)}</span>
          </td>
          <td>
            ${esc(item.namaBarang)}
            <span class="sub-text">${esc(item.jumlah)} ${esc(item.satuan || '')}</span>
            <span class="sub-text">${check}</span>
          </td>
          <td>${window.UI.statusBadge(item.statusPengiriman)}</td>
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

  function openAddModal(preselectOrderId) {
    editingId = null;
    document.getElementById('bkModalTitle').textContent = 'Catat Barang Keluar';
    document.getElementById('bkTanggalInput').value = window.StorageAPI.getTodayString(0);
    populateOrderSelect(preselectOrderId || '');
    document.getElementById('bkBarangInput').value = '';
    document.getElementById('bkJumlahInput').value = '';
    document.getElementById('bkSatuanInput').value = '';
    document.getElementById('bkTujuanInput').value = '';
    document.getElementById('bkStatusInput').value = 'Menunggu';
    document.getElementById('bkKetInput').value = '';
    document.getElementById('bkMismatchConfirm').checked = false;

    if (preselectOrderId) {
      handleOrderSelection();
    } else {
      evaluateVerification();
    }
    window.UI.openModal('bkFormModal');
  }

  function openEditModal(id) {
    const item = window.StorageAPI.getBarangKeluar().find(function (bk) { return bk.id === id; });
    if (!item) return;

    editingId = id;
    document.getElementById('bkModalTitle').textContent = 'Ubah Catatan Barang Keluar';
    document.getElementById('bkTanggalInput').value = item.tanggalKeluar;
    populateOrderSelect(item.pesananId);
    document.getElementById('bkBarangInput').value = item.namaBarang;
    document.getElementById('bkJumlahInput').value = item.jumlah;
    document.getElementById('bkSatuanInput').value = item.satuan || '';
    document.getElementById('bkTujuanInput').value = item.tujuan;
    document.getElementById('bkStatusInput').value = window.StorageAPI.normalizeDelivery(item.statusPengiriman);
    document.getElementById('bkKetInput').value = item.keterangan || '';
    evaluateVerification();
    document.getElementById('bkMismatchConfirm').checked = item.sesuaiPesanan === false;
    window.UI.openModal('bkFormModal');
  }

  function openDetailModal(id) {
    const item = window.StorageAPI.getBarangKeluar().find(function (bk) { return bk.id === id; });
    if (!item) return;
    const order = getOrderById(item.pesananId);

    document.getElementById('bkDetailBody').innerHTML = `
      <div class="detail-list">
        <div class="detail-label">Tanggal Keluar</div>
        <div class="detail-value">${window.UI.formatDateID(item.tanggalKeluar)}</div>
        <div class="detail-label">No. Pesanan</div>
        <div class="detail-value"><span class="code-id">${esc(item.pesananId)}</span></div>
        <div class="detail-label">Pembeli</div>
        <div class="detail-value"><strong>${esc(item.namaPembeli)}</strong></div>
        <div class="detail-label">Tujuan</div>
        <div class="detail-value">${esc(item.tujuan)}</div>
        <div class="detail-label">Barang Keluar</div>
        <div class="detail-value">${esc(item.namaBarang)}, ${esc(item.jumlah)} ${esc(item.satuan || '')}</div>
        <div class="detail-label">Barang Dipesan</div>
        <div class="detail-value">${order ? `${esc(order.namaBarang)}, ${esc(order.jumlah)} ${esc(order.satuan || '')}` : '-'}</div>
        <div class="detail-label">Pengecekan</div>
        <div class="detail-value">${item.sesuaiPesanan !== false ? window.UI.statusBadge('Sesuai Pesanan') : window.UI.statusBadge('Perlu Dicek')}</div>
        <div class="detail-label">Status Pengiriman</div>
        <div class="detail-value">${window.UI.statusBadge(item.statusPengiriman)}</div>
        <div class="detail-label">Keterangan</div>
        <div class="detail-value">${esc(item.keterangan || '-')}</div>
      </div>
    `;
    window.UI.openModal('bkDetailModal');
  }

  function handleDelete(id) {
    const list = window.StorageAPI.getBarangKeluar();
    const item = list.find(function (bk) { return bk.id === id; });
    if (!item) return;

    window.UI.showConfirm({
      title: 'Hapus Catatan Barang Keluar',
      message: `Hapus catatan barang keluar untuk pesanan ${item.pesananId} (${item.namaPembeli})?`,
      confirmText: 'Ya, Hapus',
      onConfirm: function () {
        window.StorageAPI.saveBarangKeluar(list.filter(function (bk) { return bk.id !== id; }));
        window.StorageAPI.logActivity(`Catatan barang keluar ${item.pesananId} (${item.namaBarang}) dihapus.`, 'keluar');
        window.UI.showToast('Catatan barang keluar berhasil dihapus.', 'success');
        renderTable();
      }
    });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const tanggalKeluar = document.getElementById('bkTanggalInput').value;
    const pesananId = document.getElementById('bkPesananSelect').value;
    const namaBarang = document.getElementById('bkBarangInput').value.trim();
    const jumlah = Number(document.getElementById('bkJumlahInput').value);
    const satuan = document.getElementById('bkSatuanInput').value.trim() || 'Karung';
    const tujuan = document.getElementById('bkTujuanInput').value.trim();
    const statusPengiriman = document.getElementById('bkStatusInput').value;
    const keterangan = document.getElementById('bkKetInput').value.trim();

    if (!pesananId) {
      window.UI.showToast('Pilih nomor pesanan terlebih dahulu.', 'error');
      return;
    }
    if (!tanggalKeluar) {
      window.UI.showToast('Tanggal keluar belum diisi.', 'error');
      return;
    }
    if (!namaBarang) {
      window.UI.showToast('Nama barang belum diisi.', 'error');
      return;
    }
    if (!jumlah || jumlah <= 0) {
      window.UI.showToast('Jumlah harus lebih dari 0.', 'error');
      return;
    }
    if (!tujuan) {
      window.UI.showToast('Tujuan pengiriman belum diisi.', 'error');
      return;
    }

    const verif = evaluateVerification();
    if (!verif.matched && !document.getElementById('bkMismatchConfirm').checked) {
      window.UI.showToast('Ada perbedaan dengan pesanan. Periksa kembali, atau centang kotak konfirmasi untuk tetap menyimpan.', 'warning');
      return;
    }

    const order = getOrderById(pesananId);
    const list = window.StorageAPI.getBarangKeluar();
    const base = {
      pesananId: pesananId,
      namaPembeli: order ? order.namaPembeli : '',
      namaBarang: namaBarang,
      jumlah: jumlah,
      satuan: satuan,
      tanggalKeluar: tanggalKeluar,
      tujuan: tujuan,
      statusPengiriman: statusPengiriman,
      sesuaiPesanan: verif.matched,
      keterangan: keterangan
    };

    if (editingId) {
      window.StorageAPI.saveBarangKeluar(list.map(function (item) {
        return item.id === editingId ? Object.assign({}, item, base) : item;
      }));
      window.StorageAPI.logActivity(`Catatan barang keluar ${pesananId} diperbarui.`, 'keluar');
      window.UI.showToast('Catatan barang keluar berhasil diperbarui.', 'success');
    } else {
      list.unshift(Object.assign({ id: window.StorageAPI.generateNextId(list, 'BK-', 3) }, base));
      window.StorageAPI.saveBarangKeluar(list);
      window.StorageAPI.logActivity(
        `Barang keluar untuk ${pesananId} dicatat${verif.matched ? ' dan sesuai pesanan' : ', perlu dicek'} (${statusPengiriman}).`,
        'keluar'
      );
      window.UI.showToast('Barang keluar berhasil dicatat.', 'success');
    }

    window.StorageAPI.applyDeliveryStatus(pesananId, statusPengiriman);
    window.UI.closeModal('bkFormModal');
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const session = window.UI.initPageShell({
      activePage: 'barang-keluar',
      title: 'Barang Keluar',
      subtitle: 'Catatan barang yang keluar dari pabrik',
      allowedRoles: ['admin']
    });
    if (!session) return;

    window.UI.bindModalCloseHandlers('bkFormModal');
    window.UI.bindModalCloseHandlers('bkDetailModal');

    document.getElementById('btnAddBarangKeluar').addEventListener('click', function () {
      openAddModal('');
    });
    document.getElementById('bkPesananSelect').addEventListener('change', handleOrderSelection);
    document.getElementById('bkBarangInput').addEventListener('input', evaluateVerification);
    document.getElementById('bkJumlahInput').addEventListener('input', evaluateVerification);
    document.getElementById('bkForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('searchBarangKeluar').addEventListener('input', renderTable);

    document.getElementById('bkStatusTabs').addEventListener('click', function (e) {
      const tab = e.target.closest('[data-bk-tab]');
      if (!tab) return;
      statusFilter = tab.getAttribute('data-bk-tab');
      renderTable();
    });

    document.getElementById('bkTableBody').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      if (action === 'detail') openDetailModal(id);
      if (action === 'edit') openEditModal(id);
      if (action === 'delete') handleDelete(id);
    });

    renderTable();

    const preselect = new URLSearchParams(window.location.search).get('pesanan');
    if (preselect) {
      window.UI.clearQueryString();
      openAddModal(preselect);
    }
  });
})(window);
