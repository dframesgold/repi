"use client";
import { useState } from "react";
import s from "@/components/customer.module.css";
import { rpc } from "@/lib/db";

/** El cliente activa o retira los avisos cuando quiera. */
export default function Consent({ code, shop, initial }: { code: string; shop: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function change(accept: boolean) {
    setOn(accept);
    setBusy(true);
    setFailed(false);
    try {
      await rpc("card_consent", { code, accept });
    } catch {
      setOn(!accept);
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <div className={s.form}>
      <label className={s.check}>
        <input type="checkbox" checked={on} disabled={busy} onChange={(e) => change(e.target.checked)} />
        Quiero recibir avisos y ofertas de {shop} en mi tarjeta.
      </label>
      {failed && (
        <p role="alert" className={s.alert}>
          No se ha podido guardar. Inténtalo de nuevo.
        </p>
      )}
    </div>
  );
}
