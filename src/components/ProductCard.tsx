"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, MoreVertical, Trash2 } from "lucide-react";
import { ColorVariantManager } from "@/components/ColorVariantManager";
import type { Product } from "@/types/inventory";

interface ProductCardProps {
  product: Product;
  onUpdate: (
    patch: Partial<Pick<Product, "name" | "image_url" | "variants">>,
    debounced?: boolean,
  ) => void;
  onDelete: () => void;
  onImageUpload: (file: File) => Promise<void>;
}

export function ProductCard({
  product,
  onUpdate,
  onDelete,
  onImageUpload,
}: ProductCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const totalStock = product.variants.reduce(
    (total, variant) => total + variant.stock,
    0,
  );

  const selectImage = async (file: File | undefined) => {
    if (!file) return;
    setImageLoading(true);
    try {
      await onImageUpload(file);
    } finally {
      setImageLoading(false);
    }
  };

  return (
    <article className="relative flex h-28 w-full overflow-hidden rounded-2xl border border-[#C59B48]/40 bg-gradient-to-br from-[#3D2812] via-[#5C3D1A] to-[#785122] shadow-lg shadow-black/30 sm:h-36 lg:h-44">
      <button
        aria-label={`Ubah foto ${product.name}`}
        className="group relative h-28 w-28 shrink-0 overflow-hidden bg-black/50 sm:h-36 sm:w-36 lg:h-44 lg:w-44"
        onClick={() => fileInput.current?.click()}
        type="button"
      >
        {product.image_url ? (
          <Image
            alt={`Foto ${product.name}`}
            className="h-full w-full object-cover"
            fill
            sizes="(min-width: 1024px) 176px, (min-width: 640px) 144px, 112px"
            src={product.image_url}
            unoptimized
          />
        ) : (
          <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-white/80">
            <ImagePlus aria-hidden="true" className="h-6 w-6" />
            <span className="text-[10px] font-medium sm:text-xs">Tambah foto</span>
          </span>
        )}
        {imageLoading && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/70 text-xs font-semibold text-white">
            Mengunggah...
          </span>
        )}
        <input
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            void selectImage(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
          ref={fileInput}
          type="file"
        />
      </button>

      <div className="relative flex min-w-0 flex-1 flex-col justify-center gap-1 px-2 pb-5 pr-9 sm:gap-2 sm:px-4 sm:pb-6 sm:pr-12">
        <input
          aria-label="Nama produk"
          className="h-6 min-w-0 w-full truncate bg-transparent pr-1 text-sm font-bold text-white outline-none placeholder:text-white/60 focus-visible:underline focus-visible:underline-offset-2 sm:text-base lg:text-lg"
          maxLength={80}
          onChange={(event) => {
            onUpdate({ name: event.target.value }, true);
          }}
          placeholder="Nama produk"
          value={product.name}
        />
        <ColorVariantManager
          onChange={(variants, debounced) =>
            onUpdate({ variants }, debounced)
          }
          variants={product.variants}
        />
        <span
          aria-label={`Total stok ${totalStock}`}
          className="absolute bottom-1 right-2 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 text-[9px] font-semibold text-white sm:bottom-2 sm:right-4 sm:px-2.5 sm:text-[10px]"
        >
          Total: {totalStock}
        </span>
      </div>

      <div className="absolute right-1 top-1 z-10 sm:right-2 sm:top-2">
        <button
          aria-expanded={menuOpen}
          aria-label={`Menu ${product.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <MoreVertical aria-hidden="true" className="h-4 w-4" />
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-9 w-32 rounded-xl border border-white/20 bg-[#0A0A0A] p-1 shadow-xl">
            <button
              className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-sm text-white hover:bg-white/10"
              onClick={() => {
                setMenuOpen(false);
                if (window.confirm(`Hapus produk "${product.name}"?`)) onDelete();
              }}
              type="button"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              Hapus
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
