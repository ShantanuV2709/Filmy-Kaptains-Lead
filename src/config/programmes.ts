import type { ProgrammeId } from '../types/funnel';

export interface ProgrammeConfig {
  id: ProgrammeId;
  name: string;
  shortName: string;
  mode: 'online' | 'hybrid';
  modeLabel: string;
  duration: string;
  proposedFeeInr: number | null;
  displayedFee: string;
  taxNote: string;
  emiTerms: string;
  batchId: string;
  batchDatesLabel: string;
  requiresMumbaiBootcamp: boolean;
  summary: string;
  inclusions: string[];
  clientConfirmNotes: string[];
}

export const FEE_VERSION = '2026-12-v1-proposed';

export const PROGRAMMES: Record<ProgrammeId, ProgrammeConfig> = {
  pof: {
    id: 'pof',
    name: 'Process of Filmmaking',
    shortName: 'PoF',
    mode: 'online',
    modeLabel: '2 months online',
    duration: '2 months',
    proposedFeeInr: 25000,
    displayedFee: '₹25,000',
    taxNote: 'Proposed fee — inclusive/exclusive of GST [CLIENT TO CONFIRM]',
    emiTerms: 'Instalment / EMI options available [CLIENT TO CONFIRM exact EMI schedule]',
    batchId: 'POF-2027-Q1-TBC',
    batchDatesLabel: 'Next cohort dates [CLIENT TO CONFIRM] • Live online sessions (IST)',
    requiresMumbaiBootcamp: false,
    summary:
      'Learn the complete end-to-end filmmaking pipeline: direction, assistant direction, production workflows, screenplay breakdown, scheduling, and budgeting.',
    inclusions: [
      'Real industry workflows & professional filmmaking documents',
      'Direction, AD & production fundamentals',
      'Practical assignments & feedback [CLIENT TO CONFIRM]',
      'Mentorship from working industry professionals',
    ],
    clientConfirmNotes: [
      'Confirm final fee & GST treatment',
      'Confirm exact cohort start dates & session timings',
      'Confirm EMI partner & monthly instalment breakdown',
    ],
  },
  cinematography: {
    id: 'cinematography',
    name: 'Cinematography',
    shortName: 'Cinematography',
    mode: 'hybrid',
    modeLabel: 'Hybrid (Online + Mumbai Bootcamps)',
    duration: 'Hybrid cohort [CLIENT TO CONFIRM duration]',
    proposedFeeInr: 75000,
    displayedFee: '₹75,000',
    taxNote: 'Proposed fee — inclusive/exclusive of GST [CLIENT TO CONFIRM]',
    emiTerms: 'Instalment / EMI options available [CLIENT TO CONFIRM exact EMI schedule]',
    batchId: 'CIN-2027-Q1-TBC',
    batchDatesLabel: 'Next cohort + Mumbai practical bootcamp dates [CLIENT TO CONFIRM]',
    requiresMumbaiBootcamp: true,
    summary:
      'Master visual language and professional cinematography through live training, hands-on cinema cameras/lenses, Mumbai bootcamps, grading exposure, and mentorship.',
    inclusions: [
      'Live cinematography training & visual storytelling workflows',
      'Hands-on practical bootcamps in Mumbai with cinema cameras & lenses',
      'Colour grading exposure & lighting breakdowns',
      'Mentorship from active DOPs & industry professionals',
    ],
    clientConfirmNotes: [
      'Confirm final fee & GST treatment',
      'Confirm Mumbai bootcamp dates & duration',
      'Confirm EMI schedule & inclusions',
    ],
  },
  advance: {
    id: 'advance',
    name: 'Be the Captain Advance',
    shortName: 'Advance',
    mode: 'hybrid',
    modeLabel: 'Extended Hybrid (Online + Mumbai Bootcamps)',
    duration: 'Extended hybrid [CLIENT TO CONFIRM duration]',
    proposedFeeInr: 199999,
    displayedFee: '₹1,99,999',
    taxNote: 'Proposed fee — inclusive/exclusive of GST [CLIENT TO CONFIRM]',
    emiTerms: 'Instalment / EMI options available [CLIENT TO CONFIRM exact EMI schedule]',
    batchId: 'ADV-2027-Q1-TBC',
    batchDatesLabel: 'Extended cohort + Mumbai practical bootcamp dates [CLIENT TO CONFIRM]',
    requiresMumbaiBootcamp: true,
    summary:
      'Our most comprehensive extended hybrid programme for independent filmmakers seeking end-to-end mastery, practical projects, bootcamps, and structured career development.',
    inclusions: [
      'Comprehensive filmmaking curriculum across departments',
      'Extended Mumbai practical bootcamps & set workflows',
      'Guided filmmaking projects & portfolio development [CLIENT TO CONFIRM]',
      '1-on-1 mentorship & career development roadmap',
    ],
    clientConfirmNotes: [
      'Confirm final fee & GST treatment',
      'Confirm total duration & Mumbai bootcamp schedule',
      'Confirm project scope & EMI terms',
    ],
  },
  guidance: {
    id: 'guidance',
    name: 'Personalised Career Guidance',
    shortName: 'Guidance',
    mode: 'online',
    modeLabel: '1-on-1 Career Consultation',
    duration: 'Counselling session',
    proposedFeeInr: null,
    displayedFee: 'Based on chosen pathway',
    taxNote: 'Programme fees (₹25,000 – ₹1,99,999 proposed) depend on the pathway you select [CLIENT TO CONFIRM]',
    emiTerms: 'Instalment / EMI options discussed during guidance call [CLIENT TO CONFIRM]',
    batchId: 'GUIDANCE-2027',
    batchDatesLabel: 'Flexible 1-on-1 consultation slots (IST)',
    requiresMumbaiBootcamp: false,
    summary:
      'Your goals span specialised areas (such as screenwriting, editing, or exploring multiple departments). Instead of forcing a single course, we recommend a tailored guidance conversation—or you may select a programme below.',
    inclusions: [
      'Honest evaluation of whether our current programmes fit your craft',
      'Overview of Process of Filmmaking (₹25,000), Cinematography (₹75,000) & Advance (₹1,99,999)',
      'Clear next steps & free learning resources if a cohort is not the right fit',
    ],
    clientConfirmNotes: [
      'Confirm whether dedicated Screenwriting or Editing tracks will be launched',
    ],
  },
};

export const SELECTABLE_PROGRAMMES: ProgrammeId[] = ['pof', 'cinematography', 'advance'];
