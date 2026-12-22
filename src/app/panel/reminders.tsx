"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import s from "./counter.module.css";
import p from "./panel.module.css";

type Settings = { on: boolean; days: number; text: string; reachable: number; sent: number; returned: number };

const reasons: Record<string, string> = {
  owner_only: "Solo el propietario puede cambiar los avisos.",
  invalid_days: "Elige entre 7 y 120 días.",
  invalid_text: "Escribe un mensaje de entre 5 y 120 letras.",
};

// Pestaña "Avisos": mensaje automático a los clientes que llevan tiempo sin venir.
export default function Reminders({ db, shop }: { db: SupabaseClient; shop: string }) {
  const [settings, setSettings] = useState<Settings>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void db.rpc("panel_reminders", { target: shop, action: "read" }).then(({ data, error }) => {
      if (!active) return;
      if (error || !data) setNotice("No se han podido cargar los avisos. Recarga la página.");
      else setSettings(data);
    });
    return () => {
      active = false;
    };
  }, [db, shop]);

  if (!settings) return <p role="status">{notice || "Cargando…"}</p>;
  const { on, days, text } = settings;
  const patch = (next: Partial<Settings>) => {
    setSettings({ ...settings, ...next });
    setNotice("");
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await db.rpc("panel_reminders", { target: shop, action: "save", payload: { on, days, text } });
    setBusy(false);
    if (error) setNotice(reasons[error.message] ?? "No se ha podido guardar. Inténtalo de nuevo.");
    else {
      setSettings(data);
      setNotice(data.on ? "Guardado. Los avisos están activados." : "Guardado. Los avisos están apagados.");
    }
  }

  return (
    <div className={s.grid}>
      <form className={s.box} onSubmit={save}>
        <h2>Hace tiempo que no vienes</h2>
        <p className={s.hint}>
          Repi escribe por ti al cliente que lleva días sin venir. Se envía por la tarde, una vez por ausencia.
        </p>
        <label className={s.switch}>
          <input type="checkbox" checked={on} onChange={(e) => patch({ on: e.target.checked })} />
          Enviar este aviso
        </label>
        <label className={s.field}>
          Días sin venir
          <input
            type="number"
            required
            min={7}
            max={120}
            value={days || ""}
            onChange={(e) => patch({ days: Number(e.target.value) })}
          />
        </label>
        <label className={s.field}>
          Mensaje
          <textarea required minLength={5} maxLength={120} rows={3} value={text} onChange={(e) => patch({ text: e.target.value })} />
        </label>
        <p className={s.hint}>Escribe {"{nombre}"} donde quieras que salga el nombre del cliente.</p>
        <p className={s.preview}>
          <b>Así lo verá Dani</b>
          {text.replaceAll("{nombre}", "Dani")}
        </p>
        <div className={s.row}>
          <button className={p.primary} disabled={busy}>
            Guardar
          </button>
          {notice && <p role="status">{notice}</p>}
        </div>
      </form>
      <section className={s.box}>
        <h2>Resultado de los últimos 90 días</h2>
        <dl className={s.stats}>
          <div>
            <dt>Avisos enviados</dt>
            <dd>{settings.sent}</dd>
          </div>
          <div>
            <dt>Volvieron en 14 días</dt>
            <dd>{settings.returned}</dd>
          </div>
          <div>
            <dt>Clientes que pueden recibirlos</dt>
            <dd>{settings.reachable}</dd>
          </div>
        </dl>
        <p className={s.hint}>
          Solo reciben avisos los clientes que marcaron la casilla y guardaron la tarjeta en Apple Wallet o Google Wallet.
        </p>
      </section>
    </div>
  );
}
