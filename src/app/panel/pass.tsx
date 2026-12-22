import { Coffee, Gift, Heart, Scissors, Shirt } from "lucide-react";
import type { Program } from "./model";
import s from "./panel.module.css";

export const symbols = [Coffee, Scissors, Heart, Shirt];

/** La tarjeta de sellos. La usan el panel, el alta y la tarjeta del cliente. */
export function Pass({ program, progress }: { program: Program; progress: number }) {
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
