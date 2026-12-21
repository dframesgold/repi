"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Coffee,
  Gift,
  Heart,
  History,
  LayoutDashboard,
  Minus,
  Plus,
  LogOut,
  RotateCcw,
  Scissors,
  Search,
  Shirt,
  Stamp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  dayId,
  key,
  palette,
  readDemo,
  record,
  sample,
  type Demo,
  type Program,
  type Customer,
} from "./model";
import type { Connection, Change } from "./access";
import s from "./panel.module.css";

const sections = ["Resumen", "Clientes", "Mi tarjeta", "Actividad"];
const icons = [LayoutDashboard, Users, Wallet, History];
const symbols = [Coffee, Scissors, Heart, Shirt];
const symbolNames = ["Café", "Tijeras", "Corazón", "Camiseta"];
const colors = ["Azul", "Marino", "Teja", "Verde", "Violeta", "Frambuesa"];
const titles = {
  stamp: "Sello añadido",
  reward: "Premio canjeado",
  join: "Alta de cliente",
};
type Popup = "reset" | "new" | "stamp" | "reward" | "pick" | "discard" | null;

function Pass({ program, progress }: { program: Program; progress: number }) {
  const SymbolIcon = symbols[program.icon];
  return (
    <div className={s.pass} style={{ backgroundColor: program.color }}>
      <div className={s.brandRow}>
        <strong>{program.name || "Tu negocio"}</strong>
        <SymbolIcon size={28} />
      </div>
      <svg
        className={s.wave}
        aria-hidden="true"
        viewBox="0 0 400 70"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 25 }, (_, i) => (
          <path
            key={i}
            d={`M-8 ${i * 3 - 35} C80 ${115 - i * 0.8} 114 ${i * 3 - 37} 205 ${i * 1.6 + 16} S310 ${i * 4 - 46} 415 ${i * 3 + 19}`}
          />
        ))}
      </svg>
      <div className={s.punches} aria-hidden="true">
        {Array.from({ length: program.goal }, (_, i) => (
          <span
            key={i}
            style={
              i < progress
                ? {
                    background: "#fff",
                    color: program.color,
                    borderColor: "transparent",
                  }
                : {}
            }
          >
            {i < progress ? (
              <SymbolIcon />
            ) : i === program.goal - 1 ? (
              <Gift />
            ) : null}
          </span>
        ))}
      </div>
      <div className={s.prize}>
        <span>{program.reward || "Tu premio"}</span>
        <b>
          {progress} / {program.goal}
        </b>
      </div>
    </div>
  );
}

function Summary({
  data,
  now,
  edit,
}: {
  data: Demo;
  now: number;
  edit: () => void;
}) {
  const [range, setRange] = useState(7);
  const days = Array.from({ length: range }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() + i + 1 - range);
    const entries = data.log.filter(
      (e) => dayId(e.at) === dayId(date.getTime()),
    );
    return {
      date,
      visits: entries.filter((e) => e.kind === "stamp").length,
      rewards: entries.filter((e) => e.kind === "reward").length,
    };
  });
  const peak = Math.max(1, ...days.map((d) => d.visits));
  const program = data.program;
  return (
    <div className={s.overview}>
      <section className={s.chartBox}>
        <div className={s.row}>
          <h2>Actividad</h2>
          <select
            aria-label="Periodo de actividad"
            value={range}
            onChange={(e) => setRange(+e.target.value)}
          >
            <option value={7}>Últimos 7 días</option>
            <option value={14}>Últimos 14 días</option>
            <option value={30}>Últimos 30 días</option>
          </select>
        </div>
        <div className={s.stats}>
          <div>
            <strong>{days.reduce((a, d) => a + d.visits, 0)}</strong>Visitas
          </div>
          <div>
            <strong>{days.reduce((a, d) => a + d.rewards, 0)}</strong>Canjes
          </div>
          <div>
            <strong>{data.customers.length}</strong>Clientes totales
          </div>
        </div>
        <div className={s.chart} aria-label="Visitas por día">
          {days.map(({ date, visits }, i) => {
            const label = date.toLocaleDateString("es-ES", {
              weekday: "short",
              day: "numeric",
              month: "short",
            });
            return (
              <div
                tabIndex={0}
                aria-label={label + ", " + visits + " visitas"}
                key={date.getTime()}
              >
                <span className={s.tip}>
                  {label} · {visits}
                </span>
                <i
                  style={{
                    height: visits ? (visits / peak) * 92 + "%" : "2px",
                  }}
                />
                <small>
                  {i === range - 1
                    ? "Hoy"
                    : range === 7
                      ? date
                          .toLocaleDateString("es-ES", { weekday: "short" })
                          .replace(".", "")
                      : i % (range === 14 ? 2 : 6) === 0
                        ? date.getDate()
                        : ""}
                </small>
              </div>
            );
          })}
        </div>
      </section>
      <section className={s.cardBox}>
        <div className={s.row}>
          <h2>Mi tarjeta</h2>
          <button className={s.text} onClick={edit}>
            Editar <ArrowUpRight size={16} />
          </button>
        </div>
        <Pass program={program} progress={program.goal - 1} />
        <p className={s.caption}>
          Vista previa · {program.goal} sellos por premio
        </p>
      </section>
    </div>
  );
}

