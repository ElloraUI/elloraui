import type { ThemeRegistration } from "shiki";

export const lightCodeTheme: ThemeRegistration = {
  name: "ellora-code-light",
  type: "light",
  colors: {
    "editor.background": "#ffffff",
    "editor.foreground": "#1f2328",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#6e7781", fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "keyword.control",
        "storage.type",
        "storage.modifier",
      ],
      settings: { foreground: "#cf222e" },
    },
    {
      scope: ["string", "string.quoted", "markup.inline.raw"],
      settings: { foreground: "#0a3069" },
    },
    {
      scope: ["constant", "constant.numeric", "number", "boolean"],
      settings: { foreground: "#0550ae" },
    },
    {
      scope: ["variable", "variable.other", "variable.parameter"],
      settings: { foreground: "#953800" },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call",
      ],
      settings: { foreground: "#8250df" },
    },
    {
      scope: ["entity.name.tag", "support.class", "support.type"],
      settings: { foreground: "#116329" },
    },
    {
      scope: ["entity.other.attribute-name", "attr-name"],
      settings: { foreground: "#0550ae" },
    },
    {
      scope: ["punctuation", "punctuation.definition", "meta.delimiter"],
      settings: { foreground: "#57606a" },
    },
    {
      scope: ["variable.other.property", "meta.object-literal.key"],
      settings: { foreground: "#1f2328" },
    },
  ],
};

export const darkCodeTheme: ThemeRegistration = {
  name: "ellora-code-dark",
  type: "dark",
  colors: {
    "editor.background": "#0d1117",
    "editor.foreground": "#e6edf3",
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