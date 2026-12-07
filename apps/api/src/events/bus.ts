import { EventEmitter } from "node:events";

/**
 * In-process notifications that a send changed. One API instance only: with
 * several instances this becomes Postgres LISTEN/NOTIFY or a message broker.
 */
const emitter = new EventEmitter();
emitter.setMaxListeners(0);

export function publishChange(sendId: string | null): void {
  emitter.emit("change", sendId);
}

export function onChange(listener: (sendId: string | null) => void): () => void {
  emitter.on("change", listener);
  return () => emitter.off("change", listener);
}
