import SEO from "../components/SEO";
import { Suspense, lazy } from 'react';
import { useScrollReveal } from "../utils/useScrollReveal";
import SkipNavigation from "../components/SkipNavigation";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";

const Presentation = lazy(() => import("../components/Presentation"));
const HowWeWork = lazy(() => import("../components/HowWeWork"));
const Certifications = lazy(() => import("../components/Certifications"));
const Skills = lazy(() => import("../components/Skills"));
const Companies = lazy(() => import("../components/Companies"));
const Interview = lazy(() => import("../components/Interview"));
const References = lazy(() => import("../components/References"));
const Projects = lazy(() => import("../components/Projects"));
const Contact = lazy(() => import("../components/Contact"));

const HomePage = () => {
  useScrollReveal();

  return (
    <div className="home-page">
      <SEO />
      <SkipNavigation />
      <Navbar />
      <main id="main-content">
        <Hero />
        <Suspense fallback={null}>
          <Companies />
          <References />
          <Presentation />
          <HowWeWork />
          <Projects />
          <Skills />
          <Certifications />
          <Interview />
          <Contact />
        </Suspense>
      </main>
    </div>
  );
};

export default HomePage;
