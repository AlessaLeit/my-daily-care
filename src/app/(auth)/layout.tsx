import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 pt-[calc(3rem+env(safe-area-inset-top))] pb-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mx-auto mb-8 flex min-h-11 w-fit items-center text-2xl font-semibold text-rose-700">
          MyDC
        </Link>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">{children}</div>
      </div>
    </main>
  );
}
