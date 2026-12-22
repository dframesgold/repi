import { test } from "node:test";
import assert from "node:assert/strict";
import { addStamp, progressLabel, redeemReward, stampsLeft, type CardState, type ProgramRules } from "./rules.ts";

const rules: ProgramRules = { stampsForReward: 3, minMinutesBetweenStamps: 120 };
const empty: CardState = { stamps: 0, rewardsAvailable: 0, lastStampAt: null };
const t0 = new Date("2026-12-21T10:00:00Z");
const hours = (h: number) => new Date(t0.getTime() + h * 3_600_000);

test("suma un sello a una tarjeta nueva", () => {
  const r = addStamp(empty, rules, t0);
  assert.ok(r.ok);
  assert.equal(r.card.stamps, 1);
  assert.equal(r.rewardUnlocked, false);
  assert.equal(progressLabel(r.card, rules), "1/3");
  assert.equal(stampsLeft(r.card, rules), 2);
});

test("antitrampas: no deja sellar antes de tiempo", () => {
  const first = addStamp(empty, rules, t0);
  assert.ok(first.ok);
  const second = addStamp(first.card, rules, hours(1));
  assert.equal(second.ok, false);
  if (!second.ok) assert.deepEqual(second.retryAt, hours(2));
  assert.ok(addStamp(first.card, rules, hours(2)).ok);
});

test("al completar la tarjeta desbloquea un premio y vuelve a 0", () => {
  let card = empty;
  let unlocked = false;
  for (let i = 0; i < 3; i++) {
    const r = addStamp(card, rules, hours(i * 3));
    assert.ok(r.ok);
    card = r.card;
    unlocked = r.rewardUnlocked;
  }
  assert.equal(unlocked, true);
  assert.equal(card.stamps, 0);
  assert.equal(card.rewardsAvailable, 1);
  assert.equal(progressLabel(card, rules), "🎁 Premio disponible");
});

test("canjear premio", () => {
  assert.deepEqual(redeemReward(empty), { ok: false, reason: "no_reward" });
  const r = redeemReward({ ...empty, rewardsAvailable: 2 });
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.card.rewardsAvailable, 1);
});

test("sin tiempo mínimo se puede sellar seguido", () => {
  const r1 = addStamp(empty, { ...rules, minMinutesBetweenStamps: 0 }, t0);
  assert.ok(r1.ok);
  assert.ok(addStamp(r1.card, { ...rules, minMinutesBetweenStamps: 0 }, t0).ok);
});
