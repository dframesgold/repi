// Reglas de sellos y premios. Funciones puras: no tocan la base de datos,
// así se pueden probar sin Supabase y se usan igual desde el escáner y el panel.

export type ProgramRules = {
  /** Sellos necesarios para un premio (p. ej. 10). */
  stampsForReward: number;
  /** Minutos mínimos entre dos sellos de la misma tarjeta (antitrampas). */
  minMinutesBetweenStamps: number;
};

export type CardState = {
  /** Sellos de la ronda actual (de 0 a stampsForReward - 1). */
  stamps: number;
  /** Premios ganados y todavía sin canjear. */
  rewardsAvailable: number;
  lastStampAt: Date | null;
};

export type StampResult =
  | { ok: true; card: CardState; rewardUnlocked: boolean }
  | { ok: false; reason: "too_soon"; retryAt: Date };

export type RedeemResult =
  | { ok: true; card: CardState }
  | { ok: false; reason: "no_reward" };

const MINUTE = 60_000;

/** Suma un sello. Al completar la tarjeta, vuelve a 0 y deja un premio disponible. */
export function addStamp(card: CardState, rules: ProgramRules, now: Date): StampResult {
  if (card.lastStampAt && rules.minMinutesBetweenStamps > 0) {
    const retryAt = new Date(card.lastStampAt.getTime() + rules.minMinutesBetweenStamps * MINUTE);
    if (now < retryAt) return { ok: false, reason: "too_soon", retryAt };
  }

  const stamps = card.stamps + 1;
  const rewardUnlocked = stamps >= rules.stampsForReward;

  return {
    ok: true,
    rewardUnlocked,
    card: {
      stamps: rewardUnlocked ? 0 : stamps,
      rewardsAvailable: card.rewardsAvailable + (rewardUnlocked ? 1 : 0),
      lastStampAt: now,
    },
  };
}

/** Canjea un premio disponible. */
export function redeemReward(card: CardState): RedeemResult {
  if (card.rewardsAvailable < 1) return { ok: false, reason: "no_reward" };
  return { ok: true, card: { ...card, rewardsAvailable: card.rewardsAvailable - 1 } };
}

/** Texto corto para la tarjeta, p. ej. "7/10" o "🎁 Premio disponible". */
export function progressLabel(card: CardState, rules: ProgramRules): string {
  if (card.rewardsAvailable > 0) {
    return card.rewardsAvailable === 1 ? "🎁 Premio disponible" : `🎁 ${card.rewardsAvailable} premios disponibles`;
  }
  return `${card.stamps}/${rules.stampsForReward}`;
}

/** Sellos que faltan para el siguiente premio. */
export function stampsLeft(card: CardState, rules: ProgramRules): number {
  return rules.stampsForReward - card.stamps;
}
