import type { Heading, Link, List, Paragraph, PhrasingContent, RootContent, Text } from "mdast";

/** A JSX element in MDX, written on its own line (flow) or within text */
type JsxElement = Extract<RootContent, { type: "mdxJsxFlowElement" | "mdxJsxTextElement" }>;

/** A `{...}` expression in MDX, written on its own line (flow) or within text */
type MdxExpression = Extract<RootContent, { type: "mdxFlowExpression" | "mdxTextExpression" }>;

const PHRASING_TYPES = new Set<string>([
  "break",
  "delete",
  "emphasis",
  "footnoteReference",
  "html",
  "image",
  "imageReference",
  "inlineCode",
  "link",
  "linkReference",
  "strong",
  "text",
]);

const text = (value: string): Text => ({ type: "text", value });

const link = (url: string, children: PhrasingContent[] | string): Link => ({
  type: "link",
  url,
  children: typeof children === "string" ? [text(children)] : children,
});

const paragraph = (children: PhrasingContent[]): Paragraph => ({ type: "paragraph", children });

const heading = (depth: Heading["depth"], children: PhrasingContent[] | string): Heading => ({
  type: "heading",
  depth,
  children: typeof children === "string" ? [text(children)] : children,
});

/** A tight bulleted list with one line of phrasing content per item. */
const list = (items: PhrasingContent[][]): List => ({
  type: "list",
  ordered: false,
  spread: false,
  children: items.map((children) => ({
    type: "listItem",
    spread: false,
    children: [paragraph(children)],
  })),
});

const isPhrasing = (node: RootContent): node is PhrasingContent => PHRASING_TYPES.has(node.type);

/** Flattens content into phrasing content, unwrapping paragraphs, e.g. for a heading's children. */
const toPhrasing = (nodes: RootContent[]): PhrasingContent[] =>
  nodes.flatMap((node) =>
    node.type === "paragraph" ? node.children : isPhrasing(node) ? [node] : [],
  );

/** Whether a paragraph has nothing left in it but whitespace. */
const isEmptyParagraph = (node: RootContent): boolean =>
  node.type === "paragraph" &&
  node.children.every((child) => child.type === "text" && !child.value.trim());

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Evaluates an estree node made only of literals (strings, numbers, booleans and arrays of them). */
const evaluateLiteral = (node: unknown): unknown => {
  if (!isRecord(node)) return undefined;
  if (node.type === "Literal") return node.value;
  if (node.type === "ArrayExpression" && Array.isArray(node.elements)) {
    return node.elements.map(evaluateLiteral);
  }
  return undefined;
};

/**
 * Evaluates the estree program of an MDX expression: `{ empty: true }` for a comment like `{/* … *\/}`, the value of
 * a literal like `{"Previously"}`, or `undefined` for anything else.
 */
const evaluateProgram = (program: unknown): { empty: true } | { value: unknown } | undefined => {
  if (!isRecord(program) || !Array.isArray(program.body)) return undefined;
  if (program.body.length === 0) return { empty: true };

  const [statement] = program.body;
  if (
    program.body.length === 1 &&
    isRecord(statement) &&
    statement.type === "ExpressionStatement"
  ) {
    const value = evaluateLiteral(statement.expression);
    return value === undefined ? undefined : { value };
  }

  return undefined;
};

/** Reads a JSX attribute: its string, the value of a literal expression like `{["a", "b"]}`, or `true` if bare. */
const getAttribute = (element: JsxElement, name: string): unknown => {
  for (const attribute of element.attributes) {
    if (attribute.type !== "mdxJsxAttribute" || attribute.name !== name) continue;
    if (attribute.value === null || attribute.value === undefined) return true;
    if (typeof attribute.value === "string") return attribute.value;

    const result = evaluateProgram(attribute.value.data?.estree);
    return result && "value" in result ? result.value : undefined;
  }

  return undefined;
};

const getStringAttribute = (element: JsxElement, name: string): string | undefined => {
  const value = getAttribute(element, name);
  return typeof value === "string" ? value : undefined;
};

const requireStringAttribute = (element: JsxElement, name: string): string => {
  const value = getStringAttribute(element, name);
  if (value === undefined) {
    throw new Error(`<${element.name}> needs a string "${name}" attribute`);
  }
  return value;
};

export type { JsxElement, MdxExpression };
export {
  evaluateProgram,
  getAttribute,
  getStringAttribute,
  heading,
  isEmptyParagraph,
  link,
  list,
  paragraph,
  requireStringAttribute,
  text,
  toPhrasing,
};
