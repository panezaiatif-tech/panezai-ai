import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Render blocks
  const blocks: React.ReactNode[] = [];
  const lines = content.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 1. Code block handling
    if (line.trim().startsWith('```')) {
      const match = line.trim().match(/^```(\w*)/);
      const language = match ? match[1] : '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```
      blocks.push(
        <CodeBlock 
          key={`code-${i}`} 
          code={codeLines.join('\n')} 
          language={language || 'code'} 
        />
      );
      continue;
    }

    // 2. Table handling
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        // Skip separator lines e.g. |---|---|
        if (!lines[i].includes('---')) {
          const cells = lines[i]
            .split('|')
            .map(cell => cell.trim())
            .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
          tableRows.push(cells);
        }
        i++;
      }
      
      if (tableRows.length > 0) {
        const headers = tableRows[0];
        const bodyRows = tableRows.slice(1);
        blocks.push(
          <div key={`table-${i}`} className="my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-700 dark:text-slate-300">
                <tr>
                  {headers.map((cell, idx) => (
                    <th key={idx} className="px-4 py-3 font-semibold tracking-wider">
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900 bg-white dark:bg-transparent">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // 3. Blockquote handling
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().substring(1).trim());
        i++;
      }
      blocks.push(
        <blockquote key={`quote-${i}`} className="my-3 pl-4 border-l-4 border-indigo-500 text-slate-600 dark:text-slate-300 italic bg-indigo-500/5 py-1.5 px-3 rounded-r-lg text-xs leading-relaxed">
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx}>{renderInline(ql)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // 4. Bullet lists handling
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const listItems: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        listItems.push(lines[i].trim().substring(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-3 pl-6 list-disc space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {listItems.map((li, idx) => (
            <li key={idx} className="marker:text-indigo-500">
              {renderInline(li)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 5. Numbered lists handling
    if (/^\d+\.\s/.test(line.trim())) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        const match = lines[i].trim().match(/^\d+\.\s(.*)/);
        if (match) {
          listItems.push(match[1]);
        }
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-3 pl-6 list-decimal space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {listItems.map((li, idx) => (
            <li key={idx}>
              {renderInline(li)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // 6. Headings
    if (line.trim().startsWith('# ')) {
      blocks.push(<h1 key={`h1-${i}`} className="text-xl font-black mt-6 mb-2 tracking-tight text-slate-900 dark:text-white">{renderInline(line.trim().substring(2))}</h1>);
      i++;
      continue;
    }
    if (line.trim().startsWith('## ')) {
      blocks.push(<h2 key={`h2-${i}`} className="text-lg font-bold mt-5 mb-2 tracking-tight text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">{renderInline(line.trim().substring(3))}</h2>);
      i++;
      continue;
    }
    if (line.trim().startsWith('### ')) {
      blocks.push(<h3 key={`h3-${i}`} className="text-sm font-bold mt-4 mb-1.5 tracking-tight text-slate-900 dark:text-white">{renderInline(line.trim().substring(4))}</h3>);
      i++;
      continue;
    }

    // 7. Standard Paragraph / Whitespace separator
    if (line.trim() === '') {
      // Keep structural spacer block
      blocks.push(<div key={`spacer-${i}`} className="h-2" />);
    } else {
      blocks.push(
        <p key={`p-${i}`} className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed mb-2">
          {renderInline(line)}
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-1 font-normal tracking-wide select-text">{blocks}</div>;
}

// Render bold, italics, inline code and math elements
function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let index = 0;
  
  // Custom tokenizer for inline Markdown tags
  // Regex matches: **bold**, *italic*, `inline-code`, [text](url)
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`|\[.*?\]\(.*?\))/g;
  const matches = text.split(regex);

  matches.forEach((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      parts.push(<strong key={idx} className="font-extrabold text-slate-900 dark:text-white">{part.substring(2, part.length - 2)}</strong>);
    } else if (part.startsWith('*') && part.endsWith('*')) {
      parts.push(<em key={idx} className="italic text-slate-800 dark:text-slate-200">{part.substring(1, part.length - 1)}</em>);
    } else if (part.startsWith('`') && part.endsWith('`')) {
      parts.push(
        <code key={idx} className="font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-indigo-500 dark:text-indigo-400 text-[10px] border border-slate-200/50 dark:border-slate-800">
          {part.substring(1, part.length - 1)}
        </code>
      );
    } else if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const match = part.match(/\[(.*?)\]\((.*?)\)/);
      if (match) {
        parts.push(
          <a 
            key={idx} 
            href={match[2]} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
          >
            {match[1]}
          </a>
        );
      } else {
        parts.push(part);
      }
    } else {
      parts.push(part);
    }
  });

  return parts;
}

interface CodeBlockProps {
  code: string;
  language: string;
}

function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs shadow-lg">
      
      {/* Header bar */}
      <div className="flex justify-between items-center px-4 py-2 bg-slate-900 border-b border-slate-800/80 text-[10px] text-slate-400 font-bold select-none uppercase tracking-wider">
        <span>{language}</span>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-white transition-colors p-1 rounded hover:bg-slate-800/60"
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <Check size={11} className="text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Area */}
      <pre className="p-4 overflow-x-auto whitespace-pre font-mono text-[11px] leading-relaxed select-text text-indigo-200/90 bg-slate-950">
        <code>{code}</code>
      </pre>

    </div>
  );
}
