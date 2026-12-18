import React from 'react';
import {
  APP_LINKS,
  COUNTRY_CODES,
  OCCUPATION_OPTIONS,
  type StepConfig,
} from '../config/assessment';
import type { ContactDetails } from '../types/funnel';

interface ContactScreenProps {
  step: StepConfig;
  contact: Partial<ContactDetails>;
  onChange: (patch: Partial<ContactDetails>) => void;
  errors: Record<string, string>;
}

export const ContactScreen: React.FC<ContactScreenProps> = ({
  step,
  contact,
  onChange,
  errors,
}) => {
  const inputClass =
    'mt-1.5 min-h-[48px] w-full rounded-lg border border-cinema-charcoal-light bg-cinema-charcoal/70 px-3.5 text-base text-cinema-white placeholder:text-cinema-white/35 focus:border-cinema-gold focus:outline-none';

  return (
    <div className="flex flex-1 flex-col">
      <div className="space-y-2">
        <h2 className="font-display text-2xl font-semibold leading-snug text-cinema-white sm:text-3xl">
          {step.title}
        </h2>
        {step.subtitle && (
          <p className="text-sm leading-relaxed text-cinema-white/75">{step.subtitle}</p>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {/* Full name */}
        <div>
          <label htmlFor="fk-full-name" className="block text-sm font-medium text-cinema-white/90">
            Full name <span className="text-cinema-gold">*</span>
          </label>
          <input
            id="fk-full-name"
            type="text"
            autoComplete="name"
            value={contact.full_name ?? ''}
            onChange={(e) => onChange({ full_name: e.target.value })}
            placeholder="e.g. Aarav Mehta"
            className={inputClass}
          />
          {errors.full_name && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.full_name}
            </p>
          )}
        </div>

        {/* WhatsApp number with country code */}
        <div>
          <label htmlFor="fk-whatsapp" className="block text-sm font-medium text-cinema-white/90">
            WhatsApp number <span className="text-cinema-gold">*</span>
          </label>
          <div className="mt-1.5 flex min-w-0 gap-2">
            <select
              aria-label="Country code"
              value={contact.country_code ?? '+91'}
              onChange={(e) => onChange({ country_code: e.target.value })}
              className="min-h-[48px] w-[112px] shrink-0 rounded-lg border border-cinema-charcoal-light bg-cinema-charcoal/70 px-2 text-sm text-cinema-white focus:border-cinema-gold focus:outline-none sm:w-auto sm:px-2.5"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              id="fk-whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={contact.whatsapp_raw ?? ''}
              onChange={(e) => onChange({ whatsapp_raw: e.target.value })}
              placeholder="9876543210"
              className="min-h-[48px] min-w-0 flex-1 rounded-lg border border-cinema-charcoal-light bg-cinema-charcoal/70 px-3.5 text-base text-cinema-white placeholder:text-cinema-white/35 focus:border-cinema-gold focus:outline-none"
            />
          </div>
          {errors.whatsapp_raw && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.whatsapp_raw}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="fk-email" className="block text-sm font-medium text-cinema-white/90">
            Email address <span className="text-cinema-gold">*</span>
          </label>
          <input
            id="fk-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={contact.email ?? ''}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="you@example.com"
            className={inputClass}
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.email}
            </p>
          )}
        </div>

        {/* Current city (city only) */}
        <div>
          <label htmlFor="fk-city" className="block text-sm font-medium text-cinema-white/90">
            Current city <span className="text-cinema-gold">*</span>
          </label>
          <input
            id="fk-city"
            type="text"
            autoComplete="address-level2"
            value={contact.city ?? ''}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="e.g. Mumbai, Bengaluru, Delhi"
            className={inputClass}
          />
          {errors.city && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.city}
            </p>
          )}
        </div>

        {/* Occupation (tappable cards — no dropdowns for choice questions) */}
        <div>
          <span className="block text-sm font-medium text-cinema-white/90">
            Current occupation <span className="text-cinema-gold">*</span>
          </span>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Current occupation">
            {OCCUPATION_OPTIONS.map((occ) => {
              const selected = contact.occupation === occ;
              return (
                <button
                  key={occ}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChange({ occupation: occ })}
                  className={`min-h-[48px] rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    selected
                      ? 'border-cinema-gold bg-cinema-gold/15 text-cinema-white'
                      : 'border-cinema-charcoal-light bg-cinema-charcoal/50 text-cinema-white/85 hover:border-cinema-gold/50'
                  }`}
                >
                  {occ}
                </button>
              );
            })}
          </div>
          {errors.occupation && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.occupation}
            </p>
          )}
        </div>

        {/* Required Contact Consent (NOT pre-checked) */}
        <div className="space-y-3 rounded-xl border border-cinema-charcoal-light bg-cinema-charcoal/40 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={Boolean(contact.contact_consent)}
              onChange={(e) => onChange({ contact_consent: e.target.checked })}
              className="mt-1 h-5 w-5 shrink-0 accent-[#E8BB65]"
            />
            <span className="text-xs leading-relaxed text-cinema-white/85">
              I agree to be contacted by Filmy Kaptains regarding my assessment and relevant
              programme information.{' '}
              <a
                href={APP_LINKS.privacyNoticeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-cinema-gold underline underline-offset-2"
              >
                Privacy notice & opt-out info
              </a>{' '}
              <span className="text-cinema-gold">*</span>
            </span>
          </label>
          {errors.contact_consent && (
            <p role="alert" className="text-xs text-red-400">
              {errors.contact_consent}
            </p>
          )}

          {/* Separate Optional Marketing Consent (NOT pre-checked) */}
          <label className="flex cursor-pointer items-start gap-3 border-t border-cinema-charcoal-light/60 pt-3">
            <input
              type="checkbox"
              checked={Boolean(contact.marketing_consent)}
              onChange={(e) => onChange({ marketing_consent: e.target.checked })}
              className="mt-1 h-5 w-5 shrink-0 accent-[#E8BB65]"
            />
            <span className="text-xs leading-relaxed text-cinema-white/70">
              (Optional) Send me free filmmaking lessons, workshop updates, and new cohort
              announcements on WhatsApp or email. You can opt out anytime.
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
