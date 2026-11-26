import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

const PdfViewer = ({ url, fileName, title, totalPagesFallback }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(totalPagesFallback || 1);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(720);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState('');

  // Track container width for crisp responsive scaling
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setContainerWidth(w);
    };

    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Load PDF document whenever url changes
  useEffect(() => {
    if (!url) return undefined;
    let cancelled = false;

    setLoading(true);
    setError('');
    setPageNumber(1);
    setZoom(1);
    setPdfDoc(null);

    const loadingTask = pdfjsLib.getDocument({
      url,
      withCredentials: false,
    });

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          doc.destroy();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages || totalPagesFallback || 1);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || 'Unable to load PDF preview.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
      }
      loadingTask.destroy().catch(() => {});
    };
  }, [url, totalPagesFallback]);

  // Render active page to high-DPI canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return undefined;
    let cancelled = false;

    const renderPage = async () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
      }

      setRendering(true);
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const maxStageWidth = Math.max(240, Math.min(containerWidth - 16, 760));
        const fitScale = (maxStageWidth / baseViewport.width) * zoom;
        const viewport = page.getViewport({ scale: fitScale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const ctx = canvas.getContext('2d');
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const task = page.render({
          canvasContext: ctx,
          viewport,
        });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          setError('Unable to render this PDF page.');
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
      }
    };
  }, [pdfDoc, pageNumber, zoom, containerWidth]);

  return (
    <div className="rm-pdf-wrap" ref={wrapRef}>
      <div className="rm-pdf-bar">
        <div className="rm-pdf-nav">
          <button
            type="button"
            className="rm-bk"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={pageNumber <= 1 || loading}
            aria-label="Previous PDF page"
          >
            ‹ Prev
          </button>
          <span className="rm-pdf-pg">
            Page {pageNumber} / {numPages}
          </span>
          <button
            type="button"
            className="rm-bk"
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            disabled={pageNumber >= numPages || loading}
            aria-label="Next PDF page"
          >
            Next ›
          </button>
        </div>

        <div className="rm-pdf-tools">
          <button
            type="button"
            className="rm-bk"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            disabled={zoom <= 0.7 || loading}
            aria-label="Zoom out"
          >
            −
          </button>
          <span className="rm-pdf-zoom">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="rm-bk"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            disabled={zoom >= 1.6 || loading}
            aria-label="Zoom in"
          >
            +
          </button>
          <a
            href={url}
            download={`${fileName || 'manuscript'}.pdf`}
            className="rm-chip"
          >
            Download ↓
          </a>
        </div>
      </div>

      <div className="rm-pdf-stage" aria-label={title || 'PDF Manuscript Viewer'}>
        {loading && (
          <div className="rm-pdf-state">Rendering working draft PDF…</div>
        )}
        {error && !loading && (
          <div className="rm-pdf-state">
            <span>{error}</span>
            <a
              href={url}
              download={`${fileName || 'manuscript'}.pdf`}
              className="rm-chip"
            >
              Download PDF ↓
            </a>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className={`rm-pdf-canvas${loading || error ? ' hidden' : ''}${
            rendering ? ' is-rendering' : ''
          }`}
        />
      </div>
    </div>
  );
};

export default React.memo(PdfViewer);
