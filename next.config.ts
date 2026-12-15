import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isGithubPages ? "/stageverge-news-blog" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
