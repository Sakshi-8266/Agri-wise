import React from 'react';

/**
 * Renders lightweight markdown (**bold**, `code`, bullet lists, numbered lists, and line breaks)
 * into clean, high-contrast typography without raw asterisk characters.
 */
export default function AiMessageContent({ text = '', inverted = false }) {
  if (!text) return null;

  const baseColor = inverted ? '#FFFFFF' : '#1F2937';
  const headingColor = inverted ? '#ECFDF5' : '#064E3B';
  const codeBg = inverted ? 'rgba(255, 255, 255, 0.16)' : '#ECFDF5';
  const codeColor = inverted ? '#FFFFFF' : '#065F46';

  const renderInline = (line) => {
    // Split on **bold** and `code` tokens
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return tokens.map((token, idx) => {
      if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
        return (
          <strong key={idx} style={{ fontWeight: 700, color: headingColor }}>
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
        return (
          <code
            key={idx}
            style={{
              background: codeBg,
              color: codeColor,
              padding: '1px 5px',
              borderRadius: '4px',
              fontSize: '0.84em',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{token}</React.Fragment>;
    });
  };

  const lines = String(text).split(/\r?\n/);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: baseColor, fontSize: 'inherit', lineHeight: 1.55 }}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} style={{ height: '4px' }} />;
        }

        // Markdown headings (### or ##)
        if (line.startsWith('### ') || line.startsWith('## ')) {
          const cleanHeading = line.replace(/^#{2,3}\s+/, '');
          return (
            <div key={idx} style={{ fontWeight: 800, color: headingColor, fontSize: '0.94em', marginTop: '4px' }}>
              {renderInline(cleanHeading)}
            </div>
          );
        }

        // Bullet points (•, -, *)
        const bulletMatch = line.match(/^(?:•|-|\*)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', paddingLeft: '2px' }}>
              <span
                style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: inverted ? '#A7F3D0' : '#10B981',
                  marginTop: '8px',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>{renderInline(bulletMatch[1])}</div>
            </div>
          );
        }

        // Numbered list items (1. , 2. )
        const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', paddingLeft: '2px' }}>
              <span
                style={{
                  minWidth: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: inverted ? 'rgba(255,255,255,0.18)' : '#ECFDF5',
                  color: inverted ? '#FFFFFF' : '#064E3B',
                  fontSize: '0.72em',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '3px',
                  flexShrink: 0,
                }}
              >
                {numMatch[1]}
              </span>
              <div style={{ flex: 1 }}>{renderInline(numMatch[2])}</div>
            </div>
          );
        }

        return <div key={idx}>{renderInline(line)}</div>;
      })}
    </div>
  );
}
