"use client";
import { useState, useEffect, type ReactNode, type FormEvent } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import Image from "next/image";
import Counter from "./counter";
import Reminders from "./reminders";
import Dashboard from "./dashboard";
import type { Demo, Program } from "./model";
import s from "./panel.module.css";

type Shop = { id: string; name: string };
export type Change =
  | { action: "edit"; payload: Program }
  | { action: "join"; payload: { name: string } }
  | { action: "forget"; payload: { id: number | string } }
  | {
      action: "stamp" | "reward";
      payload: {
        id: number | string;
        version?: string;
        goal: number;
        reward: string;
      };
    };
export type Connection = {
  initial: Demo;
  save: (change: Change) => Promise<Demo>;
  exit: () => void;
  switchShop?: () => void;
  counter: ReactNode;
  reminders: ReactNode;
};

function Frame({ children }: { children: ReactNode }) {
  return (
    <main className={s.loading}>
      <section className={s.access}>
        <Link className={s.logo} href="/">
          <Image src="/repi.svg" width={34} height={34} alt="" />
          Repi
        </Link>
        {children}
        <Link className={s.text} href="/panel/demo">
          Explorar el panel de prueba →
        </Link>
      </section>
    </main>
  );
}

function Login({ db }: { db: SupabaseClient }) {
  const [register, setRegister] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const credentials = {
      email: String(values.get("email")).trim(),
      password: String(values.get("password")),
    };
    setBusy(true);
    setNotice("");
    try {
      const result = register
        ? await db.auth.signUp({
            ...credentials,
            options: { emailRedirectTo: window.location.origin + "/panel" },
          })
        : await db.auth.signInWithPassword(credentials);
      if (result.error)
        setNotice(
          result.error.status === 429
            ? "Demasiados intentos. Espera unos minutos."
            : register
              ? "No se pudo crear la cuenta. Comprueba el correo y la contraseña."
              : "Revisa el correo y la contraseña y confirma tu cuenta antes de entrar.",
        );
      else if (!result.data.session) {
        setRegister(false);
        setNotice(
          "Revisa tu correo para confirmar la cuenta. Después inicia sesión aquí.",
        );
      }
    } catch {
      setNotice("No se pudo conectar. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Frame>
      <h1>{register ? "Crea tu cuenta" : "Entra en tu negocio"}</h1>
      <p>
        Gestiona tus tarjetas, clientes y premios desde cualquier dispositivo.
      </p>
      <form onSubmit={submit}>
        <label>
          Correo electrónico
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@negocio.es"
          />
        </label>
        <label>
          Contraseña
          <input
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 10 : 1}
            required
            placeholder={register ? "Mínimo 10 caracteres" : "Tu contraseña"}
          />
        </label>
        {notice && <p role="status">{notice}</p>}
        <button disabled={busy} className={s.primary}>
          {busy ? "Un momento…" : register ? "Crear cuenta" : "Entrar"}
        </button>
      </form>
      <button
        className={s.text}
        disabled={busy}
        onClick={() => {
          setNotice("");
          setRegister(!register);
        }}
      >
        {register ? "Ya tengo cuenta" : "Crear una cuenta de negocio"}
      </button>
    </Frame>
  );
}

