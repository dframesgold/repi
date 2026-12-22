import type { ReactNode } from "react";
import s from "./customer.module.css";

export function CustomerPage({ children }: { children: ReactNode }) {
  return <main className={s.page}>{children}</main>;
}

export function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <CustomerPage>
      <h1>{title}</h1>
      <p className={s.muted}>{children}</p>
    </CustomerPage>
  );
}

export const Loading = () => (
  <CustomerPage>
    <p className={s.muted}>Cargando…</p>
  </CustomerPage>
);
