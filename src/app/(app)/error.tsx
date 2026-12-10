"use client";

// Mostrada quando algo dá errado ao carregar uma página da área logada
// (ex.: o banco não respondeu). Os detalhes ficam só no log do servidor.

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
      <p className="font-medium text-red-800">Não foi possível carregar esta página.</p>
      <p className="text-sm text-red-700">Verifique sua conexão e tente de novo.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-800 shadow-sm hover:bg-red-100"
      >
        Tentar de novo
      </button>
    </div>
  );
}
