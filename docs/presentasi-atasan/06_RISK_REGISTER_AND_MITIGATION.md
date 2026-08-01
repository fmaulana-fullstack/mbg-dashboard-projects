# Risk Register and Mitigation Plan

## 1. Tujuan
Mengidentifikasi risiko implementasi ERP from scratch, dampak bisnisnya, dan rencana mitigasi praktis.

## 2. Risk Register
| ID | Risiko | Probabilitas | Dampak | Level | Mitigasi | Owner |
|---|---|---|---|---|---|---|
| R1 | Scope creep dari permintaan lintas unit | Tinggi | Tinggi | Kritis | Change control board, backlog prioritas, freeze scope per fase | Product Owner |
| R2 | Kualitas data awal rendah | Tinggi | Tinggi | Kritis | Data cleansing sprint, data template standar, validasi sampling | Data Lead |
| R3 | Adopsi user rendah setelah go-live | Sedang | Tinggi | Tinggi | Training role-based, champion user, support hypercare | Change Lead |
| R4 | Ketergantungan antar tim menghambat timeline | Tinggi | Sedang | Tinggi | Dependency board, weekly sync, issue escalation | PM |
| R5 | Definisi proses tidak seragam antar entitas | Sedang | Tinggi | Tinggi | Workshop SOP, sign-off proses per entitas | Business Analyst |
| R6 | Defect kritis saat rollout | Sedang | Tinggi | Tinggi | UAT ketat, pilot bertahap, rollback plan | QA Lead |
| R7 | Kinerja sistem turun saat beban naik | Sedang | Sedang | Sedang | Performance test, observability, capacity planning | Tech Lead |
| R8 | Perubahan personel kunci | Sedang | Sedang | Sedang | Dokumentasi keputusan, backup PIC, knowledge transfer | PMO |
| R9 | Keputusan manajemen terlambat | Rendah | Tinggi | Sedang | Steering committee cadence, keputusan time-boxed | Sponsor Bisnis |
| R10 | Integrasi lanjutan tertunda | Sedang | Sedang | Sedang | Prioritas integrasi berbasis nilai, roadmap pasca stabilisasi | Architect |

## 3. Top 5 Risiko Prioritas
- R1 Scope creep.
- R2 Data quality.
- R3 User adoption.
- R4 Cross-team dependency.
- R6 Critical defects at rollout.

## 4. Early Warning Indicators
- Backlog bertambah tanpa trade-off.
- Rasio data invalid tinggi pada migrasi percobaan.
- Kehadiran training rendah.
- Jumlah blocker lintas tim meningkat.
- Defect severity 1 dan 2 tidak turun mendekati go-live.

## 5. Kontinjensi
- Jika fase berjalan overrun > 15 persen:
  - Re-baseline timeline.
  - Pangkas scope non-kritis.
  - Tambah dukungan eksekusi pada bottleneck utama.

## 6. Cadence Risk Review
- Mingguan: update status risiko aktif.
- Bulanan: evaluasi efektivitas mitigasi.
- Steering: keputusan untuk risiko level kritis.
