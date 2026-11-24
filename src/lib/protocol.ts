export const DESTINATIONS = ["earth", "moon", "mars", "humanity"] as const;
export type Destination = (typeof DESTINATIONS)[number];

export const DEST_META: Record<
  Destination,
  { label: string; short: string; lightMs: number; token: string }
> = {
  earth: { label: "Earth", short: "EAR", lightMs: 0, token: "earth" },
  moon: { label: "Moon", short: "LUN", lightMs: 1280, token: "moon" },
  mars: { label: "Mars", short: "MRS", lightMs: 182_000, token: "mars" },
  humanity: { label: "Humanity", short: "HUM", lightMs: 0, token: "gold" },
};

export type TransmissionStatus = "queued" | "mempool" | "confirmed" | "seed";

export type Transmission = {
  id: string;
  userId: string;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  destination: Destination;
  message: string;
  vow: string | null;
  envelope: WowEnvelope;
  status: TransmissionStatus;
  wows: number;
  briefing: string | null;
  isSeed: boolean;
  createdAt: string;
  wowedByMe?: boolean;
};

export type WowEnvelope = {
  p: "Ð:WOW";
  op: "send";
  to: Destination;
  msg: string;
  x: string;
  ts: number;
  vow?: string;
};

export function buildEnvelope(input: {
  handle: string;
  destination: Destination;
  message: string;
  vow?: string;
  ts?: number;
}): WowEnvelope {
  const env: WowEnvelope = {
    p: "Ð:WOW",
    op: "send",
    to: input.destination,
    msg: input.message.trim(),
    x: input.handle.startsWith("@") ? input.handle : `@${input.handle}`,
    ts: input.ts ?? Date.now(),
  };
  if (input.vow?.trim()) env.vow = input.vow.trim();
  return env;
}

/** Known heading, or a safe stand-in so one odd row cannot crash the wall. */
export function destMeta(dest: string | null | undefined): {
  label: string;
  short: string;
  lightMs: number;
} {
  if (dest && dest in DEST_META) return DEST_META[dest as Destination];
  const label = dest?.trim() || "Unknown";
  return { label, short: label.slice(0, 3).toUpperCase() || "?", lightMs: 0 };
}

/** Clock for a transmission. Missing or pre-Dogecoin stamps are not a date. */
export function signalWhen(iso: string | null | undefined): string {
  if (!iso) return "On chain";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || d.getUTCFullYear() < 2013) return "On chain";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function callsign(handle: string | null | undefined): string {
  const clean = String(handle ?? "").replace(/^@/, "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return `Ð/${clean.slice(0, 10) || "ANON"}`;
}

export function makeId(): string {
  const n = Math.floor(Math.random() * 36 ** 6)
    .toString(36)
    .toUpperCase()
    .padStart(6, "0");
  return `WOW-${n}`;
}

export const MESSAGE_MAX = 280;
export const VOW_MAX = 120;
