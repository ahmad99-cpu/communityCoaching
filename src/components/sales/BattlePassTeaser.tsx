import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/common/Reveal";
import { AegisEmblem } from "@/components/site/AegisEmblem";
import { Icon } from "@/components/site/Icons";
import { BATTLE_PASS, HIGHEST_GOAL_REACHED } from "@/content/battlePass";
import { useMemberCounts } from "@/lib/memberCounts";

const FINAL_GOAL = BATTLE_PASS[BATTLE_PASS.length - 1].goal;

/**
 * Band after Pricing pointing to the Battle Pass page: the Aegis hanging on the left, and the
 * community's real progress bar filling toward it. A bonus next to the offer.
 */
export function BattlePassTeaser() {
  const { members } = useMemberCounts();
  const reached = Math.max(members, HIGHEST_GOAL_REACHED);
  const nextIndex = BATTLE_PASS.findIndex((l) => reached < l.goal);
  const next = nextIndex === -1 ? null : BATTLE_PASS[nextIndex];
  const share = Math.min(1, reached / FINAL_GOAL);

  return (
    <section className="pb-20 sm:pb-28">
      <Container>
        <Reveal>
          <Link
            to="/battle-pass"
            className="group relative grid items-center gap-8 overflow-hidden rounded-[28px] border border-gold/40 bg-[radial-gradient(ellipse_60%_120%_at_0%_50%,rgba(232,181,74,0.2),transparent_65%)] bg-navy-raised/60 p-7 transition hover:border-gold sm:p-10 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12"
          >
            <div className="relative mx-auto">
              <div aria-hidden className="absolute inset-[8%] rounded-full bg-gold/25 blur-3xl" />
              <div className="aegis-float relative">
                <AegisEmblem className="h-44 w-44 transition duration-500 group-hover:scale-105 sm:h-56 sm:w-56" />
              </div>
            </div>

            <div className="min-w-0 text-center md:text-left">
              <p className="text-sm font-semibold text-gold">6SLOT Battle Pass</p>
              <p className="mt-2 text-2xl font-black uppercase leading-[1.02] tracking-tight text-text sm:text-4xl">
                Every new member unlocks rewards <span className="text-gold">for everyone.</span>
              </p>
              <p className="mt-3 text-text-muted">
                4 levels of giveaways as the community grows, all the way to a real Aegis replica at 100 members.
              </p>

              {/* The community's progress toward the Aegis */}
              <div className="mt-7 text-left">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p>
                    <span className="text-3xl font-black leading-none text-text">{reached}</span>
                    <span className="ml-2 text-sm font-semibold text-text-muted">of {FINAL_GOAL} members</span>
                  </p>
                  {next && (
                    <p className="text-sm text-text-muted">
                      <strong className="text-gold">{next.goal - reached} more</strong> to Level {nextIndex + 1}
                    </p>
                  )}
                </div>
                <div className="relative mt-3 h-2.5 rounded-full bg-navy-border/70">
                  <m.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-gold-dark to-gold shadow-[0_0_18px_rgba(232,181,74,0.6)]"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: share }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                  />
                  {BATTLE_PASS.slice(0, -1).map((l) => (
                    <span key={l.goal} aria-hidden className="absolute top-0 h-full w-0.5 bg-navy" style={{ left: `${(l.goal / FINAL_GOAL) * 100}%` }} />
                  ))}
                </div>
                <ol aria-label="Battle Pass levels" className="relative mt-2 h-4 text-xs font-semibold text-text-muted">
                  {BATTLE_PASS.map((l, i) => {
                    const last = i === BATTLE_PASS.length - 1;
                    return (
                      <li
                        key={l.goal}
                        className={`absolute ${last ? "right-0" : "-translate-x-1/2"} ${reached >= l.goal ? "text-gold" : ""}`}
                        style={last ? undefined : { left: `${(l.goal / FINAL_GOAL) * 100}%` }}
                      >
                        {l.goal}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <span className="mt-7 inline-flex items-center gap-3 font-bold text-gold">
                See the rewards
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 transition group-hover:bg-gold group-hover:text-navy">
                  <Icon name="arrow" className="h-4 w-4" />
                </span>
              </span>
            </div>
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
