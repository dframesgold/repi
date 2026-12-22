import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Los iconos de la tarjeta de Apple se leen del disco: hay que incluirlos en el despliegue.
  outputFileTracingIncludes: {
    "/api/**": ["./src/lib/wallet/apple/images/*.png"],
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
