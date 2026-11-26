import React, { useMemo, useState } from 'react';
import {
  STAGES,
  STAMP_NAMES,
  getTexAbstract,
  getTexAuthor,
  getTexTitle,
  inlineTex,
} from './researchData';
import './ResearchManuscript.css';

const ResearchManuscript = ({ papers, onOpenPaper }) => {
  const [standIdx, setStandIdx] = useState(0);

  const shelfSummary = useMemo(() => {
    const countStage = (stage) => papers.filter((p) => p.s === stage).length;
    const inProgress = papers.filter((p) => p.s < 3).length;
    return [
      `${papers.length} manuscripts`,
      inProgress ? `${inProgress} in progress` : null,
      countStage(3) ? `${countStage(3)} preprint` : null,
      countStage(4) ? `${countStage(4)} in review` : null,
      countStage(5) ? `${countStage(5)} published` : null,
    ]
      .filter(Boolean)
      .join(' · ');
  }, [papers]);

  const standPaper = papers[standIdx] || papers[0];
  const standTitle = getTexTitle(standPaper.src);
  const standAuthor = getTexAuthor(standPaper.src);
  const standAbstract = getTexAbstract(standPaper.src);

  return (
    <section
      id="research"
      className="rm-root scroll-mt-24"
      aria-label="Research and Publications"
    >
      <div className="rm-w">
        <div>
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
          <h2 className="rm-t">Papers in progress.</h2>
          <p className="rm-sub">Written in LaTeX. Compiled in public.</p>
        </div>

        <div className="rm-view">
          <div className="rm-shelf">
            <div>
              <div className="rm-books">
                {papers.map((p, i) => (
                  <button
                    key={p.file}
                    type="button"
                    className={`rm-spine${p.s === 5 ? ' pub' : ''}${
                      standIdx === i ? ' on' : ''
                    }`}
                    style={{
                      '--i': i,
                      height: `${Math.round(215 + Math.min(p.pg, 36) * 2.8)}px`,
                    }}
                    aria-label={`${p.short}: ${STAGES[p.s]}`}
                    onMouseEnter={() => setStandIdx(i)}
                    onFocus={() => setStandIdx(i)}
                    onClick={() => {
                      setStandIdx(i);
                      onOpenPaper?.(p.file);
                    }}
                  >
                    <span className="rm-pips">
                      {STAGES.map((_, j) => (
                        <i key={j} className={j <= p.s ? 'l' : ''} />
                      ))}
                    </span>
                    <span className="rm-spine-meta">
                      <em className="rm-ttl">{p.short}</em>
                      <span className="rm-spine-sub">{getTexTitle(p.src)}</span>
                    </span>
                  </button>
                ))}
                <div className="rm-slot">
                  <span>next manuscript</span>
                </div>
              </div>
              <div className="rm-plank" />
              <div className="rm-cnt">{shelfSummary}</div>
            </div>

            <div className="rm-stand">
              <div className="rm-sw" key={standPaper.file}>
                <div className={`rm-stp s${standPaper.s}`}>
                  {STAMP_NAMES[standPaper.s]}
                </div>
                <div className="rm-stat">
                  {STAGES[standPaper.s]} · {standPaper.pg} pages
                </div>
                <h3 dangerouslySetInnerHTML={{ __html: inlineTex(standTitle, []) }} />
                <div
                  className="rm-au"
                  dangerouslySetInnerHTML={{ __html: inlineTex(standAuthor, []) }}
                />
                <p dangerouslySetInnerHTML={{ __html: standAbstract }} />
                <button
                  type="button"
                  className="rm-open"
                  onClick={() => onOpenPaper?.(standPaper.file)}
                >
                  Open manuscript
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default React.memo(ResearchManuscript);
