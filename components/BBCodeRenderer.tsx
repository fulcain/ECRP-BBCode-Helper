"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useMemo } from "react";

// ─── Parser ─────────────────────────────────────────────────────────────────

export type BbNode =
  | { type: "text"; text: string }
  | { type: "tag"; name: string; value?: string; children: BbNode[] };

const SELF_CLOSING = new Set(["hr"]);
const TAG_RE = /\[(\/?)([a-zA-Z*]+)(?:=([^\]]*))?\]/g;

/** Tolerant parser: unmatched closes are ignored and open tags auto-close. */
export function parseBBCode(input: string): BbNode[] {
  const root: BbNode[] = [];
  const stack: { name: string; children: BbNode[] }[] = [{ name: "#root", children: root }];

  const top = () => stack[stack.length - 1];

  const addText = (text: string) => {
    if (text) top().children.push({ type: "text", text });
  };

  const open = (name: string, value?: string) => {
    const children: BbNode[] = [];
    top().children.push({ type: "tag", name, value, children });
    if (!SELF_CLOSING.has(name)) stack.push({ name, children });
  };

  const close = (name: string) => {
    for (let i = stack.length - 1; i >= 1; i--) {
      if (stack[i].name === name) {
        stack.length = i;
        return;
      }
    }
  };

  let last = 0;
  let match: RegExpExecArray | null;
  TAG_RE.lastIndex = 0;

  while ((match = TAG_RE.exec(input))) {
    addText(input.slice(last, match.index));
    last = TAG_RE.lastIndex;

    const isClosing = match[1] === "/";
    const name = match[2].toLowerCase();
    const value = match[3];

    if (name === "*") {
      // A new list item closes the previous one.
      if (top().name === "li") stack.pop();
      if (stack.some((entry) => entry.name === "list")) open("li");
      continue;
    }

    if (isClosing) {
      close(name);
      continue;
    }

    open(name, value);
  }

  addText(input.slice(last));
  return root;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

const FONT_STACK =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const PHPBB_SIZE: Record<number, number> = { 1: 0.75, 2: 0.9, 3: 1, 4: 1.2, 5: 1.45, 6: 1.75, 7: 2.1 };

const LIGHT_NAMES = new Set([
  "white",
  "yellow",
  "lightyellow",
  "ivory",
  "snow",
  "beige",
  "wheat",
  "khaki",
  "gold",
  "lightgray",
  "lightgrey",
  "gainsboro",
  "linen",
  "mistyrose",
]);

const COLOR_RE =
  /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]+|rgba?\([0-9.,\s%]+\)|hsla?\([0-9.,\s%]+\))$/;

function safeColor(value: string | undefined, fallback = "inherit"): string {
  if (!value) return fallback;
  const color = value.trim();
  if (color.toLowerCase() === "transparent") return "transparent";
  return COLOR_RE.test(color) ? color : fallback;
}

function isLightColor(color: string): boolean {
  const value = color.trim().toLowerCase();
  if (value === "transparent") return false;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3) digits = digits.split("").map((c) => c + c).join("");
    const r = parseInt(digits.slice(0, 2), 16);
    const g = parseInt(digits.slice(2, 4), 16);
    const b = parseInt(digits.slice(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b > 160;
  }
  return LIGHT_NAMES.has(value);
}

function sizeToCss(value?: string): string | undefined {
  if (!value) return undefined;
  const raw = value.trim().toLowerCase();
  const keywords: Record<string, string> = {
    tiny: "0.7em",
    small: "0.85em",
    normal: "1em",
    large: "1.3em",
    huge: "1.8em",
  };
  if (keywords[raw]) return keywords[raw];
  const n = parseFloat(raw);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const em = n <= 7 ? PHPBB_SIZE[n] ?? 1 : n / 100;
  return `${Math.min(Math.max(em, 0.5), 4)}em`;
}

function safeUrl(raw: string): string {
  const url = raw.trim();
  if (/^(https?:|mailto:)/i.test(url)) return url;
  if (url.startsWith("#") || url.startsWith("/")) return url;
  return "#";
}

