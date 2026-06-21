import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navItems = [
  { id: "interaction", label: "Platform", href: "#interaction" },
  { id: "architecture", label: "Architecture", href: "#architecture" },
  { id: "evolution", label: "Evolution", href: "#evolution" },
  { id: "industries", label: "Industries", href: "#industries" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      data-testid="nav-header"
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-xl bg-[#09090b]/70 border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="editorial-container flex items-center justify-between h-[72px]">
        <a
          href="#"
          data-testid="logo-link"
          className="flex items-center gap-2 group"
        >
          <LogoMark />
          <span className="font-display text-[22px] tracking-tight text-white">
            Inferens
            <span className="text-amber-400">.</span>
            <span className="font-mono text-[13px] text-zinc-400 align-middle">
              ai
            </span>
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-10">
          {navItems.map((item) => (
            <a
              key={item.id}
              data-testid={`nav-item-${item.id}`}
              href={item.href}
              className="editorial-link font-mono text-[12px] uppercase tracking-[0.22em] text-zinc-400 hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#interaction"
            data-testid="nav-secondary-cta"
            className="hidden md:inline-flex font-mono text-[12px] uppercase tracking-[0.22em] text-zinc-400 hover:text-white transition-colors"
          >
            Sign in
          </a>
          <a
            href="#contact"
            data-testid="nav-cta-button"
            className="group relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 hover:border-amber-400/60 transition-all duration-500 bg-white/0 hover:bg-white/[0.03]"
          >
            <span className="font-mono text-[12px] uppercase tracking-[0.18em] text-white">
              Request access
            </span>
            <ArrowUpRight
              size={14}
              strokeWidth={1.5}
              className="text-amber-400 group-hover:rotate-45 transition-transform duration-500"
            />
          </a>

          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full border border-white/10 text-zinc-300"
            aria-label="Toggle menu"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-white/5 bg-[#09090b]/95 backdrop-blur-xl"
          >
            <div className="editorial-container py-6 flex flex-col gap-5">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="font-mono text-[12px] uppercase tracking-[0.22em] text-zinc-300"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

const LogoMark = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="text-amber-400"
  >
    <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="0.75" />
    <circle cx="16" cy="16" r="3" fill="currentColor" />
    <circle cx="5" cy="8" r="1.4" fill="white" />
    <circle cx="27" cy="9" r="1.4" fill="white" />
    <circle cx="6" cy="24" r="1.4" fill="white" />
    <circle cx="26" cy="24" r="1.4" fill="white" />
    <line x1="5" y1="8" x2="16" y2="16" stroke="white" strokeWidth="0.5" />
    <line x1="27" y1="9" x2="16" y2="16" stroke="white" strokeWidth="0.5" />
    <line x1="6" y1="24" x2="16" y2="16" stroke="white" strokeWidth="0.5" />
    <line x1="26" y1="24" x2="16" y2="16" stroke="white" strokeWidth="0.5" />
  </svg>
);

export default Header;
