import type { ResultTemplateKey } from '../types/funnel';

export interface ResultCopyConfig {
  heading: string;
  body: string;
  primaryCta: string;
  secondaryCta?: string;
  stampLabel: string;
}

/**
 * Exact result copy from PDF p.8.
 * Never displays numeric score or "screening passed".
 */
export const RESULT_COPY: Record<ResultTemplateKey, ResultCopyConfig> = {
  A_hot: {
    heading: 'Your Filmmaker Call Sheet',
    body: 'Let’s take your filmmaking journey forward. Based on your responses, your goals appear to align with the Filmy Kaptains programme. We invite you to a personalised one-on-one counselling session to discuss your career ambitions, programme suitability, fees and admission process.',
    primaryCta: 'Book My Career Guidance Call',
    stampLabel: 'COUNSELLING INVITE',
  },
  B_warm_nurture: {
    heading: 'Your Filmmaker Call Sheet',
    body: 'Your filmmaking journey is just beginning. You may need more time to prepare for your next step. Explore our learning resources and upcoming programme opportunities.',
    primaryCta: 'Receive Programme Updates',
    secondaryCta: 'Request Counselling Call',
    stampLabel: 'PREPARATION TRACK',
  },
  C_free_learning: {
    heading: 'Your Filmmaker Call Sheet',
    body: 'Start building your filmmaking knowledge today. Explore our free 1000 Filmmaking Lessons series. When you are ready for structured training, we would be happy to guide you.',
    primaryCta: 'Explore 1000 Filmmaking Lessons',
    stampLabel: 'FREE LEARNING TRACK',
  },
  alternative: {
    heading: 'Your Filmmaker Call Sheet',
    body: 'Your availability or learning needs may not match this programme. Explore a compatible option or request guidance.',
    primaryCta: 'Explore Compatible Programme',
    secondaryCta: 'Request Guidance',
    stampLabel: 'GUIDANCE ADVISED',
  },
};
