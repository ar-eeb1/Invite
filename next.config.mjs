import { networkInterfaces } from "node:os";

const localIPv4Addresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => !address.internal && address.family === "IPv4")
  .map(({ address }) => address);

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  // allowedDevOrigins: localIPv4Addresses,
    allowedDevOrigins: ['192.168.0.110'],
  experimental: {
    agentFeedback: true,
  },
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
