# Demo Script and Dummy Accounts

## 1. Tujuan
Dokumen ini membantu demo end-to-end dalam mode dummy tanpa API agar presentasi berjalan lancar.

## 2. Akun Dummy
Password bersama untuk seluruh akun:
- Dummy123!

Contoh akun per role:
- superadmin@mbg.local
- koperasi@mbg.local
- dapur@mbg.local
- supplier@mbg.local
- sekolah@mbg.local
- akunting@mbg.local
- operasional@mbg.local
- ahligizi@mbg.local

Catatan:
- Daftar lengkap mengacu pada dokumen akun dummy yang sudah tersedia di repository.

## 3. Skenario Demo Utama
Durasi total: 12 sampai 15 menit.

### Skenario A - Order to Delivery to Invoice
- Login sebagai Sekolah.
- Buat customer order.
- Login sebagai Koperasi atau Operasional.
- Konversi order menjadi sales order.
- Generate delivery note.
- Konfirmasi pengiriman.
- Generate invoice.
- Login sebagai Akunting.
- Tunjukkan status AR di dashboard.

Pesan bisnis:
- Satu alur proses terhubung, meminimalkan miskomunikasi antar fungsi.

### Skenario B - Procurement to Inventory
- Login sebagai Dapur.
- Buat PR bahan baku.
- Login sebagai Koperasi.
- Approve PR dan generate PO.
- Login sebagai Supplier.
- Konfirmasi PO.
- Login sebagai Dapur atau Gudang.
- Catat penerimaan barang.
- Tunjukkan update stok otomatis.

Pesan bisnis:
- Pengadaan lebih terkendali dan stok tercatat real-time.

## 4. Checklist Sebelum Demo
- Pastikan mode dummy aktif.
- Pastikan data seed sudah muncul.
- Siapkan urutan akun login agar pergantian peran cepat.
- Siapkan 1 skenario cadangan jika ada kendala.

## 5. Script Narasi Singkat
- Masalah: proses tersebar dan sulit dipantau.
- Solusi: alur end-to-end di satu sistem dengan kontrol role.
- Dampak: keputusan lebih cepat, operasi lebih rapi, dan biaya lebih terkendali.

## 6. QnA Siap Pakai
- Q: Mengapa dibangun dari scratch?
  - A: Agar desain proses, data, dan kontrol sesuai kebutuhan operasional MBG sejak awal.
- Q: Apa dampak tercepat yang terlihat?
  - A: Percepatan approval, visibilitas stok, dan tracking pengiriman.
- Q: Bagaimana memastikan adopsi user?
  - A: Training role-based, champion user, dan governance KPI mingguan.