function plainText(nodes: BbNode[]): string {
  return nodes
    .map((node) => (node.type === "text" ? node.text : plainText(node.children)))
    .join("")
    .trim();
}

function slugify(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "anchor";
}

interface Department {
  /** Background of the subtitle bar */
  subtitle: string;
  /** Background of the thin footer bar */
  footer: string;
  /** Outline colour around the subtitle bar */
  border: string;
  /** DOC uses a pill shape; the others use small rounded corners */
  pill?: boolean;
}

// Colours sampled from the ECRP forum reference image.
const DEPARTMENTS: Record<string, Department> = {
  lsems: {
    subtitle: "linear-gradient(90deg, #6e1211, #a81a1a)",
    footer: "linear-gradient(90deg, #6e1211, #a81a1a)",
    border: "#1a0202",
  },
  lspd: {
    subtitle: "#1e5d9a",
    footer: "linear-gradient(90deg, #10365b, #1a5f9f)",
    border: "#05121f",
  },
  lssd: {
    subtitle: "#d8b52f",
    footer: "linear-gradient(90deg, #b09525, #e9c333)",
    border: "#2b2104",
  },
  sasg: {
    subtitle: "#0077ba",
    footer: "#0077ba",
    border: "#021a2b",
  },
  doc: {
    subtitle: "linear-gradient(90deg, #05583b, #087f53)",
    footer: "linear-gradient(90deg, #043c27, #066139)",
    border: "#00140c",
    pill: true,
  },
};

const DEPT_RE = /^(lsems|lspd|lssd|sasg|doc)(subtitle|footer)$/;

// ─── Renderer ───────────────────────────────────────────────────────────────

function isDepartmentNode(node: BbNode | undefined): boolean {
  return node?.type === "tag" && DEPT_RE.test(node.name);
}

function renderChildren(nodes: BbNode[]): React.ReactNode[] {
  return nodes.map((node, index) => {
    // Drop the source newline between two department bars so they sit close,
    // like the forum does.
    if (
      node.type === "text" &&
      node.text.trim() === "" &&
      isDepartmentNode(nodes[index - 1]) &&
      isDepartmentNode(nodes[index + 1])
    ) {
      return null;
    }
    return renderNode(node, index);
  });
}

// A list item starts right after [*], so its text begins with the source newline.
function renderListItem(children: BbNode[]): React.ReactNode[] {
  const trimmed = children.map((child, index) => {
    if (child.type !== "text") return child;
    let text = child.text;
    if (index === 0) text = text.replace(/^\s*\n/, "");
    if (index === children.length - 1) text = text.replace(/\n\s*$/, "");
    return { type: "text" as const, text };
  });
  return renderChildren(trimmed);
}

function renderDepartment(
  key: number,
  dept: Department,
  kind: "subtitle" | "footer",
  children: React.ReactNode[]
): React.ReactNode {
  const hasText = children.some((child) => typeof child !== "string" || child.trim() !== "");
  const textStyle: React.CSSProperties = {
    color: "#ffffff",
    textShadow: "0 1px 2px rgba(0,0,0,0.55)",
    whiteSpace: "pre-wrap",
  };

  if (kind === "subtitle") {
    return (
      <div
        key={key}
        style={{
          margin: "6px 0",
          display: "flex",
          alignItems: "center",
          minHeight: 24,
          padding: "2px 10px",
          borderRadius: dept.pill ? 14 : 4,
          border: `2px solid ${dept.border}`,
          background: dept.subtitle,
          fontSize: 15,
          fontWeight: 700,
          lineHeight: "20px",
          overflow: "hidden",
          ...textStyle,
        }}
      >
        {hasText ? children : null}
      </div>
    );
  }

  return (
    <div
      key={key}
      style={{
        margin: "6px 0",
        display: "flex",
        alignItems: "center",
        minHeight: 16,
        padding: "1px 10px",
        borderRadius: 3,
        background: dept.footer,
        fontSize: 11,
        fontWeight: 600,
        lineHeight: "14px",
        overflow: "hidden",
        ...textStyle,
      }}
    >
      {hasText ? children : null}
    </div>
  );
}

