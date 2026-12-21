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
    margin: 0.6rem 0;
    padding: 0.6rem 0.9rem;
    border-radius: 8px;
    background: rgba(45, 212, 191, 0.06);
    border-left: 3px solid var(--primary);
    font-family: 'Cambria Math', 'Georgia', serif;
    font-size: 1.02rem;
    overflow-x: auto;
    color: #f1f5f9;
  }

  .math-inline {
    font-family: 'Cambria Math', 'Georgia', serif;
    font-style: italic;
    padding: 0 0.08rem;
    color: #f1f5f9;
  }

  hr {
    border: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    margin: 0.8rem 0;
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

const cleanLatex = (raw: string): string => {
  return raw
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\implies/g, '⇒')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\int/g, '∫')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\infty/g, '∞')
    .replace(/\\cdot/g, '·')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq|\\le/g, '≤')
    .replace(/\\geq|\\ge/g, '≥')
    .replace(/\\approx/g, '≈')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\Sigma/g, 'Σ')
    .replace(/\\theta/g, 'θ')
    .replace(/\\pi/g, 'π')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\sin/g, 'sin')
    .replace(/\\cos/g, 'cos')
    .replace(/\\tan/g, 'tan')
    .replace(/\\ln/g, 'ln')
    .replace(/\\log/g, 'log')
    .replace(/\\left|\\right/g, '')
    .replace(/\\,|\\;|\\quad/g, ' ')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replace(/\\_/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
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

interface MarkdownTextProps {
  content: string;
}

export const MarkdownText: React.FC<MarkdownTextProps> = ({ content }) => {
  const lines = (content || '').replace(/\r\n/g, '\n').split('\n');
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

    // Display math block $$...$$
    if (trimmed.startsWith('$$')) {
      const singleLine = trimmed.endsWith('$$') && trimmed.length > 4;
      if (singleLine) {
        elements.push(
          <div key={`math_${blockKey++}`} className="math-block">
            {cleanLatex(trimmed.slice(2, -2))}
          </div>
        );
        i++;
      } else {
        const mathLines: string[] = [];
        const first = trimmed.slice(2).trim();
        if (first) mathLines.push(first);
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          mathLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          const last = lines[i].trim().slice(0, -2).trim();
          if (last) mathLines.push(last);
          i++;
        }
        elements.push(
          <div key={`math_${blockKey++}`} className="math-block">
            {cleanLatex(mathLines.join(' '))}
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

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|```|\$\$|>|[-*+]\s+|\d+\.\s+|([-*_]){3,}$)/.test(lines[i].trim())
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

