"use client";
import { useSyncExternalStore } from "react";

// Dans la scène, chaque intitulé ouvre sa partie. Dans la version simple, tout est déjà ouvert : simple texte.
type State = { live: boolean; open: number };
const start: State = { live: false, open: 0 };
let state = start;
const heard = new Set<() => void>();

export function setRows(next: Partial<State>) {
  state = { ...state, ...next };
  heard.forEach((f) => f());
}
function subscribe(f: () => void) {
  heard.add(f);
  return () => {
    heard.delete(f);
  };
}

export default function RowTitle({ label, index }: { label: string; index: number }) {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => start,
  );
  return s.live ? (
    <button type="button" className="row-go" aria-expanded={s.open === index}>
      {label}
    </button>
  ) : (
    <span className="row-go">{label}</span>
  );
}
