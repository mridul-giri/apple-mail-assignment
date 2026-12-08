"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Select } from "./select";
import { api, type ProductView, type SendSummary, type SendTemplate } from "@/lib/api";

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
    <form onSubmit={submit} aria-labelledby="new-send-title" className="panel flex flex-col gap-4 p-4 sm:p-5">
      <h2 id="new-send-title" className="text-lg font-medium tracking-[-0.01em]">
        New send
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.2fr_1.8fr_auto] lg:items-end">
        <label className="label-text flex flex-col gap-1.5">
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
        <Select
          label="Product"
          value={productId}
          onChange={setProductId}
          options={products.map((product) => ({ value: product.id, name: product.name }))}
        />
        <Select<SendTemplate>
          label="Email"
          value={template}
          onChange={setTemplate}
          options={[
            { value: "review", name: "Review email" },
            { value: "experiment", name: "Experiment email" },
          ]}
        />
        <label className="label-text flex flex-col gap-1.5">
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
        <button type="submit" disabled={busy || !productId} className="button sm:col-span-2 lg:col-span-1">
          {busy ? "Sending…" : "Send email"}
        </button>
      </div>
      {error && (
        <p role="alert" className="rounded-[4px] bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}
    </form>
  );
}
