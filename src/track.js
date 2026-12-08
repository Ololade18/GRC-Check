// Shared helpers for owners and the evidence log. Anything read from a saved progress file is treated as untrusted:
// values are coerced to short strings and the list is capped, so a malformed file cannot break the page.
const DAY = 86400000;
const str = (v, n) => String(v == null ? '' : v).slice(0, n);

export const iso = (d) => d.toISOString().slice(0, 10);
export const validDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? String(s) : '');

export function ownerOf(item, t) {
  const o = t && typeof t.o === 'string' ? t.o.trim() : '';
  return o || item.owner;
}

// Each entry: w = what it is, l = where it lives, by = who holds it, at = date last checked.
export function evidenceList(t) {
  const list = t && Array.isArray(t.evl) ? t.evl : [];
  return list.slice(0, 30).map((e) => {
    const x = e && typeof e === 'object' ? e : {};
    return { w: str(x.w, 200), l: str(x.l, 300), by: str(x.by, 100), at: validDate(x.at) };
  });
}

// Newest check date across the log and the older single "evidence dated" field.
export function latestChecked(t) {
  const dates = evidenceList(t).map((e) => e.at).filter(Boolean);
  if (t && validDate(t.ev)) dates.push(t.ev);
  return dates.sort().pop() || '';
}

export const hasEvidence = (t) => evidenceList(t).length > 0 || Boolean(t && validDate(t.ev));

export function daysSince(s) {
  if (!s) return null;
  const d = new Date(s + 'T12:00:00');
  return isNaN(d) ? null : Math.floor((Date.now() - d.getTime()) / DAY);
}

// Evidence is treated as due for a check once it is over 12 months old.
export const STALE_DAYS = 365;
