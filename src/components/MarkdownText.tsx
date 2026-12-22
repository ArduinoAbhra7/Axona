import React from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  font-size: inherit;
  line-height: 1.65;
  color: inherit;




  
  word-break: break-word;

  p {
    margin: 0.45rem 0;
  }

  p:first-child {
    margin-top: 0;
  }

  p:last-child {
    margin-bottom: 0;
  }

  h1, h2, h3, h4 {
    font-family: 'Outfit', sans-serif;
    font-weight: 700;
    line-height: 1.3;
    margin: 0.9rem 0 0.4rem;
    color: var(--text-main);
  }

  h1:first-child, h2:first-child, h3:first-child, h4:first-child {
    margin-top: 0;
  }

  h1 { font-size: 1.3rem; }
  h2 { font-size: 1.15rem; color: var(--primary); }
  h3 { font-size: 1.02rem; }
  h4 { font-size: 0.95rem; }

  ul, ol {
    margin: 0.4rem 0 0.55rem 1.35rem;
    padding: 0;
  }

  li {
    margin: 0.25rem 0;
  }

  strong {
    font-weight: 700;
    color: #f8fafc;
  }

  em {
    font-style: italic;
  }

  code.inline-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.88em;
    background: rgba(45, 212, 191, 0.12);
    color: #5eead4;
    padding: 0.1rem 0.35rem;
    border-radius: 5px;
    border: 1px solid rgba(45, 212, 191, 0.2);
  }

  pre.code-block {
    background: #070a0f;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    padding: 0.8rem 1rem;
    margin: 0.65rem 0;
    overflow-x: auto;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.85rem;
    line-height: 1.5;
    color: #e2e8f0;
  }

  .math-block {
    margin: 0.65rem 0;
    padding: 0.65rem 0.95rem;
    border-radius: 8px;
    background: rgba(45, 212, 191, 0.07);
    border-left: 3px solid var(--primary);
    font-family: 'Cambria Math', 'Georgia', serif;
    font-size: 1.05rem;
    overflow-x: auto;
    color: #f1f5f9;
  }

  .math-inline {
    font-family: 'Cambria Math', 'Georgia', serif;
    font-style: italic;
    padding: 0 0.1rem;
    color: #f1f5f9;
  }

  hr {
    border: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    margin: 0.85rem 0;
  }

  blockquote {
    margin: 0.55rem 0;
    padding: 0.35rem 0.85rem;
    border-left: 3px solid var(--primary);
    color: var(--text-muted);
    background: rgba(255, 255, 255, 0.02);
    border-radius: 0 6px 6px 0;
  }

  a {
    color: var(--primary);
    text-decoration: underline;
  }

  [data-theme="light"] & strong,
  [data-theme="light"] & .math-inline,
  [data-theme="light"] & .math-block {
    color: #0f172a;
  }
