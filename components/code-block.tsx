import "server-only";
import { codeToTokens, githubDark, githubLight, isSupportedLanguage } from "@pierre/highlights";
import { cacheLife } from "next/cache";
import { isValidElement } from "react";

import { CopyButton } from "@/components/copy-button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

// layout adapted from Jarvis UI's code block (https://ui.jarv.is): line numbers sit in their own gutter, so they stay
// put while long lines scroll sideways under a fade, and the copy button gives its feedback in a tooltip

/**
 * Recursively extracts plain text content from React nodes.
 * Replacement for the `react-to-text` package.
 */
const getTextContent = (node: React.ReactNode): string => {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getTextContent).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }
  return "";
};

type Token = { content: string; style?: Record<string, string> };

// a line of tokens per line of code, or null when Highlights can't highlight it (such as for a language it doesn't know),
// so the block falls back to plain text rather than failing the build
const highlight = async (code: string, lang: string): Promise<Token[][] | null> => {
  "use cache";
  cacheLife("max");

  try {
    // the light theme is applied inline; the dark one rides along as a --hls-dark custom property
    const { tokens } = codeToTokens(code, {
      lang: isSupportedLanguage(lang) ? lang : "text",
      themes: { light: githubLight, dark: githubDark },
    });
    return tokens.map((line) =>
      line.map(({ content, htmlStyle }) => ({ content, style: htmlStyle })),
    );
  } catch (error) {
    console.error(`[code-block] couldn't highlight ${lang}:`, error);
    return null;
  }
};

// Highlights' style keys are CSS property names (font-style, --hls-dark); React wants camelCase for all but custom ones
const toStyle = (style?: Record<string, string>): React.CSSProperties | undefined =>
  style &&
  Object.fromEntries(
    Object.entries(style).map(([key, value]) => [
      key.startsWith("--") ? key : key.replace(/-(\w)/g, (_, char: string) => char.toUpperCase()),
      value,
    ]),
  );

// repeated lines (blank ones especially) still need distinct keys
const lineKeys = (lines: string[]) => {
  const seen = new Map<string, number>();
  return lines.map((line) => {
    const count = seen.get(line) ?? 0;
    seen.set(line, count + 1);
    return `${count}:${line}`;
  });
};

const CodeBlock = async ({
  children,
  className,
  showLineNumbers = false,
  ...rest
}: React.ComponentProps<"pre"> & {
  showLineNumbers?: boolean;
}) => {
  // Escape hatch for non-code pre blocks
  if (!isValidElement<{ children?: React.ReactNode; className?: string }>(children)) {
    return (
      <pre className={className} {...rest}>
        {children}
      </pre>
    );
  }

  const code = getTextContent(children.props.children).replace(/\r?\n$/, "");
  const lang = children.props.className?.split("language-")[1] ?? "text";
  const text = code.split(/\r?\n/);
  const tokens = await highlight(code, lang);
  const keys = lineKeys(text);

  return (
    <div
      data-slot="code-block"
      data-language={lang}
      className={cn(
        "group/code-block not-prose relative isolate flex rounded-md bg-code font-mono text-xs leading-[calc(22/12)] tracking-normal text-code-foreground",
        // Jarvis UI's frame hairline: a half-pixel inset shadow on a layer above the code, so scrolled content
        // never covers it
        "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:shadow-[inset_0_0_0_0.5px_var(--border-muted)] after:content-[''] forced-colors:outline-1 forced-colors:-outline-offset-1",
        className,
      )}
    >
      {showLineNumbers && (
        <div
          aria-hidden="true"
          data-slot="code-block-gutter"
          className="shrink-0 py-3.5 pr-3 pl-4 text-right text-code-number tabular-nums select-none"
        >
          {keys.map((key, index) => (
            <div key={key} className={cn("min-h-lh", text.length < 100 ? "w-[2ch]" : "w-[3ch]")}>
              {index + 1}
            </div>
          ))}
        </div>
      )}
      <ScrollArea
        label="Code"
        className="min-w-0 flex-1 rounded-[inherit] [--scroll-fade-size:1rem]"
      >
        <pre
          translate="no"
          className="w-fit min-w-full py-3.5 [tab-size:2] dark:[&_[style]]:text-(--hls-dark)!"
        >
          <code className="block">
            {text.map((line, index) => {
              const lineTokens = tokens?.[index];
              return (
                <span
                  key={keys[index]}
                  className={cn(
                    "block min-h-lh pr-4",
                    showLineNumbers ? "pl-3" : "pl-4",
                    // room for the copy button at the end of the first line, so it never covers code for good
                    "first:pr-12",
                  )}
                >
                  {line === ""
                    ? "\n"
                    : lineTokens && lineTokens.map((token) => token.content).join("") === line
                      ? lineTokens.map((token, tokenIndex) => (
                          <span key={tokenIndex} style={toStyle(token.style)}>
                            {token.content}
                          </span>
                        ))
                      : line}
                </span>
              );
            })}
          </code>
        </pre>
      </ScrollArea>
      <CopyButton
        value={code}
        aria-label="Copy code"
        analyticsEvent={{ name: "Copy Code", properties: { language: lang } }}
        // shows on hover, on keyboard focus, while it's reporting a copy, and always on touch screens, where there's
        // no hover to reveal it
        className="absolute top-2 right-2 z-20 text-muted-foreground opacity-0 transition-[opacity,background-image] duration-150 not-data-[status=idle]:opacity-100 group-hover/code-block:opacity-100 hover:text-foreground focus-visible:opacity-100 pointer-coarse:opacity-100"
      />
    </div>
  );
};

export { CodeBlock };
