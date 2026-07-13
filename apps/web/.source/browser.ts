// @ts-nocheck
import { browser } from 'fumadocs-mdx/runtime/browser';
import type * as Config from '../source.config';

const create = browser<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>();
const browserCollections = {
  docs: create.doc("docs", {"components/button.mdx": () => import("../content/docs/components/button.mdx?collection=docs"), "components/card.mdx": () => import("../content/docs/components/card.mdx?collection=docs"), "components/input.mdx": () => import("../content/docs/components/input.mdx?collection=docs"), "guides/animations.mdx": () => import("../content/docs/guides/animations.mdx?collection=docs"), "guides/dark-mode.mdx": () => import("../content/docs/guides/dark-mode.mdx?collection=docs"), "guides/theming.mdx": () => import("../content/docs/guides/theming.mdx?collection=docs"), "getting-started/cli.mdx": () => import("../content/docs/getting-started/cli.mdx?collection=docs"), "getting-started/installation.mdx": () => import("../content/docs/getting-started/installation.mdx?collection=docs"), "getting-started/introduction.mdx": () => import("../content/docs/getting-started/introduction.mdx?collection=docs"), "templates/dashboard.mdx": () => import("../content/docs/templates/dashboard.mdx?collection=docs"), "templates/saas.mdx": () => import("../content/docs/templates/saas.mdx?collection=docs"), }),
};
export default browserCollections;