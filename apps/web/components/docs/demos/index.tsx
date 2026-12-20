/**
 * Live demos used inside docs MDX via `<demos.Group.Name />`.
 * Every component listed here pairs with a page in `content/docs/components`.
 */

import * as buttonDemos from "./button";
import * as formDemos from "./forms";
import * as feedbackDisplayDemos from "./feedback-display";
import * as navigationDemos from "./navigation";
import * as navigationNewDemos from "./navigation-new";
import * as actionDemos from "./actions";
import * as overlayDemos from "./overlays";
import * as layoutDemos from "./layout";
import * as tableDemos from "./tables";
import * as cardDemos from "./cards";
import * as heroDemos from "./heroes";
import * as threeDDemos from "./three-d";

export const demos = {
  Button: buttonDemos,
  Cards: cardDemos,
  Forms: formDemos,
  FeedbackDisplay: feedbackDisplayDemos,
  Heroes: heroDemos,
  ThreeD: threeDDemos,
  Navigation: { ...navigationDemos, ...navigationNewDemos },
  Actions: actionDemos,
  Overlays: overlayDemos,
  Layout: layoutDemos,
  Tables: tableDemos,
};

export type DemoGroup = keyof typeof demos;