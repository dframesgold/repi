"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import QRCode from "qrcode";
import { Copy, Printer, Trash2 } from "lucide-react";
import { joinUrl } from "@/lib/site";
import s from "./counter.module.css";
import p from "./panel.module.css";

type Link = { id: string; name: string; token: string };
type Shop = { name: string; slug: string; qr: string; reward: string; goal: number };

const reasons: Record<string, string> = {
  invalid_name: "Escribe un nombre de hasta 30 letras.",
  too_many: "Has llegado al máximo de 20 enlaces. Desactiva alguno.",
};

// Pestaña "Mostrador": cartel con el QR para los clientes y enlaces de escáner para el equipo.
export default function Counter({ db, shop }: { db: SupabaseClient; shop: string }) {
  const [info, setInfo] = useState<Shop>();
  const [links, setLinks] = useState<Link[]>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const [business, program, staff] = await Promise.all([
        db.from("businesses").select("name,slug").eq("id", shop).single(),
        db.from("programs").select("reward_text,stamps_for_reward").eq("business_id", shop).eq("is_active", true).single(),
        db.rpc("panel_staff", { target: shop, action: "list" }),
      ]);
      if (!business.data || !program.data || staff.error) {
        if (active) setNotice("No se ha podido cargar el mostrador. Recarga la página.");
        return;
      }
      const qr = await QRCode.toString(joinUrl(business.data.slug), {
        type: "svg",
        margin: 0,
        errorCorrectionLevel: "M",
        color: { dark: "#101c38" },
      });
      if (!active) return;
      setInfo({
        ...business.data,
        qr: `data:image/svg+xml;utf8,${encodeURIComponent(qr)}`,
        reward: program.data.reward_text,
        goal: program.data.stamps_for_reward,
      });
      setLinks(staff.data);
    }
    void load();
    return () => {
      active = false;
    };
  }, [db, shop]);

  async function change(action: "create" | "disable", payload: Record<string, string>) {
    setBusy(true);
    setNotice("");
    const { data, error } = await db.rpc("panel_staff", { target: shop, action, payload });
    setBusy(false);
    if (error) setNotice(reasons[error.message] ?? "No se ha podido guardar. Inténtalo de nuevo.");
    else setLinks(data);
    return !error;
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (await change("create", { name })) form.reset();
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Enlace copiado.");
    } catch {
      window.prompt("Copia el enlace:", text);
    }
  }

  if (!info || !links) return <p role="status">{notice || "Cargando…"}</p>;
  const scanUrl = (token: string) => `${window.location.origin}/escanear/${token}`;
  return (
    <div className={s.grid}>
      <section className={s.box}>
        <h2>Cartel para el mostrador</h2>
        <div className={s.poster} data-poster>
          <strong>{info.name}</strong>
          <p>Tu tarjeta de sellos, en el móvil</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- QR generado en el navegador */}
          <img src={info.qr} alt="Código QR para conseguir la tarjeta" />
          <p>Escanéalo con la cámara. Sin descargar nada.</p>
          <b>
            {info.goal} sellos = {info.reward}
          </b>
          <small>somosrepi.com</small>
        </div>
        <div className={s.row}>
          <button className={p.primary} onClick={() => window.print()}>
            <Printer size={18} /> Imprimir o guardar en PDF
          </button>
          <button className={p.text} onClick={() => copy(joinUrl(info.slug))}>
            <Copy size={16} /> Copiar enlace
          </button>
        </div>
        <p className={s.hint}>
          El QR lleva a <span>{joinUrl(info.slug)}</span>
        </p>
      </section>
      <section className={s.box}>
        <h2>Escáner del equipo</h2>
        <p className={s.hint}>
          Crea un enlace para cada persona y ábrelo en su móvil. Con él puede sellar tarjetas, sin entrar en este panel.
          Si alguien se va, desactívalo.
        </p>
        <ul className={s.links}>
          {links.map((link) => (
            <li key={link.id}>
              <a href={scanUrl(link.token)} target="_blank" rel="noreferrer">
                {link.name}
              </a>
              <button className={p.text} aria-label={`Copiar el enlace de ${link.name}`} onClick={() => copy(scanUrl(link.token))}>
                <Copy size={17} />
              </button>
              <button
                className={p.text}
                aria-label={`Desactivar el enlace de ${link.name}`}
                disabled={busy}
                onClick={() => {
                  if (window.confirm(`¿Desactivar el escáner de ${link.name}? Dejará de funcionar en su móvil.`))
                    void change("disable", { id: link.id });
                }}
              >
                <Trash2 size={17} />
              </button>
            </li>
          ))}
          {!links.length && <li>Todavía no hay ningún enlace.</li>}
        </ul>
        <form className={s.row} onSubmit={create}>
          <input name="name" required maxLength={30} placeholder="Nombre, p. ej. Ana" aria-label="Nombre del empleado" />
          <button className={p.primary} disabled={busy}>
            Crear enlace
          </button>
        </form>
        {notice && <p role="status">{notice}</p>}
      </section>
    </div>
  );
}
