"use client";

import type { ComponentProps } from "react";
import { Button } from "./ui";

/**
 * Botão de envio que pede confirmação antes (ex.: excluir).
 * No celular é fácil tocar sem querer: isto evita perder dados.
 */
export function ConfirmButton({ message, ...props }: ComponentProps<typeof Button> & { message: string }) {
  return (
    <Button
      type="submit"
      {...props}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    />
  );
}
