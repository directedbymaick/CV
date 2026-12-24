"use client";
import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2600);
  }

  return (
    <>
      <button type="button" className="btn btn-full" onClick={copy}>
        {state === "done" ? "Adresse copiée" : "Copier l’adresse"}
      </button>
      <span className="sr-only" role="status">
        {state === "done" ? "Adresse email copiée." : ""}
        {state === "failed" ? "La copie n’a pas marché. Sélectionnez l’adresse à la main." : ""}
      </span>
    </>
  );
}
