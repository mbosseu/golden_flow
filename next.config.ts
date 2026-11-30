import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permet d'ouvrir le serveur de développement depuis un téléphone sur le même Wi-Fi.
  allowedDevOrigins: ["172.20.10.4", "*.local"],
  cacheComponents: true,
  partialPrefetching: true,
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
