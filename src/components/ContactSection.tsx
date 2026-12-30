import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import type { ContactFormErrors, ContactFormValues } from '../types/portfolio';
import { buildMailtoHref, validateContactForm } from '../utils/portfolio';
import { CornerBrackets } from './CornerBrackets';

const OFFICIAL_EMAIL = 'sofianeobra@gmail.com';

interface ContactSectionProps {
  sectionIndex: string;
}

export function ContactSection({ sectionIndex }: ContactSectionProps) {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setPreparedMailto(null);
      return;
    }

    const href = buildMailtoHref(values, OFFICIAL_EMAIL);
    setPreparedMailto(href);
    window.location.href = href;
  };

  const handleCopyDraft = async () => {
    const formatted = `To: ${OFFICIAL_EMAIL}\nSubject: ${values.subject.trim()}\nFrom: ${values.name.trim()} (${values.email.trim()})\n\n${values.message.trim()}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2500);
    } catch {
      setCopiedDraft(false);
    }
  };

  return (
    <section
      id="contact"
      className="bb-canvas-finale bb-rails bb-grain py-[72px] lg:py-[108px] border-b border-[#F4ECE6]/10 overflow-hidden"
    >
      {/* Subtle BusyBox Radial Crosshair Vector Background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="rgba(244,236,230,0.12)" strokeWidth="1" fill="none">
          <line x1="600" y1="0" x2="600" y2="600" />
          <line x1="0" y1="300" x2="1200" y2="300" />
          <line x1="600" y1="300" x2="220" y2="40" />
          <line x1="600" y1="300" x2="980" y2="40" />
          <line x1="600" y1="300" x2="220" y2="560" />
          <line x1="600" y1="300" x2="980" y2="560" />
        </g>
      </svg>

      <div className="container relative z-10">
        {/* Dramatic Centered Finale Headline */}
        <div className="text-center max-w-[780px] mx-auto mb-[56px]">
          <div className="mb-[18px]">
            <span className="bb-section-tag">{sectionIndex} · Contact</span>
          </div>
          <h2
            className="font-display font-medium mb-[16px]"
            style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)', lineHeight: 1.05 }}
          >
            <span className="block text-[#F4ECE6]">Have a project in mind?</span>
            <span className="block text-[#B89A8D]">Let&apos;s talk.</span>
          </h2>
          <p className="text-[15.5px] text-[#C9B5AA] max-w-[54ch] mx-auto mb-0 leading-relaxed">
            I&apos;m open to freelance AI and machine learning work, data projects,
            research collaborations, or just connecting with people building interesting things.
          </p>
        </div>

        <div className="row g-4 g-lg-5 align-items-stretch">
          {/* Left Column: Direct Channels */}
          <div className="col-lg-5 flex flex-col justify-between">
            <div className="bb-card p-[24px] lg:p-[32px] h-100">
              <CornerBrackets colorClass="border-[#F4ECE6]/55" size={10} />
              <div className="divide-y divide-[#F4ECE6]/10">
                <div className="pb-[20px] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[4px]">Email</p>
                    <a
                      href={`mailto:${OFFICIAL_EMAIL}`}
                      className="font-mono-tabular text-[14px] text-[#F4ECE6] hover:text-[#FF5C35] no-underline break-all transition-colors"
                    >
                      {OFFICIAL_EMAIL}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1.5 px-[12px] py-[6px] font-mono-tabular text-[11.5px] border border-[#F4ECE6]/22 bg-transparent text-[#F4ECE6] hover:border-[#FF5C35] hover:text-[#FF5C35] whitespace-nowrap shrink-0 transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} aria-hidden="true" className="text-[#FF5C35]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="py-[20px] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[4px]">GitHub</p>
                    <a
                      href="https://github.com/sefianeouberka"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14.5px] text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
                    >
                      github.com/sefianeouberka
                    </a>
                  </div>
                  <ArrowUpRight size={16} aria-hidden="true" className="text-[#A88F82]" />
                </div>

                <div className="py-[20px] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[4px]">LinkedIn</p>
                    <a
                      href="https://www.linkedin.com/in/sefianeouberka/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14.5px] text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
                    >
                      linkedin.com/in/sefianeouberka
                    </a>
                  </div>
                  <ArrowUpRight size={16} aria-hidden="true" className="text-[#A88F82]" />
                </div>

                <div className="pt-[20px]">
                  <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[4px]">Location</p>
                  <p className="text-[14.5px] text-[#F4ECE6] mb-0">
                    Agadir, Morocco · Open to remote work
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Honest Client-Side Mailto Composer */}
          <div className="col-lg-7">
            <div className="bb-card p-[24px] sm:p-[32px] h-100">
              <CornerBrackets colorClass="border-[#F4ECE6]/55" size={10} />
              <h3 className="font-display text-[22px] font-medium text-[#F4ECE6] mb-[6px]">
                Send me a message
              </h3>
              <p className="text-[13.5px] text-[#B89F92] mb-[24px]">
                Hitting send opens a pre-filled email in your mail app, addressed straight to{' '}
                {OFFICIAL_EMAIL}.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-sm-6">
                    <label
                      htmlFor="contact-name"
                      className="block font-mono-tabular text-[11.5px] text-[#C9B5AA] mb-[6px]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={values.name}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Your name"
                      className="form-control-ember w-full"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="text-xs text-[#FF8C70] mt-1 mb-0">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="col-sm-6">
                    <label
                      htmlFor="contact-email"
                      className="block font-mono-tabular text-[11.5px] text-[#C9B5AA] mb-[6px]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={values.email}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="you@example.com"
                      className="form-control-ember w-full"
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="text-xs text-[#FF8C70] mt-1 mb-0">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="col-12">
                    <label
                      htmlFor="contact-subject"
                      className="block font-mono-tabular text-[11.5px] text-[#C9B5AA] mb-[6px]"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={values.subject}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, subject: e.target.value }));
                        if (errors.subject)
                          setErrors((prev) => ({ ...prev, subject: undefined }));
                      }}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                      placeholder="Freelance project, collaboration, or hello"
                      className="form-control-ember w-full"
                    />
                    {errors.subject && (
                      <p id="contact-subject-error" className="text-xs text-[#FF8C70] mt-1 mb-0">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div className="col-12">
                    <label
                      htmlFor="contact-message"
                      className="block font-mono-tabular text-[11.5px] text-[#C9B5AA] mb-[6px]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={values.message}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, message: e.target.value }));
                        if (errors.message)
                          setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      placeholder="Tell me a bit about what you're working on..."
                      className="form-control-ember w-full"
                    />
                    {errors.message && (
                      <p id="contact-message-error" className="text-xs text-[#FF8C70] mt-1 mb-0">
                        {errors.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-[24px] flex flex-wrap items-center gap-[20px]">
                  <button type="submit" className="bb-underline-cta text-[14.5px]">
                    <span>Write email</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>

                  {preparedMailto && (
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1.5 font-mono-tabular text-[12px] text-[#C9B5AA] hover:text-[#FF5C35] bg-transparent border-0 p-0 transition-colors"
                    >
                      {copiedDraft ? (
                        <>
                          <Check size={14} aria-hidden="true" className="text-[#FF5C35]" />
                          <span>Draft Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} aria-hidden="true" />
                          <span>Copy Formatted Message</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {preparedMailto && (
                  <p
                    role="status"
                    className="mt-[18px] font-mono-tabular text-[12px] text-[#FFD2C6] bg-[#260D06]/85 border border-[#FF5C35]/40 px-[14px] py-[10px] mb-0"
                  >
                    Email draft prepared for {OFFICIAL_EMAIL}. If your mail client did not open
                    automatically, use{' '}
                    <a href={preparedMailto} className="text-[#FF8C70] underline">
                      this direct mailto link
                    </a>{' '}
                    or copy the message above.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
