import katex from 'katex';

export const STAGES = [
  'Hypothesis',
  'Experiments',
  'Draft',
  'Preprint',
  'In review',
  'Published',
];

export const STAMP_NAMES = [
  'IN PROGRESS',
  'IN PROGRESS',
  'DRAFT',
  'PREPRINT · NOT PEER REVIEWED',
  'UNDER PEER REVIEW',
  'PUBLISHED',
];

export const INITIAL_PAPERS = [
  {
    short: 'StockBench',
    file: 'stock-ml-benchmark',
    pg: 32,
    s: 2,
    pdfUrl: '/assets/aistudio/Which_Paradigm_Wins_Stock_ML_Benchmark_Paper__2__0f4bae34.pdf',
    links: {
      pdf: '/assets/aistudio/Which_Paradigm_Wins_Stock_ML_Benchmark_Paper__2__0f4bae34.pdf',
    },
    log: [
      ['Sep 2026', 'Completed 6,892-word manuscript draft across 208 instrument-fold blocks'],
      ['Sep 2026', 'Quarantined 2024–2026 nested hybrid evaluation (HLN-DM p = 0.024)'],
      ['Aug 2026', 'Isolated 5y, 10y, and 20y causal lookbacks across 13 equities + BTC-USD'],
    ],
    src: String.raw`\documentclass{article}
\title{A Controlled Walk-Forward Benchmark of Tree Ensembles, Deep Sequence Models, and Reinforcement Learning for Daily Stock Return Prediction, and a Nested Regime-Conditioned Hybrid}
\author{Raghav Sethi \\ University of Alberta}
\begin{document}
\maketitle

\begin{abstract}
We present a controlled, multi-paradigm walk-forward benchmark across 13 continuous 20-year US equity instruments (12 sector equities and SPY, spanning September 2006 to September 2026; out-of-sample 2010–2026) plus a segregated Bitcoin (BTC-USD, 2016–2026) robustness track. Evaluating eight Track 1 predictors (Ridge, Random Forest, XGBoost, LSTM, GRU, compact Transformer, Historical Mean, Naive Persistence) and ten Track 2 trading strategies under an Open-to-Close protocol that eliminates overnight gap leakage, we isolate causal lookback depth (5y, 10y, expanding) and validate an unsupervised regime-conditioned hybrid inside a strictly nested walk-forward design. Standalone XGBoost achieves the lowest error ($\mathrm{RMSE} = 0.0163$) and highest standalone Sharpe ($0.96$ net of 5 bps, $\mathrm{DSR}\;p = 0.038$), while the nested hybrid reaches Sharpe $1.19$, cuts max drawdown by $20.9\%$, and confirms statistical edge on a quarantined 2024–2026 confirmation window ($\mathrm{HLN\text{-}DM}\;p = 0.024$).
\end{abstract}

\section{Introduction \& Protocol}
Financial return benchmarks frequently confound training history length with market-regime difficulty, credit unearned overnight gaps, or tune hybrid rules post hoc on the evaluation set. Across $13 \times 16 = 208$ instrument-fold blocks and $D = 18$ technical plus point-in-time FRED macroeconomic features, we enforce a strict five-trading-day purge and embargo boundary~\cite{lopez2018}:
\begin{equation}
T_{k,\mathrm{test}}^{\mathrm{start}} - T_{k,\mathrm{train}}^{\mathrm{end}} \ge 5\text{ trading days}
\end{equation}
All trades execute at market open $O_{t+1}$ and close at $C_{t+1}$ to prevent overnight lookahead leakage, with proportional transaction cost $c = 5\text{ bps}$:
\begin{equation}
R_{t+1}^{\mathrm{strat}} = s_{t+1}\!\left(\frac{C_{t+1}}{O_{t+1}} - 1\right) - c\,|s_{t+1} - s_t|
\end{equation}

\section{Regime Clustering \& Nested Hybrid}
Within each in-sample fold $T_{k,\mathrm{train}}$, market states are partitioned without target leakage using PCA ($90\%$ variance) and $k$-means ($k = 4$) sorted by risk-adjusted return: Low-Volatility Bull ($\sim 46\%$), High-Volatility Expansion ($\sim 27\%$), Crisis Shock ($\sim 12\%$), and Sideways Mean-Reversion ($\sim 15\%$). Specialists are assigned strictly in-sample (XGBoost in calm regimes, ridge-blended GRU+XGBoost in volatile expansions, Random Forest in sideways drift, and risk-off cash preservation during crisis dislocations), then frozen for untouched out-of-sample deployment.

\section{Benchmark Results}
Statistical inference uses cross-sectionally aggregated Panel Diebold-Mariano tests with Harvey-Leybourne-Newbold correction~\cite{harvey1997} and Newey-West HAC variance, paired with Deflated Sharpe Ratios~\cite{bailey2014}.

\begin{table}
\caption{16-Year Out-of-Sample Equity Performance (2010–2026, net of 5 bps).}
\begin{tabular}{lllll}
\toprule
Model & RMSE & DA (\%) & Sharpe & Max DD \\
\midrule
Nested Hybrid & 0.0155 & 56.8\% & 1.19 & -14.4\% \\
XGBoost & 0.0163 & 55.4\% & 0.96 & -18.2\% \\
LSTM & 0.0165 & 54.1\% & 0.75 & -23.5\% \\
GRU & 0.0166 & 53.9\% & 0.73 & -22.9\% \\
Random Forest & 0.0167 & 53.8\% & 0.71 & -22.1\% \\
Transformer & 0.0169 & 52.6\% & 0.57 & -25.4\% \\
Ridge Regression & 0.0173 & 51.4\% & 0.44 & -27.8\% \\
PPO (FinRL) & — & — & 0.36 & -36.2\% \\
\bottomrule
\end{tabular}
\end{table}

\section{Key Findings}
\begin{itemize}
\item \textbf{Tabular tree efficiency:} XGBoost dominates standalone daily equity forecasting and outperforms deep sequence models in calm regimes, whereas continuous-action PPO suffers high-turnover degradation ($>118\times$).
\item \textbf{Causal lookback sensitivity:} Expanding history boosts deep sequence Sharpe ($0.54 \to 0.75$) and moderately helps XGBoost ($0.88 \to 0.96$), while Ridge saturates immediately.
\item \textbf{Crypto 24/7 robustness:} On BTC-USD (2016–2026, $\sigma_{\mathrm{ann}} \approx 64.2\%$), recurrent GRU ($0.88$) and LSTM ($0.84$) surpass XGBoost ($0.72$).
\item \textbf{Quarantined confirmation:} On untouched 2024–2026 folds, the nested hybrid achieves Sharpe $1.15$, $\mathrm{RMSE} = 0.0155$, and statistically significant loss reduction ($\mathrm{DM}^* = 2.28, p = 0.024$).
\end{itemize}

\begin{thebibliography}{9}
\bibitem{lopez2018} López de Prado, M. Advances in Financial Machine Learning. John Wiley \& Sons, 2018.
\bibitem{bailey2014} Bailey, D. H., \& López de Prado, M. The Deflated Sharpe Ratio. J. Portfolio Management, 2014.
\bibitem{harvey1997} Harvey, D., Leybourne, S., \& Newbold, P. Testing the equality of prediction mean squared errors. Int. J. Forecasting, 1997.
\end{thebibliography}
\end{document}`,
  },
  {
    short: 'PDO Systems',
    file: 'persistent-digital-organisms',
    pg: 6,
    s: 2,
    pdfUrl: '/assets/aistudio/persistent_digital_organisms_paper_9db1c127.pdf',
    links: {
      pdf: '/assets/aistudio/persistent_digital_organisms_paper_9db1c127.pdf',
    },
    log: [
      ['Nov 2026', 'Reconciled 5-seed benchmark across 2,500 episodes (N = 1,000 steady-state)'],
      ['Nov 2026', 'Confirmed behavioral KL divergence D_KL = 2.8899 (p < 0.001) across species'],
      ['Oct 2026', 'Implemented zero-dependency Python 3.10+ SQLite/JSON persistence runtime'],
    ],
    src: String.raw`\documentclass{article}
\title{Persistent Digital Organisms: A Formal Systems Framework for Homeostatically Regulated, Continually Adapting Autonomous Software Entities}
\author{Raghav Sethi \\ University of Alberta}
\begin{document}
\maketitle

\begin{abstract}
Contemporary autonomous agents operate predominantly as ephemeral, prompt-reactive executors lacking durable physiological dynamics between invocations. We formulate Persistent Digital Organisms (PDOs) as a formal 7-tuple $\mathcal{O} = \langle S, \Sigma, \pi, A, M, R, T \rangle$ coupling durable SQLite/JSON persistence, homeostatic setpoint regulation around $s^* = (70.0, 30.0, 80.0)$, episodic memory, and phenotypic species constraints~\cite{keramati2011}. Across 500-episode longitudinal task streams and five seeds ($N = 1,000$ steady-state episodes), PDO Generalist reaches fitness $0.3148 \pm 0.2099$, statistically outperforming stateless Greedy LLM ($0.2965 \pm 0.2254$, $p = 0.0387$) and Tabular Q-Learning ($0.2423 \pm 0.2367$, $p < 0.0001$), while Coding and Research phenotypes diverge sharply ($D_{\mathrm{KL}} = 2.8899$, permutation $p < 0.001$).
\end{abstract}

\section{Formal Mathematical Framework}
A digital organism maintains physiological state $S_t = (e_t, \sigma_t, s_t, t) \in [0,100]^3 \times \mathbb{N}$ tracking metabolic energy $e_t$, environmental stress $\sigma_t$, and stability $s_t$. Homeostatic vitality is measured geometrically as the normalized Euclidean complement to setpoint $s^*$:
\begin{equation}
H(S_t) = 1 - \frac{\|(e_t, \sigma_t, s_t) - s^*\|_2}{\|S_{\max} - S_{\min}\|_2}
\end{equation}
Each tool invocation balances task success, quality $q_t$, normalized cost $c_t / c_{\max}$, and latency $l_t / l_{\max}$:
\begin{equation}
r_t = 0.40 \cdot \mathrm{success} + 0.30 \cdot q_t - 0.20\,\frac{c_t}{c_{\max}} - 0.10\,\frac{l_t}{l_{\max}}
\end{equation}
Exploration $\varepsilon_{\mathrm{eff}}(S_t)$ throttles dynamically under stress, while low energy penalizes expensive tools and updates action weights via advantage-weighted adaptation.

\section{Systems Architecture \& Species}
Serialized SQLite/JSON checkpoints let the organism survive process restarts without cognitive loss~\cite{wang2023}. We define three phenotypic trait vectors $\Sigma = (w_{\mathrm{eff}}, w_{\mathrm{exp}}, w_{\mathrm{prec}}, w_{\mathrm{risk}})$ governing tool priors across a six-tool registry: \textbf{Coding Organism} ($w_{\mathrm{prec}} = 0.90, w_{\mathrm{exp}} = 0.05$), \textbf{Research Organism} ($w_{\mathrm{exp}} = 0.25, w_{\mathrm{risk}} = 0.40$), and \textbf{Generalist Organism} (balanced access).

\section{Empirical Results}
\begin{table}
\caption{Main Steady-State Results (N = 1,000 episodes across 5 seeds).}
\begin{tabular}{llll}
\toprule
System / Architecture & Steady-State Mean & Homeostasis H & p vs. PDO \\
\midrule
Static Workflow (Oracle) & 0.3710 ± 0.1791 & 0.7800 & < 0.0001 \\
PDO (No Adapt Ablation) & 0.3319 ± 0.2060 & 0.8568 & < 0.0001 \\
PDO (Generalist) & 0.3148 ± 0.2099 & 0.8583 & — \\
PDO (No Homeo Ablation) & 0.3146 ± 0.2103 & 1.0000 & 0.7032 \\
Greedy LLM Agent & 0.2965 ± 0.2254 & 0.7000 & 0.0387 \\
PDO (Coding Species) & 0.2742 ± 0.2103 & 0.8044 & < 0.0001 \\
Q-Learning (Tabular) & 0.2423 ± 0.2367 & 0.7500 & < 0.0001 \\
Random Policy & 0.1169 ± 0.1957 & 0.5500 & < 0.0001 \\
\bottomrule
\end{tabular}
\end{table}

\section{Discussion}
\begin{itemize}
\item \textbf{Phenotypic specialization:} Under identical tasks, Coding converged to $36.6\%$ cached lookup while Research shifted toward deep search and LLM reasoning ($D_{\mathrm{KL}} = 2.8899$).
\item \textbf{Honest stationary bounds:} A hardcoded Oracle beats adaptive PDO ($0.3710$ vs. $0.3148$), reflecting the expected $\varepsilon_{\mathrm{eff}} \ge 0.02$ exploration tax in stationary environments and early-episode cold-start depletion ($3.2\%$ of trials).
\end{itemize}

\begin{thebibliography}{9}
\bibitem{keramati2011} Keramati, M., \& Gutkin, B. A reinforcement learning theory for homeostatic regulation. NeurIPS, 2011.
\bibitem{wang2023} Wang, G., et al. Voyager: An open-ended embodied agent with large language models. arXiv:2305.16291, 2023.
\end{thebibliography}
\end{document}`,
  },
  {
    short: 'SkillPrune',
    file: 'skillprune-agent-libraries',
    pg: 19,
    s: 2,
    pdfUrl: '/assets/aistudio/main_b74b1726.pdf',
    links: {
      pdf: '/assets/aistudio/main_b74b1726.pdf',
    },
    log: [
      ['Jul 2026', 'Completed 45 experimental runs on CodeRepeat, DataFlow, and ScaleStress'],
      ['Jun 2026', 'Isolated merge, score, and prune ablations (+5.3 pp over naive accumulator)'],
      ['May 2026', 'Evaluated Llama 3.1 8B + all-MiniLM-L6-v2 under sandboxed execution'],
    ],
    src: String.raw`\documentclass{article}
\title{Does Skill Quality Control Determine Whether Self-Expanding Agent Libraries Help or Hurt LLM Agent Performance?}
\author{Raghav Sethi \\ University of Alberta}
\begin{document}
\maketitle

\begin{abstract}
Self-expanding skill libraries enable LLM agents to store reusable functions across episodes, yet autonomous libraries can actively degrade performance. Using Llama 3.1 8B and \texttt{all-MiniLM-L6-v2} embeddings across three benchmarks (CodeRepeat, DataFlow, and ScaleStress; 45 runs across three seeds), we isolate library-time quality control as an independent variable via \textbf{SkillPrune}: semantic merging of near-duplicate skills ($\sigma = 0.92$), historical utility scoring, and periodic pruning every $K = 10$ episodes. Naive accumulation drops $14.3$ percentage points over 100 CodeRepeat episodes due to retrieval interference, whereas SkillPrune outperforms it by $5.3$ pp ($0.510$ vs. $0.457$) and matches accuracy on ScaleStress ($0.803$ vs. $0.813$) while shrinking libraries by $55\text{--}67\%$.
\end{abstract}

\section{Taxonomy \& Library Pollution}
Mapping prior agents (Toolformer, LATM~\cite{cai2023}, Voyager~\cite{wang2023}, SkillWeaver~\cite{zheng2024}, SkillOps~\cite{niu2025}) along representation, generation, quality control, timescale, and evaluation coupling reveals that library-time curation under fixed generation remains untested. Unmaintained stores suffer \emph{library pollution} and skill shadowing~\cite{song2026}: near-duplicate skills crowd top-$k$ cosine retrieval and inject wrong variants into context.

\section{SkillPrune Mechanism}
Each stored skill $j$ tracks retrievals $r_j$ and successful retrievals $u_j$ to score historical utility:
\begin{equation}
\mathrm{UtilityScore}(j) = \frac{u_j}{r_j + \varepsilon}
\end{equation}
Before pruning, connected components of semantically redundant skills with $\cos(\mathbf{e}_i, \mathbf{e}_j) > \sigma$ ($\sigma = 0.92$) are merged, keeping the highest-utility entry. Any skill with sufficient evidence ($r_j \ge n_{\min} = 3$) and $\mathrm{UtilityScore}(j) < \tau$ ($\tau = 0.30$) is pruned:
\begin{equation}
r_j \ge n_{\min} \quad \text{and} \quad \mathrm{UtilityScore}(j) < \tau
\end{equation}

\section{Empirical & Ablation Results}
\begin{table}
\caption{CodeRepeat Ablation Results (Pass@1 across 3 seeds, 100 episodes).}
\begin{tabular}{ll}
\toprule
Variant & Pass@1 (Mean ± SD) \\
\midrule
Stateless Baseline (A) & 0.543 ± 0.029 \\
Full SkillPrune (C) & 0.510 ± 0.045 \\
Naive Accumulator (B) & 0.457 ± 0.013 \\
C without Merge & 0.440 ± 0.054 \\
C without Score & 0.407 ± 0.045 \\
C without Prune & 0.350 ± 0.059 \\
\bottomrule
\end{tabular}
\end{table}

\section{Three Regimes of Self-Expanding Libraries}
\begin{itemize}
\item \textbf{Low-transfer, reliable synthesis (CodeRepeat):} Naive accumulation degrades $-14.3$ pp; pruning accounts for $64\%$ of SkillPrune's recovery ($+5.3$ pp), though fixed context overhead still trails stateless prompting ($0.510$ vs. $0.543$).
\item \textbf{High-transfer, reliable synthesis (ScaleStress):} Both library agents gain $+25.6$ to $+26.6$ pp over stateless ($0.547$), while SkillPrune trims library size $55\text{--}67\%$ with negligible maintenance cost ($<400$ tokens/cycle).
\item \textbf{Sparse synthesis (DataFlow):} When synthesis produces only $0\text{--}4$ skills, pruning removes the agent's scarce skills—demonstrating that synthesis reliability gates when library curation helps.
\end{itemize}

\begin{thebibliography}{9}
\bibitem{wang2023} Wang, G., et al. Voyager: An open-ended embodied agent with large language models. arXiv:2305.16291, 2023.
\bibitem{cai2023} Cai, T., et al. Large language models as tool makers. arXiv:2305.17126, 2023.
\bibitem{zheng2024} Zheng, B., et al. SkillWeaver: Web agents can self-improve by discovering and honing skills. arXiv:2410.16415, 2024.
\bibitem{niu2025} Niu, R., et al. SkillOps: Skill library operations for LLM agents. arXiv:2503.01428, 2025.
\bibitem{song2026} Song, H., \& Wei, S. More skills, worse agents? Skill shadowing degrades performance. arXiv:2605.24050, 2026.
\end{thebibliography}
\end{document}`,
  },
];

