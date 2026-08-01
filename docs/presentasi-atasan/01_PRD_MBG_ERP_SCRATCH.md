# PRD MBG ERP From Scratch

## 1. Ringkasan Eksekutif
Dokumen ini adalah Product Requirements Document untuk membangun sistem ERP MBG dari nol dengan pendekatan business-process-first. Fokus utama bukan sekadar fitur aplikasi, tetapi standarisasi proses bisnis lintas entitas: koperasi, dapur, supplier, dan sekolah.

Target akhir:
- Mempercepat siklus operasional dari perencanaan sampai distribusi.
- Meningkatkan visibilitas biaya, stok, dan performa layanan.
- Menjamin kontrol peran dan audit trail untuk keputusan manajemen.

## 2. Latar Belakang Masalah
Kondisi operasional yang umum terjadi:
- Data order, stok, pembelian, dan keuangan tersebar di beberapa alat.
- Proses approval, konfirmasi, dan serah-terima sering manual.
- Sulit menelusuri akar masalah saat terjadi keterlambatan atau selisih.
- Laporan manajemen tidak selalu real-time dan konsisten antar entitas.

Dampak bisnis:
- Lead time lebih panjang.
- Potensi waste bahan baku meningkat.
- Ketepatan pengiriman menurun.
- Kontrol margin dan cashflow kurang presisi.

## 3. Tujuan Produk
### 3.1 Tujuan Bisnis
- Standarisasi proses Procure-to-Pay, Plan-to-Produce, dan Order-to-Cash.
- Menurunkan waktu proses operasional minimal 20 persen dalam 6 bulan.
- Meningkatkan on-time delivery minimal 15 persen.
- Menyediakan dashboard eksekutif harian untuk keputusan cepat.

### 3.2 Tujuan Pengguna
- Pengguna tiap role bisa menjalankan tugas utama dari satu sistem.
- Data yang dibutuhkan tersedia sesuai peran tanpa duplikasi input.
- Kejadian operasional penting terekam sebagai activity log.

## 4. Ruang Lingkup
### 4.1 In Scope
- Master data: produk, supplier, gudang, user, entitas.
- Procurement: PR, PO, Goods Receipt.
- Produksi dan operasional dapur.
- Sales dan delivery: customer order, SO, delivery note, invoice.
- Inventory dan stock movement.
- Finance analytics: AR/AP, cashflow, margin ringkas.
- Reporting dan export.
- Role based access control dan audit trail.

### 4.2 Out of Scope Fase Awal
- Integrasi payment gateway.
- Integrasi IoT timbangan atau sensor produksi.
- Forecasting AI tingkat lanjut.
- Mobile app native penuh.

## 5. Persona dan Peran
### 5.1 Superadmin
Kebutuhan:
- Kontrol konfigurasi global.
- Monitoring performa seluruh entitas.
- Manajemen user dan akses.

### 5.2 Koperasi
Kebutuhan:
- Kelola pembelian, distribusi, dan koordinasi antar dapur.
- Monitoring finansial dan kinerja layanan.

### 5.3 Dapur
Kebutuhan:
- Rencana produksi harian.
- Ketersediaan bahan baku dan alert stok.
- Eksekusi pengiriman tepat waktu.

### 5.4 Supplier
Kebutuhan:
- Terima dan konfirmasi PO.
- Pantau status pemenuhan order.

### 5.5 Sekolah
Kebutuhan:
- Ajukan order porsi.
- Pantau status pengiriman dan penerimaan.

### 5.6 Ahligizi, Akunting, Operasional
Kebutuhan:
- Ahligizi: standard menu dan kualitas produksi.
- Akunting: kontrol AR/AP dan pelaporan.
- Operasional: kelancaran alur harian dan exception handling.

## 6. Proses Bisnis Kunci
- Procure-to-Pay: PR -> Approval -> PO -> Receipt -> AP.
- Plan-to-Produce: Rencana menu/produksi -> konsumsi bahan -> output.
- Order-to-Cash: Customer order -> SO -> delivery -> invoice -> AR.
- Inventory Control: mutasi, penyesuaian, dan traceability.

## 7. Kebutuhan Fungsional
### 7.1 Master Data
- CRUD master data dengan validasi dan kode unik.
- Relasi antar entitas (contoh produk-supplier, dapur-koperasi).

### 7.2 Procurement
- Buat PR per unit.
- Approval PR sesuai role.
- Konversi PR ke PO.
- Konfirmasi supplier dan penerimaan barang.
- Generate AP otomatis dari transaksi yang memenuhi syarat.

### 7.3 Produksi
- Rencana produksi berdasarkan target porsi.
- Monitoring progres harian.
- Catat konsumsi bahan dan hasil produksi.

### 7.4 Sales dan Delivery
- Input customer order per sekolah.
- Konversi ke SO.
- Generate delivery note dan tracking status.
- Generate invoice dan update status pembayaran.

### 7.5 Inventory
- Catat stock in/out dan transfer.
- Alert minimum stock.
- Histori movement berbasis referensi dokumen.

### 7.6 Finance dan Reporting
- Dashboard ringkas revenue, expense, margin, AR, AP.
- Laporan bulanan per entitas.
- Export laporan ke format dokumen.

### 7.7 Security dan Audit
- Role-based access control.
- Activity log untuk transaksi kritis.
- Isolasi data berdasarkan entitas.

## 8. Kebutuhan Non-Fungsional
- Availability: target 99.5 persen untuk jam operasional.
- Performance: waktu respons halaman utama < 3 detik.
- Scalability: mampu menambah entitas tanpa redesign besar.
- Reliability: transaksi penting idempotent dan traceable.
- Usability: navigasi role-based sederhana dan konsisten.

## 9. Arsitektur Solusi Tingkat Tinggi
- Frontend web modular per domain proses.
- Service layer per modul bisnis.
- API gateway untuk orkestrasi domain service.
- Database relasional atau dokumen dengan model entitas-transaksi.
- Logging dan monitoring terpusat.

## 10. Data Entitas Inti
- Master: User, Entity, Supplier, Product, Warehouse.
- Transaksi pembelian: PR, PO, GRN.
- Transaksi penjualan: CustomerOrder, SO, DeliveryNote, Invoice.
- Keuangan: AR/AP item, payment status.
- Operasional: StockMovement, StockTransfer, ActivityLog.

## 11. Acceptance Criteria Tingkat Produk
- Seluruh proses inti dapat dijalankan end-to-end tanpa spreadsheet eksternal.
- Data order, stok, dan finance konsisten antar modul.
- Dashboard manajemen menampilkan indikator harian yang dapat ditindaklanjuti.
- Audit trail tersedia untuk dokumen kritis.

## 12. Roadmap Rilis
- Fase 0: Discovery dan process blueprint.
- Fase 1: Master data dan security baseline.
- Fase 2: Procurement dan inventory core.
- Fase 3: Sales, delivery, dan invoice.
- Fase 4: Finance analytics dan reporting.
- Fase 5: Hardening, UAT, go-live.

## 13. Risiko Utama dan Mitigasi
- Scope creep: gunakan change control board.
- Adopsi user rendah: training berbasis role dan SOP.
- Kualitas data awal buruk: cleansing sebelum migrasi.
- Ketergantungan lintas tim: weekly governance dengan keputusan cepat.

## 14. Definisi Sukses
- Time-to-process turun sesuai target KPI.
- Error operasional menurun signifikan.
- Penggunaan sistem aktif oleh semua role utama.
- Keputusan manajemen berbasis dashboard harian, bukan data manual.
