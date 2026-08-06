import withMDX from "@next/mdx";

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

// MDX components are injected explicitly per page (see `lib/mdx.ts`), so we
// disable the provider-import machinery — it needs a client boundary and breaks
// under Turbopack's server rendering. Heading ids are assigned by the styled
// heading components at render time to power the table of contents.
export default withMDX({
  options: {
    providerImportSource: false,
  },
})(nextConfig);