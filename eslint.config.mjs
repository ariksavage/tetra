/**
 * Checks Tetra's Angular templates, in their own files and inside components: accessibility, and no behavior in the markup.
 *
 * From the shared harness (https://github.com/ariksavage/harness). Tetra has no packages of its own,
 * so an app that has ESLint and angular-eslint runs it: see "Checks" in the README. Everything only warns.
 *
 * @author   Arik Savage
 * @since    2026-12-30
 * @modified 2026-12-30 by Arik Savage
 */
import angular from "angular-eslint";
import tseslint from "typescript-eslint";

/** Pages the apps build, and PHP. */
const ignored = ["public/**", "core/**"];

// Broken rules are reported, not blocked.
const asWarnings = (rules) =>
  Object.fromEntries(
    Object.entries(rules).map(([name, setting]) => {
      const [severity, ...options] = [setting].flat();
      return [name, [severity === "off" || severity === 0 ? "off" : "warn", ...options]];
    }),
  );

const accessibility = Object.assign({}, ...angular.configs.templateAccessibility.map((config) => config.rules));

export default [
  { ignores: ignored },
  {
    // Only so that templates written inside components are found.
    files: ["**/*.component.ts", "**/*.page.ts"],
    languageOptions: { parser: tseslint.parser },
    processor: angular.processInlineTemplates,
  },
  {
    files: ["**/*.html"],
    languageOptions: { parser: angular.templateParser },
    plugins: { "@angular-eslint/template": angular.templatePlugin },
    rules: {
      ...asWarnings(accessibility),
      "no-restricted-syntax": [
        "warn",
        {
          // Matches =, += and ??=, but not comparisons such as == or <=.
          selector: "BoundEvent Binary[operation=/^[^=!<>]*=$/]",
          message: "Do not assign inside an event handler in the markup. Call a method.",
        },
        {
          selector: "BoundEvent > ASTWithSource > Chain",
          message: "Move a handler with more than one statement into a method.",
        },
      ],
    },
  },
];