function renderNode(node: BbNode, key: number): React.ReactNode {
  if (node.type === "text") return node.text;

  const kids = renderChildren(node.children);

  switch (node.name) {
    case "b":
    case "strong":
      return <strong key={key} style={{ fontWeight: 700 }}>{kids}</strong>;
    case "i":
    case "em":
      return <em key={key}>{kids}</em>;
    case "u":
      return <span key={key} style={{ textDecoration: "underline" }}>{kids}</span>;
    case "s":
    case "strike":
      return <del key={key} style={{ opacity: 0.8 }}>{kids}</del>;
    case "size":
      return <span key={key} style={{ fontSize: sizeToCss(node.value) }}>{kids}</span>;
    case "color":
      return <span key={key} style={{ color: safeColor(node.value) }}>{kids}</span>;
    case "highlight":
      return (
        <mark
          key={key}
          style={{
            backgroundColor: safeColor(node.value, "yellow"),
            color: "#111114",
            padding: "0 3px",
            borderRadius: 3,
          }}
        >
          {kids}
        </mark>
      );
    case "shadow":
      return (
        <span key={key} style={{ textShadow: `0 2px 6px ${safeColor(node.value, "rgba(0,0,0,0.85)")}` }}>
          {kids}
        </span>
      );
    case "img": {
      const src = (node.value || plainText(node.children)).trim();
      if (!src) return null;
      return (
        <img
          key={key}
          src={safeUrl(src)}
          alt=""
          style={{ maxWidth: "100%", borderRadius: 8, display: "inline-block", verticalAlign: "top", margin: "4px 0" }}
        />
      );
    }
    case "fimg":
    case "fpimg": {
      const src = plainText(node.children);
      if (!src) return null;
      const [rawWidth, rawHeight] = (node.value || "").split(",");
      const unit = node.name === "fimg" ? "px" : "%";
      const width = parseFloat(rawWidth);
      const height = parseFloat(rawHeight);
      return (
        <img
          key={key}
          src={safeUrl(src)}
          alt=""
          style={{
            width: Number.isFinite(width) ? `${width}${unit}` : undefined,
            height: Number.isFinite(height) ? `${height}${unit}` : undefined,
            maxWidth: "100%",
            borderRadius: 8,
            objectFit: "cover",
            margin: "4px 0",
          }}
        />
      );
    }
    case "divbox": {
      const bg = safeColor(node.value, "#27272a");
      const light = isLightColor(bg);
      return (
        <div
          key={key}
          style={{
            backgroundColor: bg,
            color: light ? "#18181b" : "#e4e4e7",
            border: `1px solid ${light ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.08)"}`,
            borderRadius: 10,
            padding: "14px 16px",
            margin: "10px 0",
          }}
        >
          {kids}
        </div>
      );
    }
    case "spoil":
    case "spoiler":
      return (
        <details
          key={key}
          style={{
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: 10,
            background: "rgba(255,255,255,0.02)",
            padding: "8px 12px",
            margin: "10px 0",
          }}
        >
          <summary style={{ cursor: "pointer", color: "#a1a1aa", fontWeight: 600, fontSize: 13 }}>
            {node.name === "spoiler" && node.value ? node.value : "Spoiler"}
          </summary>
          <div style={{ marginTop: 8 }}>{kids}</div>
        </details>
      );
    case "hr":
      return (
        <hr
          key={key}
          style={{
            border: 0,
            height: 1,
            margin: "14px 0",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)",
          }}
        />
      );
    case "center":
    case "right":
    case "left":
    case "justify":
      return <div key={key} style={{ textAlign: node.name }}>{kids}</div>;
    case "float": {
      const direction = (node.value || "left").trim().toLowerCase() === "right" ? "right" : "left";
      return (
        <div
          key={key}
          style={{
            float: direction,
            maxWidth: "60%",
            margin: direction === "right" ? "0 0 8px 14px" : "0 14px 8px 0",
          }}
        >
          {kids}
        </div>
      );
    }
    case "list": {
      const marker = (node.value || "").trim().toLowerCase();
      const items = node.children.filter(
        (child): child is Extract<BbNode, { type: "tag" }> => child.type === "tag" && child.name === "li"
      );
      const content = items.length
        ? items.map((item, index) => (
            <li key={index} style={{ margin: "2px 0", whiteSpace: "normal" }}>
              {renderListItem(item.children)}
            </li>
          ))
        : kids;
      const listStyleType =
        marker === "none" ? "none" : marker === "a" ? "lower-alpha" : marker === "1" ? "decimal" : "disc";
      const Tag = marker === "1" || marker === "a" ? "ol" : "ul";
      return React.createElement(
        Tag,
        {
          key,
          style: {
            listStyleType,
            paddingLeft: marker === "none" ? 10 : 24,
            margin: "6px 0",
          },
        },
        content
      );
    }
    case "li":
      return <li key={key} style={{ margin: "2px 0" }}>{kids}</li>;
    case "url": {
      const target = (node.value ?? plainText(node.children)).trim();
      return (
        <a
          key={key}
          href={safeUrl(target)}
          target="_blank"
          rel="noopener noreferrer nofollow"
          style={{ color: "#60a5fa", textDecoration: "underline", textUnderlineOffset: 2 }}
        >
          {node.children.length ? kids : target}
        </a>
      );
    }
    case "goto": {
      const anchor = slugify(node.value || plainText(node.children));
      return (
        <a key={key} href={`#${anchor}`} style={{ color: "#7dd3fc", textDecoration: "underline", textUnderlineOffset: 2 }}>
          {kids.length ? kids : node.value}
        </a>
      );
    }
    case "anchor": {
      // phpBB anchors are link targets only; the label must not show.
      const anchor = slugify(node.value || plainText(node.children));
      return <span key={key} id={anchor} />;
    }
    case "code":
      return (
        <div key={key} style={{ margin: "10px 0", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)", background: "#0b0b0f", overflow: "auto" }}>
          <div style={{ padding: "4px 10px", borderBottom: "1px solid rgba(255,255,255,0.06)", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "#52525b" }}>
            Code
          </div>
          <pre style={{ margin: 0, padding: "10px 12px", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            <code style={{ fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: "0.85em", color: "#a5b4fc" }}>{kids}</code>
          </pre>
        </div>
      );
    case "c":
      return (
        <span
          key={key}
          title="BBCode comment"
          style={{ color: "#71717a", fontStyle: "italic", fontSize: "0.9em", borderBottom: "1px dashed rgba(113,113,122,0.5)" }}
        >
          {kids.length ? kids : " comment "}
        </span>
      );
    case "ol":
      return <div key={key} style={{ height: "1.15em" }} />;
    default: {
      const deptMatch = DEPT_RE.exec(node.name);
      if (deptMatch) {
        const dept = DEPARTMENTS[deptMatch[1]];
        return renderDepartment(key, dept, deptMatch[2] as "subtitle" | "footer", kids);
      }
      return <React.Fragment key={key}>{kids}</React.Fragment>;
    }
  }
}

// ─── Public component ───────────────────────────────────────────────────────

export default function BBCodeRenderer({
  text,
  emptyText = "Nothing to preview yet.",
}: {
  text: string;
  emptyText?: string;
}) {
  const nodes = useMemo(() => parseBBCode(text), [text]);

  if (!text.trim()) {
    return <div style={{ color: "#52525b", fontSize: 13, fontStyle: "italic" }}>{emptyText}</div>;
  }

  return (
    <div
      style={{
        fontFamily: FONT_STACK,
        fontSize: 15,
        lineHeight: 1.65,
        color: "#d4d4d8",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        overflowWrap: "anywhere",
      }}
    >
      {renderChildren(nodes)}
    </div>
  );
}
