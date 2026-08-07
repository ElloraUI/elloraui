/**
 * Live demos used inside docs MDX via `<demos.Group.Name />`.
 * Every component listed here pairs with a page in `content/docs/components`.
 */

import * as buttonDemos from "./button";
import * as formDemos from "./forms";
import * as feedbackDisplayDemos from "./feedback-display";

export const demos = {
  Button: buttonDemos,
  Forms: formDemos,
  FeedbackDisplay: feedbackDisplayDemos,
};

export type DemoGroup = keyof typeof demos;