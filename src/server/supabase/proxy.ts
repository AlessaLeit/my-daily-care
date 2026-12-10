import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/server/env";

/** Páginas que exigem login. */
const PROTECTED_PREFIXES = ["/hoje", "/inventario", "/rotinas"];
/** Páginas que só fazem sentido para quem NÃO está logado. */
const GUEST_ONLY = ["/login", "/cadastro"];

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Renova a sessão do Supabase (troca o token vencido por um novo e grava
 * nos cookies) e faz o redirecionamento rápido de quem não está logado.
 *
 * Isto é só a primeira barreira: cada página e cada ação no servidor
 * confere o usuário de novo (src/lib/dal.ts), e o banco tem RLS.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // Impede que CDNs guardem em cache uma resposta com o cookie de outra pessoa.
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Não coloque código entre createServerClient e getClaims:
  // é aqui que a sessão é validada e renovada.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // Mantém os cookies de sessão renovados no redirecionamento.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!isLoggedIn && matches(pathname, PROTECTED_PREFIXES)) {
    return redirectTo("/login");
  }
  if (isLoggedIn && matches(pathname, GUEST_ONLY)) {
    return redirectTo("/hoje");
  }

  return response;
}
