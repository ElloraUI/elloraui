declare module "*.mdx" {
  import type { MDXContent } from "mdx/types";
  const content: MDXContent;
  export default content;
  export const meta: Record<string, string>;
}
