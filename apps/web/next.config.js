/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@erp/database", "@erp/shared"],
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

module.exports = nextConfig;
