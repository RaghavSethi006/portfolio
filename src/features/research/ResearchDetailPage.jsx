import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STAGES,
  STAMP_NAMES,
  compileTexToHtml,
  getTexTitle,
  highlightTex,
} from './researchData';
import PdfViewer from './PdfViewer';
import './ResearchManuscript.css';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ResearchDetailPage = ({
  papers,
  activeFile,
  onSelectPaper,
  onUpdatePaperSource,
  onToggleAcceptDemo,
  onBack,
}) => {
  const activeIdx = Math.max(
    0,
    papers.findIndex((p) => p.file === activeFile)
  );
  const activePaper = papers[activeIdx] || papers[0];

  const [activeTab, setActiveTab] = useState('live');
  const [isDirtyOrBusy, setIsDirtyOrBusy] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileLogs, setCompileLogs] = useState([]);
  const [showLogs, setShowLogs] = useState(false);
  const [animNonce, setAnimNonce] = useState(0);
  const [flareAccepted, setFlareAccepted] = useState(false);
  const [stampPop, setStampPop] = useState(false);
  const [bibCopied, setBibCopied] = useState(false);
  const [renderedBody, setRenderedBody] = useState(() =>
    compileTexToHtml(activePaper.src)
  );

  const preRef = useRef(null);
  const debounceRef = useRef(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const runCompile = useCallback(
    async (paper) => {
      if (busyRef.current || !paper) return;
      busyRef.current = true;
      setIsCompiling(true);
      setIsDirtyOrBusy(true);

      if (!prefersReducedMotion) {
        const lines = [
          'This is pdfTeX, Version 3.141592653 (TeX Live 2026)',
          'entering extended mode',
          `(./${paper.file}.tex`,
          'LaTeX2e <2025-11-01>',
          '(article.cls) (katex.sty)',
          `Output written on ${paper.file}.pdf (${paper.pg} pages).`,
        ];
        setCompileLogs([]);
        setShowLogs(true);
        for (let i = 0; i < lines.length; i += 1) {
          if (!mountedRef.current) return;
          setCompileLogs((prev) => [...prev, lines[i]]);
          await sleep(110);
        }
        await sleep(160);
        if (!mountedRef.current) return;
        setShowLogs(false);
      }

      setRenderedBody(compileTexToHtml(paper.src));
      setAnimNonce((n) => n + 1);
      setIsDirtyOrBusy(false);
      setIsCompiling(false);
      busyRef.current = false;
    },
    [prefersReducedMotion]
  );

  // Scroll cleanly to top and compile whenever switching manuscript in full-page view
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    busyRef.current = false;
    setActiveTab('live');
    setFlareAccepted(false);
    setStampPop(false);
    setRenderedBody(compileTexToHtml(activePaper.src));
    runCompile(activePaper);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePaper.file]);

  const handleSourceChange = (newSrc) => {
    onUpdatePaperSource(activePaper.file, newSrc);
    setIsDirtyOrBusy(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setRenderedBody(compileTexToHtml(newSrc));
      setIsDirtyOrBusy(false);
    }, 300);
  };

  const handleEditorScroll = (e) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.target.scrollTop;
      preRef.current.scrollLeft = e.target.scrollLeft;
    }
  };

  const handleCopyBib = async () => {
    const title = getTexTitle(activePaper.src) || activePaper.short;
    const bib = `@misc{${activePaper.file.replace(/-/g, '')}2026,\n  title={${title}},\n  author={Sethi, Raghav},\n  year={2026},\n  note={${activePaper.s >= 5 ? 'Published' : activePaper.s >= 3 ? 'Preprint' : 'Working draft'}}\n}`;
    try {
      await navigator.clipboard.writeText(bib);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = bib;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (__) {}
      ta.remove();
    }
    setBibCopied(true);
    setTimeout(() => {
      if (mountedRef.current) setBibCopied(false);
    }, 1600);
  };

  const handleAcceptanceClick = () => {
    const wasPublished = activePaper.s === 5;
    onToggleAcceptDemo(activePaper.file);
    setFlareAccepted(!wasPublished);
    setStampPop(true);
  };

  const activeTitle = getTexTitle(activePaper.src);
  const linkItems = [
    ['arxiv', 'arXiv'],
    ['venue', 'Venue / DOI'],
    ['pdf', 'PDF'],
    ['code', 'Code'],
  ];

  return (
    <div className="rm-root rm-detail-page">
      <div className="rm-w rm-w-detail">
        <div className="rm-ey">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#B8960C"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3h8l4 4v14H6z" />
            <path d="M14 3v4h4M9 12h6M9 16h6" />
          </svg>
          <span>Research &amp; Publications</span>
        </div>

        <div className="rm-dh">
          <button type="button" className="rm-bk" onClick={onBack}>
            ← All manuscripts
          </button>
          <div className="rm-nv">
            <button
              type="button"
              className="rm-bk"
              aria-label="Previous manuscript"
              onClick={() =>
                onSelectPaper(
                  papers[(activeIdx + papers.length - 1) % papers.length].file
                )
              }
            >
              ‹
            </button>
            <span>
              {activeIdx + 1} / {papers.length}
            </span>
            <button
              type="button"
              className="rm-bk"
              aria-label="Next manuscript"
              onClick={() =>
                onSelectPaper(papers[(activeIdx + 1) % papers.length].file)
              }
            >
              ›
            </button>
          </div>
        </div>

        <h1 className="rm-dt">{activeTitle}</h1>

        {/* 6-Stage Publication Pipeline Rail */}
        <div className="rm-rail">
          <div className="rm-rin">
            <div className="rm-ln">
              <div
                className="rm-fill"
                style={{ width: `${(activePaper.s / 5) * 100}%` }}
              />
            </div>
            <div className="rm-sts">
              {STAGES.map((stage, i) => (
                <div
                  key={stage}
                  className={`rm-st ${i <= activePaper.s ? 'lit' : ''} ${
                    i === activePaper.s ? 'here' : ''
                  } ${flareAccepted && i === 5 ? 'flare' : ''}`}
                >
                  <i className="rm-j" />
                  <b>{stage}</b>
                  {i === 5 && activePaper.s < 5 && <em>arXiv · venue · journal</em>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive LaTeX Editor + Typeset Paper Bench */}
        <div className={`rm-bench${activeTab === 'pdf' ? ' pdfm' : ''}`}>
          <div className="rm-bh">
            <div className="rm-fn">
              <i className={`rm-led${isDirtyOrBusy ? ' b' : ''}`} />
              <span>{activePaper.file}.tex</span>
            </div>
            <div className="rm-ctl">
              <button
                type="button"
                className={`rm-tab${activeTab === 'live' ? ' on' : ''}`}
                onClick={() => setActiveTab('live')}
              >
                Live
              </button>
              <button
                type="button"
                className={`rm-tab${activeTab === 'pdf' ? ' on' : ''}`}
                onClick={() => setActiveTab('pdf')}
              >
                PDF
              </button>
              <button
                type="button"
                className="rm-cb"
                onClick={() => runCompile(activePaper)}
                disabled={isCompiling}
              >
                Compile ⌘↵
              </button>
            </div>
          </div>

          <div className="rm-bb">
            <div className="rm-ed">
              <pre
                ref={preRef}
                aria-hidden="true"
                dangerouslySetInnerHTML={{
                  __html: `${highlightTex(activePaper.src)}\n`,
                }}
              />
              <textarea
                value={activePaper.src}
                onChange={(e) => handleSourceChange(e.target.value)}
                onScroll={handleEditorScroll}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    runCompile(activePaper);
                  }
                }}
                spellCheck={false}
                wrap="off"
                aria-label="LaTeX source, editable"
              />
            </div>

            <div className="rm-pp">
              <div
                key={`sc-${animNonce}`}
                className={`rm-sc${animNonce > 0 && !prefersReducedMotion ? ' go' : ''}`}
              >
                <div className="rm-sheet">
                  <div
                    className={`rm-stp s${activePaper.s}${
                      stampPop && !prefersReducedMotion ? ' pop' : ''
                    }`}
                  >
                    {STAMP_NAMES[activePaper.s]}
                  </div>
                  <div dangerouslySetInnerHTML={{ __html: renderedBody }} />
                </div>
              </div>
              <div
                key={`scan-${animNonce}`}
                className={`rm-scan${animNonce > 0 && !prefersReducedMotion ? ' go' : ''}`}
              />
              {showLogs && (
                <div className="rm-lg">
                  {compileLogs.map((line, i) => (
                    <div
                      key={i}
                      style={/^Output/.test(line) ? { color: '#E6D08A' } : undefined}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rm-pdf">
            {activePaper.pdfUrl ? (
              <PdfViewer
                url={activePaper.pdfUrl}
                fileName={activePaper.file}
                title={activeTitle}
                totalPagesFallback={activePaper.pg}
              />
            ) : (
              <>
                <div className="rm-mk" />
                <div>/papers/{activePaper.file}.pdf</div>
                <div>PDF preview unavailable for this manuscript.</div>
              </>
            )}
          </div>
        </div>

        {/* Citation Chips + Acceptance Simulator */}
        <div className="rm-cr">
          {linkItems.map(([key, label]) =>
            activePaper.links[key] ? (
              <a
                key={key}
                className="rm-chip"
                href={activePaper.links[key]}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label} ↗
              </a>
            ) : (
              <span key={key} className="rm-chip">
                {label} · pending
              </span>
            )
          )}
          <button type="button" className="rm-chip" onClick={handleCopyBib}>
            {bibCopied ? 'BibTeX copied' : 'BibTeX'}
          </button>
          <button
            type="button"
            className="rm-sim"
            onClick={handleAcceptanceClick}
          >
            {activePaper.s === 5
              ? '↺ reset demo'
              : '▸ demo: simulate acceptance'}
          </button>
        </div>

        {/* Lab Notebook */}
        <div className="rm-log">
          <h4>Lab notebook</h4>
          <div>
            {activePaper.log.map(([date, note], idx) => (
              <div className="rm-lr" key={idx}>
                <time>{date}</time>
                <span>{note}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ResearchDetailPage);
