import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/common/Reveal";
import { FounderSpotsLeft } from "@/components/site/FounderSpotsLeft";
import { AfterPayNote } from "@/components/site/AfterPayNote";
import { PayPalCheckout } from "@/components/sales/PayPalCheckout";
import { isPayPalConfigured } from "@/lib/paypal";
import { isSupabaseConfigured } from "@/lib/supabaseRest";
import { track } from "@/lib/analytics";
import { forgetMembership, memberChannel, rememberMembership, useMembership } from "@/lib/membership";
import { Referral } from "@/components/sales/Referral";
import { site } from "@/config/site";
import { useMemberCounts } from "@/lib/memberCounts";
import { useContent } from "@/lib/content";
import type { PlanCard } from "@/content/types";
import { Icon } from "@/components/site/Icons";

function Check() {
  return (
    <span className="mt-0.5 text-gold" aria-hidden>
      ✓
    </span>
  );
}

/** Founder spots claimed so far, with what happens when they're gone. */
function FounderProgress({ memberPrice }: { memberPrice: number }) {
  const { founderSpotsLeft } = useMemberCounts();
  const cap = site.join.founderCap;
  const claimed = cap - founderSpotsLeft;
  const pct = (claimed / cap) * 100;

  return (
    <div>
      <div className="flex items-end justify-between text-xs font-semibold text-text-muted">
        <span>
          <strong className="text-gold">{claimed}</strong> / {cap} founder spots claimed
        </span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy"
        role="progressbar"
        aria-label="Founder spots claimed"
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={claimed}
      >
        <m.div
          className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold"
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="mt-2 text-xs text-text-muted">Goes to ${memberPrice}/month after the first {cap} members.</p>
    </div>
  );
}

/** Once founders are gone: every member counts toward the Battle Pass, all the way to the Aegis at 100. */
function AegisProgress() {
  const { members } = useMemberCounts();
  const goal = 100;
  const pct = Math.min(100, (members / goal) * 100);

  return (
    <div>
      <div className="flex items-end justify-between text-xs font-semibold text-text-muted">
        <span>
          <strong className="text-gold">{members}</strong> / {goal} members to the Aegis giveaway
        </span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy"
        role="progressbar"
        aria-label="Members toward the Aegis giveaway"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={members}
      >
        <m.div
          className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold"
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="mt-2 text-xs text-text-muted">
        Every new member unlocks Battle Pass rewards for everyone.{" "}
        <Link to="/battle-pass" className="underline underline-offset-2 hover:text-text">
          See the rewards
        </Link>
      </p>
    </div>
  );
}

/** Feature list (editable in the dashboard), plus the founder perks line while founder spots are open. */
function Features({ plan, showHighlight }: { plan: PlanCard; showHighlight: boolean }) {
  const colon = plan.highlight.indexOf(":");
  return (
    <ul className="space-y-3 text-sm">
      {plan.features.map((f, i) => (
        <li key={i} className="flex gap-3 text-text">
          <Check />
          {f}
        </li>
      ))}
      {showHighlight && plan.highlight && (
        <li className="flex gap-3 text-text">
          <Check />
          {colon > 0 ? (
            <span>
              <strong className="text-gold">{plan.highlight.slice(0, colon + 1)}</strong>
              {plan.highlight.slice(colon + 1)}
            </span>
          ) : (
            <strong className="text-gold">{plan.highlight}</strong>
          )}
        </li>
      )}
    </ul>
  );
}

/**
 * One tier, one card. While founder spots are open it sells the founder launch price
 * ($27 struck through, $19 locked in); once they're gone the same card switches to $27.
 * The button opens the matching PayPal payment link (site.join) in a new tab.
 */
function MembershipCard() {
  const { foundersSoldOut } = useMemberCounts();
  const pricing = useContent("pricing");
  const plan = foundersSoldOut ? pricing.member : pricing.founder;

  return (
    <div id="join" className="relative grid overflow-hidden rounded-[20px] border-2 border-gold bg-navy-raised shadow-[0_0_60px_-20px_rgba(232,181,74,0.5)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col p-6 sm:p-8 md:border-r md:border-navy-border">
        {foundersSoldOut ? (
          <span className="self-start rounded-full border border-gold/60 bg-gold/10 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-gold">
            Founders sold out · now open to all
          </span>
        ) : (
          <span className="self-start rounded-full bg-gold px-3 py-1 text-[11px] font-black uppercase tracking-widest text-navy">
            Founder price
          </span>
        )}
        <h3 className="mt-4 text-sm font-semibold text-text-muted">6SLOT Membership</h3>
        <p className="mt-3">
          {/* The real anchor: $27 is the actual price once founder spots are gone. */}
          {!foundersSoldOut && pricing.member.price > pricing.founder.price && (
            <span className="mr-3 align-[0.6em] text-2xl font-bold text-text-muted line-through decoration-2">
              <span className="sr-only">Regular price </span>${pricing.member.price}
            </span>
          )}
          <span className="text-6xl font-black text-gold">${plan.price}</span>
          <span className="text-text-muted"> / month</span>
        </p>
        <p className="mt-2 text-sm text-text-muted">
          {foundersSoldOut
            ? `About $${Math.round(plan.price / 4)} per 3-hour live session. Cancel anytime.`
            : "Founder price, locked in for as long as you stay."}
        </p>

        <div className="mt-6">
          {foundersSoldOut ? <AegisProgress /> : <FounderProgress memberPrice={pricing.member.price} />}
        </div>

        <div className="mt-auto pt-8">
          <Checkout label={plan.buttonLabel}>
            <p className="mt-4 flex h-6 items-center justify-center text-sm">
              <FounderSpotsLeft label="founder spots left" />
            </p>
            <AfterPayNote className="mt-2 text-center" />
          </Checkout>
        </div>
      </div>

      <div className="border-t border-navy-border bg-navy/40 p-6 sm:p-8 md:border-t-0">
        <p className="text-sm font-semibold text-text-muted">Everything included</p>
        <div className="mt-5">
          <Features plan={pricing.founder} showHighlight={!foundersSoldOut} />
        </div>
      </div>
    </div>
  );
}

