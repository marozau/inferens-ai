import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import inferensMark from "@/assets/inferens-mark.svg";

const navItems = [
  { id: "evolution", label: "The Loop", href: "#evolution" },
  { id: "memory", label: "Memory", href: "#memory" },
  { id: "workflows", label: "Workflows", href: "#workflows" },
  { id: "compliance", label: "Compliance", href: "#compliance" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const last = lastYRef.current;
      const delta = y - last;

      setScrolled(y > 24);
      setCompact(y > 200);

      // Hide on scroll-down past 240px, show on scroll-up.
      // 6px deadband prevents jitter on trackpad/inertia.
      if (Math.abs(delta) > 6) {
        if (delta > 0 && y > 240) {
          setHidden(true);
        } else if (delta < 0) {
          setHidden(false);
        }
        lastYRef.current = y;
      }

      // Always show near the top.
      if (y < 80) setHidden(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // When the mobile menu opens, force header visible so user can close it.
  useEffect(() => {
    if (open) setHidden(false);
  }, [open]);

  return (
    <motion.header
      data-testid="nav-header"
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: hidden ? -90 : 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-xl bg-[#09090b]/70 border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="editorial-container flex items-center justify-between gap-4 h-[72px]">
        <a
          href="#"
          data-testid="logo-link"
          aria-label="Inferens.ai home"
          className="flex items-center gap-2 group flex-shrink-0"
        >
          <LogoMark />
          <motion.span
            data-testid="logo-wordmark"
            animate={{
              opacity: compact ? 0 : 1,
              x: compact ? -6 : 0,
              width: compact ? 0 : "auto",
              marginLeft: compact ? -8 : 0,
            }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden", whiteSpace: "nowrap", display: "inline-block" }}
            className="font-display text-[22px] tracking-tight text-white"
            aria-hidden={compact ? "true" : "false"}
          >
            Inferens
            <span className="text-amber-400">.</span>
            <span className="font-mono text-[13px] text-zinc-400 align-middle">
              ai
            </span>
          </motion.span>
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

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <a
            href="#interaction"
            data-testid="nav-secondary-cta"
            className="hidden md:inline-flex font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400 hover:text-white transition-colors px-1"
          >
            Sign in
          </a>
          <a
            href="#contact"
            data-testid="nav-cta-button"
            className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 hover:border-amber-400/60 transition-all duration-500 bg-white/0 hover:bg-white/[0.03]"
          >
            <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-white">
              <span className="hidden sm:inline">Request access</span>
              <span className="sm:hidden">Access</span>
            </span>
            <ArrowUpRight
              size={12}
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
            {open ? <X size={14} /> : <Menu size={14} />}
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
  <img
    src={inferensMark}
    alt="Inferens"
    width="32"
    height="32"
    className="rounded-[7px] select-none"
    draggable="false"
    data-testid="logo-mark"
  />
);

export default Header;
