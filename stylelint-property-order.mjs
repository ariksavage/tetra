/**
 * The order of properties inside a rule, for stylelint-order.
 *
 * The groups are those of Arik's scss-lint file (2021). Inside a group, a shorthand comes first and its
 * parts follow in the shorthand's own order. Sides and corners run clockwise, from the top and the top left.
 *
 * @author   Arik Savage
 * @since    2026-12-30
 * @modified 2026-12-30 by Arik Savage
 */

const sides = ["top", "right", "bottom", "left"];

/**
 * A shorthand, then its parts.
 *
 * @param shorthand  Such as "margin"
 * @param parts      What follows the dash in each part's name
 */
const withParts = (shorthand, parts) => [shorthand, ...parts.map((part) => `${shorthand}-${part}`)];

const line = ["width", "style", "color"];
const axes = ["block", "block-start", "block-end", "inline", "inline-start", "inline-end"];

const groups = {
  display: ["clip", "clip-path", "display", "visibility", "position", "float", "clear", ...withParts("overflow", ["x", "y"]), "appearance"],
  content: [
    "content", "columns", "column-width", "column-count", "column-span", "counter-reset", "counter-increment",
    ...withParts("list-style", ["type", "position", "image"]),
  ],
  positioning: [...withParts("inset", axes), ...sides, "z-index", "vertical-align"],
  flex: [
    ...withParts("flex", ["grow", "shrink", "basis"]), "order", "flex-flow", "flex-direction", "flex-wrap",
    "place-content", "align-content", "justify-content",
    "place-items", "align-items", "justify-items",
    "place-self", "align-self", "justify-self",
  ],
  grid: [
    "gap", "row-gap", "column-gap",
    "grid", ...withParts("grid-template", ["rows", "columns", "areas"]), "grid-auto-flow", "grid-auto-rows", "grid-auto-columns",
    "grid-area", ...withParts("grid-row", ["start", "end"]), ...withParts("grid-column", ["start", "end"]),
  ],
  size: ["aspect-ratio", "min-width", "width", "max-width", "min-height", "height", "max-height", "object-fit", "object-position"],
  spacing: [...withParts("padding", [...sides, ...axes]), ...withParts("margin", [...sides, ...axes])],
  border: [
    "cursor", "opacity", "box-sizing",
    ...withParts("border", line), ...sides.flatMap((side) => withParts(`border-${side}`, line)),
    ...withParts("border", ["radius", "top-left-radius", "top-right-radius", "bottom-right-radius", "bottom-left-radius"]).slice(1),
    "border-image", "border-collapse", "border-spacing",
    ...withParts("outline", [...line, "offset"]),
  ],
  background: [
    ...withParts("background", ["color", "image", "position", "size", "repeat", "attachment", "origin", "clip", "blend-mode"]),
    "mix-blend-mode", "box-shadow",
  ],
  effects: [
    ...withParts("transform", ["origin", "style"]),
    ...withParts("transition", ["property", "duration", "timing-function", "delay"]),
    "perspective", "backface-visibility", "backdrop-filter", "filter",
  ],
  text: [
    "color", ...withParts("font", ["style", "variant", "variant-numeric", "weight", "stretch", "size"]), "line-height", "font-family", "src",
    "text-rendering", "text-transform", "text-align", "text-indent",
    ...withParts("text-decoration", ["line", "style", "color", "thickness"]), "text-underline-offset", "text-shadow",
    "letter-spacing", "word-spacing", "white-space", "text-wrap", "text-overflow", "overflow-wrap", "word-break", "hyphens",
  ],
  animation: withParts("animation", ["name", "duration", "timing-function", "delay", "iteration-count", "direction", "fill-mode", "play-state"]),
  print: ["page-break-before", "page-break-inside", "page-break-after", "break-before", "break-inside", "break-after"],
};

/** Properties missing from the list go last, in alphabetical order. */
export default [
  Object.entries(groups).map(([groupName, properties]) => ({ groupName, properties })),
  { unspecified: "bottomAlphabetical" },
];
