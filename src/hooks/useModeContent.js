import { useThemeStore } from '../store/useThemeStore';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { HERO_MODE_CONTENT, STORY_MODE_CONTENT } from '../data/modeContent';

export function useModeContent() {
  const mode = useThemeStore((state) => state.mode) || 'aurora';
  const data = usePortfolioStore((state) => state.data);

  const heroContent = HERO_MODE_CONTENT[mode] || HERO_MODE_CONTENT.aurora;
  const storyTimelineItems = STORY_MODE_CONTENT[mode] || STORY_MODE_CONTENT.aurora;

  return {
    mode,
    heroContent,
    storyTimelineItems,
  };
}
