/** What to do on the phone. There is nothing to press or scan on this page. */
export function OvoSteps({ amount }: { amount: string }) {
  const steps = [
    "Buka aplikasi OVO dengan nomor ponsel yang Anda berikan kepada penjual.",
    `Buka permintaan pembayarannya, lalu pastikan jumlahnya ${amount}.`,
    "Setujui pembayaran di aplikasi OVO.",
  ];
  return (
    <div className="flex flex-col gap-4 rounded-xl p-5 ring-1 ring-border">
      <h2 className="text-2xl font-bold">Bayar dengan OVO</h2>
      {/* Safari drops the list role of a list without markers. */}
      <ol role="list" className="flex flex-col gap-3">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-info-soft text-sm font-semibold text-info tabular-nums">
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      <p className="border-t pt-4 text-muted-foreground">
        Permintaannya tidak muncul? Tanyakan kepada penjual apakah nomor ponsel
        Anda sudah benar.
      </p>
    </div>
  );
}
