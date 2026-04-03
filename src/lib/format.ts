const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const long = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});
const short = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});
const exact = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Jakarta",
});

export const formatRupiah = (amount: number) => rupiah.format(amount);
export const formatDeadline = (time: string) =>
  `${long.format(new Date(time))} WIB`;
export const formatTime = (time: string) => short.format(new Date(time));
/** With seconds, because attempts follow each other quickly. */
export const formatExact = (time: string) =>
  `${exact.format(new Date(time))} WIB`;
