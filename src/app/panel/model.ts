export const key = "repi:demo:v1";
export const palette = [
  "#2051ee",
  "#142340",
  "#aa390d",
  "#006755",
  "#7636ba",
  "#972950",
];
export type Program = {
  name: string;
  reward: string;
  color: string;
  icon: number;
  goal: number;
};
export type Customer = {
  id: number | string;
  version?: string;
  rewards?: number;
  name: string;
  stamps: number;
  last: number;
};
export type Entry = {
  at: number;
  customer: number | string;
  kind: "stamp" | "reward" | "join";
  detail?: string;
};
export type Demo = { program: Program; customers: Customer[]; log: Entry[] };

export function dayId(time: number) {
  const date = new Date(time);
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}

export function sample(now: number): Demo {
  const program = {
    name: "Buena Taza",
    reward: "Un café gratis",
    goal: 8,
    icon: 0,
    color: palette[0],
  };
  const names = [
    "Lucía Martín",
    "Hugo López",
    "Carla Díaz",
    "Pablo Ruiz",
    "Sofía Gil",
    "Mateo León",
    "Valeria Sol",
    "Daniel Cruz",
    "Paula Mora",
    "Lucas Vidal",
    "Lara Vega",
    "Diego Alba",
    "Sara García",
    "Alejandro Rey",
    "Nora Costa",
    "Marcos Bosch",
    "Inés Ríos",
    "Antonio Sanz",
    "Marta Rivera",
    "Leo Romero",
    "Andrea Soto",
    "Irene Castro",
    "Tomás Peña",
    "Claudia Gómez",
  ];
  const customers = names.map((name, id) => ({
    id,
    name,
    stamps: (id * 3 + 4) % 8,
    last: 0,
  }));
  const log: Entry[] = [];
  const visits = [5, 9, 6, 12, 8, 15, 10];
  let cursor = 0;
  visits.forEach((count, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() + i - 6);
    for (let j = 0; j < count; j++) {
      const customer = customers[(cursor++ * 7) % customers.length];
      const at = date.getTime() - (count - j) * 180000;
      if (customer.stamps >= program.goal) {
        log.unshift({
          at: at - 1000,
          customer: customer.id,
          kind: "reward",
          detail: program.reward,
        });
        customer.stamps = 0;
      }
      customer.stamps++;
      customer.last = at;
      log.unshift({ at, customer: customer.id, kind: "stamp" });
    }
  });
  return { program, customers, log };
}

export function record(
  data: Demo,
  id: number | string,
  kind: "stamp" | "reward",
  now: number,
): Demo {
  const client = data.customers.find((c) => c.id === id);
  if (!client || (kind === "reward") !== client.stamps >= data.program.goal)
    return data;
  const stamps =
    kind === "reward" ? client.stamps - data.program.goal : client.stamps + 1;
  const entry: Entry = {
    customer: id,
    kind,
    at: now,
    detail: kind === "reward" ? data.program.reward : undefined,
  };
  return {
    ...data,
    customers: data.customers.map((c) =>
      c.id === id ? { ...c, stamps, last: now } : c,
    ),
    log: [entry, ...data.log],
  };
}
export function readDemo(now: number) {
  const raw = localStorage.getItem(key);
  if (raw) {
    const data = JSON.parse(raw) as Demo;
    const { program: p, customers, log } = data;
    if (
      p &&
      typeof p.name === "string" &&
      typeof p.reward === "string" &&
      Number.isInteger(p.goal) &&
      p.goal >= 4 &&
      p.goal <= 12 &&
      palette.includes(p.color) &&
      Number.isInteger(p.icon) &&
      p.icon >= 0 &&
      p.icon <= 3 &&
      Array.isArray(customers) &&
      customers.every(
        (c) =>
          typeof c.name === "string" &&
          Number.isInteger(c.id) &&
          Number.isFinite(c.last) &&
          Number.isInteger(c.stamps) &&
          c.stamps >= 0,
      ) &&
      Array.isArray(log) &&
      log.every(
        (e) =>
          Number.isFinite(e.at) &&
          ["join", "stamp", "reward"].includes(e.kind) &&
          (!e.detail || typeof e.detail === "string"),
      )
    )
      return data;
  }
  return sample(now);
}
