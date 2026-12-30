import { Braces, Cpu, Database, Sigma } from 'lucide-react';
import type { SkillDomain } from '../types/portfolio';
import { CornerBrackets } from './CornerBrackets';

interface SkillsSectionProps {
  domains: SkillDomain[];
  loading: boolean;
}

const DOMAIN_ICONS = [Sigma, Cpu, Braces, Database];

export function SkillsSection({ domains, loading }: SkillsSectionProps) {
  return (
    <section
      id="skills"
      className="bb-canvas-dark bb-rails bb-grain py-[64px] lg:py-[92px] border-b border-[#F4ECE6]/10 overflow-hidden"
    >
      <div className="container relative z-10">
        <div className="row g-4 mb-[44px] align-items-end">
          <div className="col-lg-7">
            <div className="mb-[16px]">
              <span className="bb-section-tag">Skills</span>
            </div>
            <h2
              className="font-display font-medium mb-0"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', lineHeight: 1.08 }}
            >
              <span className="block text-[#F4ECE6]">What I work with</span>
              <span className="block text-[#B89A8D]">day to day.</span>
            </h2>
          </div>
          <div className="col-lg-5">
            <p className="text-[15px] text-[#B89F92] mb-0 max-w-[46ch] lg:ml-auto lg:text-right leading-relaxed text-balance">
              The math, machine learning, and coding tools I actually use in my projects
              and coursework.
            </p>
          </div>
        </div>

        {/* BusyBox Stacked Architectural Row Panel */}
        <div className="relative border border-[#F4ECE6]/12 bg-[#120805]/60 backdrop-blur-sm">
          <CornerBrackets colorClass="border-[#F4ECE6]/60" size={12} />

          {loading ? (
            <div className="divide-y divide-[#F4ECE6]/10">
              {[1, 2, 3, 4].map((slot) => (
                <div key={slot} className="p-[24px] lg:p-[32px]">
                  <div className="h-4 w-16 skeleton-ember mb-3" />
                  <div className="h-6 w-56 skeleton-ember mb-2" />
                  <div className="h-4 w-full max-w-xl skeleton-ember" />
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-[#F4ECE6]/10">
              {domains.map((domain, idx) => {
                const Icon = DOMAIN_ICONS[idx % DOMAIN_ICONS.length];
                return (
                  <article
                    key={domain.index}
                    className="p-[24px] lg:px-[36px] lg:py-[32px] hover:bg-[#241009]/55 transition-colors group"
                  >
                    <div className="row g-4 align-items-start">
                      <div className="col-md-2 col-lg-2 flex items-center justify-between md:justify-start">
                        <span className="bb-index-badge">
                          <span>{domain.index}</span>
                        </span>
                        <Icon
                          size={19}
                          aria-hidden="true"
                          className="md:hidden text-[#A88F82] group-hover:text-[#FF5C35] transition-colors"
                        />
                      </div>

                      <div className="col-md-9 col-lg-9">
                        <div className="row g-3">
                          <div className="col-lg-5">
                            <h3 className="font-display text-[22px] lg:text-[24px] font-medium text-[#F4ECE6] mb-[8px] group-hover:text-white transition-colors">
                              {domain.title}
                            </h3>
                            <p className="text-[14px] text-[#B89F92] mb-0 leading-relaxed max-w-[38ch]">
                              {domain.description}
                            </p>
                          </div>
                          <div className="col-lg-7">
                            <ul className="list-none p-0 m-0 row g-2">
                              {domain.items.map((item) => (
                                <li key={item} className="col-sm-6">
                                  <div className="text-[13.5px] text-[#E6DAD2] py-[5px] border-b border-[#F4ECE6]/[0.07] font-mono-tabular">
                                    {item}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="hidden md:flex col-md-1 col-lg-1 justify-end pt-[4px]">
                        <Icon
                          size={20}
                          aria-hidden="true"
                          className="text-[#988176] group-hover:text-[#FF5C35] transition-colors"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
