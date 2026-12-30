import { useState, type ReactNode } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { CornerBrackets } from './CornerBrackets';

const PROFILE_PYTHON_SNIPPET = `class SefianeOuberka:
    role = "AI Engineer"
    location = "Agadir, Morocco"
    education = [
        "B.Sc. Applied Mathematics (2022–2026)",
        "CS Engineering · Universiapolis (2026–2029)",
    ]

    def build(self, problem):
        model = model_it(problem)
        code = write_in_python(model)
        return test_it(code)

    def work_with_me(self, idea):
        return email(
            to="sofianeobra@gmail.com",
            github="github.com/sefianeouberka",
            about=idea,
        )`;

const RUN_OUTPUT_LINES = [
  '>>> sefiane = SefianeOuberka()',
  '>>> sefiane.education[0]',
  '"B.Sc. Applied Mathematics, Ibn Zohr University (2022–2026)"',
  '>>> sefiane.education[1]',
  '"CS Engineering, École Polytechnique, Universiapolis (2026–2029)"',
  '>>> sefiane.work_with_me("ML project")',
  '{ "status": "open to freelance and remote teams", "city": "Agadir" }',
];

interface BentoItem {
  id: string;
  title: string;
  subtitle: string;
  visual: ReactNode;
}

const BENTO_ITEMS: BentoItem[] = [
  {
    id: 'math',
    title: 'Applied Math',
    subtitle: 'Linear algebra, probability, and optimization behind the models.',
    visual: (
      <svg viewBox="0 0 160 56" className="w-full h-14" aria-hidden="true">
        <defs>
          <linearGradient id="bbMathCurve" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F4ECE6" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#FF5C35" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F4ECE6" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <ellipse cx="80" cy="30" rx="54" ry="18" fill="none" stroke="rgba(244,236,230,0.14)" strokeWidth="1" />
        <ellipse cx="80" cy="30" rx="34" ry="11" fill="none" stroke="rgba(244,236,230,0.2)" strokeWidth="1" />
        <ellipse cx="80" cy="30" rx="14" ry="4.5" fill="rgba(255,92,53,0.16)" stroke="rgba(255,92,53,0.55)" strokeWidth="1" />
        <path
          d="M 28 14 C 48 20, 62 26, 80 30"
          fill="none"
          stroke="url(#bbMathCurve)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="28" cy="14" r="3" fill="#F4ECE6" />
        <circle cx="80" cy="30" r="3.5" fill="#FF5C35" />
      </svg>
    ),
  },
  {
    id: 'cs',
    title: 'Computer Science',
    subtitle: 'Writing clean, readable code in Python and Java.',
    visual: (
      <div aria-hidden="true" className="w-full h-14 flex items-center justify-center">
        <div className="relative w-28 h-12">
          <div className="absolute inset-x-3 top-0 h-8 rounded-none bg-[#2D140C] border border-[#F4ECE6]/15 -rotate-6" />
          <div className="absolute inset-x-2 top-1.5 h-8 rounded-none bg-[#220F09] border border-[#F4ECE6]/18 rotate-3" />
          <div className="absolute inset-x-0 top-3 h-8 rounded-none bg-gradient-to-br from-[#3B170C] to-[#160805] border border-[#FF5C35]/55 flex items-center justify-between px-[12px]">
            <span className="font-mono-tabular text-[10px] text-[#FF8C70] whitespace-nowrap">py / java</span>
            <span className="w-1.5 h-1.5 bg-[#FF5C35] shrink-0" />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'ml',
    title: 'Machine Learning',
    subtitle: 'Cleaning data, engineering features, and testing models properly.',
    visual: (
      <svg viewBox="0 0 160 56" className="w-full h-14" aria-hidden="true">
        <line x1="28" y1="45" x2="132" y2="11" stroke="#FF5C35" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.95" />
        <line x1="28" y1="45" x2="132" y2="11" stroke="#FF5C35" strokeWidth="9" strokeLinecap="round" strokeOpacity="0.14" />
        {[
          [34, 38],
          [48, 41],
          [58, 32],
          [72, 35],
          [84, 24],
          [98, 27],
          [112, 17],
          [124, 16],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="3"
            fill={idx % 2 === 0 ? '#F4ECE6' : '#E08E75'}
          />
        ))}
      </svg>
    ),
  },
  {
    id: 'timeseries',
    title: 'Forecasting',
    subtitle: 'Working with trends, seasonality, and lag features over time.',
    visual: (
      <div aria-hidden="true" className="w-full h-14 flex items-center justify-center">
        <div className="w-44 h-12 rounded-none overflow-hidden bg-gradient-to-br from-[#36140A] via-[#210D07] to-[#120704] border border-[#FF5C35]/38 flex flex-col justify-between px-[12px] py-[7px]">
          <svg viewBox="0 0 144 26" className="w-full h-6">
            <path
              d="M 2 18 Q 18 3, 36 14 T 72 12 T 108 9 T 142 11"
              fill="none"
              stroke="#FF5C35"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M 98 10 L 142 11"
              fill="none"
              stroke="#F4ECE6"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
          </svg>
          <span className="font-mono-tabular text-[9px] tracking-wide text-[#C9B5AA] leading-none whitespace-nowrap">
            lag · horizon forecast
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'algorithms',
    title: 'Problem Solving',
    subtitle: 'Practicing algorithms and data structures every week on LeetCode.',
    visual: (
      <svg viewBox="0 0 160 56" className="w-full h-14" aria-hidden="true">
        <line x1="80" y1="11" x2="50" y2="30" stroke="rgba(244,236,230,0.24)" strokeWidth="1.5" />
        <line x1="80" y1="11" x2="110" y2="30" stroke="#FF5C35" strokeWidth="1.6" strokeOpacity="0.88" />
        <line x1="50" y1="30" x2="36" y2="47" stroke="rgba(244,236,230,0.2)" strokeWidth="1.4" />
        <line x1="50" y1="30" x2="64" y2="47" stroke="rgba(244,236,230,0.2)" strokeWidth="1.4" />
        <line x1="110" y1="30" x2="96" y2="47" stroke="rgba(244,236,230,0.2)" strokeWidth="1.4" />
        <line x1="110" y1="30" x2="124" y2="47" stroke="#FF5C35" strokeWidth="1.6" strokeOpacity="0.88" />
        <circle cx="80" cy="11" r="5" fill="#1F0D07" stroke="#FF5C35" strokeWidth="1.8" />
        <circle cx="50" cy="30" r="4.5" fill="#1F0D07" stroke="#B89F92" strokeWidth="1.4" />
        <circle cx="110" cy="30" r="4.5" fill="#1F0D07" stroke="#FF5C35" strokeWidth="1.6" />
        <circle cx="36" cy="47" r="3.5" fill="#140805" stroke="#856C61" strokeWidth="1.3" />
        <circle cx="64" cy="47" r="3.5" fill="#140805" stroke="#856C61" strokeWidth="1.3" />
        <circle cx="96" cy="47" r="3.5" fill="#140805" stroke="#856C61" strokeWidth="1.3" />
        <circle cx="124" cy="47" r="4" fill="#FF5C35" />
      </svg>
    ),
  },
  {
    id: 'global',
    title: 'Remote & Freelance',
    subtitle: 'Happy to team up remotely with clients and teams anywhere.',
    visual: (
      <svg viewBox="0 0 160 56" className="w-full h-14" aria-hidden="true">
        <defs>
          <radialGradient id="bbSignalPulse" cx="50%" cy="72%" r="55%">
            <stop offset="0%" stopColor="#FF5C35" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#A83C17" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#120704" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="42" r="38" fill="url(#bbSignalPulse)" />
        <path d="M 42 42 A 38 38 0 0 1 118 42" fill="none" stroke="rgba(244,236,230,0.28)" strokeWidth="1.2" />
        <path d="M 56 42 A 24 24 0 0 1 104 42" fill="none" stroke="rgba(255,92,53,0.52)" strokeWidth="1.4" />
        <circle cx="80" cy="42" r="4.5" fill="#FF5C35" />
        <circle cx="52" cy="21" r="3" fill="#F4ECE6" />
        <circle cx="106" cy="19" r="3" fill="#E08E75" />
      </svg>
    ),
  },
];

export function AboutSection() {
  const [copied, setCopied] = useState(false);
  const [showOutput, setShowOutput] = useState(false);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_PYTHON_SNIPPET);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="about"
      className="bb-canvas-ember bb-rails bb-grain py-[56px] lg:py-[76px] border-b border-[#F4ECE6]/10 overflow-hidden"
    >
      <div className="container relative z-10">
        <div className="about-glass-shell rounded-none p-[20px] sm:p-[32px] lg:p-[40px] text-[#F4ECE6]">
          <CornerBrackets colorClass="border-[#F4ECE6]/60" size={12} />

          <div className="row g-4 g-lg-5 align-items-stretch">
            {/* Left Column: Narrative + Interactive Python Profile / Output + Action Bar */}
            <div className="col-lg-6 flex flex-col justify-between">
              <div>
                <div className="mb-[14px]">
                  <span className="bb-section-tag">About Me</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F4ECE6] mb-[12px]">
                  How I think{' '}
                  <span className="text-[#B89A8D]">and build</span>
                </h2>

                <p className="text-[15px] sm:text-base text-[#C9B5AA] leading-relaxed mb-[20px] max-w-[54ch]">
                  I&apos;m based in Agadir, Morocco. Starting in applied math taught me to
                  understand why something works before jumping into libraries. Now in my
                  computer science engineering degree, I&apos;m focused on building AI tools
                  that are simple, honest, and genuinely useful.
                </p>

                {!showOutput ? (
                  <div className="bg-[#090402]/80 border border-[#F4ECE6]/12 p-[14px] sm:p-[20px] mb-[20px] min-h-[296px] flex items-center">
                    <pre className="m-0 w-full font-mono-tabular text-[10.5px] sm:text-[12px] leading-[1.68] text-[#EDE3DC] whitespace-pre-wrap break-words">
                      <code>
                        <span className="text-[#D9B59C]">class</span>{' '}
                        <span className="text-[#F4ECE6] font-medium">SefianeOuberka</span>:
                        {'\n'}  role ={' '}
                        <span className="text-[#FF7D59]">&quot;AI Engineer&quot;</span>
                        {'\n'}  location ={' '}
                        <span className="text-[#FF7D59]">&quot;Agadir, Morocco&quot;</span>
                        {'\n'}  education = [
                        {'\n'}    <span className="text-[#FF7D59]">&quot;B.Sc. Applied Math (2022–2026)&quot;</span>,
                        {'\n'}    <span className="text-[#FF7D59]">&quot;CS Eng. · Universiapolis (2026–2029)&quot;</span>,
                        {'\n'}  ]
                        {'\n\n'}  <span className="text-[#D9B59C]">def</span>{' '}
                        <span className="text-[#F4ECE6]">build</span>(self, problem):
                        {'\n'}    model = model_it(problem)
                        {'\n'}    code = write_in_python(model)
                        {'\n'}    <span className="text-[#D9B59C]">return</span> test_it(code)
                        {'\n\n'}  <span className="text-[#D9B59C]">def</span>{' '}
                        <span className="text-[#F4ECE6]">work_with_me</span>(self, idea):
                        {'\n'}    <span className="text-[#D9B59C]">return</span> email(
                        {'\n'}      to=<span className="text-[#FF7D59]">&quot;sofianeobra@gmail.com&quot;</span>,
                        {'\n'}      github=<span className="text-[#FF7D59]">&quot;github.com/sefianeouberka&quot;</span>,
                        {'\n'}      about=idea,
                        {'\n'}    )
                      </code>
                    </pre>
                  </div>
                ) : (
                  <div
                    role="status"
                    data-testid="about-run-output"
                    className="bg-[#090402] border border-[#FF5C35]/45 p-[16px] sm:p-[20px] mb-[20px] min-h-[296px] font-mono-tabular text-[11px] sm:text-[12px] leading-[1.7] text-[#F4ECE6] flex flex-col justify-center"
                  >
                    <div className="flex items-center justify-between gap-2 text-[#FF5C35] pb-[12px] mb-[12px] border-b border-[#F4ECE6]/12 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Terminal size={14} aria-hidden="true" />
                        <span>python3 sefiane_ouberka.py</span>
                      </span>
                      <span className="text-[10.5px] text-[#A88F82]">stdout</span>
                    </div>
                    <div className="space-y-1.5">
                      {RUN_OUTPUT_LINES.map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.startsWith('>>>')
                              ? 'text-[#C9B5AA] break-words'
                              : 'text-[#FF8C70] break-words'
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-[10px] pt-[4px]">
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  aria-label={copied ? 'Profile snippet copied' : 'Copy profile snippet'}
                  className="inline-flex items-center justify-center w-[44px] h-[40px] rounded-full bg-[#F4ECE6]/[0.06] border border-[#F4ECE6]/20 text-[#F4ECE6] hover:border-[#FF5C35] hover:text-[#FF5C35] transition-colors shrink-0"
                >
                  {copied ? (
                    <Check size={16} aria-hidden="true" className="text-[#FF5C35]" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                </button>

                <a
                  href="#education"
                  className="inline-flex items-center justify-center h-[40px] px-[20px] rounded-full bg-transparent border border-[#F4ECE6]/28 text-sm font-medium text-[#F4ECE6] hover:border-[#FF5C35] hover:text-[#FF5C35] no-underline whitespace-nowrap shrink-0 transition-colors"
                >
                  Learn more
                </a>

                <button
                  type="button"
                  onClick={() => setShowOutput((prev) => !prev)}
                  className="inline-flex items-center justify-center h-[40px] px-[22px] rounded-full bg-[#FF5C35] text-[#0B0503] border-0 text-sm font-semibold hover:bg-[#FF7352] transition-colors whitespace-nowrap shrink-0"
                >
                  {showOutput ? 'Clear' : 'Run'}
                </button>
              </div>
            </div>

            {/* Right Column: Headline + 2x3 Frosted Bento Grid */}
            <div className="col-lg-6 flex flex-col">
              <div className="mb-[18px]">
                <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F4ECE6] mb-[2px] leading-snug">
                  What I spend my time on
                </h3>
                <p className="font-display text-lg sm:text-xl font-normal text-[#B89A8D] mb-0 leading-snug">
                  math, machine learning, and software
                </p>
              </div>

              <div className="row g-3 flex-1">
                {BENTO_ITEMS.map((item) => (
                  <div key={item.id} className="col-sm-6">
                    <article className="about-bento-tile h-100 rounded-none p-[16px] flex flex-col justify-between relative">
                      <div className="mb-[10px]">{item.visual}</div>
                      <div>
                        <h4 className="font-display text-[15px] font-medium text-[#F4ECE6] mb-[4px] leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#A88F82] leading-relaxed mb-0">
                          {item.subtitle}
                        </p>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