`;

const SUP_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', 'n': 'ⁿ',
};

const cleanLatex = (raw: string): string => {
  let out = raw;

  // 1. Strip sizing/formatting commands FIRST so \le / \ge never corrupt \left / \right
  out = out
    .replace(/\\(left|right|big|Big|bigg|Bigg)(?![a-zA-Z])/g, '')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^{}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^{}]+)\}/g, '$1')
    .replace(/\\,|\\;|\\:|\\!|\\quad|\\qquad/g, ' ');

  // 2. Fractions (loop to support nested braces)
  for (let pass = 0; pass < 3; pass++) {
    out = out.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, a, b) => {
      if (a === '1' && b === '2') return '½';
      if (a === '1' && b === '3') return '⅓';
      if (a === '1' && b === '4') return '¼';
      const num = a.length > 1 ? `(${a})` : a;
      const den = b.length > 1 ? `(${b})` : b;
      return `${num}/${den}`;
    });
  }

  // 3. Roots
  out = out.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');

  // 4. Operators & symbols (always guarded with (?![a-zA-Z]) so prefixes never collide)
  out = out
    .replace(/\\implies(?![a-zA-Z])/g, '⇒')
    .replace(/\\iff(?![a-zA-Z])/g, '⇔')
    .replace(/\\because(?![a-zA-Z])/g, '∵')
    .replace(/\\therefore(?![a-zA-Z])/g, '∴')
    .replace(/\\(rightarrow|to)(?![a-zA-Z])/g, '→')
    .replace(/\\leftarrow(?![a-zA-Z])/g, '←')
    .replace(/\\int(?![a-zA-Z])/g, '∫')
    .replace(/\\sum(?![a-zA-Z])/g, 'Σ')
    .replace(/\\partial(?![a-zA-Z])/g, '∂')
    .replace(/\\infty(?![a-zA-Z])/g, '∞')
    .replace(/\\cdot(?![a-zA-Z])/g, '·')
    .replace(/\\times(?![a-zA-Z])/g, '×')
    .replace(/\\div(?![a-zA-Z])/g, '÷')
    .replace(/\\pm(?![a-zA-Z])/g, '±')
    .replace(/\\mp(?![a-zA-Z])/g, '∓')
    .replace(/\\neq(?![a-zA-Z])/g, '≠')
    .replace(/\\(leq|le)(?![a-zA-Z])/g, '≤')
    .replace(/\\(geq|ge)(?![a-zA-Z])/g, '≥')
    .replace(/\\approx(?![a-zA-Z])/g, '≈')
    .replace(/\\propto(?![a-zA-Z])/g, '∝')
    .replace(/\\equiv(?![a-zA-Z])/g, '≡')
    .replace(/\\angle(?![a-zA-Z])/g, '∠')
    .replace(/\\perp(?![a-zA-Z])/g, '⊥')
    .replace(/\\parallel(?![a-zA-Z])/g, '∥')
    .replace(/\\vec\{([^{}]+)\}/g, '$1⃗')
    .replace(/\\bar\{([^{}]+)\}/g, '$1̄')
    .replace(/\\hat\{([^{}]+)\}/g, '$1̂')
    .replace(/\\degree|\\circ(?![a-zA-Z])/g, '°')
    .replace(/\\Delta(?![a-zA-Z])/g, 'Δ')
    .replace(/\\Sigma(?![a-zA-Z])/g, 'Σ')
    .replace(/\\Omega(?![a-zA-Z])/g, 'Ω')
    .replace(/\\theta(?![a-zA-Z])/g, 'θ')
    .replace(/\\pi(?![a-zA-Z])/g, 'π')
    .replace(/\\alpha(?![a-zA-Z])/g, 'α')
    .replace(/\\beta(?![a-zA-Z])/g, 'β')
    .replace(/\\gamma(?![a-zA-Z])/g, 'γ')
    .replace(/\\lambda(?![a-zA-Z])/g, 'λ')
    .replace(/\\mu(?![a-zA-Z])/g, 'μ')
    .replace(/\\omega(?![a-zA-Z])/g, 'ω')
    .replace(/\\rho(?![a-zA-Z])/g, 'ρ')
    .replace(/\\phi(?![a-zA-Z])/g, 'φ')
    .replace(/\\(sin|cos|tan|cot|sec|csc|ln|log)(?![a-zA-Z])/g, '$1')
    .replace(/\\_/g, '_')
    .replace(/\\([{}])/g, '$1');

  // 5. Simple superscripts (e.g. v^2 -> v², t^{2} -> t²)
  out = out
    .replace(/\^\{([0-9+\-n]+)\}/g, (_, exp: string) =>
      exp.split('').map(ch => SUP_MAP[ch] ?? ch).join('')
    )
    .replace(/\^([0-9n])/g, (_, ch: string) => SUP_MAP[ch] ?? `^${ch}`);

  // 6. Collapse extra spaces
  out = out.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
  return out;
};

const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\$(?!\s)[^$\n]+(?<!\s)\$|\*[^*\n]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}_${idx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code key={key} className="inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key}>
          {renderInline(token.slice(2, -2), key)}
        </strong>
      );
    } else if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push(
        <span key={key} className="math-inline">
          {cleanLatex(token.slice(1, -1))}
        </span>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key}>
          {renderInline(token.slice(1, -1), key)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a key={key} href={linkMatch[2]} target="_blank" rel="noopener noreferrer">
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
};

/**
 * Put inline $$...$$ math blocks on their own lines so they never swallow
 * surrounding headings, rules, or markdown text.
 */
const preprocessMarkdown = (raw: string): string[] => {
  const normalized = (raw || '')
    .replace(/\r\n/g, '\n')
    // Turn inline $$equation$$ into standalone block lines (skip fenced code blocks)
    .replace(/(```[\s\S]*?```)|\$\$([\s\S]*?)\$\$/g, (full, codeBlock, mathBody) => {
      if (codeBlock) return codeBlock;
      return `\n\n$$\n${String(mathBody).trim()}\n$$\n\n`;
    })
    // Ensure glued horizontal rules/headings after sentences get their own line
    .replace(/\s+---\s+(#{1,4}\s)/g, '\n\n---\n\n$1');

  return normalized.split('\n');
};

interface MarkdownTextProps {
  content: string;
}

export const MarkdownText: React.FC<MarkdownTextProps> = ({ content }) => {
  const lines = preprocessMarkdown(content);
  const elements: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      elements.push(
        <pre key={`code_${blockKey++}`} className="code-block">
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Standalone display math block (normalized by preprocessMarkdown)
    if (trimmed === '$$') {
      const mathLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '$$') {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim() === '$$') {
        i++;
      }
      const cleaned = cleanLatex(mathLines.join(' '));
      if (cleaned) {
        elements.push(
          <div key={`math_${blockKey++}`} className="math-block">
            {cleaned}
          </div>
        );
      }
      continue;
    }

    // Horizontal rule
    if (/^([-*_]){3,}$/.test(trimmed)) {
      elements.push(<hr key={`hr_${blockKey++}`} />);
      i++;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const key = `h_${blockKey++}`;
      const rendered = renderInline(text, key);
      if (level === 1) elements.push(<h1 key={key}>{rendered}</h1>);
      else if (level === 2) elements.push(<h2 key={key}>{rendered}</h2>);
      else if (level === 3) elements.push(<h3 key={key}>{rendered}</h3>);
      else elements.push(<h4 key={key}>{rendered}</h4>);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const key = `bq_${blockKey++}`;
      elements.push(
        <blockquote key={key}>
          {renderInline(quoteLines.join(' '), key)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i++;
      }
      const listKey = `ul_${blockKey++}`;
      elements.push(
        <ul key={listKey}>
          {items.map((item, idx) => (
            <li key={`${listKey}_${idx}`}>{renderInline(item, `${listKey}_${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      const listKey = `ol_${blockKey++}`;
      elements.push(
        <ol key={listKey}>
          {items.map((item, idx) => (
            <li key={`${listKey}_${idx}`}>{renderInline(item, `${listKey}_${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      lines[i].trim() !== '$$' &&
      !/^(#{1,4}\s+|```|>|[-*+]\s+|\d+\.\s+|([-*_]){3,}$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    const pKey = `p_${blockKey++}`;
    elements.push(<p key={pKey}>{renderInline(paraLines.join(' '), pKey)}</p>);
  }

  return <Wrapper>{elements}</Wrapper>;
};

export default MarkdownText;
