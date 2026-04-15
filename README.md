# payment-dashboard

Dashboard admin dan halaman bayar untuk Payment Orchestration Gateway. Repository ini dipasang sebagai submodule di [payment-platform](https://github.com/shoelfikar/payment-platform), yang memuat dokumentasi dan cara menjalankan seluruh sistem.

| Halaman | Isi |
|---|---|
| `/login` | Masuk dengan email dan password |
| `/payments` | Daftar pembayaran dengan filter status, metode, dan provider |
| `/payments/<id>` | Detail pembayaran, riwayat percobaannya, dan refund. Refund yang hasilnya tidak diketahui diputuskan di sini |
| `/reviews` | Uang yang tidak melunasi pesanan, dengan refund atau penutupan bercatatan |
| `/docs` | Dokumentasi API merchant dan API admin dari `openapi.yaml` di `gateway-service`, ditampilkan dengan [Scalar](https://github.com/scalar/scalar) |
| `/pay/<token>` | Halaman bayar QRIS, virtual account, OVO, DANA, dan ShopeePay untuk pelanggan, dengan status yang diperiksa tiap 3 detik dan hitung mundur selama OVO mengunci pembayaran |
| `/pay/<token>/kembali` | Tujuan pelanggan setelah menyetujui pembayaran di DANA atau ShopeePay. Halaman ini baru menyebut lunas setelah `gateway-service` menyatakannya |

Browser hanya memanggil server Next.js, dan server itu yang memanggil `gateway-service`. Sesi admin disimpan di cookie `HttpOnly`, sehingga JavaScript di halaman tidak bisa membacanya.

Formulir refund membuat satu `Idempotency-Key` saat dibuka. Klik ganda dan pengiriman ulang dari formulir itu menghasilkan satu refund. Tombolnya hanya ada jika `gateway-service` menyebut uangnya masih bisa dikembalikan.

Halaman `/docs` hanya terbuka setelah login. Halaman itu tidak memuat berkas dari host lain. Tombol untuk mencoba permintaan belum ada.

Buat admin dengan `make admin EMAIL=<email>` di payment-platform. Build produksi mengirim cookie sesi hanya lewat HTTPS. Chrome dan Firefox mengecualikan `localhost`, tetapi Safari tidak.

`GATEWAY_URL` adalah alamat `gateway-service`. `API_URL` adalah alamat API yang tertulis di contoh pada `/docs`. Nilai bawaan keduanya `http://localhost:18080`.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm build
```
