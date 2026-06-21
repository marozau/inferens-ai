import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/**
 * MagneticButton — pill-shaped CTA with a subtle magnetic pull toward the cursor
 * and a content offset for a refined hover feel. Supports primary/secondary variants.
 */
const MagneticButton = ({
  href = "#",
  onClick,
  children,
  variant = "primary",
  testid,
  className = "",
  icon = true,
  strength = 22,
}) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    setPos({ x: x * (strength / 100), y: y * (strength / 100) });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  const base =
    "group relative inline-flex items-center gap-3 px-7 py-4 rounded-full overflow-hidden will-change-transform";
  const skin =
    variant === "primary"
      ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
      : "border border-white/15 text-white hover:border-white/40";

  return (
    <motion.a
      ref={ref}
      href={href}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={reset}
      data-testid={testid}
      data-magnetic="true"
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 220, damping: 22, mass: 0.6 }}
      className={`${base} ${skin} ${className} transition-colors duration-500`}
    >
      <motion.span
        animate={{ x: pos.x * 0.4, y: pos.y * 0.4 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="font-mono text-[12px] uppercase tracking-[0.22em] flex items-center gap-3"
      >
        {children}
        {icon && (
          <ArrowUpRight
            size={16}
            strokeWidth={1.75}
            className="group-hover:rotate-45 transition-transform duration-500"
          />
        )}
      </motion.span>
    </motion.a>
  );
};

export default MagneticButton;
