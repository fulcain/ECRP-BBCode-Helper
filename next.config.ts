import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The desktop browser opens the dev server through 127.0.0.1, which Next
  // otherwise blocks for dev-only resources (HMR, dev tools overlay).
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
