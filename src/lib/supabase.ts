"use client";

import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { createUuid } from "@/lib/uuid";
import type { Database, Product } from "@/types/inventory";

export type ProductChange =
  | { type: "DELETE"; product: Product }
  | { type: "INSERT" | "UPDATE"; product: Product };

type ProductPatch = Partial<Pick<Product, "name" | "image_url" | "variants">>;

let supabaseClient: SupabaseClient<Database> | null = null;

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  if (!supabaseClient) {
    supabaseClient = createClient<Database>(url, anonKey);
  }
  return supabaseClient;
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseClient()
    .from("products")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
  return data;
}

export async function createProduct(): Promise<Product> {
  const { data, error } = await getSupabaseClient()
    .from("products")
    .insert({
      name: "Tas Baru",
      variants: [{ id: createUuid(), color: "Hitam", stock: 0 }],
    })
    .select("*")
    .single();

  if (error) throw new Error(`Gagal menambahkan produk: ${error.message}`);
  return data;
}

export async function saveProduct(
  productId: string,
  patch: ProductPatch,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("products")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", productId);

  if (error) throw new Error(`Gagal menyimpan produk: ${error.message}`);
}

export async function deleteProduct(productId: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("products")
    .delete()
    .eq("id", productId);

  if (error) throw new Error(`Gagal menghapus produk: ${error.message}`);
}

export function subscribeToProducts(
  onChange: (change: ProductChange) => void,
  onError: (error: Error) => void,
): RealtimeChannel {
  return getSupabaseClient()
    .channel("products-realtime")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "products" },
      (payload) => {
        if (payload.eventType === "DELETE") {
          onChange({
            type: "DELETE",
            product: payload.old as Product,
          });
          return;
        }
        onChange({
          type: payload.eventType,
          product: payload.new as Product,
        });
      },
    )
    .subscribe((status, error) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        onError(error ?? new Error(`Koneksi Realtime berstatus ${status}.`));
      }
    });
}

function compressImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Pilih file gambar yang valid."));
  }

  return createImageBitmap(file)
    .then((bitmap) => {
      const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        bitmap.close();
        throw new Error("Browser tidak dapat memproses gambar ini.");
      }

      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Gambar gagal dikompresi."));
          },
          "image/jpeg",
          0.8,
        );
      });
    })
    .catch((error: unknown) => {
      if (error instanceof Error) throw error;
      throw new Error("Gambar gagal dibaca browser.");
    });
}

export async function uploadProductImage(file: File): Promise<string> {
  const compressedImage = await compressImage(file);
  const path = `${createUuid()}.jpg`;
  const { data, error } = await getSupabaseClient()
    .storage.from("product-images")
    .upload(path, compressedImage, {
      contentType: "image/jpeg",
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw new Error(`Gagal mengunggah foto: ${error.message}`);
  return getSupabaseClient().storage.from("product-images").getPublicUrl(data.path)
    .data.publicUrl;
}
