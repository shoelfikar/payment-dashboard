import { Archivo } from "next/font/google";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export default function PayLayout({ children }: LayoutProps<"/pay">) {
  return (
    <main
      className={`${archivo.variable} flex flex-1 flex-col overflow-x-clip bg-carbon font-pay text-ink`}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 py-8 md:justify-center md:px-10">
        {children}
      </div>
    </main>
  );
}
