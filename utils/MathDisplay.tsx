import React from "react";

interface MathDisplayProps {
  expr: string;
  size?: "sm" | "md" | "lg" | "xl";
  tone?: "ink" | "light";
  className?: string;
}

/**
 * Renders human-readable JEE unicode equations with true stacked fractions,
 * clean subscripts/superscripts, and generous blank-page multi-line spacing.
 */

// Tokenize inline text for subscripts (x_cm, r_0, H_{latt}) and superscripts (x^2, x^{2n})
function renderScripts(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches: _{...} | _word | ^{...} | ^token | standalone unicode superscript/subscript handled natively
  const regex = /_\{([^}]+)\}|_([A-Za-z0-9+\-−]+)|\^\{([^}]+)\}|\^([A-Za-z0-9+\-−]+)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    if (match[1] !== undefined || match[2] !== undefined) {
      nodes.push(
        <sub
          key={`${keyPrefix}-sub-${i++}`}
          className="text-[0.68em] leading-none font-medium align-[-0.22em] ml-[0.04em]"
        >
          {match[1] ?? match[2]}
        </sub>
      );
    } else if (match[3] !== undefined || match[4] !== undefined) {
      nodes.push(
        <sup
          key={`${keyPrefix}-sup-${i++}`}
          className="text-[0.68em] leading-none font-medium align-[0.42em] ml-[0.03em]"
        >
          {match[3] ?? match[4]}
        </sup>
      );
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

// Strip a single pair of outer matching parentheses "( ... )"
function stripOuterParens(raw: string): string {
  const s = raw.trim();
  if (!s.startsWith("(") || !s.endsWith(")")) return s;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") depth--;
    if (depth === 0 && i < s.length - 1) return s;
  }
  return s.slice(1, -1).trim();
}

