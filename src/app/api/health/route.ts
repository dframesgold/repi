// Comprobación de que el servidor responde: GET /api/health
export async function GET() {
  return Response.json({ status: "ok", service: "repi" });
}
