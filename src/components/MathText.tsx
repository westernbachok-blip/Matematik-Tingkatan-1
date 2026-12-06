import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  latex,
  displayMode = false,
  className = '',
}) => {
  const html = useMemo(() => {
    if (!latex || !latex.trim()) return '';
    try {
      return katex.renderToString(latex.trim(), {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!html) {
    return <span className={`font-mono text-sm ${className}`}>{latex}</span>;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface TextSegment {
  type: 'text' | 'inline-math' | 'display-math';
  value: string;
}

function tokenizeMathText(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'display-math', value: token.slice(2, -2) });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ type: 'inline-math', value: token.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

interface MathTextProps {
  text: string;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const paragraphs = useMemo(() => {
    return text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  }, [text]);

  if (paragraphs.length <= 1) {
    const segments = tokenizeMathText(text);
    return (
      <span className={className}>
        {segments.map((seg, i) => {
          if (seg.type === 'display-math') {
            return <MathFormula key={i} latex={seg.value} displayMode />;
          }
          if (seg.type === 'inline-math') {
            return <MathFormula key={i} latex={seg.value} displayMode={false} />;
          }
          return <React.Fragment key={i}>{seg.value}</React.Fragment>;
        })}
      </span>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {paragraphs.map((para, pIdx) => {
        const segments = tokenizeMathText(para);
        return (
          <p key={pIdx} className="leading-relaxed">
            {segments.map((seg, i) => {
              if (seg.type === 'display-math') {
                return <MathFormula key={i} latex={seg.value} displayMode />;
              }
              if (seg.type === 'inline-math') {
                return <MathFormula key={i} latex={seg.value} displayMode={false} />;
              }
              return <React.Fragment key={i}>{seg.value}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
};
