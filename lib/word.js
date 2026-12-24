import TurndownService from 'turndown';

const td = new TurndownService({ headingStyle: 'atx', hr: '---' });
td.addRule('tieude', { filter: ['h1', 'h2'], replacement: (c) => `\n\n## ${c}\n\n` });
td.addRule('bang', { filter: 'table', replacement: (_c, node) => {
  const rows = Array.from(node.getElementsByTagName('tr'), tr =>
    Array.from(tr.childNodes).filter(o => /^T[DH]$/.test(o.nodeName))
      .map(o => o.textContent.replace(/\|/g, '/').trim()));
  if (!rows.length) return '';
  const dong = (r) => `| ${r.join(' | ')} |`;
  return `\n\n${[dong(rows[0]), dong(rows[0].map(() => '---')), ...rows.slice(1).map(dong)].join('\n')}\n\n`;
} });
export const sangMarkdown = (html) => td.turndown(html);

// Đoán ngày từ tên file và tên thư mục; trả về '' nếu không chắc
export function doanNgay(path) {
  const s = path.normalize('NFC');
  const ten = s.split('/').pop().replace(/\.docx$/i, '');
  const ghep = (y, m, d) => {
    const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const t = new Date(iso);
    return !isNaN(t) && t.toISOString().startsWith(iso) ? iso : '';
  };
  let m = ten.match(/(20\d\d)[-_. ](\d{1,2})[-_. ](\d{1,2})/);
  if (m) return ghep(m[1], m[2], m[3]);
  m = ten.match(/(\d{1,2})[-_.](\d{1,2})(?:[-_.](20\d\d))?/);
  if (m) return ghep(m[3] || 2026, m[2], m[1]);
  const thang = s.match(/(?:tháng|thang)[ _-]*(\d{1,2})/i);
  const ngay = ten.match(/(?:ngày|ngay)[ _-]*(\d{1,2})/i) || ten.match(/^(\d{1,2})(?!\d)/);
  return thang && ngay ? ghep(2026, thang[1], ngay[1]) : '';
}
