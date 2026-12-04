/** Pulse's planted failing request: the signups series times out upstream, whatever the range. */
export function GET() {
  return Response.json({ error: "upstream_timeout" }, { status: 503 });
}
