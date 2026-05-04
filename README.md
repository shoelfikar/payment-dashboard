# payment-dashboard

The payment page for customers and the dashboard for admins of the Payment Orchestration Gateway, in Next.js. The user interface is in Indonesian. To run the whole system, start at [payment-platform](https://github.com/shoelfikar/payment-platform).

## Pages

| Address | Content |
|---|---|
| `/pay/<token>` | The payment page for QRIS, virtual account, OVO, DANA, and ShopeePay |
| `/pay/<token>/kembali` | Where a customer returns after DANA or ShopeePay |
| `/login` | The login for admins |
| `/payments` | The list of payments, with filters for the status, the method, and the provider |
| `/payments/<id>` | One payment with its attempts and refunds. An admin makes refunds here, and decides refunds with an unknown result |
| `/reviews` | Money that did not settle an order. An admin refunds it, or closes it with a note |
| `/providers` | The order of the providers for each method, and the switches for payments and refunds |
| `/audit-log` | Who changed the settings and the credentials of the providers, with the old and the new values |
| `/docs` | The documentation of the merchant API and the admin API |

## Develop

You need Node.js 26 and pnpm. `gateway-service` must run, because every page reads its data from there. payment-platform starts it with `make up`, and creates an admin with `make admin EMAIL=admin@example.com`.

```bash
pnpm install
pnpm dev
```

| Variable | Content | Default |
|---|---|---|
| `GATEWAY_URL` | The address where this server reaches `gateway-service` | `http://localhost:18080` |
| `API_URL` | The address in the examples on `/docs` | `http://localhost:18080` |

Check your change before you commit it:

```bash
pnpm lint
pnpm build
```

## How the pages behave

**The browser never calls `gateway-service`.** It calls the Next.js server, and that server calls `gateway-service`. The admin session is in an `HttpOnly` cookie, so scripts on the page cannot read it.

**A production build sends the session cookie only over HTTPS.** Chrome and Firefox also accept it on `http://localhost`, so use one of them there.

**The payment page asks for the status every 3 seconds.** It asks every 30 seconds after the payment expired or when nothing can be paid, because money can still arrive. While OVO locks the payment, the page shows one countdown for the request on the phone and one for the lock.

**The provider page saves every change at once.** A switch that cannot be used is disabled, and the reason stands below it.

**Two pages mark what was never paid in a sandbox.** The payment detail page and the provider page show the label "Belum diuji" for them. It means that we have no recorded payment for that provider and method. The list is `untested` in `src/lib/labels.ts`.

**A return from a wallet proves nothing.** Everyone who has the link can open `/pay/<token>/kembali`. The page says that the payment is paid only after `gateway-service` says so.

**One refund form makes one refund.** The form creates its `Idempotency-Key` when it opens, so a double click does not send the money back twice.

## API documentation page

`/docs` shows `openapi.yaml` of `gateway-service` with [Scalar](https://github.com/scalar/scalar). An admin must log in to open it.

The **Coba** button sends a real request through the route `/docs/try`. These rules apply to that route:

- It needs a valid dashboard session.
- It forwards only endpoints that are in `openapi.yaml`.
- It never forwards the session cookie. A request has only the rights of the API key or token that you type on the page.

`patches/` has three small fixes for Scalar. Two correct ARIA attributes, and one shows the token field that was hidden when the window opens. When you update Scalar, check whether you still need them.
