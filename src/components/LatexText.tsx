"use client";

import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";

interface LatexTextProps {
  text: string;
  className?: string;
}

interface Segment {
  type: "text" | "inline" | "block";
  content: string;
}

function parseLatex(text: string): Segment[] {
  if (!text) return [];
  const segments: Segment[] = [];
  const blockParts = text.split("$$");

  blockParts.forEach((part, blockIndex) => {
    if (blockIndex % 2 === 1) {
      segments.push({ type: "block", content: part });
      return;
    }

    const inlineParts = part.split("$");
    inlineParts.forEach((inlinePart, inlineIndex) => {
      if (inlineIndex % 2 === 1) {
        segments.push({ type: "inline", content: inlinePart });
      } else if (inlinePart) {
        segments.push({ type: "text", content: inlinePart });
      }
    });
  });

  return segments;
}

export default function LatexText({ text, className }: LatexTextProps) {
  const segments = parseLatex(text);

  if (segments.length === 0) {
    return null;
  }

  const hasBlock = segments.some((segment) => segment.type === "block");
  const Wrapper: "div" | "span" = hasBlock ? "div" : "span";

  return (
    <Wrapper className={className}>
      {segments.map((segment, index) => {
        if (segment.type === "block") {
          return (
            <div
              key={`${segment.type}-${index}`}
              className="my-3 max-w-full overflow-x-auto"
            >
              <BlockMath
                math={segment.content}
                errorColor="#b42318"
                renderError={(error) => (
                  <span className="text-sm text-red-600">{error.message}</span>
                )}
              />
            </div>
          );
        }

        if (segment.type === "inline") {
          return (
            <InlineMath
              key={`${segment.type}-${index}`}
              math={segment.content}
              errorColor="#b42318"
              renderError={(error) => (
                <span className="text-sm text-red-600">{error.message}</span>
              )}
            />
          );
        }

        return (
          <span key={`${segment.type}-${index}`}>{segment.content}</span>
        );
      })}
    </Wrapper>
  );
}
