import type { EducationEntry, ExperienceEntry } from '../types/portfolio';
import { CornerBrackets } from './CornerBrackets';

interface EducationSectionProps {
  entries: EducationEntry[];
  experience: ExperienceEntry[];
  loading: boolean;
}

export function EducationSection({
  entries,
  experience,
  loading,
}: EducationSectionProps) {
  return (
    <>
      <section
        id="education"
        className="bb-canvas-ember bb-rails bb-grain py-[64px] lg:py-[92px] border-b border-[#F4ECE6]/10 overflow-hidden"
      >
        <div className="container relative z-10">
          <div className="row g-4 g-lg-5 align-items-start">
            <div className="col-lg-4">
              <div className="mb-[16px]">
                <span className="bb-section-tag">Education</span>
              </div>
              <h2
                className="font-display font-medium mb-[14px]"
                style={{ fontSize: 'clamp(2rem, 3.2vw, 2.75rem)', lineHeight: 1.08 }}
              >
                <span className="block text-[#F4ECE6]">Where I&apos;ve</span>
                <span className="block text-[#B89A8D]">studied.</span>
              </h2>
              <p className="text-[14.5px] text-[#B89F92] leading-relaxed mb-0 max-w-[36ch]">
                Started with a bachelor&apos;s in applied math, now studying computer science
                engineering in Agadir.
              </p>
            </div>

            <div className="col-lg-8">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((slot) => (
                    <div key={slot} className="bb-card p-[28px]">
                      <div className="h-4 w-24 skeleton-ember mb-3" />
                      <div className="h-6 w-2/3 skeleton-ember mb-2" />
                      <div className="h-4 w-1/2 skeleton-ember" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-[20px]">
                  {entries.map((entry, idx) => (
                    <article key={entry.id} className="bb-card p-[24px] lg:p-[32px]">
                      <CornerBrackets colorClass="border-[#F4ECE6]/55" size={10} />
                      <div className="row g-3 align-items-start">
                        <div className="col-md-4">
                          <div className="bb-index-badge mb-[14px]">
                            <span>{String(idx + 1).padStart(2, '0')}</span>
                          </div>
                          <p className="font-mono-tabular text-[14px] font-medium text-[#F4ECE6] mb-[4px]">
                            {entry.period}
                          </p>
                          <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                            {entry.status} · {entry.location}
                          </p>
                        </div>
                        <div className="col-md-8">
                          <h3 className="font-display text-[22px] lg:text-[24px] font-medium text-[#F4ECE6] mb-[6px]">
                            {entry.degree}
                          </h3>
                          <p className="text-[14px] font-medium text-[#FF8C70] mb-[12px]">
                            {entry.institution}
                          </p>
                          <p className="text-[14px] text-[#C9B5AA] leading-relaxed mb-0">
                            {entry.focus}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {experience.length > 0 && (
        <section
          id="experience"
          className="bb-canvas-dark bb-rails bb-grain py-[64px] lg:py-[92px] border-b border-[#F4ECE6]/10 overflow-hidden"
        >
          <div className="container relative z-10">
            <div className="row g-4 g-lg-5 align-items-start">
              <div className="col-lg-4">
                <div className="mb-[16px]">
                  <span className="bb-section-tag">Experience</span>
                </div>
                <h2 className="font-display text-3xl lg:text-4xl font-medium text-[#F4ECE6] mb-[14px]">
                  Professional Experience
                </h2>
                <p className="text-[14.5px] text-[#B89F92] leading-relaxed mb-0">
                  Engineering roles, research internships, and independent client work.
                </p>
              </div>

              <div className="col-lg-8 flex flex-col gap-[20px]">
                {experience.map((item, idx) => (
                  <article key={item.id} className="bb-card p-[24px] lg:p-[32px]">
                    <CornerBrackets colorClass="border-[#F4ECE6]/55" size={10} />
                    <div className="row g-3">
                      <div className="col-md-4">
                        <div className="bb-index-badge mb-[12px]">
                          <span>{String(idx + 1).padStart(2, '0')}</span>
                        </div>
                        <p className="font-mono-tabular text-[14px] font-medium text-[#F4ECE6] mb-[4px]">
                          {item.period}
                        </p>
                        <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                          {item.location}
                        </p>
                      </div>
                      <div className="col-md-8">
                        <h3 className="font-display text-[22px] font-medium text-[#F4ECE6] mb-[4px]">
                          {item.role}
                        </h3>
                        <p className="text-[14px] font-medium text-[#FF8C70] mb-[12px]">
                          {item.organization}
                        </p>
                        <p className="text-[14px] text-[#C9B5AA] leading-relaxed mb-[12px]">
                          {item.summary}
                        </p>
                        {item.highlights && item.highlights.length > 0 && (
                          <ul className="pl-4 m-0 space-y-1.5 text-[14px] text-[#C9B5AA]">
                            {item.highlights.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
