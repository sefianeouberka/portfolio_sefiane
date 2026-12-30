import { ArrowUpRight } from 'lucide-react';
import { PixelPortrait3D } from './PixelPortrait3D';

interface HeroSectionProps {
  publicRepoCount: number | null;
}

export function HeroSection({ publicRepoCount }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="bb-canvas-hero bb-rails bb-grain pt-[44px] pb-[56px] lg:pt-[56px] lg:pb-[64px] border-b border-[#F4ECE6]/10 overflow-hidden"
    >
      <div className="container relative z-10">
        {/* Commanding Hero Composition: Text left + Large Unboxed Free-Floating Portrait right */}
        <div className="relative flex flex-col lg:block lg:min-h-[600px]">
          {/* Right Towering Unboxed Portrait Showcase (breaks out of narrow grid column on desktop) */}
          <div className="order-2 mt-[24px] lg:mt-0 lg:absolute lg:right-[-24px] xl:right-[-36px] lg:top-[-24px] lg:bottom-[-8px] lg:w-[56%] xl:w-[54%] max-w-[740px] flex flex-col justify-end z-10">
            <PixelPortrait3D
              src="./assets/aistudio/sefiane_ouberka_996d2643.jpg"
              alt="Portrait of Sefiane Ouberka wearing a navy blazer, white shirt, and glasses"
            />
          </div>

          {/* Left Column: BusyBox Two-Tone Editorial Typography */}
          <div className="order-1 relative z-20 lg:w-[52%] xl:w-[50%] flex flex-col justify-between lg:min-h-[600px] lg:pt-[20px]">
            <div>
              <div className="mb-[24px] flex flex-wrap items-center gap-[12px]">
                <span className="bb-section-tag">AI Engineer</span>
                <span className="font-mono-tabular text-[12px] text-[#B89F92]">
                  Applied Mathematics · Computer Science
                </span>
              </div>

              <h1
                className="font-display font-medium mb-[24px]"
                style={{
                  fontSize: 'clamp(2.55rem, 4.9vw, 4.3rem)',
                  lineHeight: 1.04,
                }}
              >
                <span className="block text-[#F4ECE6]">
                  Applied math, clean code,
                </span>
                <span className="block text-[#B89A8D]">
                  and practical AI.
                </span>
              </h1>

              <p className="text-[16px] lg:text-[18px] text-[#C9B5AA] max-w-[50ch] mb-[36px] leading-relaxed">
                Hi, I&apos;m Sefiane. I studied Applied Mathematics in Agadir and I&apos;m now
                doing my engineering degree in Computer Science. I like turning messy data
                and math concepts into machine learning models and software that actually hold up.
              </p>

              <div className="flex flex-wrap items-center gap-x-[28px] gap-y-[18px]">
                <a
                  href="#projects"
                  className="bb-underline-cta text-[15px] font-medium"
                >
                  <span>See my work</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>

                <a
                  href="#contact"
                  className="bb-underline-cta text-[15px] font-medium !border-[#FF5C35]/70 hover:!border-[#FF5C35] text-[#FF8C70] hover:text-[#FF5C35]"
                >
                  <span>Get in touch</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Bottom-aligned Quick Email Line */}
            <div className="pt-[28px] lg:pt-[36px] flex flex-wrap items-center justify-between gap-[16px] border-t border-[#F4ECE6]/10 mt-[32px] lg:mt-[44px] max-w-[500px]">
              <a
                href="mailto:sofianeobra@gmail.com"
                className="font-mono-tabular text-[13px] text-[#D8C7BD] hover:text-[#FF5C35] no-underline transition-colors"
              >
                sofianeobra@gmail.com
              </a>
              <span className="font-mono-tabular text-[12px] text-[#988176]">
                Agadir, Morocco · Open to remote
              </span>
            </div>
          </div>
        </div>

        {/* Architectural 4-Column Factual Index Strip */}
        <div className="relative z-20 mt-[32px] lg:mt-[28px] pt-[28px] border-t border-[#F4ECE6]/10">
          <div className="row g-4">
            <div className="col-sm-6 col-lg-3">
              <div className="bb-index-badge mb-[10px]">
                <span>01</span>
              </div>
              <p className="text-[14px] font-medium text-[#F4ECE6] mb-[2px]">
                Ibn Zohr University
              </p>
              <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                B.Sc. Applied Math · 2022–2026
              </p>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="bb-index-badge mb-[10px]">
                <span>02</span>
              </div>
              <p className="text-[14px] font-medium text-[#F4ECE6] mb-[2px]">
                École Polytechnique, Universiapolis
              </p>
              <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                CS Engineering · 2026–2029
              </p>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="bb-index-badge mb-[10px]">
                <span>03</span>
              </div>
              <p className="font-mono-tabular text-[14px] font-medium text-[#F4ECE6] mb-[2px]">
                {publicRepoCount !== null ? `${publicRepoCount} Public Repos` : 'GitHub Repos'}
              </p>
              <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                @sefianeouberka
              </p>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="bb-index-badge mb-[10px]">
                <span>04</span>
              </div>
              <p className="text-[14px] font-medium text-[#F4ECE6] mb-[2px]">
                Available for work
              </p>
              <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                Freelance &amp; collaborations
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
