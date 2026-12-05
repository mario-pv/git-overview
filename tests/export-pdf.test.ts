import { describe, it, expect } from 'vitest';
import { buildPdfFromJpeg } from '@/lib/utils/export-portfolio';

describe('Portfolio PDF export builder', () => {
  it('wraps JPEG bytes into a valid single-page PDF with accurate xref offsets', () => {
    const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const pdfBytes = buildPdfFromJpeg(fakeJpeg, 1200, 800);
    const pdfText = new TextDecoder().decode(pdfBytes);

    expect(pdfText.startsWith('%PDF-1.4\n')).toBe(true);
    expect(pdfText).toContain('/Type /Catalog');
    expect(pdfText).toContain('/Subtype /Image /Width 1200 /Height 800');
    expect(pdfText).toContain('/Filter /DCTDecode /Length 8');
    expect(pdfText).toContain('xref\n0 6\n');
    expect(pdfText.endsWith('%%EOF\n')).toBe(true);

    // Verify startxref points directly to the xref table
    const startXrefMatch = pdfText.match(/startxref\n(\d+)\n%%EOF\n$/);
    expect(startXrefMatch).not.toBeNull();
    const xrefOffset = Number(startXrefMatch![1]);
    expect(pdfText.slice(xrefOffset, xrefOffset + 4)).toBe('xref');
  });
});
