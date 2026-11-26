import React, { useEffect, useState, useCallback } from 'react';

import Navigation from './components/layout/Navigation';
import Footer from './components/layout/Footer';
import HeroSection from './components/ui/HeroSection';
import AboutPage from './features/about/AboutPage';
import ProjectsPage from './features/projects/ProjectsPage';
import ProjectDetailPage from './features/projects/ProjectDetailPage';
import AllProjectsPage from './features/projects/AllProjectsPage';
import ResumePage from './features/resume/ResumePage';
import SkillsHUD from './features/skills/SkillsHUD';
import ReviewsPage from './features/reviews/ReviewsPage';
import ContactSection from './features/contact/ContactSection';
import { reviews as fallbackReviews } from './data/profile';
import projectsData from './data/projects';
import { fetchTestimonials } from './utils/googleSheet';
import NeuralBackground from './components/ui/NeuralBackground';
import InterestsStrip from './components/ui/InterestsStrip';
import DataTicker from './components/ui/DataTicker';
import ResearchManuscript from './features/research/ResearchManuscript';
import ResearchDetailPage from './features/research/ResearchDetailPage';
import { INITIAL_PAPERS } from './features/research/researchData';
import SectionDivider from './components/ui/SectionDivider';
import StatementBand from './components/ui/StatementBand';
import AITerminal from './components/layout/AITerminal';
import CustomCursor from './components/ui/CustomCursor';

const sectionIds = ['home', 'about', 'projects', 'resume', 'skills', 'research', 'reviews', 'contact'];

