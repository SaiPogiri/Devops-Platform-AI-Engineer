import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface HeaderProps {
  activeView: 'portfolio' | 'prep';
  onChangeView: (view: 'portfolio' | 'prep') => void;
}

const PORTFOLIO_LINKS = [
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#resume', label: 'Resume' },
];

export function Header({ activeView, onChangeView }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAnchorClick = (href: string) => {
    setMobileOpen(false);
    if (activeView !== 'portfolio') {
      onChangeView('portfolio');
      window.setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#F8F9FB]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6 lg:px-8">
        <button
          type="button"
          onClick={() => {
            onChangeView('portfolio');
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          {PROFILE.wordmark}
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
        >
          {PORTFOLIO_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                if (activeView !== 'portfolio') {
                  e.preventDefault();
                  handleAnchorClick(link.href);
                }
              }}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0F172A] hover:underline hover:underline-offset-8 decoration-[#1D4ED8]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              onChangeView('prep');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeView === 'prep'
                ? 'text-[#1D4ED8] underline underline-offset-8 decoration-[#1D4ED8]'
                : 'hover:text-[#0F172A] hover:underline hover:underline-offset-8 decoration-[#1D4ED8]'
            }`}
          >
            Prep Hub
          </button>
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              if (activeView !== 'portfolio') {
                e.preventDefault();
                handleAnchorClick('#contact');
              }
            }}
            className="inline-flex items-center justify-center rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1E40AF]"
          >
            Get in Touch
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#0F172A] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E2E8F0] bg-white px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {PORTFOLIO_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  if (activeView !== 'portfolio') {
                    e.preventDefault();
                  }
                  handleAnchorClick(link.href);
                }}
                className="flex min-h-[44px] items-center text-sm font-medium text-[#0F172A] border-b border-[#F1F4F8]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                onChangeView('prep');
                setMobileOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-[#1D4ED8]"
            >
              Prep Hub
            </button>
            <a
              href="#contact"
              onClick={(e) => {
                if (activeView !== 'portfolio') {
                  e.preventDefault();
                }
                handleAnchorClick('#contact');
              }}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white"
            >
              Get in Touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
