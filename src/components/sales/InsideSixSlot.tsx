import { useRef } from "react";
import { m, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/common/Reveal";
import { site } from "@/config/site";
import { Icon, type IconName } from "@/components/site/Icons";
import { SessionVault } from "@/components/sales/SessionVault";

/**
 * "The 6SLOT Loop": the weekly method, named (Hormozi: sell the mechanism, not the features),
 * shown step by step (Graziosi: "here's exactly how it works") with a weekly rhythm (Robbins'
 * event agenda).
 */
const LOOP: { when: string; title: string; body: string; icon: IconName }[] = [
  {
    when: "Start of the week",
    title: "Pick the topic",
    body: "The week's topic drops in Discord: laning, map movement, teamfights and more. Members submit replays that fit it.",
    icon: "hexagon",
  },
  {
    when: "Live session",
    title: "Break it down",
    body: "3+ hours with Eixn and the group. He takes the topic apart using members' replays and examples he prepares, so you see the mistake, the fix, and what it looks like at the top.",
    icon: "mic",
  },
  {
    when: "Before you leave",
    title: "Practice it live",
    body: "You don't just watch. 2v2 lane battles, recreated teamfights and more, played together until it clicks.",
    icon: "crosshair",
  },
  {
    when: "All week",
    title: "Take it into your games",
    body: "A specific practice task and a check-in channel to post your progress.",
    icon: "clipboard",
  },
];

/** Robbins' "you're never alone": what keeps the community going between sessions (the Session Vault has its own panel). */
const BETWEEN: { title: string; body: string; icon: IconName }[] = [
  { title: "Direct line to Eixn", body: "Ask anything in the members' Discord, answered within 24 hours.", icon: "message" },
  { title: "Stack partners", body: "Players grinding the same topics as you, and teammates to queue with.", icon: "users" },
  { title: "Pro player guests", body: "Pros drop into sessions to share how they think and take your questions. Names coming soon.", icon: "star" },
  { title: "Watch parties", body: "Big tournament games, watched together with Eixn's live analysis.", icon: "tv" },
  { title: "Members-only giveaways", body: "Every member is entered automatically: coaching sessions, Dota 2 skins, merch and more.", icon: "gift" },
];

/** Example topics, in two rows that scroll in opposite directions. */
const TOPIC_ROWS = [
  [
    "Matchups & counters",
    "Meta analysis",
    "Laning stage",
    "Farming patterns",
    "Map positioning",
    "Objectives",
    "Roshan fights",
    "Drafting",
  ],
  [
    "High ground pushes",
    "High ground defense",
    "Late game",
    "Itemization",
    "Vision & warding",
    "Role deep-dives",
    "Hero deep-dives",
    "Teamfight positioning",
  ],
];

/**
 * What members posted in the Discord's replay-submissions channel in one week, in their own words.
 * Names are left out and the match IDs are made up, so no post points at a real account.
 */
const SUBMISSIONS: { title: string; matchId: string; note: string; when: string; replies: number; picked?: boolean }[] = [
  { title: "Pos 1 PA", matchId: "9133504172", note: "Ranked", when: "11h ago", replies: 0 },
  { title: "Mid", matchId: "9131286640", note: "Finally back to ranked", when: "1d ago", replies: 2 },
  { title: "Pos 3 Omni", matchId: "9129940358", note: "This game was a stomp, maybe I could have used guardian angel more?", when: "1d ago", replies: 4, picked: true },
  { title: "Pos 1 Ursa", matchId: "9128771026", note: "I suffered a little bit on the laning stage", when: "2d ago", replies: 3 },
  { title: "Pos 1 Ursa", matchId: "9128615993", note: "We made a comeback", when: "2d ago", replies: 1 },
];

/**
 * The members' replay channel as a thread, in the site's own style: posts arrive one by one as it
 * scrolls into view, then one gets picked for the live session.
 */
function ReplayFeed() {
  const arrive = 0.26;
  return (
    <div className="rounded-[20px] border border-navy-border bg-navy-raised/60 p-5 sm:p-6 lg:sticky lg:top-28 lg:self-start">
      <p className="flex items-center gap-2.5 font-bold text-text">
        <Icon name="message" className="h-5 w-5 text-gold" />
        replay-submissions
        <span className="ml-auto text-xs font-normal text-text-muted">6SLOT Discord</span>
      </p>
      <m.ol
        className="relative mt-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-120px" }}
        variants={{ show: { transition: { staggerChildren: arrive, delayChildren: 0.15 } } }}
      >
        {/* the thread line the avatars hang on */}
        <span aria-hidden className="absolute bottom-6 left-[17px] top-4 w-px bg-navy-border" />
        {SUBMISSIONS.map((post, i) => (
          <m.li
            key={post.matchId}
            variants={{
              hidden: { opacity: 0, x: 16 },
              show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
            }}
            className="relative flex gap-3.5 pb-5 last:pb-0"
          >
            <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-navy-border bg-navy text-text-muted">
              <Icon name="users" className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2 text-xs text-text-muted">
                <span className="font-semibold text-text">6SLOT member</span>
                {post.when}
              </p>
              <p className="mt-1 font-bold text-text">{post.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-text-muted">
                <span className="tabular-nums text-text/80">Match ID {post.matchId}</span>. {post.note}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-text-muted">
                <span className="flex items-center gap-1.5">
                  <Icon name="message" className="h-3.5 w-3.5" />
                  {post.replies} {post.replies === 1 ? "reply" : "replies"}
                </span>
                {post.picked && (
                  <m.span
                    variants={{
                      hidden: { opacity: 0, scale: 0.9 },
                      // after the last post has arrived
                      show: { opacity: 1, scale: 1, transition: { delay: (SUBMISSIONS.length - i) * arrive + 0.5, duration: 0.45 } },
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-2.5 py-0.5 font-bold text-gold"
                  >
                    <Icon name="check" className="h-3.5 w-3.5" />
                    Picked for the live session
                  </m.span>
                )}
              </p>
            </div>
          </m.li>
        ))}
      </m.ol>
      <p className="mt-6 border-t border-white/5 pt-4 text-xs leading-relaxed text-text-muted">
        One week of posts from members. Eixn picks from these for the live session.
      </p>
    </div>
  );
}

/** One step of the loop: dim until it scrolls up to the middle of the screen, then it lights up and stays lit. */
function LoopStep({ step, index }: { step: (typeof LOOP)[number]; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const reached = useInView(ref, { once: true, margin: "0px 0px -42% 0px" });
  const on = useReducedMotion() || reached;
  return (
    <li ref={ref} className="relative flex gap-6 pb-10 last:pb-0 sm:gap-8">
      <span
        className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-lg font-black transition-all duration-500 ${
          on ? "scale-100 border-gold bg-gold text-navy shadow-[0_0_28px_-4px_rgba(232,181,74,0.7)]" : "scale-90 border-navy-border bg-navy text-text-muted"
        }`}
      >
        {index + 1}
      </span>
      <div className={`min-w-0 pt-1 transition-all duration-700 ${on ? "translate-x-0 opacity-100" : "translate-x-3 opacity-35"}`}>
        <p className="flex items-center gap-2 text-sm font-semibold text-gold">
          <Icon name={step.icon} className="h-4 w-4" />
          {step.when}
        </p>
        <h3 className="mt-1.5 text-2xl font-extrabold text-text">{step.title}</h3>
        <p className="mt-2 max-w-xl leading-relaxed text-text-muted">{step.body}</p>
      </div>
    </li>
  );
}

/** The four steps, joined by a line that fills with gold as you scroll down through them. */
function Loop() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 58%", "end 58%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const reduce = useReducedMotion();
  return (
    <ol ref={ref} className="relative">
      <span aria-hidden className="absolute bottom-10 left-6 top-6 w-px bg-navy-border" />
      <m.span aria-hidden className="absolute bottom-10 left-6 top-6 w-px origin-top bg-gold" style={{ scaleY: reduce ? 1 : fill }} />
      {LOOP.map((step, i) => (
        <LoopStep key={step.title} step={step} index={i} />
      ))}
    </ol>
  );
}

export function InsideSixSlot() {
  return (
    <section className="overflow-x-clip py-20 sm:py-28">
      <Container>
        <Reveal>
          <h2 className="section-heading max-w-3xl">
            One topic a week. <span className="text-gold">Four steps to master it.</span>
          </h2>
        </Reveal>

        {/* The loop on the left, the members' replay channel on the right (it stays in view on desktop). */}
        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          <Loop />
          <ReplayFeed />
        </div>

        {/* Topics: the 6 slots are areas of your game; the topics inside them never run out. */}
        <Reveal className="mt-24">
          <h3 className="max-w-3xl text-2xl font-black uppercase leading-tight tracking-tight text-text sm:text-3xl">
            A new topic every week. <span className="text-gold">The list never runs out.</span>
          </h3>
        </Reveal>
        {/* Full-width ticker of big type: white on one row, gold on the other. */}
        <div className="topic-marquee relative left-1/2 mt-10 w-screen -translate-x-1/2 space-y-2 sm:space-y-3" aria-label="Example topics">
          {TOPIC_ROWS.map((row, r) => (
            <div key={r} className="overflow-hidden">
              <ul className={`topic-marquee__track topic-marquee__track--big ${r % 2 ? "topic-marquee__track--reverse" : ""}`}>
                {/* The list is doubled so the loop is seamless; the copy is hidden from screen readers. */}
                {[...row, ...row].map((topic, i) => (
                  <li
                    key={i}
                    aria-hidden={i >= row.length || undefined}
                    className="flex shrink-0 items-center gap-6 sm:gap-10"
                  >
                    <span className={`whitespace-nowrap text-[clamp(1.75rem,4.6vw,4rem)] font-black uppercase leading-none tracking-tight ${r % 2 ? "text-gold" : "text-text"}`}>
                      {topic}
                    </span>
                    <Icon name="hexagon" className="h-5 w-5 shrink-0 text-gold sm:h-7 sm:w-7" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-2xl text-sm text-text-muted">
          Some weeks we go deep on a role or a hero. Topics rotate and come back deeper, so there&apos;s always something new to learn.
        </p>

        {/* Between sessions */}
        <Reveal className="mt-24">
          <h3 className="max-w-3xl text-2xl font-black uppercase leading-tight tracking-tight text-text sm:text-3xl">
            Between sessions, <span className="text-gold">you&apos;re never alone.</span>
          </h3>
        </Reveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <SessionVault />

          <Reveal delay={0.08}>
            <ul className="divide-y divide-navy-border border-y border-navy-border">
              {BETWEEN.map((b) => (
                <li key={b.title} className="flex gap-4 py-5">
                  <Icon name={b.icon} className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <p className="font-bold text-text">{b.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-text-muted">{b.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-text-muted">
              Members also get <strong className="text-text">10% off</strong>{" "}
              <a href={site.links.eixnCoaching} target="_blank" rel="noopener noreferrer" data-umami-event="eixn-dota.com: 10% off perk" className="font-semibold text-text underline decoration-gold/50 underline-offset-2 transition hover:text-gold">
                1-on-1 sessions with Eixn
              </a>
              .
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-10 grid gap-4 lg:grid-cols-2">
          {/* Bonus: Lobby Nights */}
          <div className="flex gap-4 rounded-[20px] border border-gold/40 bg-gold/5 p-5 sm:p-6">
            <Icon name="users" className="mt-1 h-6 w-6 shrink-0 text-gold" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2.5 text-lg font-extrabold text-text">
                Lobby Nights
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-navy">
                  Bonus
                </span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">
                On bonus nights, on top of the weekly session, Eixn sets up 5v5 lobbies and coaches the teams live, so
                you get the real team-coaching experience. It&apos;s streamed for the whole group, so everyone learns
                from it.
              </p>
            </div>
          </div>

          {/* Next up, not live yet: community tournaments */}
          <div className="flex gap-4 rounded-[20px] border border-dashed border-navy-border bg-navy/40 p-5 sm:p-6">
            <Icon name="trophy" className="mt-1 h-6 w-6 shrink-0 text-text-muted" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2.5 text-lg font-extrabold text-text">
                Community Tournaments
                <span className="flex items-center gap-1 rounded-full border border-navy-border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-text-muted">
                  <Icon name="lock" className="h-3 w-3" />
                  Coming soon
                </span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">
                Sign up with your rank and position, get placed in a balanced team, and play the other members in
                6SLOT cups. Opening as the community grows.
              </p>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
