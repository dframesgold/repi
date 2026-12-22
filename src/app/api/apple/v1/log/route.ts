// Los iPhones mandan aquí los errores que encuentran con las tarjetas.
export async function POST(request: Request) {
  const text = (await request.text()).slice(0, 2000);
  console.warn("Aviso de Apple Wallet", text);
  return new Response(null, { status: 200 });
}
