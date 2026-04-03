export default function PayLayout({ children }: LayoutProps<"/pay">) {
  return (
    <main className="flex flex-1 flex-col px-4 py-6 md:justify-center md:px-10">
      <div className="mx-auto w-full max-w-3xl">{children}</div>
    </main>
  );
}
