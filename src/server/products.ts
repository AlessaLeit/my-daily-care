import "server-only";
import type { Db } from "@/server/supabase/server";
import type { Product } from "@/shared/types";
import type { ProductInput } from "@/shared/validation";

// Acesso a dados de produtos. O RLS do banco garante que cada consulta
// só enxerga os produtos do usuário dono da conexão (db).

export async function listProducts(db: Db): Promise<Product[]> {
  const { data, error } = await db.from("products").select("*").order("name").returns<Product[]>();
  if (error) throw new Error(`listProducts: ${error.message}`);
  return data;
}

export type ProductOption = Pick<Product, "id" | "name" | "brand">;

export async function listProductOptions(db: Db): Promise<ProductOption[]> {
  const { data, error } = await db.from("products").select("id, name, brand").order("name");
  if (error) throw new Error(`listProductOptions: ${error.message}`);
  return data;
}

export async function insertProduct(db: Db, userId: string, input: ProductInput): Promise<void> {
  const { error } = await db.from("products").insert({ ...input, user_id: userId });
  if (error) throw new Error(`insertProduct: ${error.message}`);
}

export async function deleteProduct(db: Db, id: string): Promise<void> {
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) throw new Error(`deleteProduct: ${error.message}`);
}
