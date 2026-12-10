import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <p className="text-sm font-semibold text-rose-700">404</p>
      <h1 className="text-2xl font-semibold text-stone-900">Página não encontrada</h1>
      <p className="text-stone-600">O endereço não existe ou você não tem acesso a ele.</p>
      <Link href="/hoje" className="mt-2 font-medium text-rose-700 hover:underline">
        Voltar para hoje
      </Link>
    </div>
  );
}
