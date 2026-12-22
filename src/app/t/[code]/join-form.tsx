"use client";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pass } from "@/app/panel/pass";
import { DbError, rpc, type ShopCard } from "@/lib/db";
import s from "@/components/customer.module.css";

const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const reasons: Record<string, string> = {
  invalid_name: "Escribe tu nombre.",
  invalid_birthday: "Revisa el día y el mes de tu cumpleaños, o deja los dos vacíos.",
  busy: "Hay muchas altas ahora mismo. Prueba en unos minutos.",
};

const storageKey = (slug: string) => `repi:card:${slug}`;
function savedCard(slug: string) {
  try {
    return localStorage.getItem(storageKey(slug));
  } catch {
    return null;
  }
}
const subscribe = () => () => {};

export default function JoinForm({ slug, shop }: { slug: string; shop: ShopCard }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  // Si ya se apuntó en este móvil, le llevamos a su tarjeta en vez de crear otra.
  const mine = useSyncExternalStore(subscribe, () => savedCard(slug), () => null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const number = (name: string) => Number(values.get(name)) || null;
    setBusy(true);
    setNotice("");
    try {
      const code = await rpc<string>("join_shop", {
        shop: slug,
        payload: {
          name: String(values.get("name")).trim(),
          day: number("day"),
          month: number("month"),
          consent: values.get("consent") === "on",
        },
      });
      try {
        localStorage.setItem(storageKey(slug), code);
      } catch {
        // Navegación privada: la tarjeta funciona igual, pero este móvil no la recordará.
      }
      router.push(`/tarjeta/${code}`);
    } catch (error) {
      setNotice((error instanceof DbError && reasons[error.message]) || "No hemos podido crear tu tarjeta. Inténtalo de nuevo.");
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Consigue tu tarjeta de {shop.name}</h1>
      <Pass program={shop} progress={0} />
      {mine && !busy && (
        <Link className={s.button} href={`/tarjeta/${mine}`}>
          Ya tengo tarjeta: abrirla
        </Link>
      )}
      <form className={s.form} onSubmit={submit}>
        <label>
          Tu nombre
          <input name="name" required maxLength={32} autoComplete="given-name" />
        </label>
        <fieldset>
          <legend>Tu cumpleaños (opcional)</legend>
          <div className={s.pair}>
            <select name="day" aria-label="Día" defaultValue="">
              <option value="">Día</option>
              {Array.from({ length: 31 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
            <select name="month" aria-label="Mes" defaultValue="">
              <option value="">Mes</option>
              {months.map((month, i) => (
                <option key={month} value={i + 1}>
                  {month}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
        <label className={s.check}>
          <input type="checkbox" name="consent" />
          Quiero recibir avisos y ofertas de {shop.name} en mi tarjeta (opcional).
        </label>
        {notice && (
          <p role="alert" className={s.alert}>
            {notice}
          </p>
        )}
        <button className={s.button} disabled={busy}>
          {busy ? "Creando tu tarjeta…" : "Crear mi tarjeta"}
        </button>
        <p className={s.muted}>
          {shop.name} usa estos datos solo para gestionar tu tarjeta. <Link href="/privacidad">Privacidad</Link>
        </p>
      </form>
    </>
  );
}
