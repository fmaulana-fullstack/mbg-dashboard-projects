# Implementation Roadmap From Scratch

## 1. Prinsip Eksekusi
- Build in increments: deliver value tiap fase.
- Process-first: validasi SOP sebelum otomasi penuh.
- Data discipline: kualitas data setara pentingnya dengan fitur.
- Governance cadence: keputusan cepat, risiko terkontrol.

## 2. Horizon Timeline
- Total estimasi: 24 sampai 30 minggu.
- Pendekatan: rolling wave planning per 2 minggu.

## 3. Fase Program

### Fase 0 - Discovery dan Blueprint (Minggu 1-4)
Tujuan:
- Menetapkan model proses, data, dan governance.

Deliverables:
- Process map As-Is dan To-Be final.
- RACI lintas tim.
- Requirement backlog prioritas.
- Definisi KPI baseline.

Exit criteria:
- Sign-off proses prioritas dan ruang lingkup fase 1.

### Fase 1 - Fondasi Platform (Minggu 5-8)
Tujuan:
- Menyediakan fondasi master data dan keamanan.

Deliverables:
- Master data inti: user, entity, produk, supplier, gudang.
- Role-based access control.
- Audit trail dasar.
- Data migration template.

Exit criteria:
- Master data siap dipakai modul transaksi.

### Fase 2 - Procurement dan Inventory Core (Minggu 9-14)
Tujuan:
- Menstabilkan alur PR, PO, penerimaan, dan stok.

Deliverables:
- Workflow PR -> PO -> GRN.
- Update stok otomatis dari GRN.
- Stock movement history.
- Alert minimum stock.

Exit criteria:
- Siklus pembelian dan update stok berjalan end-to-end.

### Fase 3 - Sales dan Delivery (Minggu 15-20)
Tujuan:
- Menjalankan alur order sekolah sampai delivery.

Deliverables:
- Customer order dan SO.
- Delivery note dan konfirmasi penerimaan.
- Invoice generation.
- Monitoring status order.

Exit criteria:
- Siklus order-to-delivery stabil pada pilot entitas.

### Fase 4 - Finance Analytics dan Reporting (Minggu 21-24)
Tujuan:
- Menyediakan kontrol finansial dan pelaporan manajemen.

Deliverables:
- Ringkasan AR/AP.
- Dashboard KPI keuangan dan operasional.
- Laporan bulanan per entitas.

Exit criteria:
- Dashboard eksekutif dipakai rutin dalam review bulanan.

### Fase 5 - UAT, Rollout, dan Hypercare (Minggu 25-30)
Tujuan:
- Menjamin adopsi pengguna dan kestabilan operasional.

Deliverables:
- UAT sign-off lintas role.
- Training berbasis role.
- Cutover plan dan support hypercare.
- Post go-live KPI monitoring.

Exit criteria:
- Operasional harian stabil dan target adopsi tercapai.

## 4. Tim Minimum
- Product owner bisnis.
- Project manager atau PMO.
- Business analyst proses.
- Tech lead frontend dan backend.
- QA lead.
- Data migration coordinator.
- Change management dan trainer.

## 5. Cadence Governance
- Daily: standup eksekusi.
- Weekly: operating review, issue dan dependency.
- Biweekly: demo increment.
- Monthly: steering committee.

## 6. Daftar Milestone
- M1: Blueprint disetujui.
- M2: Master data live.
- M3: Procurement-inventory pilot live.
- M4: Sales-delivery pilot live.
- M5: Executive dashboard live.
- M6: Go-live penuh + hypercare selesai.

## 7. Strategi Rollout
- Pilot 1 entitas dulu, lalu bertahap.
- Gunakan champion user per fungsi.
- Tahan scope baru sampai stabilisasi fase berjalan.

## 8. Indikator Keberhasilan Program
- Penyelesaian milestone tepat waktu.
- Defect kritis menurun dari fase ke fase.
- Adopsi user aktif per role meningkat.
- KPI proses membaik sesuai target.
