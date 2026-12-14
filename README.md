# MyKasihCare — Website Statik Berasaskan JSON

Website statik mesra warga emas yang menyokong **4 bahasa**:
- **Bahasa Melayu (BM)** *(Default)*
- **English (EN)**
- **Bahasa Tamil / India (தமிழ்)**
- **Bahasa Cina (中文)**

## Cara Mengubah Data (Mudah Ubah Guna JSON)

Semua kandungan website disimpan di dalam folder `data/`. Anda hanya perlu menyunting fail JSON yang berkaitan tanpa mengubah kod HTML atau JavaScript:

| Fail JSON | Kegunaan |
|---|---|
| `data/organization.json` | Maklumat pertubuhan, misi, visi, statistik, no. telefon, WhatsApp, akaun bank & pautan media sosial |
| `data/assistance.json` | Senarai jenis bantuan & syarat kelayakan |
| `data/programs.json` | Program & projek yang sedang berjalan atau telah selesai |
| `data/crowdfunding.json` | Kempen dana, jumlah terkumpul (`raisedRM`), sasaran (`targetRM`) & perkembangan terkini |
| `data/daily-cases.json` | Laporan kes harian & pautan terus ke Threads, Facebook & Instagram |
| `data/agencies.json` | Direktori agensi bantuan kerajaan (JKM, eKasih, Zakat, mySalam, PERKESO) |
| `data/reviews.json` | Ulasan & testimoni komuniti |
| `data/ui.json` | Label antaramuka, navigasi dan borang untuk keempat-empat bahasa |

## Cara Jalankan Secara Tempatan (Local Preview)

Disebabkan pelayar web moden menyekat `fetch()` pada protokol `file://`, jalankan pelayan statik ringkas:

```bash
python3 -m http.server 8080
```

Kemudian buka `http://localhost:8080` di pelayar web anda.

Untuk penerbitan (hosting), muat naik sahaja semua fail ini ke **GitHub Pages**, **Netlify**, **Vercel**, atau **Cloudflare Pages** — tiada proses *build* diperlukan.
