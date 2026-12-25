"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { LockKeyhole, PackageOpen, Search, TriangleAlert } from "lucide-react";
import { AddProductPlaceholder } from "@/components/AddProductPlaceholder";
import { PinLogin } from "@/components/PinLogin";
import { ProductCard } from "@/components/ProductCard";
import {
  createProduct,
  deleteProduct,
  getProducts,
  isSupabaseConfigured,
  saveProduct,
  subscribeToProducts,
  uploadProductImage,
} from "@/lib/supabase";
import type { Product } from "@/types/inventory";

const SAVE_DEBOUNCE_MS = 500;

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const pendingSaves = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingPatches = useRef<
    Map<string, Partial<Pick<Product, "name" | "image_url" | "variants">>>
  >(new Map());
  const saveQueues = useRef<Map<string, Promise<void>>>(new Map());

  useEffect(
    () => () => {
      pendingSaves.current.forEach(clearTimeout);
      pendingSaves.current.clear();
      pendingPatches.current.clear();
    },
    [],
  );

  useEffect(() => {
    if (!authenticated) return;
    if (!isSupabaseConfigured()) return;

    let active = true;

    void getProducts()
      .then((rows) => {
        if (active) {
          setProducts(rows);
          setError("");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Produk gagal dimuat dari Supabase.",
          );
        }
      });

    const channel = subscribeToProducts(
      (event) => {
        if (!active) return;
        setProducts((current) => {
          if (event.type === "DELETE") {
            return current.filter((product) => product.id !== event.product.id);
          }
          const existingIndex = current.findIndex(
            (product) => product.id === event.product.id,
          );
          if (existingIndex === -1) return [...current, event.product];
          const next = [...current];
          next[existingIndex] = event.product;
          return next;
        });
      },
      (subscriptionError) => {
        if (active) setError(subscriptionError.message);
      },
    );

    return () => {
      active = false;
      void channel.unsubscribe();
    };
  }, [authenticated]);

  const updateProduct = useCallback(
    (
      productId: string,
      patch: Partial<Pick<Product, "name" | "image_url" | "variants">>,
      debounced = false,
    ) => {
      setProducts((current) =>
        current.map((product) =>
          product.id === productId ? { ...product, ...patch } : product,
        ),
      );

      const existingTimer = pendingSaves.current.get(productId);
      if (existingTimer) clearTimeout(existingTimer);

      pendingPatches.current.set(productId, {
        ...pendingPatches.current.get(productId),
        ...patch,
      });

      const persist = () => {
        pendingSaves.current.delete(productId);
        const pendingPatch = pendingPatches.current.get(productId);
        if (!pendingPatch) return;
        pendingPatches.current.delete(productId);

        const previousSave = saveQueues.current.get(productId) ?? Promise.resolve();
        const nextSave = previousSave
          .catch(() => undefined)
          .then(() => saveProduct(productId, pendingPatch))
          .catch((saveError: unknown) => {
            setError(
              saveError instanceof Error
                ? saveError.message
                : "Perubahan produk gagal disimpan.",
            );
          });
        saveQueues.current.set(productId, nextSave);
        void nextSave.then(() => {
          if (saveQueues.current.get(productId) === nextSave) {
            saveQueues.current.delete(productId);
          }
        });
      };

      if (debounced) {
        pendingSaves.current.set(
          productId,
          setTimeout(persist, SAVE_DEBOUNCE_MS),
        );
      } else {
        persist();
      }
    },
    [],
  );

  const handleAddProduct = async () => {
    setLoading(true);
    setError("");
    try {
      const product = await createProduct();
      setProducts((current) =>
        current.some((existing) => existing.id === product.id)
          ? current
          : [...current, product],
      );
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Produk baru gagal ditambahkan.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const previousProducts = products;
    const pendingTimer = pendingSaves.current.get(productId);
    if (pendingTimer) clearTimeout(pendingTimer);
    pendingSaves.current.delete(productId);
    pendingPatches.current.delete(productId);
    setProducts((current) =>
      current.filter((product) => product.id !== productId),
    );
    setError("");
    try {
      await deleteProduct(productId);
    } catch (deleteError) {
      setProducts(previousProducts);
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Produk gagal dihapus.",
      );
    }
  };

  const handleImageUpload = async (
    productId: string,
    file: File,
  ): Promise<void> => {
    setError("");
    try {
      const imageUrl = await uploadProductImage(file);
      updateProduct(productId, { image_url: imageUrl });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Foto gagal diunggah.",
      );
    }
  };

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return products;
    return products.filter(
      (product) =>
        product.name.toLocaleLowerCase().includes(normalizedQuery) ||
        product.variants.some((variant) =>
          variant.color.toLocaleLowerCase().includes(normalizedQuery),
        ),
    );
  }, [products, query]);

  const totalStock = products.reduce(
    (total, product) =>
      total +
      product.variants.reduce((productTotal, variant) => productTotal + variant.stock, 0),
    0,
  );

  if (!authenticated) {
    return (
      <PinLogin
        onSuccess={() => {
          setAuthenticated(true);
        }}
      />
    );
  }

  const configurationError = isSupabaseConfigured()
    ? ""
    : "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.";

  return (
    <main className="min-h-screen bg-[#0A0A0A] px-3 pb-12 pt-4 text-white sm:px-6 sm:pt-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="rounded-2xl border border-[#C59B48]/40 bg-gradient-to-br from-[#3D2812] via-[#5C3D1A] to-[#785122] p-4 shadow-xl shadow-black/30 sm:p-6">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-semibold tracking-wide sm:text-3xl">
              Zano Production
            </h1>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 focus-within:border-white/50">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-white/70" />
              <span className="sr-only">Cari model atau warna tas</span>
              <input
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/60"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari model atau warna..."
                type="search"
                value={query}
              />
            </label>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 sm:justify-start">
              <span className="text-xs font-medium text-white/75 sm:text-sm">
                Total seluruh stok
              </span>
              <span className="min-w-9 text-right text-lg font-bold tabular-nums">
                {totalStock}
              </span>
            </div>
            <button
              aria-label="Kunci aplikasi"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/40 px-4 text-sm font-semibold transition hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => {
                setAuthenticated(false);
                setError("");
              }}
              type="button"
            >
              <LockKeyhole aria-hidden="true" className="h-4 w-4" />
              Kunci
            </button>
          </div>
        </header>

        {(configurationError || error) && (
          <div
            className="mt-4 flex items-start gap-2 rounded-xl border border-white/30 bg-[#0A0A0A] px-4 py-3 text-sm text-white"
            role="alert"
          >
            <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{configurationError || error}</p>
          </div>
        )}

        <section aria-label="Daftar produk" className="mt-5 space-y-3">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              onDelete={() => void handleDeleteProduct(product.id)}
              onImageUpload={(file) => handleImageUpload(product.id, file)}
              onUpdate={(patch, debounced) =>
                updateProduct(product.id, patch, debounced)
              }
              product={product}
            />
          ))}
          {visibleProducts.length === 0 && (
            <div className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/30 px-4 text-center text-white/75">
              <PackageOpen aria-hidden="true" className="h-6 w-6" />
              <p className="text-sm">
                {query ? "Tidak ada produk yang cocok." : "Belum ada produk."}
              </p>
            </div>
          )}
          {!query.trim() && (
            <AddProductPlaceholder
              disabled={loading}
              onClick={() => void handleAddProduct()}
            />
          )}
        </section>
      </div>
    </main>
  );
}
