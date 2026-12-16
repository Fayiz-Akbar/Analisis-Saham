tanpa # Design System: Investpedia EduSim (Glassmorphism & Modern FinTech)

**Scope:** Khusus Modul Edukasi (`/learn/catalog`, `/learning`, `/learning/:slug`, `/learning/quiz/:id`) dan Modul Simulasi (`/simulasi`, `/simulasi/dca`, `/simulasi/historis`, `/portofolio`, `/portfolio/health`).

## 1. Visual Theme & Atmosphere

**Airy Frosted Glassmorphism Meets Minimalist Indonesian FinTech.**
- **Light Mode:** Latar pastel biru-persik-mint yang sangat lembut berlapis grid tipis (`28px`), sidebar lanyard bergaya *frosted glass* (`backdrop-blur-xl`), kartu putih halus sudut membulat besar (`rounded-3xl` / `20px-24px`), tombol koral lembut (`#F06055`) dan biru kobalt (`#3B82F6`), serta ilustrasi vektor arsitektur modern halus (skyline SCBD/BEI, matriks titik lot 10x10, grafik kurva halus).
- **Dark Mode:** Kombinasi **Hitam Obsidian (`#080808` / `#101012`), Putih Tajam (`#FFFFFF`), dan Merah Krimson Investpedia (`#E3252F`)** dengan efek *smoked glassmorphism*, pencahayaan radial halus di sudut, dan garis batas tipis (`rgba(255,255,255,0.10)`).
- **Prinsip Ringkas:** Beban teks seminimal mungkin. Satu sapaan pendek, angka finansial menonjol, tanpa paragraf keterangan panjang yang mengulang fungsi tombol.

## 2. Color Palette & Roles

### Light Mode
- **Luminous Pastel Canvas** (`#F2F7FB`) + radial wash biru/persik/mint + grid tipis `rgba(148,163,184,0.14)`.
- **Frosted Glass Sidebar** (`rgba(255,255,255,0.72)` + `blur(22px)`) + border putih specular `rgba(255,255,255,0.92)`.
- **Elevated Glass Card** (`rgba(255,255,255,0.88)` + `blur(14px)`) + bayangan lembut `0 12px 32px -12px rgba(15,23,42,0.08)`.
- **Coral Ticket Stub** (`rgba(255,232,226,0.76)`) dengan potongan sisi melengkung halus.
- **Primary Coral CTA** (`#F06055`) & **Order Cobalt CTA** (`#3B82F6`).
- **Ink Primary** (`#0F172A`) & **Ink Muted** (`#64748B`).

### Dark Mode (Red · Black · White)
- **Obsidian Canvas** (`#080808`) + subtle crimson top-right radial wash + hairline grid `rgba(255,255,255,0.036)`.
- **Smoked Glass Sidebar** (`rgba(18,18,20,0.72)` + `blur(22px)`) + border `rgba(255,255,255,0.11)`.
- **Carbon Card** (`rgba(16,16,18,0.86)`) + border `rgba(255,255,255,0.09)`.
- **Primary Crimson CTA** (`#E3252F`), **White Primary Text** (`#F8FAFC`), **Muted Grey** (`#A1A1AA`).

## 3. Typography & Assets
- **Headings & UI:** `Plus Jakarta Sans` (500-800, tracking `-0.025em`).
- **Financial Figures & Codes:** `JetBrains Mono` (`tabular-nums`).
- **Assets (`frontend/public/assets/edusim/`):** Ilustrasi vektor halus modern (tanpa gaya pixel/blok) mencakup Skyline SCBD/BEI, Matriks Lot 10x10, Kartu Order & Grafik Halus, Cincin Pencapaian Kuis, dan Lanyard Karabiner Metalik.
