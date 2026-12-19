const API_BASE = "https://api.orvix.id/v1";

export function curlExample(endpoint: string) {
  return `curl "${API_BASE}${endpoint}" \\\n  -H "Authorization: Bearer $ORVIX_API_KEY"`;
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}
