/**
 * Utilities to rasterize a Mermaid SVG into a crisp HiDPI PNG
 * and copy it to the system clipboard (compatible with Word & Google Sheets),
 * or download as PNG / SVG.
 */

function getSvgDimensions(svgElement) {
  const viewBoxAttr = svgElement.getAttribute('viewBox');
  if (viewBoxAttr) {
    const parts = viewBoxAttr
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: Math.ceil(parts[2]), height: Math.ceil(parts[3]) };
    }
  }

  const widthAttr = parseFloat(svgElement.getAttribute('width') || '');
  const heightAttr = parseFloat(svgElement.getAttribute('height') || '');
  if (!Number.isNaN(widthAttr) && !Number.isNaN(heightAttr) && widthAttr > 0 && heightAttr > 0) {
    return { width: Math.ceil(widthAttr), height: Math.ceil(heightAttr) };
  }

  const rect = svgElement.getBoundingClientRect();
  return {
    width: Math.max(1, Math.ceil(rect.width)),
    height: Math.max(1, Math.ceil(rect.height)),
  };
}

function prepareClonedSvg(svgElement) {
  const { width, height } = getSvgDimensions(svgElement);
  const clone = svgElement.cloneNode(true);

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.style.maxWidth = 'none';
  clone.style.width = `${width}px`;
  clone.style.height = `${height}px`;

  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', `0 0 ${width} ${height}`);
  }

  return { clone, width, height };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể render SVG sang ảnh PNG.'));
    img.src = src;
  });
}

export async function svgToPngBlob(
  svgElement,
  {
    scale = 2,
    backgroundColor = '#f5f5f5',
    padding = 32,
    title = '',
    titleColor = '#2d3142',
  } = {}
) {
  if (!svgElement) {
    throw new Error('Không tìm thấy diagram để xuất ảnh.');
  }

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors and continue with fallback fonts
    }
  }

  const { clone, width, height } = prepareClonedSvg(svgElement);
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

  const img = await loadImage(svgDataUrl);

  const trimmedTitle = title.trim();
  const titleFontSize = 26;
  const titleGap = 20;
  const titleHeight = trimmedTitle ? titleFontSize + titleGap : 0;

  const logicalWidth = width + padding * 2;
  const logicalHeight = height + padding * 2 + titleHeight;

  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(logicalWidth * scale);
  canvas.height = Math.ceil(logicalHeight * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');
  }

  ctx.scale(scale, scale);

  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);
  }

  if (trimmedTitle) {
    ctx.fillStyle = titleColor;
    ctx.font = `400 ${titleFontSize}px "Instrument Serif", Georgia, "Times New Roman", serif`;
    ctx.textBaseline = 'top';
    ctx.fillText(trimmedTitle, padding, padding);
  }

  ctx.drawImage(img, padding, padding + titleHeight, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Không thể tạo dữ liệu PNG từ canvas.'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      1.0
    );
  });
}

export async function copyDiagramImage(svgElement, options = {}) {
  try {
    if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
      return {
        ok: false,
        error:
          'Trình duyệt không hỗ trợ ClipboardItem (hãy mở bằng Chrome/Edge trên localhost hoặc dùng nút tải PNG).',
      };
    }

    const blob = await svgToPngBlob(svgElement, options);
    await navigator.clipboard.write([
      new window.ClipboardItem({
        'image/png': blob,
      }),
    ]);

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.message ||
        'Không thể copy ảnh vào clipboard. Hãy thử bấm lại hoặc dùng nút tải PNG.',
    };
  }
}

export async function downloadDiagramPng(svgElement, options = {}, filename = 'diagram.png') {
  const blob = await svgToPngBlob(svgElement, options);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadDiagramSvg(svgElement, filename = 'diagram.svg') {
  if (!svgElement) {
    throw new Error('Không tìm thấy diagram để tải SVG.');
  }
  const { clone } = prepareClonedSvg(svgElement);
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
