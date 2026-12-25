import { Plus } from "lucide-react";

interface AddProductPlaceholderProps {
  disabled?: boolean;
  onClick: () => void;
}

export function AddProductPlaceholder({
  disabled = false,
  onClick,
}: AddProductPlaceholderProps) {
  return (
    <button
      aria-label="Tambah produk baru"
      className="flex h-28 w-full items-center justify-center rounded-2xl border-2 border-dashed border-[#9E7334] bg-black/50 text-white shadow-lg shadow-black/20 transition hover:border-white/70 hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60 sm:h-36 lg:h-44"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <Plus aria-hidden="true" className="h-9 w-9" strokeWidth={1.5} />
    </button>
  );
}
