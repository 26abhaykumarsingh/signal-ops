export default process.env.PAGES_DEMO ? {
  output: "export",
  basePath: "/signal-ops",
  env: { NEXT_PUBLIC_USAGE_URL: "https://signal-ops-taupe.vercel.app/api/usage" },
} : {
  devIndicators: false,
  async rewrites() {
    if (process.env.VERCEL) return [];
    return [
      { source: "/api/usage", destination: "http://127.0.0.1:8000/api/usage" },
    ];
  },
};
