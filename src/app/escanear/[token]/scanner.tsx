"use client";
import { useEffect, useRef, useState } from "react";
import type { IScannerControls } from "@zxing/browser";
import type { ScannedCard, ScannerInfo } from "@/lib/db";
import s from "@/components/customer.module.css";

type Action = "scan" | "stamp" | "redeem";
type Result =
  | { kind: "error"; text: string }
  | { kind: "card"; code: string; card: ScannedCard; done: "stamp" | "redeem" | null };

const reasons: Record<string, string> = {
  invalid_link: "Este enlace de escáner se ha desactivado. Pide uno nuevo.",
  unknown_card: "Esta tarjeta no es de este negocio.",
  too_soon: "Esta tarjeta ya se ha sellado hace poco.",
  no_reward: "Esta tarjeta no tiene premios pendientes.",
  stale_card: "La tarjeta ha cambiado mientras tanto. Vuelve a escanearla.",
};

export default function Scanner({ token, info }: { token: string; info: ScannerInfo }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [cameraError, setCameraError] = useState("");
  const scanning = started && !result && !busy;

  async function send(code: string, action: Action, version?: string) {
    setBusy(true);
    let next: Result;
    try {
      const response = await fetch("/api/escanear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, code, action, version }),
      });
      const body = await response.json();
      next = body.card
        ? { kind: "card", code, card: body.card, done: body.done }
        : { kind: "error", text: reasons[body.error] ?? "No se ha podido guardar. Vuelve a escanear la tarjeta." };
    } catch {
      next = { kind: "error", text: "Sin conexión. Comprueba internet y vuelve a escanear: si el sello ya se guardó, te avisará." };
    }
    navigator.vibrate?.(next.kind === "card" && next.done ? 80 : [60, 60, 60]);
    setResult(next);
    setBusy(false);
  }
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });

  useEffect(() => {
    if (!scanning) return;
    let active = true;
    let controls: IScannerControls | undefined;
    async function open() {
      try {
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        if (!active) return;
        const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 120 });
        const opened = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          video.current!,
          (found) => {
            if (!active || !found) return;
            active = false;
            const code = found.getText().trim();
            if (/^[0-9a-f]{32}$/.test(code)) void sendRef.current(code, "scan");
            else setResult({ kind: "error", text: "Ese QR no es de una tarjeta. Pide al cliente que abra la suya." });
          },
        );
        controls = opened;
        if (!active) opened.stop();
      } catch {
        if (!active) return;
        setStarted(false);
        setCameraError("No se puede usar la cámara. Da permiso en los ajustes del navegador y vuelve a intentarlo.");
      }
    }
    void open();
    return () => {
      active = false;
      controls?.stop();
    };
  }, [scanning]);

  const again = (
    <button className={`${s.button} ${s.light}`} onClick={() => setResult(null)}>
      Escanear otra tarjeta
    </button>
  );
  return (
    <>
      <div>
        <h1>{info.shop}</h1>
        <p className={s.muted}>Escáner de {info.staff}</p>
      </div>
      {!started && !result && (
        <>
          {cameraError && (
            <p role="alert" className={s.alert}>
              {cameraError}
            </p>
          )}
          <button
            className={s.button}
            onClick={() => {
              setCameraError("");
              setStarted(true);
            }}
          >
            Abrir la cámara
          </button>
          <p className={s.muted}>Apunta al QR de la tarjeta del cliente. El sello se pone solo.</p>
        </>
      )}
      {scanning && (
        <div className={s.camera}>
          <video ref={video} muted playsInline />
          <i />
        </div>
      )}
      <div role="status">
        {busy && <p className={s.result}>Un momento…</p>}
        {!busy && result?.kind === "error" && <p className={`${s.result} ${s.bad}`}>{result.text}</p>}
        {!busy && result?.kind === "card" && <CardResult result={result} />}
      </div>
      {!busy && result?.kind === "card" && !result.done && (
        <>
          {result.card.rewards > 0 && (
            <button className={s.button} onClick={() => send(result.code, "redeem", result.card.version)}>
              Canjear: {result.card.reward}
            </button>
          )}
          {result.card.canStamp && (
            <button className={`${s.button} ${s.dark}`} onClick={() => send(result.code, "stamp", result.card.version)}>
              Solo poner el sello
            </button>
          )}
        </>
      )}
      {!busy && result && again}
    </>
  );
}

function CardResult({ result }: { result: Extract<Result, { kind: "card" }> }) {
  const { card, done } = result;
  const title =
    done === "redeem"
      ? "Premio canjeado"
      : done === "stamp"
        ? card.unlocked
          ? "¡Premio conseguido! 🎁"
          : "Sello añadido"
        : card.rewards > 0
          ? "Tiene un premio 🎁"
          : "Ya se ha sellado hace poco";
  return (
    <div className={`${s.result} ${done || card.rewards > 0 ? s.good : s.bad}`}>
      <strong>{title}</strong>
      <p>{card.name}</p>
      <b>
        {card.stamps} / {card.goal}
      </b>
      {done === "redeem" && <p>Entrega: {card.reward}</p>}
      {done !== "redeem" && card.rewards > 0 && (
        <p>
          {card.rewards === 1 ? "1 premio pendiente" : `${card.rewards} premios pendientes`}: {card.reward}
        </p>
      )}
    </div>
  );
}
