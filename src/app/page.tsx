import Link from "next/link";

const FEATURES = [
  { title: "Inventário", text: "Cadastre seus produtos com para que servem e o melhor horário de uso." },
  { title: "Rotinas por dia", text: "Segunda hidratação, quarta esfoliação: monte a semana do seu jeito." },
  { title: "Ordem certa", text: "Coloque os produtos na ordem de aplicação, com suas observações." },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-6 py-16">
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-rose-700">MyDC · My Daily Care</p>
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Seu cronograma de cuidados, organizado.
        </h1>
        <p className="max-w-xl text-lg text-stone-600">
          Skincare, cabelo e qualquer outra rotina: saiba o que usar hoje e em que ordem.
        </p>
        <div className="flex gap-3 pt-2">
          <Link href="/cadastro" className="rounded-lg bg-rose-600 px-5 py-2.5 font-medium text-white hover:bg-rose-700">
            Criar conta grátis
          </Link>
          <Link href="/login" className="rounded-lg px-5 py-2.5 font-medium text-stone-700 hover:bg-stone-100">
            Entrar
          </Link>
        </div>
      </div>
      <ul className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <li key={f.title} className="rounded-2xl border border-stone-200 bg-white p-5">
            <p className="font-semibold text-stone-900">{f.title}</p>
            <p className="mt-1 text-sm text-stone-600">{f.text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
