import { useRef } from "react";
import { m, useInView, useReducedMotion } from "framer-motion";
import { Icon } from "@/components/site/Icons";

/** Recorded sessions, newest first. Add each week's session here. */
const VAULT: { week: number; topic: string }[] = [
  { week: 6, topic: "Deep Dive: Offlane" },
  { week: 5, topic: "Patch 7.42" },
  { week: 4, topic: "Team Fights" },
  { week: 1, topic: "Laning Stage" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
/** The wheel turns first, then the door swings. */
const SPIN = 1.1;
const SWING = 1.5;

/** The door's handle: a six-spoke wheel, one spoke per slot. */
function Wheel({ open, still }: { open: boolean; still: boolean }) {
  const spokes = [0, 60, 120, 180, 240, 300];
  return (
    <m.svg
      viewBox="-60 -60 120 120"
      aria-hidden
      className="h-28 w-28 drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)] sm:h-32 sm:w-32"
      initial={false}
      animate={{ rotate: open ? -240 : 0 }}
      transition={still ? { duration: 0 } : { duration: SPIN, ease: [0.65, 0, 0.35, 1], delay: 0.25 }}
    >
      <circle r="46" fill="none" stroke="#E8B54A" strokeWidth="5" />
      <circle r="38" fill="none" stroke="#C4932F" strokeWidth="1" opacity="0.6" />
      {spokes.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="-12" x2="0" y2="-44" stroke="#E8B54A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="0" cy="-54" r="5" fill="#F2CB74" />
        </g>
      ))}
      <circle r="14" fill="#16212F" stroke="#E8B54A" strokeWidth="4" />
      <circle r="4" fill="#E8B54A" />
    </m.svg>
  );
}

/**
 * The Session Vault as an actual vault: when it scrolls into view the wheel turns, the door
 * swings open on its hinge, and the recorded sessions light up inside. One time only; with
 * reduced motion it is simply open.
 */
export function SessionVault() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -30% 0px" });
  const still = Boolean(useReducedMotion());
  const open = still || inView;
  const inside = still ? 0 : 0.25 + SPIN + SWING * 0.35;

  return (
    <div className="rounded-[20px] border border-navy-border bg-navy-raised/60 p-5 sm:p-6 lg:self-start">
      <p className="flex items-center gap-2.5 font-bold text-text">
        <Icon name="play" className="h-5 w-5 text-gold" />
        The Session Vault
      </p>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">
        Recordings of every past session. Missed one? Watch it anytime.
      </p>

      <div ref={ref} className="relative my-9 [perspective:1600px]">
        {/* Inside the vault */}
        <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-[#0A111B] shadow-[inset_0_0_60px_rgba(0,0,0,0.85)]">
          <m.div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(232,181,74,0.22),transparent_70%)]"
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: 1.2, delay: inside }}
          />
          <m.ul
            className="relative divide-y divide-white/5 px-4 py-2 sm:px-5"
            initial={false}
            animate={open ? "show" : "hidden"}
            variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: inside } } }}
          >
            {VAULT.map((v) => (
              <m.li
                key={v.week}
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  show: { opacity: 1, y: 0, transition: { duration: still ? 0 : 0.5, ease: EASE } },
                }}
                className="flex items-center gap-4 py-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                  <Icon name="play" className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-text-muted">Week {v.week}</span>
                  <span className="block truncate font-bold text-text">{v.topic}</span>
                </span>
                <Icon name="lock" className="h-4 w-4 shrink-0 text-text-muted" />
              </m.li>
            ))}
          </m.ul>
        </div>

        {/* The door: hinged on the left, it swings out toward you and stays ajar. */}
        <m.div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex origin-left items-center justify-center rounded-2xl border-2 border-[#3A4A66] bg-[linear-gradient(135deg,#243349_0%,#16212F_45%,#0E1724_100%)] shadow-[inset_0_0_0_6px_rgba(14,23,36,0.9),inset_0_0_0_7px_rgba(232,181,74,0.35),0_20px_50px_-20px_rgba(0,0,0,0.9)]"
          initial={false}
          animate={{ rotateY: open ? -84 : 0 }}
          transition={still ? { duration: 0 } : { duration: SWING, ease: EASE, delay: 0.25 + SPIN }}
        >
          {/* rivets */}
          {["left-4 top-4", "right-4 top-4", "bottom-4 left-4", "bottom-4 right-4"].map((pos) => (
            <span key={pos} className={`absolute h-2.5 w-2.5 rounded-full bg-[#3A4A66] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] ${pos}`} />
          ))}
          {/* hinges */}
          <span className="absolute left-0 top-[18%] h-10 w-2 rounded-r bg-[#3A4A66]" />
          <span className="absolute bottom-[18%] left-0 h-10 w-2 rounded-r bg-[#3A4A66]" />
          {/* the ring the wheel sits in */}
          <span className="absolute h-44 w-44 rounded-full border border-white/10 bg-[radial-gradient(circle,rgba(14,23,36,0.9),rgba(22,33,47,0.4))] sm:h-48 sm:w-48" />
          <span className="relative">
            <Wheel open={open} still={still} />
          </span>
          <span className="absolute bottom-5 text-[10px] font-black uppercase tracking-[0.3em] text-text-muted/70">6SLOT Session Vault</span>
        </m.div>
      </div>

      <p className="text-xs text-text-muted">Recordings unlock the moment you join.</p>
    </div>
  );
}
