import type { ThemeRegistration } from "shiki";

/**
 * ElloraUI monochrome code theme — no color, only value.
 * Token foregrounds are derived from the code surface so a single
 * highlighting family works in both light and dark modes.
 */
export const codeTheme: ThemeRegistration = {
  name: "ellora-code",
  type: "dark",
  colors: {
    background: "transparent",
    foreground: "#e7e7e9",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#7c7c85", fontStyle: "italic" },
    },
    {
      scope: ["keyword", "keyword.control"],
      settings: { foreground: "#ffffff", fontStyle: "bold" },
    },
    {
      scope: ["variable", "variable.other", "variable.parameter"],
      settings: { foreground: "#d4d4d8" },
    },
    {
      scope: ["string", "string.quoted"],
      settings: { foreground: "#ffffff" },
    },
    {
      scope: ["entity.name.tag", "tag"],
      settings: { foreground: "#9a9aa2" },
    },
    {
      scope: ["entity.attribute-name", "attr-name"],
      settings: { foreground: "#c9c9d0" },
    },
    {
      scope: ["punctuation", "punctuation.definition"],
      settings: { foreground: "#6f6f78" },
    },
    {
      scope: ["constant", "constant.numeric", "number"],
      settings: { foreground: "#f4f4f6" },
    },
    {
      scope: ["function", "entity.name.function", "meta.function-call"],
      settings: { foreground: "#e7e7e9" },
    },
    {
      scope: ["tag", "support.class", "support.type"],
      settings: { foreground: "#ffffff", fontStyle: "bold" },
    },
    {
      scope: ["meta.tag.sgml", "meta.delimiter"],
      settings: { foreground: "#6f6f78" },
    },
    {
      scope: ["storage.type", "storage.modifier"],
      settings: { foreground: "#ffffff", fontStyle: "bold" },
    },
    {
      scope: ["markup.bold"],
      settings: { fontStyle: "bold" },
    },
  ],
};