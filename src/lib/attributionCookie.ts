const fields = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"] as const;
const prefix = "orvix_attr=";
const attributes = "; Domain=.orvix.id; Path=/; Max-Age=2419200; SameSite=Lax; Secure";
type Attribution = Partial<Record<typeof fields[number], string>> & {
  v: 1;
  landing_path: string;
  ts: number;
  fbc_ts?: number;
};

function validValue(value: string | null): value is string {
  return value !== null && /^[\x20-\x7E]{1,200}$/.test(value)
    && !/[^\s@]+@[^\s@]+/.test(value);
}

function storedAttribution(cookies: string): Record<string, unknown> | null {
  try {
    const raw = cookies.split(";").map(value => value.trim()).find(value => value.startsWith(prefix));
    const stored = raw ? JSON.parse(decodeURIComponent(raw.slice(prefix.length))) : null;
    return stored?.v === 1 ? stored : null;
  } catch { return null; }
}

function clickTime(stored: Record<string, unknown>, now: number): number | undefined {
  const time = stored.fbc_ts;
  return typeof time === "number" && Number.isSafeInteger(time) && time > 0 && time <= now ? time : undefined;
}

export function readAttributionCookie(cookies: string, now = Date.now()): Partial<Record<typeof fields[number] | "fbc", string>> {
  const stored = storedAttribution(cookies);
  if (!stored) return {};
  const result: ReturnType<typeof readAttributionCookie> = {};
  for (const field of fields) {
    const value = stored[field];
    if (typeof value === "string" && validValue(value)) result[field] = value;
  }
  // Without fbc the gateway dates the click at checkout time, which can be days late here.
  const time = clickTime(stored, now);
  if (result.fbclid && time) result.fbc = `fb.1.${time}.${result.fbclid}`;
  return result;
}

/** Build only allowlisted attribution; never retain the full URL, query or fragment. */
export function buildAttributionCookie(search: string, pathname: string, cookies = "", now = Date.now()): string | undefined {
  const params = new URLSearchParams(search);
  const values: Partial<Record<typeof fields[number], string>> = {};
  for (const field of fields) {
    const value = params.get(field);
    if (validValue(value)) values[field] = value;
  }
  if (!Object.keys(values).length || !validValue(pathname)) return;
  // Also reject percent-encoded email addresses in paths.
  try {
    if (!validValue(decodeURIComponent(pathname))) return;
  } catch { return; }
  const attribution: Attribution = { v: 1, ...values, landing_path: pathname, ts: now };
  if (values.fbclid) {
    const stored = storedAttribution(cookies);
    attribution.fbc_ts = (stored?.fbclid === values.fbclid && clickTime(stored, now)) || now;
  }
  const cookie = `${prefix}${encodeURIComponent(JSON.stringify(attribution))}${attributes}`;
  // All characters are ASCII after encoding. Include name and attributes in the byte budget.
  return cookie.length < 1024 ? cookie : undefined;
}

export function captureAttributionCookie(search: string, pathname: string): void {
  try {
    const cookie = buildAttributionCookie(search, pathname, document.cookie);
    if (cookie) document.cookie = cookie;
  } catch { /* Storage restrictions must never interrupt navigation. */ }
}
