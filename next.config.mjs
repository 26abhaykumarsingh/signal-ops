export default process.env.PAGES_DEMO ? {
  output: "export",
  basePath: "/signal-ops",
  env: { NEXT_PUBLIC_USAGE_URL: "/signal-ops/usage.json" },
} : {
  devIndicators: false,
  async rewrites() {
    return [
      { source: "/api/usage", destination: "http://127.0.0.1:8000/api/usage" },
    ];
  },
};
