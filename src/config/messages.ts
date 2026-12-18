/**
 * WhatsApp automation message templates for the automation team (Make / WhatsApp Business API).
 * Source: Filmy_Kaptains_Web_Developer_Funnel_Brief.pdf (p. 10).
 * Note: This web app does NOT send WhatsApp messages directly.
 * All templates require Meta-approved template registration, opt-out respect, and duplicate suppression.
 */

export interface WhatsAppTemplateConfig {
  id: string;
  trigger: string;
  notes: string;
  body: string;
}

export const WHATSAPP_TEMPLATES: Record<string, WhatsAppTemplateConfig> = {
  qualified_not_booked: {
    id: 'fk_qualified_not_booked',
    trigger: 'assessment qualified; no booking. Stop when booked.',
    notes: 'Requires contact_consent = true.',
    body: 'Hi [Name], thank you for completing the Filmy Kaptains Career Assessment. Based on your responses, we believe our [Programme Name] may align with your filmmaking goals. Book a personalised career guidance session here: [Booking Link]. Team Filmy Kaptains.',
  },
  counselling_confirmed: {
    id: 'fk_counselling_confirmed',
    trigger: 'confirmed booking. Suggested reminders: 24 hours and 1 hour before call; cancel reminders when rescheduled or cancelled.',
    notes: 'Transactional booking confirmation.',
    body: 'Hi [Name], your one-on-one career guidance session with Filmy Kaptains is confirmed for [Date] at [Time]. We will discuss your filmmaking ambitions, career roadmap and programme suitability. Please keep your questions ready. Meeting Link: [Link].',
  },
  family_involvement: {
    id: 'fk_family_involvement',
    trigger: 'family/joint decision selected.',
    notes: 'Encourage parents/family members to join.',
    body: 'Hi [Name], we understand that pursuing professional filmmaking is an important career and financial decision. You are welcome to invite your parents or family members to your counselling session so that we can address everyone’s questions together.',
  },
  not_financially_ready: {
    id: 'fk_not_financially_ready',
    trigger: 'long-term nurture, marketing consent present.',
    notes: 'Never send private financial details in marketing messages.',
    body: 'Hi [Name], professional training is an important investment, and we understand that you may need some time before taking that step. Meanwhile, start building your filmmaking knowledge through our free 1000 Filmmaking Lessons series. [Social Media Link]. We look forward to supporting your filmmaking journey.',
  },
  incomplete_reminder: {
    id: 'fk_incomplete_reminder',
    trigger: 'incomplete applications: send one consented reminder with a resume link; suppress when completed.',
    notes: 'Configurable cadence; requires contact_consent = true.',
    body: 'Hi [Name], your Filmy Kaptains Career Assessment is saved where you left off. Resume here when you are ready: [Resume Link]. Team Filmy Kaptains.',
  },
  no_show_reschedule: {
    id: 'fk_no_show_reschedule',
    trigger: 'counselling no-show: offer a rescheduling link.',
    notes: 'Suppress if already rescheduled.',
    body: 'Hi [Name], we missed you at your scheduled Filmy Kaptains career guidance session. You can pick a new time that works for you here: [Reschedule Link]. Team Filmy Kaptains.',
  },
};