// Find a top-level slash index inside a single term (skipping slashes inside parentheses/brackets)
function findFractionSlash(segment: string): {
  leftPrefix: string;
  num: string;
  den: string;
  rightSuffix: string;
} | null {
  // Ignore common prose/unit slashes that should stay inline
  if (/\b(and\/or|true\/false|yes\/no|s\/m|m\/s|J\/mol|mol\/L|F\/m|T·m\/A|eV·nm|K\/s|N\/m|kg\/m|SI\/molar|unit\/s|AC\/DC|n\/a)\b/i.test(segment)) {
    // Only skip if it's purely units like "m/s"
    const clean = segment.trim();
    if (/^[0-9.]+\s*[A-Za-z·⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+\/[A-Za-z·]+$/.test(clean)) return null;
  }

  // Split cautiously around top-level binary operators: =, ∝, ≈, ⇒, →, +, −, -, ≤, ≥
  // Instead, find the slash itself and expand left/right to the nearest operator boundary!
  let slashIdx = -1;

  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if (ch === "/") {
      const leftChar = segment[i - 1] ?? "";
      const rightChar = segment[i + 1] ?? "";
      if (leftChar === "" || rightChar === "") continue;
      // Skip common prose unit combinations like J/mol or m/s or true/false
      const snippet = segment.slice(Math.max(0, i - 6), Math.min(segment.length, i + 8));
      if (/(and\/or|true\/false|yes\/no|SI\/molar|m\/s|km\/h|J\/mol|mol\/L|F\/m|T·m\/A|N\/m|kg\/m|AC\/DC|n\/a)/i.test(snippet)) {
        continue;
      }
      slashIdx = i;
      break;
    }
  }

  if (slashIdx === -1) return null;

  // Don't turn plain text sentences containing "/" into giant ugly fractions
  if (segment.length > 52 && !/[=∝≈±ΔΣ∫√πθλμωτ]/.test(segment)) {
    return null;
  }

  // Expand numerator leftward to nearest top-level +, −, -, =, ∝, ≈, ×, ·, (, comma, semicolon
  let numStart = slashIdx;
  let d = 0;
  for (let i = slashIdx - 1; i >= 0; i--) {
    const ch = segment[i];
    if (ch === ")" || ch === "]" || ch === "}") d++;
    else if (ch === "(" || ch === "[" || ch === "{") {
      if (d === 0) {
        numStart = i + 1;
        break;
      }
      d--;
    } else if (d === 0 && (ch === "=" || ch === "∝" || ch === "≈" || ch === "⇒" || ch === "→" || ch === "+" || ch === "−" || ch === "×" || ch === "," || ch === ";")) {
      numStart = i + 1;
      break;
    } else if (d === 0 && ch === "-" && (i === 0 || segment[i - 1] === " ")) {
      numStart = i + 1;
      break;
    }
    numStart = i;
  }

  // Expand denominator rightward to nearest top-level +, −, -, =, ∝, ≈, ×, comma, semicolon, closing paren, trailing unit
  let denEnd = slashIdx + 1;
  d = 0;
  for (let i = slashIdx + 1; i < segment.length; i++) {
    const ch = segment[i];
    if (ch === "(" || ch === "[" || ch === "{") d++;
    else if (ch === ")" || ch === "]" || ch === "}") {
      if (d === 0) {
        denEnd = i;
        break;
      }
      d--;
    } else if (d === 0 && (ch === "=" || ch === "∝" || ch === "≈" || ch === "⇒" || ch === "→" || ch === "+" || ch === "−" || ch === "×" || ch === "," || ch === ";")) {
      denEnd = i;
      break;
    } else if (d === 0 && ch === " " && i > slashIdx + 1) {
      // Stop after denominator token unless we haven't started reading denominator yet
      const soFar = segment.slice(slashIdx + 1, i).trim();
      const rest = segment.slice(i).trim();
      if (soFar.length > 0 && /^(eV|J|K|m|s|cm|nm|Hz|V|A|Ω|N|kg|mol|M|BM|Pa|atm|bar|deg|rad|\(|[A-Za-z]{2,}\b)/.test(rest)) {
        denEnd = i;
        break;
      }
    }
    denEnd = i + 1;
  }

  const numRaw = segment.slice(numStart, slashIdx).trim();
  const denRaw = segment.slice(slashIdx + 1, denEnd).trim();
  if (!numRaw || !denRaw) return null;

  return {
    leftPrefix: segment.slice(0, numStart),
    num: stripOuterParens(numRaw),
    den: stripOuterParens(denRaw),
    rightSuffix: segment.slice(denEnd),
  };
}

// Render an expression recursively turning top-level fractions into stacked HTML/flex fractions
function renderMathInline(
  expr: string,
  barColor: string,
  keyPrefix: string,
  depth = 0
): React.ReactNode {
  if (depth > 4) return renderScripts(expr, keyPrefix);

  const frac = findFractionSlash(expr);
  if (!frac) {
    return renderScripts(expr, keyPrefix);
  }

  return (
    <>
      {frac.leftPrefix
        ? renderMathInline(frac.leftPrefix, barColor, `${keyPrefix}-l`, depth + 1)
        : null}
      <span className="inline-flex flex-col items-center justify-center align-middle mx-[0.22em] leading-[1.15]">
        <span className="px-[0.28em] pb-[0.14em] text-[0.88em] whitespace-nowrap">
          {renderScripts(frac.num, `${keyPrefix}-num`)}
        </span>
        <span
          className="w-full h-[1.5px] rounded-full"
          style={{ backgroundColor: barColor }}
        />
        <span className="px-[0.28em] pt-[0.16em] text-[0.88em] whitespace-nowrap">
          {renderScripts(frac.den, `${keyPrefix}-den`)}
        </span>
      </span>
      {frac.rightSuffix
        ? renderMathInline(frac.rightSuffix, barColor, `${keyPrefix}-r`, depth + 1)
        : null}
    </>
  );
}

// Split compound expressions ("A = B | C = D" or "A = B; C = D") onto clean centered horizontal lines
function splitEquationLines(raw: string): string[] {
  const cleaned = raw.trim();
  if (!cleaned) return [];
  // Keep vertical absolute-value bars like |ΔH_latt| or |z₊ z₋| intact!
  // Only split on "  |  " (with spaces on both sides) or ";" or "\n"
  const parts = cleaned
    .split(/\n+|\s+\|\s+|;\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length > 1) return parts;

  // Also split comma-separated pairs of full equations ("a = ..., T = ...")
  if (cleaned.includes(", ") && (cleaned.match(/=/g) || []).length >= 2) {
    const commaParts = cleaned.split(/,\s+(?=[A-Za-zΔαβγλμωτρησ]|E_|F_|v_|x_|y_|r_|pH|K_)/);
    if (commaParts.length >= 2) return commaParts.map((p) => p.trim()).filter(Boolean);
  }
  return [cleaned];
}

export const MathDisplay: React.FC<MathDisplayProps> = ({
  expr,
  size = "lg",
  tone = "ink",
  className = "",
}) => {
  const lines = splitEquationLines(expr);
  const barColor = tone === "ink" ? "#1e2228" : "#f1f5f9";
  const textColor = tone === "ink" ? "text-[#171b21]" : "text-white";
  const sizeClass =
    size === "xl"
      ? "text-[26px] sm:text-[31px]"
      : size === "lg"
      ? "text-[22px] sm:text-[26px]"
      : size === "md"
      ? "text-[17px] sm:text-[19px]"
      : "text-[14px] sm:text-[15px]";

  // Detect pure prose headlines (no math symbols/equals/fractions)
  const isProse = !/[=∝≈±≤≥≠÷×·∫∑√πθλμωτΔ/_^]/.test(expr);

  return (
    <div
      className={`font-serif-textbook ${textColor} ${sizeClass} ${
        isProse ? "font-semibold leading-snug" : "font-medium tracking-[0.01em]"
      } flex flex-col items-center justify-center gap-3.5 text-center select-text ${className}`}
    >
      {lines.map((line, idx) => (
        <div
          key={idx}
          className="flex flex-wrap items-center justify-center gap-y-2 leading-[1.45] max-w-full"
        >
          {renderMathInline(line, barColor, `eq-${idx}`)}
        </div>
      ))}
    </div>
  );
};
