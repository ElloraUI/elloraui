/**
 * Live demos used inside docs MDX via `<demos.Group.Name />`.
 * Every component listed here pairs with a page in `content/docs/components`.
 */

import * as buttonDemos from "./button";
import * as formDemos from "./forms";
import * as feedbackDisplayDemos from "./feedback-display";
import * as navigationDemos from "./navigation";
import * as overlayDemos from "./overlays";
import * as layoutDemos from "./layout";
import * as tableDemos from "./tables";
import * as cardDemos from "./cards";
import * as heroDemos from "./heroes";

export const demos = {
  Button: buttonDemos,
  Cards: cardDemos,
  Forms: formDemos,
  FeedbackDisplay: feedbackDisplayDemos,
  Heroes: heroDemos,
  Navigation: navigationDemos,
  Overlays: overlayDemos,
  Layout: layoutDemos,
  Tables: tableDemos,
};

export type DemoGroup = keyof typeof demos;