export function Pricing() {
  const pricing = useContent("pricing");

  return (
    <section id="pricing" className="scroll-mt-16 py-20 sm:py-28">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="section-heading">{pricing.heading}</h2>
          <p className="mt-4 text-text-muted sm:text-lg">{pricing.subheading}</p>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-4xl space-y-4">
          <MembershipCard />
          {/* Two panels under the card: bring a friend, and the guarantee */}
          <div className="grid gap-4 md:grid-cols-2">
            <Referral />
            <Guarantee text={pricing.guarantee} />
          </div>

          <p className="text-center text-xs text-text-muted">{pricing.smallPrint}</p>
        </Reveal>
      </Container>
    </section>
  );
}

/**
 * The pay button in the price card: monthly PayPal subscriptions. PayPal's checkout (a heavy
 * script) only loads once the gold button is clicked, so the page stays fast. If PayPal or Supabase
 * isn't configured (e.g. a missing env var on the host), the button is disabled instead.
 */
function Checkout({ label, children }: { label: string; children?: ReactNode }) {
  const { foundersSoldOut } = useMemberCounts();
  const [open, setOpen] = useState(false);
  const member = useMembership();
  const plan = foundersSoldOut ? "member" : "founder";

  // This device already subscribed: show the way in, not a second checkout.
  if (member) {
    return (
      <div className="rounded-control border border-gold/50 bg-gold/10 p-4 text-center">
        <p className="font-extrabold text-text">
          You&apos;re already a 6SLOT {member.plan === "founder" ? "founder" : "member"}.
        </p>
        <p className="mt-1 text-sm text-text-muted">No need to pay again. Everything happens in the Discord.</p>
        <a href={memberChannel(member)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-4 w-full py-3.5">
          {member.plan === "founder" ? "Open the Founders Lounge" : "Open the members chat"}
        </a>
        <p className="mt-2 text-xs text-text-muted">
          Not in the server yet?{" "}
          <a
            href={site.links.discordInvite}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-text underline underline-offset-2 hover:text-gold"
          >
            Join here
          </a>
        </p>
        <button
          type="button"
          onClick={forgetMembership}
          className="mt-3 text-xs font-semibold text-text-muted underline underline-offset-2 hover:text-text"
        >
          Not you, or buying for a friend? Show the checkout
        </button>
      </div>
    );
  }

  if (!isPayPalConfigured || !isSupabaseConfigured) {
    return (
      <button type="button" disabled className="btn-gold w-full cursor-not-allowed py-4 text-base opacity-50">
        Checkout opens soon
      </button>
    );
  }
  return (
    <>
      {open ? (
        <PayPalCheckout plan={plan} />
      ) : (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            track("Open PayPal", { plan });
          }}
          className="btn-gold w-full py-4 text-base"
        >
          {label}
        </button>
      )}
      {children}
      {/* Help for the few who need it, kept small and together at the bottom. */}
      <div className="mt-4 space-y-1 border-t border-navy-border pt-3 text-center text-xs leading-relaxed text-text-muted">
        <p>
          Already a member?{" "}
          <a
            href={site.links.discordInvite}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-text underline underline-offset-2 hover:text-gold"
          >
            Open the Discord
          </a>
          {" · "}
          <button
            type="button"
            onClick={() => rememberMembership(plan)}
            className="font-semibold underline underline-offset-2 hover:text-text"
          >
            Hide checkout
          </button>
        </p>
        <p>
          Can't use PayPal?{" "}
          <a
            href={site.links.ask.discord}
            target="_blank"
            rel="noopener noreferrer"
            data-umami-event="Can't use PayPal"
            className="font-bold text-text underline underline-offset-2 hover:text-gold"
          >
            Message Eixn
          </a>{" "}
          to pay another way.
        </p>
      </div>
    </>
  );
}

/** The money-back guarantee as its own panel. The first sentence of the text is the headline. */
function Guarantee({ text }: { text: string }) {
  const cut = text.indexOf(". ");
  const head = cut === -1 ? text : text.slice(0, cut + 1);
  const rest = cut === -1 ? "" : text.slice(cut + 2);
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[20px] border border-gold/40 bg-[radial-gradient(ellipse_80%_90%_at_100%_0%,rgba(232,181,74,0.16),transparent_70%)] bg-navy-raised/60 p-6 sm:p-7">
      <Icon name="shield" aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-gold/10" />
      <p className="relative text-sm font-semibold text-gold">First-session guarantee</p>
      <h3 className="relative mt-2 text-2xl font-black uppercase leading-none tracking-tight text-text">{head}</h3>
      {rest && <p className="relative mt-4 text-lg font-semibold leading-snug text-text">{rest}</p>}
      <p className="relative mt-auto pt-5 text-sm text-text-muted">
        <Link to="/policies/refund" className="-my-2.5 inline-block py-2.5 underline underline-offset-2 hover:text-text">
          Read the refund terms
        </Link>
      </p>
    </div>
  );
}
