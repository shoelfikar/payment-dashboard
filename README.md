# payment-dashboard

Dashboard admin dan halaman bayar untuk Payment Orchestration Gateway. Repository ini dipasang sebagai submodule di [payment-platform](https://github.com/shoelfikar/payment-platform), yang memuat dokumentasi dan cara menjalankan seluruh sistem.

Yang sudah ada adalah halaman bayar QRIS di `/pay/<token>`. Halaman ini memeriksa status tiap 3 detik lewat server Next.js, sehingga browser tidak memanggil `gateway-service` langsung. Dashboard admin belum ada.

`GATEWAY_URL` adalah alamat `gateway-service`. Nilai bawaannya `http://localhost:18080`.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm build
```