export const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const renderKatex = (t, displayMode) => {
  try {
    return katex.renderToString(t, {
      output: 'mathml',
      displayMode,
      throwOnError: false,
    });
  } catch (_) {
    return esc(t);
  }
};

export function inlineTex(t, cites) {
  const mathTokens = [];
  let text = t.replace(/\$([^$]+)\$/g, (_, m) => {
    mathTokens.push(renderKatex(m, false));
    return `\uE000${mathTokens.length - 1}\uE001`;
  });

  text = esc(text)
    .replace(/\\textbf\{([^}]*)\}/g, '<b>$1</b>')
    .replace(/\\(?:textit|emph)\{([^}]*)\}/g, '<i>$1</i>')
    .replace(/\\texttt\{([^}]*)\}/g, '<code>$1</code>')
    .replace(/\\cite\{([^}]*)\}/g, (_, k) => {
      const nums = k.split(',').map((raw) => {
        const key = raw.trim();
        let i = cites.indexOf(key);
        if (i < 0) i = cites.push(key) - 1;
        return i + 1;
      });
      return `[${nums.join(', ')}]`;
    })
    .replace(/\\%/g, '%')
    .replace(/\\&amp;/g, '&amp;')
    .replace(/~/g, '\u00a0')
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/\\\\/g, '<br>');

  return text.replace(/\uE000(\d+)\uE001/g, (_, i) => mathTokens[Number(i)]);
}

