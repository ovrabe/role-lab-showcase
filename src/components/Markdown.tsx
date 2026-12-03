import { createElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders model output and Markdown materials as React elements. No raw HTML
// is ever inserted into the page, so text from the model cannot inject markup.
//
// headingLevel: the level that a "#" heading in the text should have for assistive technology,
// so a heading in a material or in the model's answer does not become a second <h1> or jump
// over the page's own levels. The look stays: only aria-level changes, not the element.
export function Markdown({ text, headingLevel }: { text: string; headingLevel?: number }) {
  const headings = headingLevel
    ? Object.fromEntries(
        [1, 2, 3, 4, 5, 6].map((tag) => [
          `h${tag}`,
          ({ children }: { children?: ReactNode }) => createElement(`h${tag}`, { "aria-level": Math.min(6, headingLevel + tag - 1) }, children),
        ]),
      )
    : {};
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          ...headings,
          // Wide tables scroll inside their own box instead of widening the chat.
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
          // Links from the model could point anywhere; show them as plain text.
          a: ({ children }) => <span className="underline">{children}</span>,
          img: () => null,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