const App = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [reviews, setReviews] = useState(fallbackReviews);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [viewAllProjects, setViewAllProjects] = useState(false);
  const [activeResearchFile, setActiveResearchFile] = useState(null);
  const [papers, setPapers] = useState(() =>
    INITIAL_PAPERS.map((p) => ({
      ...p,
      s0: p.s,
      l0: { ...p.links },
      links: { ...p.links },
    }))
  );

  const activeProject = projectsData.find((project) => project.id === activeProjectId);

  useEffect(() => {
    fetchTestimonials().then((sheetReviews) => {
      if (sheetReviews.length > 0) {
        const existingKeys = new Set(fallbackReviews.map((r) => r.author + r.quote));
        const unique = sheetReviews.filter((r) => !existingKeys.has(r.author + r.quote));
        if (unique.length > 0) setReviews([...unique, ...fallbackReviews]);
      }
    });
  }, []);

  useEffect(() => {
    if (activeProjectId || viewAllProjects || activeResearchFile) return undefined;

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-20% 0px -75% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [activeProjectId, viewAllProjects, activeResearchFile]);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      const match = hash.match(/^#project-(\d+)$/);
      if (match) {
        const projectId = Number(match[1]);
        if (projectsData.some((project) => project.id === projectId)) {
          setActiveProjectId(projectId);
          setViewAllProjects(false);
          setActiveResearchFile(null);
          return;
        }
      }
      const researchMatch = hash.match(/^#research-([a-z0-9-]+)$/);
      if (researchMatch) {
        const researchFile = researchMatch[1];
        if (INITIAL_PAPERS.some((paper) => paper.file === researchFile)) {
          setActiveResearchFile(researchFile);
          setActiveProjectId(null);
          setViewAllProjects(false);
          setActiveSection('research');
          return;
        }
      }
      if (hash === '#all-projects' || hash.startsWith('#all-projects?')) {
        setViewAllProjects(true);
        setActiveProjectId(null);
        setActiveResearchFile(null);
        return;
      }
      setActiveProjectId(null);
      setViewAllProjects(false);
      setActiveResearchFile(null);
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleNavigate = useCallback((sectionId) => {
    if (activeProjectId || viewAllProjects || activeResearchFile) {
      window.history.pushState('', document.title, window.location.pathname + window.location.search);
      setActiveProjectId(null);
      setViewAllProjects(false);
      setActiveResearchFile(null);
    }

    setActiveSection(sectionId);
    window.setTimeout(() => {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 0);
  }, [activeProjectId, viewAllProjects, activeResearchFile]);

  const handleOpenProject = useCallback((projectId) => {
    setActiveProjectId(projectId);
    setViewAllProjects(false);
    setActiveResearchFile(null);
    setActiveSection('projects');
    window.location.hash = `project-${projectId}`;
  }, []);

  const handleNavigateToAllProjects = useCallback(() => {
    setViewAllProjects(true);
    setActiveProjectId(null);
    setActiveResearchFile(null);
    setActiveSection('projects');
    window.location.hash = 'all-projects';
  }, []);

  const handleBackToProjects = useCallback(() => {
    window.history.pushState('', document.title, window.location.pathname + window.location.search);
    setActiveProjectId(null);
    setViewAllProjects(false);
    setActiveResearchFile(null);
    setActiveSection('projects');
    window.setTimeout(() => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }, []);

  const handleBackFromAllProjects = useCallback(() => {
    window.history.pushState('', document.title, window.location.pathname + window.location.search);
    setViewAllProjects(false);
    setActiveProjectId(null);
    setActiveResearchFile(null);
    setActiveSection('projects');
    window.setTimeout(() => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }, []);

  const handleOpenResearch = useCallback((file) => {
    setActiveResearchFile(file);
    setActiveProjectId(null);
    setViewAllProjects(false);
    setActiveSection('research');
    window.location.hash = `research-${file}`;
  }, []);

  const handleBackFromResearch = useCallback(() => {
    window.history.pushState('', document.title, window.location.pathname + window.location.search);
    setActiveResearchFile(null);
    setActiveProjectId(null);
    setViewAllProjects(false);
    setActiveSection('research');
    window.setTimeout(() => {
      document.getElementById('research')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }, []);

  const handleUpdatePaperSource = useCallback((file, newSrc) => {
    setPapers((prev) =>
      prev.map((p) => (p.file === file ? { ...p, src: newSrc } : p))
    );
  }, []);

  const handleToggleAcceptDemo = useCallback((file) => {
    setPapers((prev) =>
      prev.map((p) => {
        if (p.file !== file) return p;
        const wasPublished = p.s === 5;
        return {
          ...p,
          s: wasPublished ? p.s0 : 5,
          links: wasPublished
            ? { ...p.l0 }
            : {
                arxiv: '#research',
                venue: '#research',
                pdf: '#research',
                code: p.l0.code,
              },
        };
      })
    );
  }, []);

  return (
    <>
    <CustomCursor />
    <div className="min-h-screen bg-navy-900 text-platinum-25">
      <NeuralBackground />
      <Navigation
        activeSection={activeSection}
        onNavigate={handleNavigate}
        isProjectOpen={!!activeProject || viewAllProjects || !!activeResearchFile}
        onBackFromProject={
          activeProject
            ? handleBackToProjects
            : activeResearchFile
              ? handleBackFromResearch
              : handleBackFromAllProjects
        }
      />

      <main className={`relative z-10 ${(activeProject || viewAllProjects || activeResearchFile) ? 'pt-24' : ''}`}>
        {activeProject ? (
          <ProjectDetailPage project={activeProject} onBack={handleBackToProjects} />
        ) : viewAllProjects ? (
          <AllProjectsPage onOpenProject={handleOpenProject} onBack={handleBackFromAllProjects} />
        ) : activeResearchFile ? (
          <ResearchDetailPage
            papers={papers}
            activeFile={activeResearchFile}
            onSelectPaper={handleOpenResearch}
            onUpdatePaperSource={handleUpdatePaperSource}
            onToggleAcceptDemo={handleToggleAcceptDemo}
            onBack={handleBackFromResearch}
          />
        ) : (
          <>
            <section id="home">
              <HeroSection />
            </section>

            <DataTicker />
            <StatementBand text="RAGHAV SETHI" sub="AI · ML · Systems" />

            <section id="about" className="scroll-mt-24">
              <AboutPage />
            </section>

            <SectionDivider label="01" />
            <InterestsStrip />
            <SectionDivider label="02" />

            <section id="projects" className="scroll-mt-24 bg-[#050A18] relative z-20">
              <ProjectsPage 
                onOpenProject={handleOpenProject} 
                onViewAllProjects={handleNavigateToAllProjects} 
              />
            </section>

            <SectionDivider label="03" />
            <StatementBand text="EXPERIENCE" sub="Twelve roles. One line." />

            <section id="resume" className="scroll-mt-24">
              <ResumePage />
            </section>

            <SectionDivider label="04" />
            <SkillsHUD />

            <SectionDivider label="05" />
            <ResearchManuscript papers={papers} onOpenPaper={handleOpenResearch} />
            <SectionDivider label="06" />

            <section id="reviews" className="scroll-mt-24">
              <ReviewsPage reviews={reviews} />
            </section>
            
            <StatementBand text="LET'S TALK" sub="Precision in every exchange." />

            <section id="contact" className="scroll-mt-24">
              <ContactSection />
            </section>
          </>
        )}
      </main>

      <Footer reviews={reviews} />
    </div>
    <AITerminal />
    </>
  );
};

export default App;
