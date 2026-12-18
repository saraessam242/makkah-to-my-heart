// Direct PDF download, created entirely on the device.
// Each A5 page is drawn by the browser itself (so Arabic shaping and RTL are
// exactly what you see on screen), captured as an image, and placed into an
// A5 PDF with jsPDF. Nothing is uploaded.
import { toJpeg, getFontEmbedCSS } from 'html-to-image';
import { jsPDF } from 'jspdf';

export async function pagesToPdf(container, { fileName, title, onProgress, pixelRatio = 2, quality = 0.84 } = {}) {
  const pages = [...container.querySelectorAll('.page')];
  if (!pages.length) throw new Error('no pages');
  const fontEmbedCSS = await getFontEmbedCSS(pages[0]);
  const pdf = new jsPDF({ unit: 'mm', format: 'a5', orientation: 'portrait', compress: true });
  pdf.setProperties({ title, subject: 'My Umrah Journal', creator: 'From Makkah to My Heart' });
  for (let i = 0; i < pages.length; i++) {
    onProgress?.(i + 1, pages.length);
    const opts = { pixelRatio, quality, fontEmbedCSS, backgroundColor: '#fbf6ec', cacheBust: false };
    // Safari sometimes needs a warm-up render before fonts/images appear.
    if (i === 0) await toJpeg(pages[i], { ...opts, pixelRatio: 0.3 });
    const img = await toJpeg(pages[i], opts);
    if (i > 0) pdf.addPage('a5', 'portrait');
    pdf.addImage(img, 'JPEG', 0, 0, 148, 210, undefined, 'FAST');
    await new Promise((r) => setTimeout(r, 0));
  }
  const blob = pdf.output('blob');
  downloadBlob(blob, fileName);
  return { pages: pages.length, bytes: blob.size, blob };
}

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
