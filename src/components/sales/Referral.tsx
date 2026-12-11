import { Icon, type IconName } from "@/components/site/Icons";

const PERKS: { icon: IconName; lead: string; rest: string }[] = [
  { icon: "users", lead: "Bring a friend once a month", rest: "to a live session, free." },
  { icon: "gift", lead: "They join, you get a month free.", rest: "Your next month is on us." },
];

/**
 * "Bring your stack": one of the two panels under the membership card (part of the offer, not
 * its own section). Members bring a friend to a live session once a month, and get a free month
 * when a friend joins.
 */
export function Referral() {
  return (
    <div className="flex h-full flex-col rounded-[20px] border border-navy-border bg-navy-raised/60 p-6 sm:p-7">
      <p className="text-sm font-semibold text-gold">Dota is better with friends</p>
      <h3 className="mt-2 text-2xl font-black uppercase leading-none tracking-tight text-text">Bring your stack</h3>
      <ul className="mt-5 divide-y divide-white/5">
        {PERKS.map((p) => (
          <li key={p.lead} className="flex items-start gap-3.5 py-3.5 last:pb-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              <Icon name={p.icon} className="h-5 w-5" />
            </span>
            <p className="pt-0.5 text-sm leading-relaxed text-text-muted">
              <strong className="block text-base text-text">{p.lead}</strong>
              {p.rest}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