const reasons: Record<string, string> = {
  owner_only: "Solo el propietario puede hacer este cambio.",
  too_soon:
    "Aún no ha pasado el intervalo mínimo entre sellos de esta tarjeta.",
  no_reward: "No hay premios disponibles. Actualiza la página.",
  stale_card: "La tarjeta ha cambiado. Recarga antes de continuar.",
  duplicate_name: "Ya existe ese nombre. Añade una inicial.",
};
function Shops({ db }: { db: SupabaseClient }) {
  const [shops, setShops] = useState<Shop[]>();
  const [shop, setShop] = useState<string>();
  const [initial, setInitial] = useState<Demo>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const exit = async () => {
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error)
      window.alert("No se ha podido cerrar la sesión. Inténtalo de nuevo.");
  };
  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await db
        .from("businesses")
        .select("id,name")
        .order("name");
      if (!active) return;
      if (error || !data) {
        setNotice("No se pudieron cargar tus negocios.");
        return;
      }
      setShops(data);
      if (data.length === 1) setShop(data[0].id);
    }
    void load();
    return () => {
      active = false;
    };
  }, [db]);
  useEffect(() => {
    if (!shop) return;
    let active = true;
    async function load() {
      const { data, error } = await db.rpc("panel_read", { target: shop });
      if (!active) return;
      if (error || !data)
        setNotice("No se pudo abrir la tarjeta de este negocio.");
      else setInitial(data);
    }
    void load();
    return () => {
      active = false;
    };
  }, [db, shop]);
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    const { data, error } = await db.rpc("panel_write", {
      target: null,
      action: "create",
      payload: { name },
    });
    setBusy(false);
    if (error || !data) {
      setNotice("No se pudo crear el negocio. Comprueba el nombre y recarga.");
      return;
    }
    setShops([{ id: data, name }]);
    setShop(data);
  }
  /** Lleva el sello a la tarjeta del móvil. El sello ya está guardado: si falla, no se avisa. */
  async function syncWallet(card: number | string) {
    const { data } = await db.auth.getSession();
    if (!data.session) return;
    await fetch("/api/wallet/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify({ shop, card }),
    }).catch(() => {});
  }
  async function save(change: Change): Promise<Demo> {
    const { error } =
      change.action === "forget"
        ? await db.rpc("panel_forget", { target: shop, card: change.payload.id })
        : await db.rpc("panel_write", { target: shop, ...change });
    if (error)
      throw new Error(
        reasons[error.message] ||
          "No se pudo confirmar el cambio. Recarga antes de repetirlo.",
      );
    if (change.action === "stamp" || change.action === "reward") void syncWallet(change.payload.id);
    const { data, error: readError } = await db.rpc("panel_read", {
      target: shop,
    });
    if (readError || !data)
      throw new Error("Cambio guardado. Recarga para ver los datos nuevos.");
    return data;
  }
  if (shop && initial)
    return (
      <Dashboard
        key={shop}
        remote={{
          initial,
          save,
          exit,
          counter: <Counter db={db} shop={shop} />,
          reminders: <Reminders db={db} shop={shop} />,
          switchShop:
            shops && shops.length > 1
              ? () => {
                  setShop(undefined);
                  setInitial(undefined);
                }
              : undefined,
        }}
      />
    );
  return (
    <Frame>
      {notice ? (
        <>
          <p role="alert">{notice}</p>
          <button
            className={s.primary}
            onClick={() => window.location.reload()}
          >
            Volver a intentar
          </button>
        </>
      ) : !shops || shop ? (
        <p>Abriendo tu panel…</p>
      ) : shops.length ? (
        <>
          <h1>Elige tu negocio</h1>
          {shops.map((b) => (
            <button
              key={b.id}
              className={s.primary}
              onClick={() => setShop(b.id)}
            >
              {b.name}
            </button>
          ))}
        </>
      ) : (
        <>
          <h1>Tu primera tarjeta</h1>
          <p>
            Empieza con el nombre de tu negocio. En «Mi tarjeta» podrás elegir
            el premio, los sellos y el diseño.
          </p>
          <form onSubmit={create}>
            <label>
              Nombre del negocio
              <input
                name="name"
                required
                maxLength={26}
                pattern=".*[^ ].*"
                placeholder="Ej. Café del Barrio"
              />
            </label>
            <button disabled={busy} className={s.primary}>
              Crear mi negocio
            </button>
          </form>
        </>
      )}
      <button className={s.text} onClick={exit}>
        Cerrar sesión
      </button>
    </Frame>
  );
}
let browserClient: SupabaseClient | undefined;
export default function Access() {
  const [db, setDb] = useState<SupabaseClient>();
  const [user, setUser] = useState<string | null>();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  useEffect(() => {
    if (!url || !key) return;
    const client = (browserClient ??= createClient(url, key));
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setDb(client);
      setUser(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, [url, key]);
  if (!url || !key)
    return (
      <Frame>
        <h1>Panel de negocio</h1>
        <p>
          Falta configurar la conexión de este entorno. Puedes explorar la demo
          sin usar datos reales.
        </p>
      </Frame>
    );
  if (!db || user === undefined)
    return <main className={s.loading}>Comprobando tu sesión…</main>;
  return user ? <Shops key={user} db={db} /> : <Login db={db} />;
}
