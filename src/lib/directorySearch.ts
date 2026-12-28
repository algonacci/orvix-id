/** True when every word of the query appears in the text, in any order. */
export function matches(text: string, query: string) {
  const haystack = text.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

type Topic = { name: string; codes: string[] };

/** Everyday words such as "restoran" are missing from the BPS titles, so topic names fill the gap. */
export function searchCodes(codes: string[][], query: string, topics: Topic[] = [], limit = 30) {
  const digits = /^\d+$/.test(query.trim()) ? query.trim() : null;
  let found = codes.filter(([code, title]) => (digits ? code.startsWith(digits) : matches(title, query)));
  if (!found.length) {
    const wanted = new Set(topics.filter(({ name }) => matches(name, query)).flatMap((topic) => topic.codes));
    found = codes.filter(([code]) => wanted.has(code));
  }
  return { total: found.length, items: found.slice(0, limit) };
}
