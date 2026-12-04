/**
 * storage.js — Penyimpanan dan pengambilan data operasional CV. Dua Udang.
 * Data disimpan di browser pada perangkat yang digunakan.
 */

(function (window) {
  'use strict';

  const KEYS = {
    INITIALIZED: 'duaudang_v1_initialized',
    PEMBELI: 'duaudang_v1_pembeli',
    PESANAN: 'duaudang_v1_pesanan',
    BARANG_MASUK: 'duaudang_v1_barang_masuk',
    BARANG_KELUAR: 'duaudang_v1_barang_keluar',
    TRANSAKSI: 'duaudang_v1_transaksi',
    AKTIVITAS: 'duaudang_v1_aktivitas',
    SESSION: 'duaudang_v1_session',
    AKUN: 'duaudang_v1_akun',
    MIGRATED: 'duaudang_v2_migrated'
  };

  // Status pengiriman yang dipakai di seluruh halaman
  const DELIVERY_STATUSES = ['Menunggu', 'Dalam Persiapan', 'Dikirim', 'Selesai'];
  const DELIVERY_LEGACY = {
    'Belum Dikirim': 'Menunggu',
    'Dalam Pengiriman': 'Dikirim',
    'Terkirim': 'Selesai'
  };

  function getTodayString(offsetDays) {
    const d = new Date();
    if (typeof offsetDays === 'number' && offsetDays !== 0) {
      d.setDate(d.getDate() + offsetDays);
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getNowTimestamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day} ${hh}:${mm}`;
  }

  function createInitialDataset() {
    const tMinus5 = getTodayString(-5);
    const tMinus3 = getTodayString(-3);
    const tMinus2 = getTodayString(-2);
    const tMinus1 = getTodayString(-1);
    const today = getTodayString(0);
    const tPlus1 = getTodayString(1);
    const tPlus2 = getTodayString(2);

    const pembeli = [
      {
        id: 'PBL-001',
        nama: 'Toko Sinar Harapan',
        telepon: '0812-0000-0101',
        alamat: 'Jl. Pasar Baru No. 14, Surabaya',
        keterangan: 'Pelanggan tetap grosir sapu ijuk dan pengki plastik',
      },
      {
        id: 'PBL-002',
        nama: 'UD Berkah Mandiri',
        telepon: '0813-0000-0202',
        alamat: 'Jl. Raya Industri No. 88, Sidoarjo',
        keterangan: 'Pengiriman luar kota via truk muatan karung',
      },
      {
        id: 'PBL-003',
        nama: 'Koperasi Karya Makmur',
        telepon: '0856-0000-0303',
        alamat: 'Jl. Ahmad Yani No. 27, Gresik',
        keterangan: 'Pembelian rutin perlengkapan kebersihan rumah tangga',
      },
      {
        id: 'PBL-004',
        nama: 'Toko Jaya Abadi',
        telepon: '0878-0000-0404',
        alamat: 'Jl. Diponegoro No. 52, Mojokerto',
        keterangan: 'Biasanya mengambil pesanan kecil langsung di pabrik',
      },
      {
        id: 'PBL-005',
        nama: 'Grosir Nusantara',
        telepon: '0821-0000-0505',
        alamat: 'Jl. Veteran No. 109, Malang',
        keterangan: 'Distributor alat rumah tangga wilayah Malang Raya',
      }
    ];

    const pesanan = [
      {
        id: 'PSN-2026-001',
        pembeliId: 'PBL-001',
        namaPembeli: 'Toko Sinar Harapan',
        tanggalPesanan: tMinus5,
        namaBarang: 'Sapu Ijuk Cap Dua Udang',
        jumlah: 20,
        satuan: 'Karung',
        nilaiPesanan: 5000000,
        jenisPengiriman: 'Truk Luar Kota',
        jadwalPengiriman: tMinus2,
        catatan: 'Dikemas rapat per 25 pcs per karung',
        status: 'Selesai',
      },
      {
        id: 'PSN-2026-002',
        pembeliId: 'PBL-002',
        namaPembeli: 'UD Berkah Mandiri',
        tanggalPesanan: tMinus3,
        namaBarang: 'Pengki Plastik Tebal',
        jumlah: 15,
        satuan: 'Karung',
        nilaiPesanan: 3750000,
        jenisPengiriman: 'Truk Luar Kota',
        jadwalPengiriman: today,
        catatan: 'Muatan truk bersama kiriman arah Sidoarjo',
        status: 'Siap Dikirim',
      },
      {
        id: 'PSN-2026-003',
        pembeliId: 'PBL-003',
        namaPembeli: 'Koperasi Karya Makmur',
        tanggalPesanan: tMinus2,
        namaBarang: 'Ember Plastik 20L + Tutup',
        jumlah: 120,
        satuan: 'Pcs',
        nilaiPesanan: 4200000,
        jenisPengiriman: 'Truk Luar Kota',
        jadwalPengiriman: today,
        catatan: 'Campur warna merah dan biru',
        status: 'Diproses',
      },
      {
        id: 'PSN-2026-004',
        pembeliId: 'PBL-004',
        namaPembeli: 'Toko Jaya Abadi',
        tanggalPesanan: tMinus1,
        namaBarang: 'Gayung Plastik Gagang Panjang',
        jumlah: 10,
        satuan: 'Lusin',
        nilaiPesanan: 950000,
        jenisPengiriman: 'Ambil di Pabrik',
        jadwalPengiriman: tPlus1,
        catatan: 'Pembeli mengambil langsung di gudang pabrik',
        status: 'Menunggu Diproses',
      },
      {
        id: 'PSN-2026-005',
        pembeliId: 'PBL-005',
        namaPembeli: 'Grosir Nusantara',
        tanggalPesanan: today,
        namaBarang: 'Sapu Nilon & Sikat Lantai',
        jumlah: 30,
        satuan: 'Karung',
        nilaiPesanan: 7800000,
        jenisPengiriman: 'Truk Luar Kota',
        jadwalPengiriman: tPlus2,
        catatan: 'Sertakan nota rangkap dua untuk bagian gudang',
        status: 'Menunggu Diproses',
      }
    ];

    const barangMasuk = [
      {
        id: 'BM-001',
        namaMaterial: 'Biji Plastik PP Daur Ulang',
        jumlah: 850,
        satuan: 'Kg',
        tanggalMasuk: tMinus5,
        keterangan: 'Bahan baku pencetakan pengki dan gayung',
      },
      {
        id: 'BM-002',
        namaMaterial: 'Serat Ijuk Kering',
        jumlah: 400,
        satuan: 'Kg',
        tanggalMasuk: tMinus3,
        keterangan: 'Bahan sapu ijuk siap potong dan dirapikan',
      },
      {
        id: 'BM-003',
        namaMaterial: 'Gagang Kayu Halus 110cm',
        jumlah: 1200,
        satuan: 'Batang',
        tanggalMasuk: tMinus2,
        keterangan: 'Stok gagang sapu untuk produksi minggu ini',
      },
      {
        id: 'BM-004',
        namaMaterial: 'Karung Pengemas Ukuran Besar',
        jumlah: 300,
        satuan: 'Lembar',
        tanggalMasuk: tMinus1,
        keterangan: 'Karung penataan barang jadi sebelum muat truk',
      }
    ];

    const barangKeluar = [
      {
        id: 'BK-001',
        pesananId: 'PSN-2026-001',
        namaPembeli: 'Toko Sinar Harapan',
        namaBarang: 'Sapu Ijuk Cap Dua Udang',
        jumlah: 20,
        satuan: 'Karung',
        tanggalKeluar: tMinus2,
        tujuan: 'Jl. Pasar Baru No. 14, Surabaya',
        statusPengiriman: 'Selesai',
        sesuaiPesanan: true,
        keterangan: 'Sesuai pesanan, diterima oleh pihak toko',
      },
      {
        id: 'BK-002',
        pesananId: 'PSN-2026-002',
        namaPembeli: 'UD Berkah Mandiri',
        namaBarang: 'Pengki Plastik Tebal',
        jumlah: 15,
        satuan: 'Karung',
        tanggalKeluar: today,
        tujuan: 'Jl. Raya Industri No. 88, Sidoarjo',
        statusPengiriman: 'Dikirim',
        sesuaiPesanan: true,
        keterangan: 'Truk berangkat pagi, uang bekal sopir tercatat',
      },
      {
        id: 'BK-003',
        pesananId: 'PSN-2026-003',
        namaPembeli: 'Koperasi Karya Makmur',
        namaBarang: 'Ember Plastik 20L + Tutup',
        jumlah: 120,
        satuan: 'Pcs',
        tanggalKeluar: today,
        tujuan: 'Jl. Ahmad Yani No. 27, Gresik',
        statusPengiriman: 'Dalam Persiapan',
        sesuaiPesanan: true,
        keterangan: 'Sedang proses penataan ke dalam truk',
      }
    ];

    const transaksi = [
      {
        id: 'TRX-2026-001',
        pesananId: 'PSN-2026-001',
        namaPembeli: 'Toko Sinar Harapan',
        tanggalTransaksi: tMinus2,
        totalTagihan: 5000000,
        jumlahPembayaran: 5000000,
        sisaTagihan: 0,
        statusPembayaran: 'Lunas',
        keterangan: 'Pembayaran lunas saat barang diterima',
      },
      {
        id: 'TRX-2026-002',
        pesananId: 'PSN-2026-002',
        namaPembeli: 'UD Berkah Mandiri',
        tanggalTransaksi: today,
        totalTagihan: 3750000,
        jumlahPembayaran: 2000000,
        sisaTagihan: 1750000,
        statusPembayaran: 'Belum Lunas',
        keterangan: 'DP diterima, sisa ditagih setelah bongkar muat',
      },
      {
        id: 'TRX-2026-003',
        pesananId: 'PSN-2026-003',
        namaPembeli: 'Koperasi Karya Makmur',
        tanggalTransaksi: tMinus2,
        totalTagihan: 4200000,
        jumlahPembayaran: 0,
        sisaTagihan: 4200000,
        statusPembayaran: 'Belum Lunas',
        keterangan: 'Menunggu pelunasan tempo 7 hari',
      },
      {
        id: 'TRX-2026-004',
        pesananId: 'PSN-2026-004',
        namaPembeli: 'Toko Jaya Abadi',
        tanggalTransaksi: tMinus1,
        totalTagihan: 950000,
        jumlahPembayaran: 950000,
        sisaTagihan: 0,
        statusPembayaran: 'Lunas',
        keterangan: 'Dibayar tunai di muka',
      }
    ];

    const aktivitas = [
      {
        id: 'ACT-001',
        pesan: 'Pesanan PSN-2026-005 dari Grosir Nusantara dicatat.',
        kategori: 'pesanan',
        waktu: `${today} 08:45`
      },
      {
        id: 'ACT-002',
        pesan: 'Barang keluar BK-002 (Pengki Plastik Tebal) diverifikasi sesuai pesanan PSN-2026-002.',
        kategori: 'keluar',
        waktu: `${today} 09:15`
      },
      {
        id: 'ACT-003',
        pesan: 'Material masuk BM-004 (300 Lembar Karung Pengemas) ditambahkan.',
        kategori: 'masuk',
        waktu: `${tMinus1} 15:20`
      },
      {
        id: 'ACT-004',
        pesan: 'Pengiriman BK-001 ke Toko Sinar Harapan berstatus Selesai.',
        kategori: 'jadwal',
        waktu: `${tMinus2} 16:10`
      }
    ];

    return {
      pembeli,
      pesanan,
      barangMasuk,
      barangKeluar,
      transaksi,
      aktivitas
    };
  }

  function readArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeArray(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function seedInitialData() {
    const initial = createInitialDataset();
    writeArray(KEYS.PEMBELI, initial.pembeli);
    writeArray(KEYS.PESANAN, initial.pesanan);
    writeArray(KEYS.BARANG_MASUK, initial.barangMasuk);
    writeArray(KEYS.BARANG_KELUAR, initial.barangKeluar);
    writeArray(KEYS.TRANSAKSI, initial.transaksi);
    writeArray(KEYS.AKTIVITAS, initial.aktivitas);
    localStorage.setItem(KEYS.INITIALIZED, 'true');
  }

  // ---------- Penyesuaian data lama (data tetap dibaca, tidak dihapus) ----------

  function cleanText(value) {
    if (typeof value !== 'string') return value;
    return value.replace(/\s*\((?:Data\s+)?Simulasi\)/gi, '').trim();
  }

  function cleanRecord(record) {
    const out = {};
    Object.keys(record || {}).forEach(function (k) {
      if (k === 'isDemo') return;
      out[k] = cleanText(record[k]);
    });
    return out;
  }

  function normalizeDelivery(status, fallback) {
    if (DELIVERY_STATUSES.indexOf(status) !== -1) return status;
    if (DELIVERY_LEGACY[status]) return DELIVERY_LEGACY[status];
    return fallback || 'Menunggu';
  }

  function migrateIfNeeded() {
    if (localStorage.getItem(KEYS.MIGRATED)) return;

    const pesanan = readArray(KEYS.PESANAN).map(cleanRecord);
    const orderStatusById = {};
    pesanan.forEach(function (p) { orderStatusById[p.id] = p.status; });

    writeArray(KEYS.PEMBELI, readArray(KEYS.PEMBELI).map(cleanRecord));
    writeArray(KEYS.PESANAN, pesanan);
    writeArray(KEYS.BARANG_MASUK, readArray(KEYS.BARANG_MASUK).map(cleanRecord));
    writeArray(KEYS.TRANSAKSI, readArray(KEYS.TRANSAKSI).map(cleanRecord));
    writeArray(KEYS.AKTIVITAS, readArray(KEYS.AKTIVITAS).map(function (a) {
      const rec = cleanRecord(a);
      if (typeof rec.pesan === 'string') rec.pesan = rec.pesan.replace(/berstatus (Terkirim|Dalam Pengiriman|Belum Dikirim)/g, function (m, st) { return 'berstatus ' + normalizeDelivery(st); });
      return rec;
    }));
    writeArray(KEYS.BARANG_KELUAR, readArray(KEYS.BARANG_KELUAR).map(function (bk) {
      const rec = cleanRecord(bk);
      let fallback = 'Menunggu';
      const os = orderStatusById[rec.pesananId];
      if (rec.statusPengiriman === 'Belum Dikirim' && (os === 'Diproses' || os === 'Siap Dikirim')) {
        fallback = 'Dalam Persiapan';
      }
      rec.statusPengiriman = rec.statusPengiriman === 'Belum Dikirim'
        ? fallback
        : normalizeDelivery(rec.statusPengiriman);
      return rec;
    }));
    localStorage.setItem(KEYS.MIGRATED, 'true');
  }

  function ensureInitialized() {
    try {
      if (!localStorage.getItem(KEYS.INITIALIZED)) {
        seedInitialData();
      } else {
        // Isi kembali hanya kumpulan data yang benar-benar hilang dari penyimpanan
        const initial = createInitialDataset();
        [
          [KEYS.PEMBELI, initial.pembeli],
          [KEYS.PESANAN, initial.pesanan],
          [KEYS.BARANG_MASUK, initial.barangMasuk],
          [KEYS.BARANG_KELUAR, initial.barangKeluar],
          [KEYS.TRANSAKSI, initial.transaksi],
          [KEYS.AKTIVITAS, initial.aktivitas]
        ].forEach(function (pair) {
          if (localStorage.getItem(pair[0]) === null) writeArray(pair[0], pair[1]);
        });
      }
      migrateIfNeeded();
    } catch (e) {
      // Penyimpanan browser tidak tersedia; halaman tetap dapat dimuat.
    }
  }

  function logActivity(pesan, kategori) {
    const list = readArray(KEYS.AKTIVITAS);
    list.unshift({
      id: `ACT-${Date.now()}`,
      pesan: pesan,
      kategori: kategori || 'pesanan',
      waktu: getNowTimestamp()
    });
    if (list.length > 30) {
      list.length = 30;
    }
    writeArray(KEYS.AKTIVITAS, list);
  }

  function generateNextId(items, prefix, padLength) {
    const len = padLength || 3;
    let maxNum = 0;
    items.forEach(function (item) {
      if (item && typeof item.id === 'string' && item.id.startsWith(prefix)) {
        const suffix = item.id.slice(prefix.length);
        const num = parseInt(suffix, 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    });
    return prefix + String(maxNum + 1).padStart(len, '0');
  }

  // ---------- Status pengiriman & status pesanan ----------

  function deliveryStatusOf(order, barangKeluarList) {
    if (!order) return 'Menunggu';
    if (order.status === 'Selesai') return 'Selesai';
    if (order.statusKirim) return normalizeDelivery(order.statusKirim);
    const related = (barangKeluarList || []).filter(function (bk) {
      return bk.pesananId === order.id;
    });
    if (related.length > 0) return normalizeDelivery(related[0].statusPengiriman);
    if (order.status === 'Diproses' || order.status === 'Siap Dikirim') return 'Dalam Persiapan';
    return 'Menunggu';
  }

  function isNotShipped(order, barangKeluarList) {
    const st = deliveryStatusOf(order, barangKeluarList);
    return st === 'Menunggu' || st === 'Dalam Persiapan';
  }

  function applyDeliveryStatus(orderId, newStatus) {
    const status = normalizeDelivery(newStatus);
    const orders = readArray(KEYS.PESANAN).map(function (o) {
      if (o.id !== orderId) return o;
      let orderStatus = o.status;
      if (status === 'Selesai') {
        orderStatus = 'Selesai';
      } else if (status === 'Dikirim') {
        if (orderStatus === 'Menunggu Diproses' || orderStatus === 'Diproses' || orderStatus === 'Selesai') orderStatus = 'Siap Dikirim';
      } else if (status === 'Dalam Persiapan') {
        if (orderStatus === 'Menunggu Diproses') orderStatus = 'Diproses';
        else if (orderStatus === 'Selesai') orderStatus = 'Diproses';
      } else if (status === 'Menunggu' && orderStatus === 'Selesai') {
        orderStatus = 'Menunggu Diproses';
      }
      return Object.assign({}, o, { statusKirim: status, status: orderStatus });
    });
    writeArray(KEYS.PESANAN, orders);

    const outgoing = readArray(KEYS.BARANG_KELUAR);
    let changed = false;
    const updated = outgoing.map(function (bk) {
      if (bk.pesananId === orderId && bk.statusPengiriman !== status) {
        changed = true;
        return Object.assign({}, bk, { statusPengiriman: status });
      }
      return bk;
    });
    if (changed) writeArray(KEYS.BARANG_KELUAR, updated);
  }

  function setOrderStatus(orderId, newOrderStatus) {
    const orders = readArray(KEYS.PESANAN);
    const order = orders.find(function (o) { return o.id === orderId; });
    if (!order) return;
    const current = deliveryStatusOf(order, readArray(KEYS.BARANG_KELUAR));

    let target = 'Menunggu';
    if (newOrderStatus === 'Selesai') target = 'Selesai';
    else if (newOrderStatus === 'Diproses' || newOrderStatus === 'Siap Dikirim') target = 'Dalam Persiapan';
    if (newOrderStatus === 'Siap Dikirim' && current === 'Dikirim') target = 'Dikirim';

    writeArray(KEYS.PESANAN, orders.map(function (o) {
      return o.id === orderId ? Object.assign({}, o, { status: newOrderStatus }) : o;
    }));
    applyDeliveryStatus(orderId, target);
    // applyDeliveryStatus dapat menggeser status pesanan; kembalikan sesuai pilihan pengguna
    writeArray(KEYS.PESANAN, readArray(KEYS.PESANAN).map(function (o) {
      return o.id === orderId ? Object.assign({}, o, { status: newOrderStatus }) : o;
    }));
  }

  ensureInitialized();

  window.StorageAPI = {
    KEYS: KEYS,
    DELIVERY_STATUSES: DELIVERY_STATUSES,
    getTodayString: getTodayString,
    getNowTimestamp: getNowTimestamp,
    ensureInitialized: ensureInitialized,
    logActivity: logActivity,
    generateNextId: generateNextId,
    normalizeDelivery: normalizeDelivery,
    deliveryStatusOf: deliveryStatusOf,
    isNotShipped: isNotShipped,
    applyDeliveryStatus: applyDeliveryStatus,
    setOrderStatus: setOrderStatus,

    getPembeli: function () { return readArray(KEYS.PEMBELI); },
    savePembeli: function (data) { writeArray(KEYS.PEMBELI, data); },

    getPesanan: function () { return readArray(KEYS.PESANAN); },
    savePesanan: function (data) { writeArray(KEYS.PESANAN, data); },

    getBarangMasuk: function () { return readArray(KEYS.BARANG_MASUK); },
    saveBarangMasuk: function (data) { writeArray(KEYS.BARANG_MASUK, data); },

    getBarangKeluar: function () { return readArray(KEYS.BARANG_KELUAR); },
    saveBarangKeluar: function (data) { writeArray(KEYS.BARANG_KELUAR, data); },

    getTransaksi: function () { return readArray(KEYS.TRANSAKSI); },
    saveTransaksi: function (data) { writeArray(KEYS.TRANSAKSI, data); },

    getAktivitas: function () { return readArray(KEYS.AKTIVITAS); },
    saveAktivitas: function (data) { writeArray(KEYS.AKTIVITAS, data); }
  };
})(window);
