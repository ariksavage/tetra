/**
 * Checks Tetra's SCSS: named colors and sizes, and the order of properties.
 *
 * From the shared harness (https://github.com/ariksavage/harness). Tetra has no packages of its own,
 * so an app that has Stylelint runs it: see "Checks" in the README. Everything only warns.
 *
 * @author   Arik Savage
 * @since    2026-12-30
 * @modified 2026-12-30 by Arik Savage
 */
import { readFileSync } from "node:fs";
import propertyOrder from "./stylelint-property-order.mjs";

/** The styles of single components. */
const componentFiles = ["**/*.component.scss", "**/*.page.scss"];

/** One file per kind of element. Its variants are grouped inside the element: button { &.icon { } }. */
const elementFiles = ["styles/*.scss"];

/** Raw colors belong here and nowhere else: the theme gives each CSS variable its default. */
const colorFiles = ["styles/_theme.scss"];

/** The files that set CSS variables for every app, from Tetra's root. */
const variableFiles = ["styles/_theme.scss"];

/** CSS variables set from code, such as in a style attribute. */
const variablesFromCode = [];

// Uppercase hex colors are easier to read. The standard rules check their length but not their case.
const lowercaseHex = "/#(?=[0-9a-fA-F]*[a-f])[0-9a-fA-F]{3,8}\\b/";

// $color--ivory names a color. Components read what it is used for, such as --color-card.
const colorName = "/\\$color--/";
// A transition of "all" also animates whatever is added later.
const unwantedValues = { "/^transition(-property)?$/": ["/\\ball\\b/"], "/^border(-(top|right|bottom|left))?$/": ["none"] };

const valueMessage = (property, value) =>
  property.startsWith("transition") ? `Name the properties to transition, not "all": "${value}"` :
  property.startsWith("border") && value === "none" ? `Write "${property}: 0", not "none"` :
  value.includes("$color--") ? `Use a variable for what the color is for, not its name: "${value}"` :
  value.includes("#") ? `Write hex colors in uppercase: "${value}"` : `Take the ${property} from a named value, not "${value}"`;

// The browser ignores a color whose variable does not exist, and says nothing.
// The add-on cannot read SCSS files, so this collects the names for it.
const namesIn = (file) => {
  const scss = readFileSync(new URL(file, import.meta.url), "utf8");
  return [...scss.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(([, name]) => name);
};
const siteVariables = [...variableFiles.flatMap(namesIn), ...variablesFromCode].map((name) => [name, "set"]);

export default {
  extends: ["stylelint-config-standard-scss"],
  plugins: ["stylelint-order", "stylelint-value-no-unknown-custom-properties"],
  // Broken rules are reported, not blocked.
  defaultSeverity: "warning",
  ignoreFiles: ["**/node_modules/**", "public/**"],
  rules: {
    "order/properties-order": propertyOrder,
    // Variables and mixins first, so that a rule's own properties win over a mixin's.
    "order/order": [
      { type: "at-rule", name: "extend" },
      "dollar-variables",
      "custom-properties",
      { type: "at-rule", name: "include", hasBlock: false },
      "declarations",
      "rules",
    ],
    "declaration-no-important": true,
    "selector-max-id": 0,
    // <editor> is TinyMCE's own element.
    "selector-type-no-unknown": [true, { ignore: ["custom-elements"], ignoreTypes: ["editor"] }],
    // div.card is tied to one element. input[type="radio"] is fine.
    "selector-no-qualifying-type": [true, { ignore: ["attribute"] }],
    "max-nesting-depth": 4,
    "at-rule-disallowed-list": ["debug"],
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch"],
    // A size in em is relative to the text around it, so only fixed sizes need a name.
    "declaration-property-value-disallowed-list": [
      { "/./": [lowercaseHex, colorName], "/^font(-size)?$/": ["/\\d(px|pt|rem)\\b/"], ...unwantedValues },
      { message: valueMessage },
    ],
    "csstools/value-no-unknown-custom-properties": [
      true,
      { importFrom: [{ "custom-properties": Object.fromEntries(siteVariables) }] },
    ],
    // Kebab-case, plus the double dash of a color's name.
    "scss/dollar-variable-pattern": ["^_?[a-z][a-z0-9]*(--?[a-z0-9]+)*$", { message: "Variable names are kebab-case." }],
  },
  overrides: [
    {
      files: elementFiles,
      rules: {
        "selector-no-qualifying-type": null,
      },
    },
    {
      files: componentFiles,
      rules: {
        // What Angular adds to CSS.
        "selector-pseudo-class-no-unknown": [true, { ignorePseudoClasses: ["host", "host-context"] }],
        "selector-pseudo-element-no-unknown": [true, { ignorePseudoElements: ["ng-deep"] }],
      },
    },
    {
      files: colorFiles,
      rules: {
        "color-no-hex": null,
        "color-named": null,
        "function-disallowed-list": null,
        "declaration-property-value-disallowed-list": [{ "/./": [lowercaseHex] }, { message: valueMessage }],
      },
    },
  ],
};
