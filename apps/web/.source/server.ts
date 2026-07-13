// @ts-nocheck
import * as __fd_glob_10 from "../content/docs/templates/saas.mdx?collection=docs"
import * as __fd_glob_9 from "../content/docs/templates/dashboard.mdx?collection=docs"
import * as __fd_glob_8 from "../content/docs/getting-started/introduction.mdx?collection=docs"
import * as __fd_glob_7 from "../content/docs/getting-started/installation.mdx?collection=docs"
import * as __fd_glob_6 from "../content/docs/getting-started/cli.mdx?collection=docs"
import * as __fd_glob_5 from "../content/docs/guides/theming.mdx?collection=docs"
import * as __fd_glob_4 from "../content/docs/guides/dark-mode.mdx?collection=docs"
import * as __fd_glob_3 from "../content/docs/guides/animations.mdx?collection=docs"
import * as __fd_glob_2 from "../content/docs/components/input.mdx?collection=docs"
import * as __fd_glob_1 from "../content/docs/components/card.mdx?collection=docs"
import * as __fd_glob_0 from "../content/docs/components/button.mdx?collection=docs"
import { server } from 'fumadocs-mdx/runtime/server';
import type * as Config from '../source.config';

const create = server<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>({"doc":{"passthroughs":["extractedReferences"]}});

export const docs = await create.docs("docs", "content/docs", {}, {"components/button.mdx": __fd_glob_0, "components/card.mdx": __fd_glob_1, "components/input.mdx": __fd_glob_2, "guides/animations.mdx": __fd_glob_3, "guides/dark-mode.mdx": __fd_glob_4, "guides/theming.mdx": __fd_glob_5, "getting-started/cli.mdx": __fd_glob_6, "getting-started/installation.mdx": __fd_glob_7, "getting-started/introduction.mdx": __fd_glob_8, "templates/dashboard.mdx": __fd_glob_9, "templates/saas.mdx": __fd_glob_10, });