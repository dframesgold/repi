import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Los iconos de la tarjeta de Apple se leen del disco: hay que incluirlos en el despliegue.
  outputFileTracingIncludes: {
    "/api/**": ["./src/lib/wallet/apple/images/*.png"],
  },
  // Quien entra en app.somosrepi.com va al panel, en el mismo dominio que los enlaces de confirmación.
  async redirects() {
    return [
      {
        source: "/:page(panel)?",
        has: [{ type: "host", value: "app.somosrepi.com" }],
        destination: "https://somosrepi.com/panel",
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
