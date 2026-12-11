import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/common/Reveal";
import { LEAD_QUOTE, WINS, type Win } from "@/content/wins";

/** One rank-up as the member posted it: the game's own popup, their words, and how many members cheered. */
function WinCard({ win }: { win: Win }) {
  return (
    <figure className="overflow-hidden rounded-[20px] border border-navy-border bg-navy-raised/60">
      <img
        src={win.image}
        alt={`The game's rank-up screen: ${win.rank}`}
        width={293}
        height={186}
        loading="lazy"
        decoding="async"
        className="block aspect-[293/186] w-full object-cover"
      />
      <figcaption className="p-5 sm:p-6">
        <p className="text-sm text-text-muted">
          Reached <strong className="text-base font-extrabold text-gold">{win.rank}</strong>
        </p>
        <blockquote className="mt-2 leading-relaxed text-text">&ldquo;{win.quote}&rdquo;</blockquote>
        <p className="mt-4 flex items-baseline justify-between gap-3 whitespace-nowrap text-xs text-text-muted">
          <span>
            <span className="font-bold text-text">{win.name ?? "6SLOT member"}</span> · {win.date}
          </span>
          <span>{win.cheers} cheers</span>
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * Proof from inside the community, right under the hero: rank-ups members posted in the Discord,
 * word for word (src/content/wins.ts). Desktop: the heading stays in view on the left while two
 * staggered columns of posts scroll past on the right.
 */
export function Wins() {
  const left = WINS.filter((_, i) => i % 2 === 0);
  const right = WINS.filter((_, i) => i % 2 === 1);

  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
            Members are <span className="text-gold">climbing.</span>
          </h2>
          <div aria-hidden className="mt-8 h-px w-14 bg-gold" />
          <blockquote className="mt-8 max-w-md text-xl font-semibold leading-snug text-text sm:text-2xl">
            &ldquo;{LEAD_QUOTE.quote}&rdquo;
          </blockquote>
          <p className="mt-3 text-sm text-text-muted">A 6SLOT member, {LEAD_QUOTE.context}.</p>
          <p className="mt-8 max-w-sm text-sm leading-relaxed text-text-muted">
            Posted by members in the 6SLOT Discord, in their own words.
          </p>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
          <Reveal className="space-y-5 sm:space-y-6">
            {left.map((w) => (
              <WinCard key={w.quote} win={w} />
            ))}
          </Reveal>
          {/* The second column starts lower, so the posts read as a feed, not a grid of boxes. */}
          <Reveal delay={0.12} className="space-y-5 sm:mt-16 sm:space-y-6">
            {right.map((w) => (
              <WinCard key={w.quote} win={w} />
            ))}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
