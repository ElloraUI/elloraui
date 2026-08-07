/**
 * ElloraUI — design system foundation.
 *
 * Tokens + typography live in `styles/index.css` (import
 * `@elloraui/ui/styles.css` after Tailwind). `primitives` are the raw layout
 * and typographic atoms; `components` are the production-ready controls.
 */

export * from "./lib";

/* --- Primitives ---------------------------------------------------------- */

export * from "./primitives/container";
export * from "./primitives/flex";
export * from "./primitives/heading";
export * from "./primitives/icon-wrapper";
export * from "./primitives/stack";
export * from "./primitives/surface";
export * from "./primitives/text";

/* --- Components ---------------------------------------------------------- */

export * from "./components/alert";
export * from "./components/avatar";
export * from "./components/badge";
export * from "./components/button";
export * from "./components/button-group";
export * from "./components/card";
export * from "./components/checkbox";
export * from "./components/icon-button";
export * from "./components/input";
export * from "./components/label";
export * from "./components/progress";
export * from "./components/radio";
export * from "./components/select";
export * from "./components/separator";
export * from "./components/skeleton";
export * from "./components/spinner";
export * from "./components/switch";
export * from "./components/textarea";