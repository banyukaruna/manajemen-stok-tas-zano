"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { KeyRound, TriangleAlert } from "lucide-react";

interface PinLoginProps {
  onSuccess: () => void;
}

const PIN_REQUEST_TIMEOUT_MS = 15_000;

function subscribeToHydration() {
  return () => {};
}

function getHydrationSnapshot() {
  return true;
}

function getServerHydrationSnapshot() {
  return false;
}

export function PinLogin({ onSuccess }: PinLoginProps) {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const pin = new FormData(form).get("pin");
    if (typeof pin !== "string" || pin.length === 0) {
      setError("Masukkan PIN yang valid.");
      return;
    }

    const pinInput = form.elements.namedItem("pin");
    if (pinInput instanceof HTMLInputElement) pinInput.blur();

    const controller = new AbortController();
    let timeout: number | undefined;
    const timedOut = new Promise<never>((_, reject) => {
      timeout = window.setTimeout(() => {
        controller.abort();
        const timeoutError = new Error("PIN verification timed out.");
        timeoutError.name = "TimeoutError";
        reject(timeoutError);
      }, PIN_REQUEST_TIMEOUT_MS);
    });
    setSubmitting(true);
    try {
      const response = await Promise.race([
        fetch("/api/verify-pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
          signal: controller.signal,
        }),
        timedOut,
      ]);

      let result: unknown;
      try {
        result = await response.json();
      } catch {
        setError(`Respons server tidak valid (HTTP ${response.status}).`);
        return;
      }

      const valid =
        typeof result === "object" &&
        result !== null &&
        "valid" in result &&
        result.valid === true;
      if (!response.ok || !valid) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "PIN tidak sesuai.";
        setError(message);
        return;
      }
      onSuccess();
    } catch (requestError) {
      setError(
        requestError instanceof Error &&
          (requestError.name === "AbortError" ||
            requestError.name === "TimeoutError")
          ? "Verifikasi PIN melewati batas waktu. Periksa koneksi ponsel lalu coba lagi."
          : "Tidak dapat memeriksa PIN. Periksa koneksi lalu coba lagi.",
      );
    } finally {
      if (timeout !== undefined) window.clearTimeout(timeout);
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-3xl border border-[#C59B48]/40 bg-gradient-to-br from-[#3D2812] via-[#5C3D1A] to-[#785122] p-7 shadow-2xl shadow-black/50 sm:p-10">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-black/40">
            <KeyRound aria-hidden="true" className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-wide">
            Zano Production
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Masukkan PIN bersama untuk membuka inventaris.
          </p>
        </div>

        <form
          className="space-y-4"
          method="post"
          onSubmit={(event) => void handleSubmit(event)}
        >
          <label className="block text-sm font-medium" htmlFor="access-pin">
            PIN akses
          </label>
          <input
            autoComplete="current-password"
            className="min-h-12 w-full rounded-xl border border-white/20 bg-[#0A0A0A] px-4 text-center text-xl tracking-[0.35em] text-white outline-none placeholder:text-white/40 focus:border-white/70"
            id="access-pin"
            inputMode="numeric"
            name="pin"
            placeholder="••••••"
            disabled={!hydrated}
            type="password"
          />
          {error && (
            <p
              className="flex items-start gap-2 text-sm text-white"
              role="alert"
            >
              <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          <button
            className="min-h-12 w-full rounded-xl border border-white/20 bg-black/50 px-4 font-semibold transition hover:bg-black/70 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!hydrated || submitting}
            type="submit"
          >
            {!hydrated ? "Menyiapkan..." : submitting ? "Memeriksa..." : "Masuk"}
          </button>
        </form>
      </section>
    </main>
  );
}
