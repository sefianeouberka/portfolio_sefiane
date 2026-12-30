import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface DropdownLink {
  label: string;
  description: string;
  href: string;
  external?: boolean;
}

interface NavItem {
  id: string;
  label: string;
  dropdown?: DropdownLink[];
}

interface NavbarProps {
  activeSection: string;
  hasExperience: boolean;
}

function PixelChevron({ open = false }: { open?: boolean }) {
  return (
    <svg
      width="9"
      height="6"
      viewBox="0 0 9 6"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180 text-[#FF5C35]' : 'text-current opacity-80'}`}
    >
      <rect x="0" y="0" width="3" height="3" fill="currentColor" />
      <rect x="3" y="3" width="3" height="3" fill="currentColor" />
      <rect x="6" y="0" width="3" height="3" fill="currentColor" />
    </svg>
  );
}

function BrandWordmark() {
  return (
    <span className="inline-flex items-baseline gap-[6px] select-none">
      <span className="relative inline-flex items-baseline font-display text-[21px] font-semibold tracking-[-0.03em] text-[#F4ECE6]">
        <span>S</span>
        <span className="relative inline-block">
          e
          <svg
            width="10"
            height="4"
            viewBox="0 0 10 4"
            fill="none"
            aria-hidden="true"
            className="absolute -top-[5px] left-1/2 -translate-x-1/2 text-[#FF5C35]"
          >
            <path d="M1 3.5L5 0.8L9 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        </span>
        <span>fiane</span>
      </span>
      <span className="hidden xl:inline font-display text-[21px] font-normal tracking-[-0.025em] text-[#AA8F82]">
        Ouberka
      </span>
    </span>
  );
}

export function Navbar({ activeSection, hasExperience }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const navItems: NavItem[] = [
    {
      id: 'about',
      label: 'About',
      dropdown: [
        {
          label: 'About Me',
          description: 'A quick intro & Python card',
          href: '#about',
        },
        {
          label: 'Education',
          description: 'My degrees in Agadir',
          href: '#education',
        },
      ],
    },
    {
      id: 'skills',
      label: 'Skills',
      dropdown: [
        {
          label: 'What I Work With',
          description: 'Math, ML, code & tools',
          href: '#skills',
        },
        {
          label: 'Projects Stack',
          description: 'Python, NumPy, Scikit-learn & Java',
          href: '#projects',
        },
      ],
    },
    {
      id: 'projects',
      label: 'Projects',
      dropdown: [
        {
          label: 'Selected Projects',
          description: 'ML, forecasting & math work',
          href: '#projects',
        },
        {
          label: 'GitHub Repos',
          description: 'All public code from @sefianeouberka',
          href: '#github',
        },
      ],
    },
    {
      id: 'github',
      label: 'Repos',
      dropdown: [
        {
          label: 'Public Repositories',
          description: 'Auto-updated from GitHub',
          href: '#github',
        },
        {
          label: 'github.com/sefianeouberka',
          description: 'Visit my GitHub profile',
          href: 'https://github.com/sefianeouberka',
          external: true,
        },
      ],
    },
    ...(hasExperience ? [{ id: 'experience', label: 'Experience' }] : []),
    { id: 'education', label: 'Education' },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    const onClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
      if (closeTimeoutRef.current !== null) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
  };

  const handleMouseEnter = (id: string) => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(id);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#0B0503]/92 border-b border-[#F4ECE6]/12 backdrop-blur-xl shadow-[0_8px_32px_-16px_rgba(0,0,0,0.9)]'
          : 'bg-[#070302] border-b border-[#F4ECE6]/10'
      }`}
    >
      <div className="w-full max-w-[1360px] mx-auto px-[20px] lg:px-[32px]">
        <div
          ref={navRef}
          className="flex items-center justify-between gap-[16px] lg:gap-[24px] h-[68px]"
        >
          {/* Zone 1: Geometric Architectural Wordmark */}
          <a
            href="#home"
            onClick={handleNavClick}
            aria-label="Sefiane Ouberka"
            className="no-underline whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <BrandWordmark />
          </a>

          {/* Zone 2: Monospace Technical Navigation Links with Stepped Pixel Chevrons */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-[22px] xl:gap-[28px] font-mono-tabular text-[13.5px] font-normal"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              const isOpen = openDropdown === item.id;

              if (item.dropdown) {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => handleMouseEnter(item.id)}
                    onMouseLeave={handleMouseLeave}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() => setOpenDropdown(isOpen ? null : item.id)}
                      className={`inline-flex items-center gap-[7px] bg-transparent border-0 p-0 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        isActive || isOpen
                          ? 'text-[#FF5C35]'
                          : 'text-[#D6C6BC] hover:text-[#F4ECE6]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <PixelChevron open={isOpen} />
                    </button>

                    {isOpen && (
                      <div
                        role="menu"
                        aria-label={`${item.label} menu`}
                        className="absolute left-0 top-full pt-[14px] min-w-[264px]"
                      >
                        <div className="relative rounded-none bg-[#120805]/96 backdrop-blur-xl border border-[#F4ECE6]/16 p-[8px] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.92)]">
                          {item.dropdown.map((sub) => (
                            <a
                              key={sub.label}
                              role="menuitem"
                              href={sub.href}
                              target={sub.external ? '_blank' : undefined}
                              rel={sub.external ? 'noopener noreferrer' : undefined}
                              onClick={handleNavClick}
                              className="flex items-start justify-between gap-[12px] px-[12px] py-[10px] no-underline hover:bg-[#F4ECE6]/[0.06] transition-colors group"
                            >
                              <span>
                                <span className="block font-mono-tabular text-[13px] font-medium text-[#F4ECE6] group-hover:text-[#FF5C35] transition-colors">
                                  {sub.label}
                                </span>
                                <span className="block font-sans text-[11.5px] text-[#A88F82] leading-snug mt-[2px]">
                                  {sub.description}
                                </span>
                              </span>
                              {sub.external && (
                                <ArrowUpRight
                                  size={14}
                                  aria-hidden="true"
                                  className="text-[#8E766B] group-hover:text-[#FF5C35] shrink-0 mt-[3px]"
                                />
                              )}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={handleNavClick}
                  className={`no-underline whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#FF5C35]'
                      : 'text-[#D6C6BC] hover:text-[#F4ECE6]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 3-Pill Monospace Action Cluster (+ Mobile Menu Toggle) */}
          <div className="flex items-center gap-[8px] shrink-0">
            <a
              href="https://github.com/sefianeouberka"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center justify-center h-[38px] px-[16px] rounded-full border border-[#F4ECE6]/28 bg-[#120805]/65 font-mono-tabular text-[13px] text-[#F4ECE6] no-underline hover:border-[#FF5C35] hover:text-[#FF5C35] transition-colors whitespace-nowrap shrink-0"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/sefianeouberka/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center justify-center h-[38px] px-[16px] rounded-full border border-[#F4ECE6]/28 bg-[#120805]/65 font-mono-tabular text-[13px] text-[#F4ECE6] no-underline hover:border-[#FF5C35] hover:text-[#FF5C35] transition-colors whitespace-nowrap shrink-0"
            >
              LinkedIn
            </a>
            <a
              href="#contact"
              onClick={handleNavClick}
              className="hidden lg:inline-flex items-center justify-center h-[38px] px-[20px] rounded-full bg-[#FF5C35] border border-[#FF5C35] font-mono-tabular text-[13px] font-medium text-[#0B0503] no-underline hover:bg-[#FF7352] hover:border-[#FF7352] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-[42px] h-[42px] rounded-full border border-[#F4ECE6]/22 text-[#F4ECE6] bg-[#120805]/70 hover:bg-[#1E0D08] transition-colors"
            >
              {mobileOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#0D0603]/98 backdrop-blur-xl border-t border-[#F4ECE6]/12"
        >
          <div className="w-full max-w-[1360px] mx-auto px-[20px] py-[16px]">
            <div className="flex flex-col gap-[4px] font-mono-tabular">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={handleNavClick}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center justify-between py-[10px] px-[14px] text-[14px] no-underline transition-colors border-b border-[#F4ECE6]/[0.06] ${
                      isActive
                        ? 'text-[#FF5C35]'
                        : 'text-[#D6C6BC] hover:text-[#F4ECE6]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}

              <div className="grid grid-cols-2 gap-[8px] pt-[14px] mt-[4px]">
                <a
                  href="https://github.com/sefianeouberka"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleNavClick}
                  className="inline-flex items-center justify-center h-[40px] rounded-full border border-[#F4ECE6]/25 bg-[#160A06]/80 text-[13px] text-[#F4ECE6] no-underline hover:border-[#FF5C35] hover:text-[#FF5C35]"
                >
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/sefianeouberka/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleNavClick}
                  className="inline-flex items-center justify-center h-[40px] rounded-full border border-[#F4ECE6]/25 bg-[#160A06]/80 text-[13px] text-[#F4ECE6] no-underline hover:border-[#FF5C35] hover:text-[#FF5C35]"
                >
                  LinkedIn
                </a>
              </div>
              <a
                href="#contact"
                onClick={handleNavClick}
                className="mt-[8px] inline-flex items-center justify-center h-[42px] rounded-full bg-[#FF5C35] border border-[#FF5C35] text-[13.5px] font-medium text-[#0B0503] no-underline hover:bg-[#FF7352]"
              >
                Contact
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
