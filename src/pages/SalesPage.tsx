import { Hero } from "@/components/sales/Hero";
import { Wins } from "@/components/sales/Wins";
import { InsideSixSlot } from "@/components/sales/InsideSixSlot";
import { MeetCoach } from "@/components/sales/MeetCoach";
import { Pricing } from "@/components/sales/Pricing";
import { BattlePassTeaser } from "@/components/sales/BattlePassTeaser";
import { Faq } from "@/components/sales/Faq";
import { FinalCta } from "@/components/sales/FinalCta";

/** Sales page, sections in the order of brief §3. One job: get people to join. */
export function SalesPage() {
  return (
    <>
      <Hero />
      <Wins />
      <InsideSixSlot />
      <MeetCoach />
      <Pricing />
      <BattlePassTeaser />
      <Faq />
      <FinalCta />
    </>
  );
}
