import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  serverExternalPackages: ["pdfkit"],
  devIndicators: false,
  outputFileTracingIncludes: { "/revision/mit-ocw/*": ["./data/revision/mit-ocw/*.pdf"] },
};

export default nextConfig;
