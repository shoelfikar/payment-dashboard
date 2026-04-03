export default function PayLayout({ children }: LayoutProps<"/pay">) {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip bg-carbon">
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 py-8 md:justify-center md:px-10">
        {children}
      </div>
    </main>
  );
}
