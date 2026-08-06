import type { MDXComponents } from "mdx/types";

import {
  useMDXComponents as baseUseMDXComponents,
} from "@/components/docs/mdx/mdx-components";

export function useMDXComponents(
  components: MDXComponents
): MDXComponents {
  return baseUseMDXComponents(components);
}