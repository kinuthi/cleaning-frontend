"use client";

import { useState } from "react";
import { uploadFile } from "@/lib/api";
import { useAuth } from "@/lib/auth";

/** Upload photos (JPG/PNG/WebP, 5 MB each) and manage the list of URLs. */
export function PhotoUploader({ value, onChange, max = 10 }: { value: string[]; onChange: (urls: string[]) => void; max?: number }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const urls = [...value];
    try {
      for (const f of Array.from(files).slice(0, max - urls.length)) {
        const { url } = await uploadFile(f, "public", token);
        urls.push(url);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      onChange(urls);
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {value.map((src, i) => (
          <div key={src} className="group relative aspect-square overflow-hidden rounded-lg bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="size-full object-cover" />
            {i === 0 && <span className="absolute top-1 left-1 rounded bg-navy-900/80 px-1.5 text-[10px] text-white">Cover</span>}
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v !== src))}
              className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-white/90 text-xs text-red-700 shadow"
              aria-label="Remove photo"
            >
              ✕
            </button>
          </div>
        ))}
        {value.length < max && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-lg border-2 border-dashed border-slate-300 text-center text-xs text-slate-500 hover:border-navy-400 hover:text-navy-700">
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => add(e.target.files)} disabled={busy} />
            {busy ? "Uploading…" : "+ Add photos"}
          </label>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP, up to 5 MB each. The first photo is the cover.</p>
    </div>
  );
}
