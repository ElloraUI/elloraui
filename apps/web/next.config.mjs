import withMDX from "@next/mdx";

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,

  // Placeholder images for the homepage showcase section.
  // Remove these once the real assets live in /public.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
    ],
  },

  async redirects() {
    return [
      {
        source: "/docs/components",
        destination: "/components",
        permanent: true,
      },
      {
        source: "/docs/components/:slug",
        destination: "/components/:slug",
        permanent: true,
      },
      {
        source: "/docs/cards",
        destination: "/components#category-cards",
        permanent: true,
      },
      {
        source: "/docs/cards/:slug",
        destination: "/components/:slug",
        permanent: true,
      },
    ];
  },
};

// MDX components are injected explicitly per page (see `lib/mdx.ts`), so we
// disable the provider-import machinery — it needs a client boundary and breaks
// under Turbopack's server rendering. Heading ids are assigned by the styled
// heading components at render time to power the table of contents.
//
// Pipe tables are converted to JSX by `scripts/generate-content.mjs`: Turbopack
// cannot serialize remark plugin options, so remark-gfm is not wired here.
export default withMDX({
  options: {
    providerImportSource: false,
  },
})(nextConfig);