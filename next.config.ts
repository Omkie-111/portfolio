import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Allow the dev server to serve its assets to browsers on the local network.
   *
   * Next.js 16 blocks cross-origin requests to dev-only resources by default.
   * Opening the dev server by LAN IP (to test on a phone, say) therefore loads
   * the server-rendered HTML but has every JS chunk and the HMR socket
   * rejected — the page looks fine and nothing interactive works: no ⌘K, no
   * terminal, no theme toggle, no contact form.
   *
   * These patterns cover the usual private ranges. Development only; it has no
   * effect on a production build.
   */
  allowedDevOrigins: [
    "192.168.*.*",
    "10.*.*.*",
    "172.16.*.*",
    "*.local",
  ],
};

export default nextConfig;
