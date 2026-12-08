import type { ThemeRegistration } from "shiki";

/**
 * Two-tone code theme for the docs. The surface stays dark in both site
 * themes (like Magic UI's code view), so a single colored palette is enough.
 * Palette is a restrained GitHub-dark set rather than a rainbow.
 */
export const codeTheme: ThemeRegistration = {
  name: "ellora-code",
  type: "dark",
  colors: {
    background: "transparent",
    foreground: "#e6edf3",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#8b949e", fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "keyword.control",
        "storage.type",
        "storage.modifier",
      ],
      settings: { foreground: "#ff7b72" },
    },
    {
      scope: ["string", "string.quoted", "markup.inline.raw"],
      settings: { foreground: "#a5d6ff" },
    },
    {
      scope: ["constant", "constant.numeric", "number", "boolean"],
      settings: { foreground: "#79c0ff" },
    },
    {
      scope: ["variable", "variable.other", "variable.parameter"],
      settings: { foreground: "#ffa657" },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call",
      ],
      settings: { foreground: "#d2a8ff" },
    },
    {
      scope: ["entity.name.tag", "support.class", "support.type"],
      settings: { foreground: "#7ee787" },
    },
    {
      scope: ["entity.other.attribute-name", "attr-name"],
      settings: { foreground: "#79c0ff" },
    },
    {
      scope: ["punctuation", "punctuation.definition", "meta.delimiter"],
      settings: { foreground: "#8b949e" },
    },
    {
      scope: ["variable.other.property", "meta.object-literal.key"],
      settings: { foreground: "#e6edf3" },
    },
  ],
};
