import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const config: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  images: { unoptimized: true },
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default function nextConfig(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return config;

  const allowedDevOrigins = ["127.0.0.1"];
  if (process.env.MISC_EXE_LAN === "1") {
    const privateIPv4 = /^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/;
    const lanAddresses = Object.values(networkInterfaces())
      .flatMap((addresses) => addresses ?? [])
      .filter(({ address, family, internal }) => !internal && family === "IPv4" && privateIPv4.test(address))
      .map(({ address }) => address);
    allowedDevOrigins.push(...lanAddresses);
  }

  return { ...config, allowedDevOrigins };
}
