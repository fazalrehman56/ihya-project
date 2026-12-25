import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from './Hero.jsx';
import Problem from './Problem.jsx';
import ProblemData from './ProblemData.jsx';
import HowItWorks from './HowItWorks.jsx';
import Rewards from './Rewards.jsx';
import Impact from './Impact.jsx';
import Partners from './Partners.jsx';
import Faq from './Faq.jsx';
import Contact from './Contact.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getPublicStats } from '../../services/api.js';
import useHomeMotion from './useHomeMotion.js';
import '@fontsource-variable/sora';
import './home.css';

export default function HomePage() {
  const stats = useApiData(getPublicStats);
  const [topic, setTopic] = useState(null); // filled in when a partner button is used
  const { hash } = useLocation();
  const root = useRef(null);
  useHomeMotion(root);

  useEffect(() => {
    document.title = 'IHYA: Drop a bottle. Earn points.';
  }, []);

  // Scroll to a section when the page opens with a #hash (for example from another page).
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView();
  }, [hash]);

  return (
    <div className="home" ref={root}>
      <div className="cursor" aria-hidden="true" />
      <div className="opening">
        <Hero />
        <Problem />
      </div>
      <ProblemData />
      <HowItWorks />
      <Rewards stats={stats} />
      <Impact stats={stats} />
      <Faq />
      <Partners onTopic={setTopic} />
      <Contact topic={topic} />
    </div>
  );
}
