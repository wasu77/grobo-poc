import type { NextConfig } from "next";

// ZAŁOŻENIE: cacheComponents wyłączone dla prostoty POC-u. Wszystkie strony
// czytające bazę lub sesję renderują się dynamicznie przy każdym żądaniu.
const nextConfig: NextConfig = {
  output: "standalone", // pod obraz Dockera na VPS w UE
  experimental: {
    serverActions: {
      // Zdjęcie nagrobka jest kompresowane w przeglądarce do ~1 MB,
      // limit z zapasem.
      bodySizeLimit: "4mb",
    },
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