function Dialog({
  close,
  title,
  children,
}: {
  close: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby="dialog-title"
      onCancel={close}
    >
      <div className={s.row}>
        <h2 id="dialog-title">{title}</h2>
        <button aria-label="Cerrar" onClick={close}>
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}
function normalize(v: string) {
  return v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
function when(at: number, now: number) {
  const days = dayId(now) - dayId(at);
  return (
    (days === 0
      ? "Hoy"
      : days === 1
        ? "Ayer"
        : new Date(at).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
          })) +
    " · " +
    new Date(at).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}
export default function Dashboard({ remote }: { remote?: Connection }) {
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState("");
  const pending = useRef(false);
  const [store, setStore] = useState<{ data: Demo; now: number } | null>(null);
  const [warning, setWarning] = useState(false);
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [popup, setPopup] = useState<Popup>(null);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [draft, setDraft] = useState<Program | null>(null);
  const [destination, setDestination] = useState(0);
  const [toast, setToast] = useState("");
  const [pick, setPick] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const load = () => {
      const now = Date.now();
      try {
        setStore({ data: remote ? remote.initial : readDemo(now), now });
      } catch {
        setWarning(true);
        setStore({ data: sample(now), now });
      }
    };
    load();
    if (remote) return;
    const sync = (event: StorageEvent) => {
      if (event.key === key) {
        load();
        setPopup(null);
        setDraft(null);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [remote]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  if (!store) return <main className={s.loading}>Preparando el panel…</main>;
  const { data, now } = store;
  const { program, customers, log } = data;
  const card = draft ?? program;
  const readyToRedeem = (c: Customer) =>
    remote ? (c.rewards ?? 0) > 0 : c.stamps >= program.goal;
  const sorted = [...customers].sort((a, b) => b.last - a.last);
  const matches = sorted.filter(
    (c) =>
      normalize(c.name).includes(normalize(query)) &&
      (filter === "all" ||
        (filter === "ready"
          ? readyToRedeem(c)
          : !readyToRedeem(c) && c.stamps === program.goal - 1)),
  );
  const changed = JSON.stringify(card) !== JSON.stringify(program);
  function go(next: number) {
    if (changed && next !== 2) {
      setDestination(next);
      setPopup("discard");
      return;
    }
    navigate(next);
  }
  function navigate(next: number) {
    setTab(next);
    setQuery("");
    setFilter("all");
    setDraft(null);
    setPopup(null);
    window.scrollTo(0, 0);
  }
  async function commit(next: Demo, message: string, change?: Change) {
    if (pending.current) return;
    setSyncError("");
    if (remote) {
      if (!change) return;
      pending.current = true;
      setSaving(true);
      try {
        next = await remote.save(change);
      } catch (e) {
        setSyncError(
          e instanceof Error
            ? e.message
            : "Recarga la página para comprobar el cambio.",
        );
        return;
      } finally {
        pending.current = false;
        setSaving(false);
      }
    } else
      try {
        localStorage.setItem(key, JSON.stringify(next));
        setWarning(false);
      } catch {
        setWarning(true);
      }
    setStore({ data: next, now: Date.now() });
    setToast(message);
    setPopup(null);
    setError("");
    setDraft(null);
  }
  function choose(client: Customer) {
    setSelected(client);
    setPopup(readyToRedeem(client) ? "reward" : "stamp");
  }
  function newClient() {
    setError("");
    setPopup("new");
  }
  function patch(change: Partial<Program>) {
    setDraft({ ...card, ...change });
  }
  function add(name: string) {
    if (!name) {
      setError("Escribe un nombre.");
      return;
    }
    if (customers.some((c) => normalize(name) === normalize(c.name))) {
      setError("Ya existe ese nombre. Añade una inicial para distinguirlo.");
      return;
    }
    const id = customers.length,
      at = Date.now();
    commit(
      {
        ...data,
        customers: [...customers, { id, name, stamps: 0, last: at }],
        log: [{ kind: "join", customer: id, at }, ...log],
      },
      remote ? "Cliente creado" : "Cliente de prueba creado",
      { action: "join", payload: { name } },
    );
    setQuery("");
    setFilter("all");
  }
  return (
    <div className={s.shell} aria-busy={saving}>
      <header className={s.top}>
        <div className={s.nav}>
          <Link className={s.logo} href="/" aria-label="Ir a Repi">
            <Image src="/repi.svg" width={34} height={34} alt="" />
            Repi
          </Link>
          <nav>
            {sections.map((name, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={i}
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => {
                    if (tab !== i) go(i);
                  }}
                >
                  <Icon size={17} />
                  {name}
                </button>
              );
            })}
          </nav>
          <div className={s.demo}>
            {remote ? (
              <>
                <span>Mi negocio</span>
                <button
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  onClick={remote.exit}
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <span>Modo demo</span>
                <button
                  aria-label="Restablecer demo"
                  title="Restablecer demo"
                  onClick={() => setPopup("reset")}
                >
                  <RotateCcw size={17} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className={s.main}>
        <div className={s.heading}>
          <div>
            <h1>{tab === 0 ? program.name : sections[tab]}</h1>
            <p>
              {
                [
                  "Resumen del negocio",
                  "Busca una tarjeta para sellar o canjear un premio.",
                  "Personaliza la tarjeta de tu negocio.",
                  "Historial de sellos, canjes y altas.",
                ][tab]
              }
            </p>
          </div>
          {tab === 0 || tab === 3 ? (
            <button
              className={s.primary}
              onClick={() => {
                setPick("");
                setPopup("pick");
              }}
            >
              <Stamp size={18} />
              Registrar visita
            </button>
          ) : tab === 1 ? (
            <button className={s.primary} onClick={newClient}>
              <Plus size={19} />
              Nuevo cliente
            </button>
          ) : null}
        </div>
        {!popup && syncError && (
          <p role="alert" className={s.issue}>
            {syncError}
          </p>
        )}
        {warning && (
          <p role="alert">
            No se puede usar el almacenamiento local. Los cambios pueden
            perderse al recargar.
          </p>
        )}
        {tab === 0 && <Summary data={data} now={now} edit={() => go(2)} />}
        {tab < 2 && (
          <section className={s.list}>
            {tab === 0 ? (
              <div className={s.row}>
                <h2>Clientes recientes</h2>
                <button className={s.text} onClick={() => go(1)}>
                  Ver todos <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className={s.filters}>
                <label>
                  <Search size={18} />
                  <input
                    aria-label="Buscar clientes"
                    type="search"
                    placeholder="Buscar por nombre"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Estado"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Todos los clientes</option>
                  <option value="ready">Con premio</option>
                  <option value="almost">A un sello</option>
                </select>
              </div>
            )}
            <div className={s.columns}>
              <span>Cliente</span>
              <span>Última actividad</span>
              <span>Sellos</span>
              <span>Acción</span>
            </div>
            {(tab === 0 ? sorted.slice(0, 5) : matches).map((c) => {
              const ready = readyToRedeem(c);
              return (
                <div key={c.id} className={s.client}>
                  <div className={s.person}>
                    <i className={s.avatar}>{initials(c.name)}</i>
                    <b>{c.name}</b>
                  </div>
                  <time>{when(c.last, now)}</time>
                  <div className={s.progress}>
                    <progress
                      value={Math.min(program.goal, c.stamps)}
                      max={program.goal}
                      aria-label={"Sellos de " + c.name}
                    />
                    {remote && ready
                      ? c.rewards + " 🎁"
                      : c.stamps + " / " + program.goal}
                  </div>
                  <button
                    className={ready ? s.redeem : s.add}
                    onClick={() => choose(c)}
                  >
                    {ready ? <Gift size={16} /> : <Plus size={16} />}
                    {ready ? "Canjear" : "Sellar"}
                  </button>
                </div>
              );
            })}
            {!customers.length && (
              <p className={s.empty}>
                <button className={s.text} onClick={newClient}>
                  Añadir el primer cliente
                </button>
              </p>
            )}
            {customers.length > 0 && !matches.length && tab === 1 && (
              <p className={s.empty}>
                No hay clientes con esos filtros.{" "}
                <button className={s.text} onClick={() => navigate(1)}>
                  Ver todos
                </button>
              </p>
            )}
          </section>
        )}
        {tab === 2 && (
          <section className={s.editor}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!card.name.trim() || !card.reward.trim()) return;
                commit(
                  {
                    ...data,
                    program: {
                      ...card,
                      name: card.name.trim(),
                      reward: card.reward.trim(),
                    },
                  },
                  "Tarjeta guardada",
                  { action: "edit", payload: card },
                );
              }}
            >
              <label>
                Nombre del negocio
                <input
                  required
                  maxLength={26}
                  value={card.name}
                  onChange={(e) => patch({ name: e.target.value })}
                />
              </label>
              <label>
                Premio
                <input
                  required
                  maxLength={38}
                  value={card.reward}
                  onChange={(e) => patch({ reward: e.target.value })}
                />
              </label>
              <fieldset>
                <legend>Sellos por premio</legend>
                <div className={s.counter}>
                  <button
                    type="button"
                    aria-label="Quitar sello"
                    disabled={card.goal <= 4}
                    onClick={() => patch({ goal: card.goal - 1 })}
                  >
                    <Minus size={18} />
                  </button>
                  {card.goal}
                  <button
                    type="button"
                    aria-label="Sumar sello"
                    disabled={card.goal >= 12}
                    onClick={() => patch({ goal: card.goal + 1 })}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </fieldset>
              {program.goal !== card.goal && (
                <p>
                  Al guardar, el nuevo objetivo se aplica a todos. Se mantienen
                  los sellos acumulados. Los premios ganados se conservan en el
                  panel conectado.
                </p>
              )}
              <fieldset>
                <legend>Color</legend>
                <div className={s.swatches}>
                  {palette.map((color, i) => (
                    <button
                      type="button"
                      key={color}
                      style={{ background: color, color: "#fff" }}
                      aria-label={colors[i]}
                      aria-pressed={card.color === color}
                      onClick={() => patch({ color })}
                    >
                      {card.color === color && <Check size={19} />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Icono del sello</legend>
                <div className={s.swatches}>
                  {symbols.map((Icon, i) => (
                    <button
                      type="button"
                      key={i}
                      aria-label={symbolNames[i]}
                      aria-pressed={card.icon === i}
                      onClick={() => patch({ icon: i })}
                    >
                      <Icon size={20} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className={s.actions}>
                <button
                  className={s.primary}
                  disabled={
                    saving ||
                    !changed ||
                    !card.name.trim() ||
                    !card.reward.trim()
                  }
                >
                  Guardar cambios
                </button>
                <button
                  type="button"
                  className={s.text}
                  disabled={!changed}
                  onClick={() => setDraft(null)}
                >
                  Descartar
                </button>
              </div>
            </form>
            <div className={s.preview}>
              <h2>Vista previa</h2>
              <Pass program={card} progress={card.goal - 1} />
              <p>Así se verá la tarjeta a un sello del premio.</p>
            </div>
          </section>
        )}
        {tab === 3 && (
          <section className={s.list}>
            {!log.length && (
              <p className={s.empty}>
                Aquí verás las altas, los sellos y los canjes.
              </p>
            )}
            {log.map((entry, i) => (
              <div key={i} className={s.event}>
                {entry.kind === "reward" ? (
                  <Gift />
                ) : entry.kind === "join" ? (
                  <Users />
                ) : (
                  <Stamp />
                )}
                <div>
                  <b>{customers.find((c) => c.id === entry.customer)?.name}</b>
                  <p>
                    {titles[entry.kind]} {entry.detail && " · " + entry.detail}
                  </p>
                </div>
                <time>{when(entry.at, now)}</time>
              </div>
            ))}
          </section>
        )}
        {remote ? (
          <p className={s.note}>
            Datos del negocio ·{" "}
            <button onClick={() => window.location.reload()}>Actualizar</button>{" "}
            {remote.switchShop && (
              <button onClick={remote.switchShop}>Cambiar de negocio</button>
            )}{" "}
            · <button onClick={remote.exit}>Cerrar sesión</button>
          </p>
        ) : (
          <p className={s.note}>
            Solo datos ficticios. Los cambios se guardan en este navegador.{" "}
            <button onClick={() => setPopup("reset")}>Restablecer demo</button>
          </p>
        )}
      </main>
      {toast && (
        <div className={s.toast} role="status">
          <Check size={18} />
          {toast}
        </div>
      )}
      {popup && (
        <Dialog
          close={() => {
            if (!saving) {
              setSyncError("");
              setPopup(null);
            }
          }}
          title={
            {
              pick: "Registrar visita",
              reward: "Canjear premio",
              stamp: "Añadir sello",
              new: remote ? "Nuevo cliente" : "Nuevo cliente de prueba",
              reset: "Restablecer demo",
              discard: "Cambios sin guardar",
            }[popup]
          }
        >
          {syncError && (
            <p role="alert" className={s.issue}>
              {syncError}
            </p>
          )}
          {popup === "pick" && (
            <>
              <input
                aria-label="Buscar cliente"
                type="search"
                autoFocus
                placeholder="Buscar por nombre"
                value={pick}
                onChange={(e) => setPick(e.target.value)}
              />
              <div className={s.picker}>
                {sorted
                  .filter((c) => normalize(c.name).includes(normalize(pick)))
                  .map((c) => (
                    <button key={c.id} onClick={() => choose(c)}>
                      {c.name}
                      <span>
                        {readyToRedeem(c)
                          ? "Premio disponible"
                          : c.stamps + " / " + program.goal}
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                {!sorted.some((c) =>
                  normalize(c.name).includes(normalize(pick)),
                ) && <p>Sin resultados.</p>}
              </div>
              <button className={s.text} onClick={newClient}>
                + Nuevo cliente{!remote && " de prueba"}
              </button>
            </>
          )}
          {popup === "new" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                add(
                  String(
                    new FormData(e.currentTarget).get("name") ?? "",
                  ).trim(),
                );
              }}
            >
              <label>
                {remote ? "Nombre del cliente" : "Nombre ficticio"}
                <input
                  autoFocus
                  required
                  maxLength={32}
                  placeholder="Ej. Álex R."
                  name="name"
                  autoComplete="off"
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className={s.primary} disabled={saving}>
                Crear cliente
              </button>
            </form>
          )}
          {(popup === "stamp" || popup === "reward") && selected && (
            <>
              <p>
                <strong>{selected.name}</strong> · {selected.stamps} /{" "}
                {program.goal} sellos
              </p>
              <p>
                {popup === "reward"
                  ? remote
                    ? "Entrega «" +
                      program.reward +
                      "». Premios disponibles: " +
                      selected.rewards
                    : "Entrega «" +
                      program.reward +
                      "». Se descontarán " +
                      program.goal +
                      " sellos."
                  : selected.stamps + 1 === program.goal
                    ? "Con este sello gana «" + program.reward + "»."
                    : "La tarjeta pasará a tener " +
                      (selected.stamps + 1) +
                      " sellos."}
              </p>
              <button
                className={s.primary}
                disabled={saving}
                onClick={() =>
                  commit(
                    remote
                      ? data
                      : record(data, selected.id, popup, Date.now()),
                    titles[popup] + " · " + selected.name,
                    {
                      action: popup,
                      payload: {
                        id: selected.id,
                        version: selected.version,
                        goal: program.goal,
                        reward: program.reward,
                      },
                    },
                  )
                }
              >
                {popup === "stamp" ? "Confirmar sello" : "Confirmar canje"}
              </button>
            </>
          )}
          {popup === "reset" && (
            <>
              <p>
                Se reemplazarán los cambios de esta demo por la tarjeta, los
                clientes y el historial de ejemplo.
              </p>
              <button
                className={s.primary}
                onClick={() => {
                  commit(sample(Date.now()), "Demo restablecida");
                  navigate(0);
                }}
              >
                Restablecer datos
              </button>
            </>
          )}
          {popup === "discard" && (
            <>
              <p>Si sales, perderás los cambios de la tarjeta.</p>
              <button
                className={s.primary}
                onClick={() => navigate(destination)}
              >
                Descartar y salir
              </button>
            </>
          )}
        </Dialog>
      )}
    </div>
  );
}
