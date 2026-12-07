import { MotionConfig } from 'framer-motion';
import { useEffect, useMemo } from 'react';
import { AwardSlide } from '../components/slides/AwardSlide.tsx';
import { BusiestDateSlide } from '../components/slides/BusiestDateSlide.tsx';
import { BusiestTimeSlide } from '../components/slides/BusiestTimeSlide.tsx';
import { ClosingSlide } from '../components/slides/ClosingSlide.tsx';
import { FavoritesSlide } from '../components/slides/FavoritesSlide.tsx';
import { OpeningSlide } from '../components/slides/OpeningSlide.tsx';
import { themeFor } from '../components/slides/themes.ts';
import { TopMembersSlide } from '../components/slides/TopMembersSlide.tsx';
import { TotalSlide } from '../components/slides/TotalSlide.tsx';
import { StoryPlayer, type StorySlide } from '../components/StoryPlayer.tsx';
import { buildSlides, type Slide } from '../core/slides.ts';
import { navigate } from '../router.ts';
import { useRecap, type Recap } from '../state/recap.ts';

function renderSlide(slide: Slide, recap: Recap, restart: () => void, onAnother: () => void) {
  const { stats, groupName } = recap;
  switch (slide.kind) {
    case 'opening':
      return <OpeningSlide groupName={groupName} />;
    case 'total':
      return <TotalSlide stats={stats} />;
    case 'top-members':
      return <TopMembersSlide stats={stats} />;
    case 'busiest-time':
      return <BusiestTimeSlide stats={stats} />;
    case 'busiest-date':
      return <BusiestDateSlide stats={stats} />;
    case 'favorites':
      return <FavoritesSlide stats={stats} />;
    case 'award':
      return <AwardSlide award={slide.award} />;
    case 'closing':
      return <ClosingSlide groupName={groupName} onReplay={restart} onAnother={onAnother} />;
  }
}

export default function Story() {
  const { recap, setRecap } = useRecap();

  useEffect(() => {
    if (!recap) navigate('upload');
  }, [recap]);

  const slides = useMemo<StorySlide[]>(() => {
    if (!recap) return [];
    const onAnother = (): void => {
      setRecap(null);
      navigate('upload');
    };
    return buildSlides(recap.stats).map((slide, index) => ({
      key: `${index}-${slide.kind === 'award' ? slide.award.id : slide.kind}`,
      theme: themeFor(slide),
      render: ({ restart }) => renderSlide(slide, recap, restart, onAnother),
    }));
  }, [recap, setRecap]);

  if (!recap) return null;
  return (
    <MotionConfig reducedMotion="user">
      <StoryPlayer slides={slides} onClose={() => navigate('upload')} />
    </MotionConfig>
  );
}
