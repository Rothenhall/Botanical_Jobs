import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Calls the sample data does not answer go to the real backend, at the same address the browser uses.
  rewrites: async () => process.env.BACKEND_URL
    ? [{ source: "/api/jobs/:path*", destination: `${process.env.BACKEND_URL}/api/jobs/:path*` }]
    : [],
};

export default nextConfig;
