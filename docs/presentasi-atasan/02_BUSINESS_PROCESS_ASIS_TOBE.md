# Business Process As-Is vs To-Be

## 1. Tujuan Dokumen
Dokumen ini menjelaskan proses bisnis yang berjalan saat ini (As-Is), masalah utamanya, dan rancangan proses target (To-Be) untuk implementasi ERP dari nol.

## 2. Ringkasan As-Is
### 2.1 Karakteristik Umum
- Proses antar tim belum selalu menggunakan satu sumber data.
- Alur approval dan handover masih bergantung komunikasi manual.
- Jejak transaksi dan status dokumen sulit dilacak real-time.

### 2.2 Dampak Operasional
- Delay approval PR/PO.
- Selisih stok karena update tidak sinkron.
- Pengiriman tidak selalu tepat waktu.
- Rekonsiliasi AR/AP lebih lama.

## 3. Desain To-Be
### 3.1 Prinsip
- Single source of truth per transaksi.
- Dokumen saling terhubung lintas modul.
- Status-based workflow dan role-based action.
- Audit trail otomatis di setiap perubahan penting.

## 4. Proses End-to-End Utama

### 4.1 Procure-to-Pay
```mermaid
flowchart LR
    A[Unit Dapur Buat PR] --> B[Approval PR]
    B --> C[Generate PO]
    C --> D[Supplier Konfirmasi PO]
    D --> E[Penerimaan Barang GRN]
    E --> F[Update Inventory]
    E --> G[Generate AP]
    G --> H[Monitoring Pembayaran]
```

Kontrol kunci:
- PR tidak dapat lanjut ke PO tanpa approval.
- GRN menjadi trigger update stok dan AP.
- Semua status tercatat di log aktivitas.

### 4.2 Plan-to-Produce
```mermaid
flowchart LR
    A[Forecast Kebutuhan Porsi] --> B[Rencana Menu dan Produksi]
    B --> C[Validasi Ketersediaan Bahan]
    C --> D[Eksekusi Produksi Harian]
    D --> E[Catat Output Produksi]
    E --> F[Update Stok Produk Jadi]
    D --> G[Catat Deviasi dan Loss]
```

Kontrol kunci:
- Validasi bahan baku sebelum start produksi.
- Realisasi produksi dibanding target harian.
- Deviasi digunakan untuk perbaikan berkelanjutan.

### 4.3 Order-to-Cash
```mermaid
flowchart LR
    A[Sekolah Buat Customer Order] --> B[Validasi Order]
    B --> C[Generate Sales Order]
    C --> D[Generate Delivery Note]
    D --> E[Pengiriman dan Penerimaan]
    E --> F[Generate Invoice]
    F --> G[Monitoring AR]
    G --> H[Status Pembayaran]
```

Kontrol kunci:
- Delivery note menjadi bukti serah-terima.
- Invoice terhubung langsung ke order dan delivery.
- AR aging dipantau di dashboard finance.

### 4.4 Inventory Control
```mermaid
flowchart LR
    A[Stock In dari GRN] --> D[Saldo Stok]
    B[Stock Out Produksi/Pengiriman] --> D
    C[Stock Transfer Antar Lokasi] --> D
    D --> E[Alert Minimum Stock]
    E --> F[Trigger Pengadaan]
```

Kontrol kunci:
- Semua mutasi harus punya referensi dokumen.
- Alert minimum stock memicu aksi pengadaan.

## 5. Matriks Pain Point ke Solusi
| Pain Point As-Is | Solusi To-Be |
|---|---|
| Approval lambat | Workflow status dan notifikasi per role |
| Data ganda antar tim | Single source of truth di ERP |
| Sulit telusuri masalah | Audit trail dan histori status |
| Laporan lambat | Dashboard dan laporan terstandardisasi |
| Risiko salah kirim | Integrasi order-so-delivery dalam satu alur |

## 6. Definisi Status Dokumen
- Draft: baru dibuat, belum final.
- Submitted: diajukan ke tahap approval.
- Approved: lolos persetujuan.
- Confirmed: dikonfirmasi pihak terkait.
- Completed: proses selesai.
- Cancelled: dibatalkan dengan alasan.

## 7. Aturan Bisnis Kritis
- Tidak boleh ada penerimaan barang tanpa PO valid.
- Tidak boleh ada invoice tanpa order dan delivery.
- Perubahan status dokumen wajib terekam user dan timestamp.
- Akses data dibatasi entity dan role.

## 8. KPI Proses
- PR ke PO cycle time.
- PO ke GRN lead time.
- On-time delivery.
- Stockout incident rate.
- AR overdue rate.

## 9. Implikasi Implementasi From Scratch
- Mulai dari blueprint proses, bukan langsung coding fitur.
- Fase awal wajib menyepakati definisi status dan SOP lintas tim.
- Prioritaskan alur inti agar manfaat bisnis terlihat cepat.
