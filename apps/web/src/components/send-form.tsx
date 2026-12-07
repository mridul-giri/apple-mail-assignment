"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, type ProductView, type SendSummary, type SendTemplate } from "@/lib/api";

/** Address, sample product, which email and an optional test note; one click sends it. */
export function SendForm({ onSent }: { onSent: (send: SendSummary) => void }) {
  const [products, setProducts] = useState<ProductView[]>([]);
  const [email, setEmail] = useState("");
  const [productId, setProductId] = useState("");
  const [template, setTemplate] = useState<SendTemplate>("review");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .products()
      .then((list) => {
        setProducts(list);
        setProductId((current) => current || (list[0]?.id ?? ""));
      })
      .catch(() => setError("Could not load products."));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onSent(await api.createSend({ email, productId, template, note }));
      setEmail("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Send a review email</h2>
      <div className="grid gap-3 sm:grid-cols-[2fr_1.5fr_1.2fr_2fr_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Recipient
          <input
            type="email"
            required
            placeholder="name@icloud.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Product
          <select value={productId} onChange={(event) => setProductId(event.target.value)} className="field">
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <select
            value={template}
            onChange={(event) => setTemplate(event.target.value as SendTemplate)}
            className="field"
          >
            <option value="review">Review email</option>
            <option value="experiment">Experiment email</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Test note (optional)
          <input
            type="text"
            maxLength={200}
            placeholder="Gmail web, Chrome"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="field"
          />
        </label>
        <button type="submit" disabled={busy || !productId} className="button">
          {busy ? "Sending…" : "Send"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
    </form>
  );
}
