import React, { useCallback, useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileCode2,
  Maximize2,
  Trash2,
  ZoomIn,
  ZoomOut,
  AlertCircle,
} from 'lucide-react';
import { THEMES, THEME_LIST } from './themes.js';
import { SAMPLES } from './samples.js';
import { ASCII_SAMPLES } from './asciiSamples.js';
import { renderAsciiWireframeSvg } from './utils/asciiWireframe.js';
import {
  copyDiagramImage,
  downloadDiagramPng,
  downloadDiagramSvg,
} from './utils/exportDiagram.js';

let renderCounter = 0;

function slugifyFilename(title, fallback = 'diagram') {
  const cleaned = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export default function App() {
  const [mode, setMode] = useState('mermaid'); // 'mermaid' | 'ascii'

  const [mermaidCode, setMermaidCode] = useState(SAMPLES[0].code);
  const [mermaidTitle, setMermaidTitle] = useState(SAMPLES[0].title);

  const [asciiCode, setAsciiCode] = useState(ASCII_SAMPLES[0].code);
  const [asciiTitle, setAsciiTitle] = useState(ASCII_SAMPLES[0].title);

  const [themeId, setThemeId] = useState('editorial');
  const [scale, setScale] = useState(2);
  const [transparentBg, setTransparentBg] = useState(false);
  const [zoom, setZoom] = useState(1);

  const [svgMarkup, setSvgMarkup] = useState('');
  const [error, setError] = useState('');
  const [copyState, setCopyState] = useState('idle'); // idle | copying | copied | error
  const [toast, setToast] = useState(null);

  const previewContainerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const activeTheme = THEMES[themeId] || THEMES.editorial;
  const code = mode === 'mermaid' ? mermaidCode : asciiCode;
  const setCode = mode === 'mermaid' ? setMermaidCode : setAsciiCode;
  const title = mode === 'mermaid' ? mermaidTitle : asciiTitle;
  const setTitle = mode === 'mermaid' ? setMermaidTitle : setAsciiTitle;
  const activeSamples = mode === 'mermaid' ? SAMPLES : ASCII_SAMPLES;

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Render Mermaid or ASCII Wireframe with debounce
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      const trimmed = code.trim();
      if (!trimmed) {
        setSvgMarkup('');
        setError('');
        return;
      }

      if (mode === 'ascii') {
        try {
          const svg = renderAsciiWireframeSvg(code, activeTheme);
          if (!cancelled) {
            setSvgMarkup(svg);
            setError('');
          }
        } catch (err) {
          if (!cancelled) {
            setError(err?.message || 'Không thể phân tích mã ASCII Wireframe.');
          }
        }
        return;
      }

      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          htmlLabels: false,
          flowchart: {
            htmlLabels: false,
            curve: 'basis',
            padding: 16,
          },
          sequence: {
            useMaxWidth: false,
            diagramMarginX: 24,
            diagramMarginY: 16,
          },
          theme: activeTheme.mermaidTheme,
          themeVariables: activeTheme.themeVariables,
          themeCSS: activeTheme.themeCSS,
        });

        const id = `diagram-svg-${++renderCounter}`;
        const { svg } = await mermaid.render(id, trimmed);

        if (!cancelled) {
          setSvgMarkup(svg);
          setError('');
        }
      } catch (err) {
        // Remove any temporary error SVG Mermaid might inject into document.body
        document.querySelectorAll('svg[id^="d"]').forEach((el) => {
          if (el.parentElement === document.body) {
            el.remove();
          }
        });

        if (!cancelled) {
          const msg = err?.message || 'Cú pháp Mermaid chưa hợp lệ.';
          setError(msg.split('\n').slice(0, 3).join('\n'));
        }
      }
    }, mode === 'ascii' ? 120 : 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code, mode, activeTheme]);

  const getRenderedSvg = useCallback(() => {
    return previewContainerRef.current?.querySelector('svg') || null;
  }, []);

  const handleCopyImage = useCallback(async () => {
    const svgEl = getRenderedSvg();
    if (!svgEl) {
      showToast('Chưa có diagram hợp lệ để copy.', 'error');
      return;
    }

    setCopyState('copying');
    const result = await copyDiagramImage(svgEl, {
      scale,
      backgroundColor: transparentBg ? null : activeTheme.paper,
      padding: 32,
      title,
      titleColor: activeTheme.ink,
    });

    if (result.ok) {
      setCopyState('copied');
      showToast('Đã copy ảnh PNG! Nhấn Ctrl+V để dán vào Word hoặc Google Sheets.', 'success');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyState('idle'), 2000);
    } else {
      setCopyState('error');
      showToast(result.error, 'error');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyState('idle'), 2500);
    }
  }, [getRenderedSvg, scale, transparentBg, activeTheme, title, showToast]);

  const handleDownloadPng = useCallback(async () => {
    const svgEl = getRenderedSvg();
    if (!svgEl) {
      showToast('Chưa có diagram hợp lệ để tải PNG.', 'error');
      return;
    }

    try {
      await downloadDiagramPng(
        svgEl,
        {
          scale,
          backgroundColor: transparentBg ? null : activeTheme.paper,
          padding: 32,
          title,
          titleColor: activeTheme.ink,
        },
        `${slugifyFilename(title, mode === 'ascii' ? 'wireframe' : 'diagram')}.png`
      );
      showToast('Đã tải xuống file PNG.', 'success');
    } catch (err) {
      showToast(err?.message || 'Không thể tải PNG.', 'error');
    }
  }, [getRenderedSvg, scale, transparentBg, activeTheme, title, mode, showToast]);

  const handleDownloadSvg = useCallback(() => {
    const svgEl = getRenderedSvg();
    if (!svgEl) {
      showToast('Chưa có diagram hợp lệ để tải SVG.', 'error');
      return;
    }

    try {
      downloadDiagramSvg(
        svgEl,
        `${slugifyFilename(title, mode === 'ascii' ? 'wireframe' : 'diagram')}.svg`
      );
      showToast('Đã tải xuống file SVG.', 'success');
    } catch (err) {
      showToast(err?.message || 'Không thể tải SVG.', 'error');
    }
  }, [getRenderedSvg, title, mode, showToast]);

  const handlePasteCode = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setCode(text);
        showToast(
          mode === 'ascii'
            ? 'Đã dán mã ASCII Wireframe từ clipboard.'
            : 'Đã dán mã Mermaid từ clipboard.',
          'info'
        );
      }
    } catch {
      showToast('Hãy nhấn Ctrl+V trực tiếp vào ô nhập mã.', 'info');
    }
  }, [mode, setCode, showToast]);

  // Global keyboard shortcut: Ctrl+Shift+C / Cmd+Shift+C to Copy Image
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopyImage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCopyImage]);

  const cssVars = {
    '--paper': activeTheme.paper,
    '--card': activeTheme.card,
    '--ink': activeTheme.ink,
    '--muted': activeTheme.muted,
    '--border': activeTheme.border,
    '--accent': activeTheme.accent,
    '--accent-tint': activeTheme.accentTint,
  };

  return (
    <div className={`app-shell ${activeTheme.isDark ? 'is-dark' : ''}`} style={cssVars}>
      <header className="topbar">
        <div className="brand-group">
          <div className="brand">
            <h1 className="brand-title">Diagram Studio</h1>
            <span className="brand-badge">Editorial</span>
          </div>

          <div className="segmented mode-switcher" role="tablist" aria-label="Chế độ vẽ">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'mermaid'}
              className={`seg-btn ${mode === 'mermaid' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('mermaid');
                setError('');
              }}
            >
              Mermaid
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'ascii'}
              className={`seg-btn ${mode === 'ascii' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('ascii');
                setError('');
              }}
            >
              ASCII Wireframe
            </button>
          </div>
        </div>

        <div className="toolbar">
          <label className="control-group" title="Chọn phong cách hiển thị">
            <span className="control-label">Theme</span>
            <select
              className="control-select"
              value={themeId}
              onChange={(e) => setThemeId(e.target.value)}
            >
              {THEME_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <div className="segmented" role="group" aria-label="Độ phân giải ảnh xuất">
            {[2, 3].map((s) => (
              <button
                key={s}
                type="button"
                className={`seg-btn ${scale === s ? 'is-active' : ''}`}
                onClick={() => setScale(s)}
                title={`Xuất ảnh độ phân giải ${s}x`}
              >
                {s}x
              </button>
            ))}
          </div>

          <div className="segmented" role="group" aria-label="Màu nền ảnh xuất">
            <button
              type="button"
              className={`seg-btn ${!transparentBg ? 'is-active' : ''}`}
              onClick={() => setTransparentBg(false)}
              title="Nền đặc (tốt nhất cho Word & Google Sheets)"
            >
              Solid
            </button>
            <button
              type="button"
              className={`seg-btn ${transparentBg ? 'is-active' : ''}`}
              onClick={() => setTransparentBg(true)}
              title="Nền trong suốt"
            >
              Transparent
            </button>
          </div>

          <div className="toolbar-divider" />

          <button
            type="button"
            className={`btn btn-primary ${copyState === 'copied' ? 'is-copied' : ''}`}
            onClick={handleCopyImage}
            disabled={copyState === 'copying' || !svgMarkup}
            title="Copy ảnh PNG vào clipboard (Ctrl+Shift+C)"
          >
            {copyState === 'copied' ? <Check size={16} /> : <Copy size={16} />}
            <span>
              {copyState === 'copied'
                ? 'Copied!'
                : copyState === 'copying'
                ? 'Copying...'
                : 'Copy Image'}
            </span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDownloadPng}
            disabled={!svgMarkup}
            title="Tải xuống ảnh PNG"
          >
            <Download size={15} />
            <span>PNG</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDownloadSvg}
            disabled={!svgMarkup}
            title="Tải xuống vector SVG"
          >
            <FileCode2 size={15} />
            <span>SVG</span>
          </button>
        </div>
      </header>

      <main className="workspace">
        <section className="editor-pane" aria-label="Diagram Code Editor">
          <div className="pane-section">
            <label className="field-label" htmlFor="diagram-title">
              Diagram Title <span className="field-hint">(tuỳ chọn — đi kèm khi Copy Image)</span>
            </label>
            <input
              id="diagram-title"
              type="text"
              className="title-input"
              placeholder={
                mode === 'ascii'
                  ? 'Ví dụ: Màn hình Đăng nhập hệ thống...'
                  : 'Ví dụ: Kiến trúc hệ thống thanh toán...'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="samples-bar">
            <span className="samples-label">Mẫu nhanh:</span>
            <div className="samples-list">
              {activeSamples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className="sample-pill"
                  onClick={() => {
                    setCode(sample.code);
                    setTitle(sample.title);
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="editor-header">
            <span className="field-label">
              {mode === 'ascii' ? 'ASCII Wireframe Text' : 'Mermaid Syntax'}
            </span>
            <div className="editor-actions">
              <button
                type="button"
                className="icon-text-btn"
                onClick={handlePasteCode}
                title="Dán từ clipboard"
              >
                <ClipboardPaste size={14} />
                <span>Paste</span>
              </button>
              <button
                type="button"
                className="icon-text-btn"
                onClick={() => {
                  setCode('');
                  setTitle('');
                }}
                title="Xoá nội dung"
              >
                <Trash2 size={14} />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <textarea
            className={`code-textarea ${mode === 'ascii' ? 'is-ascii' : ''}`}
            spellCheck={false}
            wrap={mode === 'ascii' ? 'off' : 'soft'}
            placeholder={
              mode === 'ascii'
                ? 'Dán khung ASCII wireframe (+---+, |...|, [_____], [ BUTTON ], [ ] Checkbox, [ LOGO: ... ]) vào đây...'
                : 'Dán đoạn mã Mermaid của bạn vào đây (flowchart, sequenceDiagram, erDiagram, quadrantChart, gitGraph...)'
            }
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={16} className="error-icon" />
              <pre className="error-text">{error}</pre>
            </div>
          )}
        </section>

        <section
          className={`preview-pane ${transparentBg ? 'is-checkerboard' : ''}`}
          aria-label="Diagram Preview"
        >
          <div className="preview-scroll">
            {svgMarkup ? (
              <div
                className="preview-stage"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
              >
                {title.trim() && <h2 className="diagram-heading">{title}</h2>}
                <div
                  ref={previewContainerRef}
                  className="mermaid-output"
                  dangerouslySetInnerHTML={{ __html: svgMarkup }}
                />
              </div>
            ) : (
              <div className="empty-state">
                <p className="empty-title">
                  {mode === 'ascii'
                    ? 'Dán mã ASCII Wireframe ở cột bên trái'
                    : 'Dán mã Mermaid ở cột bên trái'}
                </p>
                <p className="empty-sub">
                  Biểu đồ sẽ hiển thị ngay lập tức — bấm <strong>Copy Image</strong> để dán trực tiếp
                  vào Word hoặc Google Sheets.
                </p>
              </div>
            )}
          </div>

          <div className="zoom-bar" aria-label="Điều khiển phóng to thu nhỏ">
            <button
              type="button"
              className="zoom-btn"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
              title="Thu nhỏ"
            >
              <ZoomOut size={15} />
            </button>
            <button
              type="button"
              className="zoom-label"
              onClick={() => setZoom(1)}
              title="Đặt lại 100%"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className="zoom-btn"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
              title="Phóng to"
            >
              <ZoomIn size={15} />
            </button>
            <button
              type="button"
              className="zoom-btn"
              onClick={() => setZoom(1)}
              title="Vừa khung (100%)"
            >
              <Maximize2 size={14} />
            </button>
          </div>
        </section>
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}
