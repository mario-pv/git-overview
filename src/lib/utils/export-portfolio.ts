import { toCanvas, toJpeg, toPng, toSvg } from 'html-to-image';
import type { ExportFormat } from '@/lib/types/portfolio';

const TRANSPARENT_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function resolveBackgroundColor(node: HTMLElement): string {
  const nodeBg = getComputedStyle(node).backgroundColor;
  if (nodeBg && nodeBg !== 'rgba(0, 0, 0, 0)' && nodeBg !== 'transparent') {
    return nodeBg;
  }
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  if (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent') {
    return bodyBg;
  }
  return '#11161f';
}

async function runWithFontFallback<T>(fn: (skipFonts: boolean) => Promise<T>): Promise<T> {
  try {
    return await fn(false);
  } catch {
    return await fn(true);
  }
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Wrap raw JPEG image bytes into a valid single-page PDF document sized to match
 * the captured portfolio aspect ratio (595.28pt A4 width, proportional height).
 */
export function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  pixelWidth: number,
  pixelHeight: number
): Uint8Array {
  const encoder = new TextEncoder();
  const safeWidth = Math.max(1, pixelWidth);
  const safeHeight = Math.max(1, pixelHeight);
  const pageWidthPt = 595.28;
  const pageHeightPt = Number(((safeHeight / safeWidth) * pageWidthPt).toFixed(2));

  const contentStream = `q\n${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let totalLength = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    totalLength += bytes.length;
  };
  const pushText = (text: string) => pushBytes(encoder.encode(text));

  pushText('%PDF-1.4\n');

  // 1: Catalog
  offsets.push(totalLength);
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(totalLength);
  pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(totalLength);
  pushText(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject
  offsets.push(totalLength);
  pushText(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${safeWidth} /Height ${safeHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText('\nendstream\nendobj\n');

  // 5: Page Content Stream
  offsets.push(totalLength);
  pushText(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushText('endstream\nendobj\n');

  // Cross-reference table
  const xrefOffset = totalLength;
  pushText(`xref\n0 ${offsets.length}\n`);
  pushText('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushText(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

function triggerDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = href;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportPortfolioNode(
  node: HTMLElement,
  username: string,
  format: ExportFormat
): Promise<void> {
  const backgroundColor = resolveBackgroundColor(node);
  const baseFilename = `${username}-portfolio`;

  const commonOptions = {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor,
    imagePlaceholder: TRANSPARENT_PIXEL,
  };

  if (format === 'png') {
    const dataUrl = await runWithFontFallback((skipFonts) =>
      toPng(node, { ...commonOptions, skipFonts })
    );
    triggerDownload(dataUrl, `${baseFilename}.png`);
    return;
  }

  if (format === 'jpg') {
    const dataUrl = await runWithFontFallback((skipFonts) =>
      toJpeg(node, { ...commonOptions, quality: 0.94, skipFonts })
    );
    triggerDownload(dataUrl, `${baseFilename}.jpg`);
    return;
  }

  if (format === 'svg') {
    const dataUrl = await runWithFontFallback((skipFonts) =>
      toSvg(node, { ...commonOptions, skipFonts })
    );
    triggerDownload(dataUrl, `${baseFilename}.svg`);
    return;
  }

  // PDF export
  const canvas = await runWithFontFallback((skipFonts) =>
    toCanvas(node, { ...commonOptions, skipFonts })
  );
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
  const pdfBytes = buildPdfFromJpeg(jpegBytes, canvas.width, canvas.height);

  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  try {
    triggerDownload(blobUrl, `${baseFilename}.pdf`);
  } finally {
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  }
}
