import { useMemo } from "react";
import { cn } from "@/lib/utils";

const SAFE_LINK = /^(https?:\/\/|mailto:)/i;

const safeHref = (value) => {
  if (!value) return null;
  const href = value.trim();
  return SAFE_LINK.test(href) ? href : null;
};

const splitTrailingPunctuation = (value) => {
  const match = /[.,;:!?]+$/.exec(value);
  if (!match) return [value, ""];
  return [value.slice(0, -match[0].length), match[0]];
};

function renderInline(text, keyPrefix = "inline") {
  if (text === null || text === undefined || text === "") return null;
  const source = String(text);
  const pattern =
    /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`|\[[^\]\n]+\]\([^)]+\)|https?:\/\/[^\s<]+)/g;
  const nodes = [];
  let lastIndex = 0;
  let match;
  let index = 0;

  while ((match = pattern.exec(source)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(source.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${index}`;
    index += 1;

    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-bold text-[#0B2545]">
          {renderInline(token.slice(2, -2), `${key}-strong`)}
        </strong>
      );
    } else if (token.startsWith("__") && token.endsWith("__")) {
      nodes.push(
        <strong key={key} className="font-bold text-[#0B2545]">
          {renderInline(token.slice(2, -2), `${key}-strong`)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-[#0B2545]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      const label = link ? link[1] : token;
      const href = link ? safeHref(link[2]) : null;
      if (href) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-[#00A86B] underline decoration-[#00A86B]/40 underline-offset-2 transition-colors hover:text-[#008F5A] break-words"
          >
            {renderInline(label, `${key}-link`)}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("*") || token.startsWith("_")) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), `${key}-em`)}
        </em>
      );
    } else {
      const [url, trailing] = splitTrailingPunctuation(token);
      const href = safeHref(url);
      if (href) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-[#00A86B] underline decoration-[#00A86B]/40 underline-offset-2 transition-colors hover:text-[#008F5A] break-all"
          >
            {url}
          </a>
        );
        if (trailing) nodes.push(trailing);
      } else {
        nodes.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex));
  }

  return nodes;
}

const isBlockStarter = (line) => {
  const value = line.trim();
  return (
    value.startsWith("```") ||
    /^#{1,6}\s+/.test(value) ||
    /^[-*+]\s+/.test(value) ||
    /^\d+[.)]\s+/.test(value) ||
    /^>\s?/.test(value) ||
    /^---+$/.test(value)
  );
};

function parseBlocks(content) {
  const lines = String(content ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let cursor = 0;
  let key = 0;

  while (cursor < lines.length) {
    const line = lines[cursor];

    if (!line.trim()) {
      cursor += 1;
      continue;
    }

    if (line.trim().startsWith("```")) {
      const language = line.trim().slice(3).trim();
      const codeLines = [];
      cursor += 1;
      while (cursor < lines.length && !lines[cursor].trim().startsWith("```")) {
        codeLines.push(lines[cursor]);
        cursor += 1;
      }
      if (cursor < lines.length) cursor += 1;
      blocks.push(
        <div key={`code-${key}`} className="my-2 overflow-hidden rounded-xl border border-white/10 bg-[#0B2545] shadow-sm">
          {language && (
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-300">
                {language}
              </span>
              <span className="text-[9px] font-semibold text-slate-400">code</span>
            </div>
          )}
          <pre className="overflow-x-auto p-3 text-[11.5px] leading-relaxed text-slate-100">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      key += 1;
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line.trim());
    if (heading) {
      const level = Math.min(heading[1].length, 3);
      const Tag = `h${level}`;
      const sizeClass =
        level === 1 ? "text-base sm:text-[17px]" : level === 2 ? "text-[14.5px] sm:text-[15.5px]" : "text-[13.5px]";
      blocks.push(
        <Tag
          key={`heading-${key}`}
          className={cn(
            "font-display mb-1.5 mt-3 font-bold tracking-tight text-[#0B2545] first:mt-0",
            sizeClass
          )}
        >
          {renderInline(heading[2], `heading-${key}`)}
        </Tag>
      );
      key += 1;
      cursor += 1;
      continue;
    }

    if (/^[-*+]\s+/.test(line.trim())) {
      const items = [];
      while (cursor < lines.length && /^[-*+]\s+/.test(lines[cursor].trim())) {
        items.push(lines[cursor].trim().replace(/^[-*+]\s+/, ""));
        cursor += 1;
      }
      blocks.push(
        <ul key={`list-${key}`} className="my-2 list-disc space-y-1 pl-5 marker:text-[#00A86B]">
          {items.map((item, itemIndex) => (
            <li key={`list-${key}-${itemIndex}`} className="pl-0.5 whitespace-pre-line">
              {renderInline(item, `list-${key}-${itemIndex}`)}
            </li>
          ))}
        </ul>
      );
      key += 1;
      continue;
    }

    if (/^\d+[.)]\s+/.test(line.trim())) {
      const items = [];
      while (cursor < lines.length && /^\d+[.)]\s+/.test(lines[cursor].trim())) {
        items.push(lines[cursor].trim().replace(/^\d+[.)]\s+/, ""));
        cursor += 1;
      }
      blocks.push(
        <ol key={`ordered-${key}`} className="my-2 list-decimal space-y-1 pl-5 marker:font-semibold marker:text-[#00A86B]">
          {items.map((item, itemIndex) => (
            <li key={`ordered-${key}-${itemIndex}`} className="pl-0.5 whitespace-pre-line">
              {renderInline(item, `ordered-${key}-${itemIndex}`)}
            </li>
          ))}
        </ol>
      );
      key += 1;
      continue;
    }

    if (/^>\s?/.test(line.trim())) {
      const quoteLines = [];
      while (cursor < lines.length && /^>\s?/.test(lines[cursor].trim())) {
        quoteLines.push(lines[cursor].trim().replace(/^>\s?/, ""));
        cursor += 1;
      }
      blocks.push(
        <blockquote
          key={`quote-${key}`}
          className="my-2 border-l-2 border-[#00A86B] bg-emerald-50/50 py-1.5 pl-3 pr-2 text-[13px] italic text-slate-600"
        >
          {renderInline(quoteLines.join("\n"), `quote-${key}`)}
        </blockquote>
      );
      key += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={`divider-${key}`} className="my-3 border-slate-200" />);
      key += 1;
      cursor += 1;
      continue;
    }

    const paragraphLines = [];
    while (cursor < lines.length && lines[cursor].trim() && !isBlockStarter(lines[cursor])) {
      paragraphLines.push(lines[cursor].trim());
      cursor += 1;
    }

    if (paragraphLines.length) {
      blocks.push(
        <p key={`paragraph-${key}`} className="mb-2 whitespace-pre-line last:mb-0">
          {renderInline(paragraphLines.join("\n"), `paragraph-${key}`)}
        </p>
      );
      key += 1;
    } else {
      cursor += 1;
    }
  }

  return blocks;
}

export default function MarkdownMessage({ content, className }) {
  const blocks = useMemo(() => parseBlocks(content), [content]);

  return (
    <div className={cn("fp-chat-markdown text-[13.5px] leading-relaxed text-[#1E293B]", className)}>
      {blocks}
    </div>
  );
}
