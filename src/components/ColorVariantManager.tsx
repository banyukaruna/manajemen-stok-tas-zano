"use client";

import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { createUuid } from "@/lib/uuid";
import type { ColorVariant } from "@/types/inventory";

interface ColorVariantManagerProps {
  variants: ColorVariant[];
  onChange: (variants: ColorVariant[], debounced?: boolean) => void;
}

export function ColorVariantManager({
  variants,
  onChange,
}: ColorVariantManagerProps) {
  const [activeId, setActiveId] = useState(variants[0]?.id ?? "");
  const activeVariant = variants.find((variant) => variant.id === activeId) ?? variants[0];
  const [stockDraft, setStockDraft] = useState<{
    variantId: string;
    stock: number;
    value: string;
  } | null>(null);
  const stockValue =
    stockDraft?.variantId === activeVariant?.id &&
    stockDraft.stock === activeVariant?.stock
      ? stockDraft.value
      : String(activeVariant?.stock ?? 0);

  const setStock = (stock: number, debounced: boolean) => {
    if (!activeVariant) return;
    const nextStock = Math.max(0, Math.floor(stock));
    setStockDraft({
      variantId: activeVariant.id,
      stock: nextStock,
      value: String(nextStock),
    });
    onChange(
      variants.map((variant) =>
        variant.id === activeVariant.id ? { ...variant, stock: nextStock } : variant,
      ),
      debounced,
    );
  };

  const addColor = () => {
    const color = window.prompt("Masukkan nama warna baru:")?.trim();
    if (
      !color ||
      variants.some((variant) => variant.color.toLocaleLowerCase() === color.toLocaleLowerCase())
    ) {
      return;
    }
    const variant = { id: createUuid(), color, stock: 0 };
    onChange([...variants, variant]);
    setActiveId(variant.id);
  };

  const removeColor = () => {
    if (!activeVariant) return;
    const shouldRemove = window.confirm(
      `Hapus warna ${activeVariant.color} beserta stoknya?`,
    );
    if (!shouldRemove) return;
    const nextVariants = variants.filter((variant) => variant.id !== activeVariant.id);
    onChange(nextVariants);
    setActiveId(nextVariants[0]?.id ?? "");
  };

  return (
    <div className="min-w-0">
      <div className="flex h-7 min-w-0 items-center gap-1.5">
        <div
          aria-label="Pilihan warna"
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto"
          role="group"
        >
          {variants.map((variant) => (
            <button
              aria-pressed={variant.id === activeVariant?.id}
              className={`max-w-24 shrink-0 truncate rounded-full border px-2 py-1 text-[10px] font-semibold transition sm:max-w-32 sm:px-2.5 sm:text-xs ${
                variant.id === activeVariant?.id
                  ? "border-white bg-black/60 text-white"
                  : "border-white/20 bg-black/30 text-white/75 hover:border-white/60"
              }`}
              key={variant.id}
              onClick={() => setActiveId(variant.id)}
              title={variant.color}
              type="button"
            >
              {variant.color}
            </button>
          ))}
        </div>
        <button
          aria-label="Tambah warna"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white hover:bg-black/70"
          onClick={addColor}
          type="button"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
        {activeVariant && (
          <button
            aria-label={`Hapus warna ${activeVariant.color}`}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white hover:bg-black/70"
            onClick={removeColor}
            type="button"
          >
            <X aria-hidden="true" className="h-3 w-3" />
          </button>
        )}
      </div>

      {activeVariant ? (
        <div
          aria-label={`Stok warna ${activeVariant.color}`}
          className="mt-1 flex h-8 w-fit items-center overflow-hidden rounded-lg border border-white/25 bg-black/40"
        >
          <button
            aria-label={`Kurangi stok ${activeVariant.color}`}
            className="flex h-full w-8 items-center justify-center text-white transition hover:bg-white/15"
            onClick={() => setStock(activeVariant.stock - 1, false)}
            type="button"
          >
            <Minus aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
          <input
            aria-label={`Jumlah stok ${activeVariant.color}`}
            className="h-full w-10 border-x border-white/15 bg-transparent text-center text-sm font-bold tabular-nums text-white outline-none"
            inputMode="numeric"
            min={0}
            onChange={(event) => {
              const value = event.target.value;
              if (!/^\d*$/.test(value)) return;
              if (value === "") {
                setStockDraft({
                  variantId: activeVariant.id,
                  stock: activeVariant.stock,
                  value,
                });
              } else {
                setStock(Number(value), true);
              }
            }}
            onBlur={() => {
              if (stockValue === "") setStock(0, true);
            }}
            type="number"
            value={stockValue}
          />
          <button
            aria-label={`Tambah stok ${activeVariant.color}`}
            className="flex h-full w-8 items-center justify-center text-white transition hover:bg-white/15"
            onClick={() => setStock(activeVariant.stock + 1, false)}
            type="button"
          >
            <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          className="mt-1 text-xs font-medium text-white underline underline-offset-2"
          onClick={addColor}
          type="button"
        >
          Tambahkan warna pertama
        </button>
      )}
    </div>
  );
}
