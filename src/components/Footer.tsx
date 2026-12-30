import { ArrowUp, ArrowUpRight } from 'lucide-react';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bb-canvas-footer bb-rails bb-grain border-t border-[#F4ECE6]/10 pt-[56px] pb-[36px] text-[#C9B5AA] overflow-hidden">
      <div className="container relative z-10">
        <div className="row g-4 g-lg-5 pb-[48px] border-b border-[#F4ECE6]/12">
          <div className="col-lg-6">
            <p className="font-display text-[22px] font-medium text-[#F4ECE6] mb-[12px]">
              Sefiane <span className="text-[#AA8F82] font-normal">Ouberka</span>
            </p>
            <p className="text-[14px] text-[#B89F92] max-w-[40ch] mb-[24px] leading-relaxed">
              Applied Mathematics graduate and Computer Science engineering student in
              Agadir, Morocco, building practical AI and software.
            </p>
            <a href="#contact" className="bb-underline-cta text-[14px]">
              <span>Say hello</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="col-6 col-lg-3">
            <p className="font-mono-tabular text-[11.5px] text-[#988176] mb-[14px]">
              Navigation
            </p>
            <ul className="list-none p-0 m-0 flex flex-col gap-[8px] font-display text-[19px]">
              {[
                { label: 'About', href: '#about' },
                { label: 'Skills', href: '#skills' },
                { label: 'Education', href: '#education' },
                { label: 'Projects', href: '#projects' },
                { label: 'Repos', href: '#github' },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
                  >
                    {item.label}
                    <span className="text-[#FF5C35]">*</span>,
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <p className="font-mono-tabular text-[11.5px] text-[#988176] mb-[14px]">
              Connect
            </p>
            <ul className="list-none p-0 m-0 flex flex-col gap-[8px] font-display text-[19px]">
              <li>
                <a
                  href="https://github.com/sefianeouberka"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
                >
                  GitHub<span className="text-[#FF5C35]">*</span>,
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/sefianeouberka/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
                >
                  LinkedIn<span className="text-[#FF5C35]">*</span>,
                </a>
              </li>
              <li>
                <a
                  href="mailto:sofianeobra@gmail.com"
                  className="text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
                >
                  Email<span className="text-[#FF5C35]">*</span>,
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-[24px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tabular text-[12px] text-[#A88F82]">
          <p className="mb-0">
            © {year} Sefiane Ouberka · Agadir, Morocco
          </p>

          <div className="flex flex-wrap items-center gap-[24px]">
            <a
              href="mailto:sofianeobra@gmail.com"
              className="text-[#C9B5AA] hover:text-[#FF5C35] no-underline transition-colors"
            >
              sofianeobra@gmail.com
            </a>
            <a
              href="#home"
              className="inline-flex items-center gap-1.5 text-[#F4ECE6] hover:text-[#FF5C35] no-underline transition-colors"
            >
              <span>Top</span>
              <ArrowUp size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
