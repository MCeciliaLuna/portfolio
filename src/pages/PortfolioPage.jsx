import SEO from "../components/SEO";
import { Suspense, lazy, useCallback, useState } from 'react';
import { useScrollReveal } from "../utils/useScrollReveal";
import SkipNavigation from "../components/SkipNavigation";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import GuideCursor from "../components/GuideCursor";
import Loader from "../components/Loader";
import { shouldPlayLoader } from "../utils/loaderState";

const Presentation = lazy(() => import("../components/Presentation"));
const HowWeWork = lazy(() => import("../components/HowWeWork"));
const Certifications = lazy(() => import("../components/Certifications"));
const Stack = lazy(() => import("../components/Stack"));
const Companies = lazy(() => import("../components/Companies"));
const Interview = lazy(() => import("../components/Interview"));
const References = lazy(() => import("../components/References"));
const Projects = lazy(() => import("../components/Projects"));
const Contact = lazy(() => import("../components/Contact"));

const HomePage = () => {
  useScrollReveal();
  const [showLoader, setShowLoader] = useState(shouldPlayLoader);
  const handleLoaderDone = useCallback(() => setShowLoader(false), []);

  return (
    <div className="home-page">
      {showLoader && <Loader onDone={handleLoaderDone} />}
      <SEO />
      <SkipNavigation />
      <Navbar />
      <GuideCursor />
      <main id="main-content">
        <Hero />
        <Suspense fallback={null}>
          <Companies />
          <References />
          <Presentation />
          <HowWeWork />
          <Projects />
          <Stack />
          <Certifications />
          <Interview />
          <Contact />
        </Suspense>
      </main>
    </div>
  );
};

export default HomePage;
