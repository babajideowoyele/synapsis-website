// Writes a Word document in the browser, without any library or server.
// Input: a list of blocks, see report.js.
//   { h: 1|2, text } | { p: text|runs } | { bullet: text|runs } | { check: bool, text } | { table: [[cell, ...], ...], widths } | { pageBreak: true }
// A run is a string or { t, b, i, fill } ("fill" = yellow, still to be written).

const enc = new TextEncoder();
// Control characters are not allowed in XML 1.0 and would make Word refuse the file.
const x = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const run = (r) => {
    const o = typeof r === 'string' ? { t: r } : r;
    const pr = (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.fill ? '<w:highlight w:val="yellow"/>' : '');
    return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${x(o.t)}</w:t></w:r>`;
};
const runs = (v) => [].concat(v).map(run).join('');
const para = (v, pr = '') => `<w:p>${pr ? `<w:pPr>${pr}</w:pPr>` : ''}${runs(v)}</w:p>`;

const TEXT_WIDTH = 9638; // A4 with 2 cm margins, in twentieths of a point

function table(rows, widths) {
    const total = widths.reduce((a, b) => a + b, 0);
    const w = widths.map((v) => Math.round((v / total) * TEXT_WIDTH));
    const border = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`).join('');
    const body = rows.map((row, i) => {
        const cells = row.map((c, j) => {
            const shade = i === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="EDEDED"/>' : '';
            const lines = c.lines || [c];
            const ps = lines.map((l) => para(i === 0 ? { t: l, b: true } : l, `<w:pStyle w:val="Cell"/>${i === 0 ? '<w:keepNext/>' : ''}`)).join('');
            return `<w:tc><w:tcPr><w:tcW w:w="${w[j]}" w:type="dxa"/>${shade}</w:tcPr>${ps}</w:tc>`;
        }).join('');
        return `<w:tr><w:trPr><w:cantSplit/>${i === 0 ? '<w:tblHeader/>' : ''}</w:trPr>${cells}</w:tr>`;
    }).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${TEXT_WIDTH}" w:type="dxa"/><w:tblBorders>${border}</w:tblBorders><w:tblLayout w:type="fixed"/>`
        + '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>'
        + `<w:tblGrid>${w.map((v) => `<w:gridCol w:w="${v}"/>`).join('')}</w:tblGrid>${body}</w:tbl>${para('', '<w:spacing w:after="60"/>')}`;
}

function block(b) {
    if (b.pageBreak) return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    if (b.title) return para(b.title, '<w:pStyle w:val="Title"/>');
    if (b.subtitle) return para(b.subtitle, '<w:pStyle w:val="Subtitle"/>');
    if (b.h) return para(b.text, `<w:pStyle w:val="Heading${b.h}"/>`);
    if (b.table) return table(b.table, b.widths);
    if ('check' in b) return para([(b.check ? '☒' : '☐') + ' ', ...[].concat(b.text)], '<w:ind w:left="340" w:hanging="340"/>');
    if (b.bullet) return para(b.bullet, '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>');
    return para(b.p);
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

const style = (id, name, ppr, rpr, based = 'Normal') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/>${id === 'Normal' ? '' : `<w:basedOn w:val="${based}"/><w:next w:val="${id === 'Cell' ? 'Cell' : 'Normal'}"/>`}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;

function styles(lang) {
    return `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="${lang}"/></w:rPr></w:rPrDefault></w:docDefaults>`
        + style('Normal', 'Normal', '<w:spacing w:after="120" w:line="264" w:lineRule="auto"/>', '').replace('w:type="paragraph"', 'w:type="paragraph" w:default="1"')
        + style('Title', 'Title', '<w:spacing w:after="40"/>', '<w:b/><w:sz w:val="40"/>')
        + style('Subtitle', 'Subtitle', '<w:spacing w:after="240"/>', '<w:color w:val="595959"/><w:sz w:val="26"/>')
        + style('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="30"/>')
        + style('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="220" w:after="80"/><w:outlineLvl w:val="1"/>', '<w:b/><w:sz w:val="24"/>')
        + style('Cell', 'Table Text', '<w:spacing w:after="20" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="19"/>')
        + '</w:styles>';
}

// --- Minimal ZIP container (files stored without compression) ---
const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function crc32(d) { let c = 0xffffffff; for (const b of d) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

function zip(files) {
    const parts = [], central = [];
    let offset = 0;
    for (const [name, text] of files) {
        const n = enc.encode(name), d = enc.encode(text);
        const common = new DataView(new ArrayBuffer(26));
        common.setUint16(0, 20, true);          // version needed
        common.setUint16(2, 0x0800, true);      // UTF-8 names
        common.setUint16(8, 0x21, true);        // date: 1 January 1980
        common.setUint32(10, crc32(d), true);
        common.setUint32(14, d.length, true);
        common.setUint32(18, d.length, true);
        common.setUint16(22, n.length, true);
        const c = new Uint8Array(common.buffer);
        parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), c, n, d);
        const tail = new DataView(new ArrayBuffer(14));
        tail.setUint32(10, offset, true);
        central.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), c, new Uint8Array(tail.buffer), n);
        offset += 30 + n.length + d.length;
    }
    const size = central.reduce((s, p) => s + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    return [...parts, ...central, new Uint8Array(end.buffer)];
}

export function docxParts(blocks, { footer = '', page = 'Page', title = '', lang = 'en-GB' } = {}) {
    const field = (code) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${code} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
    const ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    return zip([
        ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="${ct}footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
        ['_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
        ['docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${x(title)}</dc:title></cp:coreProperties>`],
        ['word/_rels/document.xml.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="${rel}footer" Target="footer1.xml"/></Relationships>`],
        ['word/styles.xml', styles(lang)],
        ['word/numbering.xml', `${HEAD}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="260"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
        ['word/footer1.xml', `${HEAD}<w:ftr ${NS}><w:p><w:pPr><w:pStyle w:val="Cell"/><w:tabs><w:tab w:val="right" w:pos="${TEXT_WIDTH}"/></w:tabs></w:pPr>${run(footer)}<w:r><w:tab/></w:r>${run(page + ' ')}${field('PAGE')}</w:p></w:ftr>`],
        ['word/document.xml', `${HEAD}<w:document ${NS}><w:body>${blocks.map(block).join('')}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ]);
}

export const docxBlob = (blocks, opts) => new Blob(docxParts(blocks, opts), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
