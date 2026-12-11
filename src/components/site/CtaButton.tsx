import { Link, useLocation } from "react-router-dom";
import { useMemberCounts } from "@/lib/memberCounts";
import { scrollToJoin } from "@/lib/scrollToJoin";
import { memberChannel, useMembership } from "@/lib/membership";
import { Icon } from "@/components/site/Icons";

/**
 * The main "CLAIM MY FOUNDER SPOT" call to action. Always jumps to the membership card first
 * (price, what's included, guarantee), from any page; the card's button opens PayPal.
 */
export function CtaButton({
  children,
  className = "",
  memberLabel = "Open the Discord",
  trailing,
}: {
  children?: React.ReactNode;
  className?: string;
  /** What the button says for members (it opens the Discord); short in tight spots like the header. */
  memberLabel?: string;
  /** Shown after the label, e.g. the arrow circle on the hero's pill button. */
  trailing?: React.ReactNode;
}) {
  const { foundersSoldOut } = useMemberCounts();
  const { pathname } = useLocation();
  const member = useMembership();
  // Already a member on this device: the call to action is the Discord, not a second checkout.
  if (member) {
    return (
      <a href={memberChannel(member)} target="_blank" rel="noopener noreferrer" className={`btn-gold ${className}`}>
        {memberLabel}
        {trailing}
      </a>
    );
  }
  return (
    <Link
      to="/#pricing"
      data-umami-event="Claim spot click"
      data-umami-event-page={pathname}
      className={`btn-gold ${className}`}
      onClick={(e) => {
        // Already on the sales page: scroll directly, so repeat clicks still work
        // even when the URL hash is already #pricing.
        if (scrollToJoin()) e.preventDefault();
      }}
    >
      {children ?? (foundersSoldOut ? "Join 6SLOT" : "Claim my founder spot")}
      {trailing}
    </Link>
  );
}

/** The pill version with the arrow circle: the page's main button (hero, closing note, Battle Pass). */
export function PillCta({ className = "" }: { className?: string }) {
  return (
    <CtaButton
      className={`w-full rounded-full py-2.5 pl-9 pr-2.5 text-base sm:w-auto ${className}`}
      trailing={
        <span aria-hidden className="ml-3 flex h-11 w-11 items-center justify-center rounded-full bg-navy text-gold">
          <Icon name="arrow" className="h-5 w-5" />
        </span>
      }
    />
  );
}
