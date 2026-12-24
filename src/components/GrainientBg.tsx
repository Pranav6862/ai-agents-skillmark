import { useEffect, useState } from 'react';
import Grainient from './Grainient.jsx';

export default function GrainientBg() {
  const [isLight, setIsLight] = useState(true);

  useEffect(() => {
    const sync = () => {
      setIsLight(document.documentElement.dataset.theme !== 'ink');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  return (
    <Grainient
      colors={['#0c0a08', '#291c0e', '#d97706', '#f59e0b', '#fef3c7']}
      lightMode={isLight}
      angle={55}
      flow={0.85}
      silk={0.35}
      grainAmount={0.06}
      interactive={true}
      stir={1.1}
      clickSwirl={true}
      speed={0.9}
    />
  );
}
