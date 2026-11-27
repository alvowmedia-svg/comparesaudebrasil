/**
 * Markdown & Editorial Formatting Utilities
 * ComparaSaúde Brasil
 */

/**
 * Converts rich HTML content (from clipboard text/html) into clean Markdown.
 */
export function htmlToMarkdown(html: string): string {
  if (typeof window === 'undefined' || !window.DOMParser) {
    return html;
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    function walk(node: Node): string {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent || '';
      }

      if (node.nodeType !== Node.ELEMENT_NODE) {
        return '';
      }

      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      // Recurse children
      let children = '';
      node.childNodes.forEach((child) => {
        children += walk(child);
      });

      switch (tag) {
        case 'h1':
        case 'h2':
          return `\n\n## ${children.trim()}\n\n`;
        case 'h3':
        case 'h4':
        case 'h5':
        case 'h6':
          return `\n\n### ${children.trim()}\n\n`;
        case 'p':
          return `\n\n${children.trim()}\n\n`;
        case 'strong':
        case 'b':
          return children.trim() ? `**${children.trim()}**` : '';
        case 'em':
        case 'i':
          return children.trim() ? `*${children.trim()}*` : '';
        case 'blockquote':
          return `\n\n> ${children.trim().replace(/\n+/g, '\n> ')}\n\n`;
        case 'ul':
        case 'ol':
          return `\n\n${children.trim()}\n\n`;
        case 'li': {
          const isOrdered = el.parentElement?.tagName.toLowerCase() === 'ol';
          if (isOrdered) {
            const siblings = Array.from(el.parentElement?.children || []).filter(
              (c) => c.tagName.toLowerCase() === 'li'
            );
            const index = siblings.indexOf(el) + 1;
            return `\n${index}. ${children.trim()}`;
          }
          return `\n- ${children.trim()}`;
        }
        case 'a': {
          const href = el.getAttribute('href');
          return href ? `[${children.trim()}](${href})` : children;
        }
        case 'hr':
          return `\n\n---\n\n`;
        case 'br':
          return `\n`;
        case 'code':
          return `\`${children}\``;
        case 'pre':
          return `\n\`\`\`\n${children.trim()}\n\`\`\`\n`;
        default:
          return children;
      }
    }

    const raw = walk(doc.body);
    return raw
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } catch (err) {
    console.warn('Erro ao converter HTML para Markdown:', err);
    return html;
  }
}

/**
 * Intelligent heuristic formatter for unformatted plain text.
 * Automatically identifies and marks up headings, bold labels, bullet points, and callouts.
 */
export function smartFormatPlainText(rawText: string): string {
  if (!rawText.trim()) return rawText;

  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();

    if (!line) {
      result.push('');
      continue;
    }

    // Already a markdown heading, blockquote, horizontal rule, code block, or table
    if (
      line.startsWith('#') ||
      line.startsWith('> ') ||
      line.startsWith('---') ||
      line.startsWith('```') ||
      (line.startsWith('|') && line.endsWith('|'))
    ) {
      result.push(line);
      continue;
    }

    // 1. Callout / Alert detection at start of line
    const alertMatch = line.match(/^(Atenção|Importante|Cuidado|Alerta):\s*(.*)/i);
    if (alertMatch) {
      const prefix = alertMatch[1];
      const rest = alertMatch[2];
      result.push(`> ⚠️ **${prefix}:** ${rest}`);
      continue;
    }

    const tipMatch = line.match(
      /^(Dica|Dica Atuarial|Observação|Nota|Recomendação|Fique Atento):\s*(.*)/i
    );
    if (tipMatch) {
      const prefix = tipMatch[1];
      const rest = tipMatch[2];
      result.push(`> 💡 **${prefix}:** ${rest}`);
      continue;
    }

    // 2. Bullet points: • , · , * , – , — , -
    const bulletMatch = line.match(/^([•·*–—]|-\s*)\s*(.*)/);
    if (bulletMatch && !line.startsWith('---')) {
      let content = bulletMatch[2].trim();
      const labelMatch = content.match(/^([^:]{2,35}):\s*(.+)/);
      if (labelMatch && !content.startsWith('**') && !content.startsWith('http')) {
        content = `**${labelMatch[1].trim()}:** ${labelMatch[2].trim()}`;
      }
      result.push(`- ${content}`);
      continue;
    }

    // 3. Numbered lists: 1. , 1) , (1)
    const numMatch = line.match(/^(\(?\d+\)?[.)]?\s+)(.*)/);
    if (numMatch) {
      const num = numMatch[1].replace(/\D/g, '');
      let content = numMatch[2].trim();
      const labelMatch = content.match(/^([^:]{2,35}):\s*(.+)/);
      if (labelMatch && !content.startsWith('**') && !content.startsWith('http')) {
        content = `**${labelMatch[1].trim()}:** ${labelMatch[2].trim()}`;
      }
      result.push(`${num}. ${content}`);
      continue;
    }

    // 4. Subheading / Step candidate ending with ':'
    if (line.endsWith(':') && line.length >= 4 && line.length <= 60 && !line.includes('http')) {
      result.push(`### ${line.replace(/:$/, '')}`);
      continue;
    }

    // 5. Section Heading candidate (H2)
    // Criteria: short line (4 to 85 chars), no ending punctuation, starts with uppercase letter
    const isHeadingCandidate =
      line.length >= 4 &&
      line.length <= 85 &&
      !line.endsWith('.') &&
      !line.endsWith(';') &&
      !line.endsWith(',') &&
      !line.endsWith('!') &&
      /^[A-Z0-9À-Ú]/.test(line);

    if (isHeadingCandidate) {
      result.push(`## ${line}`);
      continue;
    }

    // 6. Inline "Rótulo: Descrição" in standard paragraph lines
    const labelInParaMatch = line.match(/^([A-ZÀ-Ú][^:.\n]{2,35}):\s*(.+)/);
    if (
      labelInParaMatch &&
      !line.startsWith('**') &&
      !line.startsWith('http') &&
      !line.startsWith('Nota:') &&
      !line.startsWith('Dica:')
    ) {
      line = `**${labelInParaMatch[1].trim()}:** ${labelInParaMatch[2].trim()}`;
    }

    result.push(line);
  }

  return result.join('\n').replace(/\n{3,}/g, '\n\n');
}

/**
 * Formats inline Markdown tags (bold, italic, code, links) to safe HTML strings.
 */
export function formatInlineMarkdown(text: string): string {
  return text
    // Convert pre-existing HTML tags if present
    .replace(/<strong>(.*?)<\/strong>/gi, '<strong class="font-bold text-slate-900">$1</strong>')
    .replace(/<b>(.*?)<\/b>/gi, '<strong class="font-bold text-slate-900">$1</strong>')
    .replace(/<em>(.*?)<\/em>/gi, '<em class="italic text-slate-800">$1</em>')
    .replace(/<i>(.*?)<\/i>/gi, '<em class="italic text-slate-800">$1</em>')
    // Markdown strong (**text**)
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
    // Markdown italic (*text*)
    .replace(/\*(.*?)\*/g, '<em class="italic text-slate-800">$1</em>')
    // Markdown inline code (`code`)
    .replace(
      /`([^`]+)`/g,
      '<code class="bg-slate-100 text-teal-800 px-1.5 py-0.5 rounded text-xs font-mono font-medium">$1</code>'
    )
    // Markdown links ([title](url))
    .replace(
      /\[(.*?)\]\((.*?)\)/g,
      '<a href="$2" class="text-teal-700 underline font-semibold hover:text-teal-900 transition-colors" target="_blank" rel="noopener noreferrer">$1</a>'
    );
}
