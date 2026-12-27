/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: "/ack", destination: "/ack.html" }];
  },
  async redirects() {
    return [{ source: "/now", destination: "/shelf", permanent: true }];
  },
};

export default nextConfig;