export function getTexTitle(src) {
  return src.match(/\\title\{([^}]*)\}/)?.[1] || '';
}

export function getTexAuthor(src) {
  return (src.match(/\\author\{([^}]*)\}/)?.[1] || '').split('\\\\')[0];
}

export function getTexAbstract(src) {
  const m = src.match(/\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/);
  return m ? inlineTex(m[1].trim(), []) : '';
}

export function compileTexToHtml(src) {
  const cleaned = src.replace(/(^|[^\\])%.*$/gm, '$1');
  const getCmd = (c) => {
    const m = cleaned.match(new RegExp(`\\\\${c}\\{([^}]*)\\}`));
    return m ? m[1] : '';
  };

  let bodyStr = cleaned.split('\\begin{document}')[1] || cleaned;
  bodyStr = bodyStr.split('\\end{document}')[0];
  bodyStr = bodyStr
    .replace(/\\(?:documentclass|usepackage)(?:\[[^\]]*\])?\{[^}]*\}/g, '')
    .replace(/\\(?:title|author|date)\{[^}]*\}/g, '')
    .replace(/\\label\{[^}]*\}/g, '');

  const cites = [];
  const bibs = {};
  let out = '';
  const secNums = [0, 0];
  let eqNum = 0;
  let tblNum = 0;
  let last = 0;
  let match;

  const re =
    /\\begin\{(abstract|itemize|enumerate|equation\*?|align\*?|table|tabular|thebibliography)\}(?:\{[^}]*\})?([\s\S]*?)\\end\{\1\}|\\((?:sub){0,2})section\*?\{([^}]*)\}|\\maketitle|\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]/g;

  const emitParagraphs = (chunk) => {
    chunk
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .forEach((p) => {
        out += `<p>${inlineTex(p, cites)}</p>`;
      });
  };

  const renderTable = (tableBody) => {
    const rows = tableBody
      .replace(/\\(?:hline|toprule|midrule|bottomrule)/g, '')
      .split('\\\\')
      .map((x) => x.trim())
      .filter(Boolean)
      .map((r) => r.split('&').map((c) => inlineTex(c.trim(), cites)));

    return `<table>${rows
      .map(
        (r, i) =>
          `<tr>${r.map((c) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`
      )
      .join('')}</table>`;
  };

  while ((match = re.exec(bodyStr)) !== null) {
    emitParagraphs(bodyStr.slice(last, match.index));
    last = re.lastIndex;
    const [all, env, body, sub, sec, d1, d2] = match;

    if (all === '\\maketitle') {
      out += `<h1>${inlineTex(getCmd('title'), cites)}</h1><div class="rm-au">${inlineTex(
        getCmd('author'),
        cites
      )}</div>`;
    } else if (env === 'abstract') {
      out += `<div class="rm-abs"><b>Abstract</b><p>${inlineTex(body.trim(), cites)}</p></div>`;
    } else if (env === 'itemize' || env === 'enumerate') {
      const tag = env === 'itemize' ? 'ul' : 'ol';
      out += `<${tag}>${body
        .split('\\item')
        .slice(1)
        .map((x) => `<li>${inlineTex(x.trim(), cites)}</li>`)
        .join('')}</${tag}>`;
    } else if (/^equation/.test(env || '')) {
      out += `<div class="rm-eq">${renderKatex(body.trim(), true)}<span>(${++eqNum})</span></div>`;
    } else if (/^align/.test(env || '')) {
      out += `<div class="rm-eq">${renderKatex(
        `\\begin{aligned}${body}\\end{aligned}`,
        true
      )}<span>(${++eqNum})</span></div>`;
    } else if (env === 'tabular') {
      out += `<div class="rm-tw">${renderTable(body)}</div>`;
    } else if (env === 'table') {
      const t = body.match(/\\begin\{tabular\}(?:\{[^}]*\})?([\s\S]*?)\\end\{tabular\}/);
      const c = body.match(/\\caption\{([^}]*)\}/);
      out += `<div class="rm-tw">${
        c ? `<div class="rm-cap">Table ${++tblNum}: ${inlineTex(c[1], cites)}</div>` : ''
      }${t ? renderTable(t[1]) : ''}</div>`;
    } else if (env === 'thebibliography') {
      body
        .split('\\bibitem')
        .slice(1)
        .forEach((x) => {
          const q = x.match(/^\{([^}]*)\}([\s\S]*)/);
          if (q) bibs[q[1]] = q[2].trim();
        });
    } else if (sub !== undefined) {
      if (sub === '') {
        secNums[0]++;
        secNums[1] = 0;
        out += `<h2>${secNums[0]}&ensp;${inlineTex(sec, cites)}</h2>`;
      } else if (sub === 'sub') {
        secNums[1]++;
        out += `<h3>${secNums[0]}.${secNums[1]}&ensp;${inlineTex(sec, cites)}</h3>`;
      } else {
        out += `<h3>${inlineTex(sec, cites)}</h3>`;
      }
    } else {
      out += `<div class="rm-eq">${renderKatex((d1 || d2).trim(), true)}</div>`;
    }
  }

  emitParagraphs(bodyStr.slice(last));
  if (cites.length) {
    out +=
      '<h2>References</h2>' +
      cites
        .map((k, i) => `<div class="rm-ref">[${i + 1}] ${inlineTex(bibs[k] || k, [])}</div>`)
        .join('');
  }
  return out;
}

export const highlightTex = (s) =>
  esc(s).replace(
    /(\\[%$])|(%.*$)|(\$\$?[^$]*\$\$?)|(\\[a-zA-Z]+)/gm,
    (a, e, c, mm, k) =>
      e ? e : c ? `<i class="c">${c}</i>` : mm ? `<i class="m">${mm}</i>` : `<i class="k">${k}</i>`
  );
