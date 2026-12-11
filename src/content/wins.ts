import krisby from "@/assets/wins/krisby-legend-1-pop.webp";
import missy from "@/assets/wins/missy-divine-5-pop.webp";
import sadek from "@/assets/wins/sadek-ancient-3-pop.webp";
import kartoshka from "@/assets/wins/kartoshka-legend-1-pop.webp";
import kin from "@/assets/wins/kin-divine-2-pop.webp";

/**
 * Rank-ups members posted in the 6SLOT Discord, word for word. The picture is the game's own
 * "Congratulations!" popup, cut out of their screenshot. Strongest first: the first two also float beside the hero portrait.
 */
export interface Win {
  /** Only members who agreed to be named; everyone else shows as "6SLOT member". */
  name?: string;
  /** The rank they reached, as the game shows it. */
  rank: string;
  /** What they wrote, exactly as typed (emojis left out). */
  quote: string;
  date: string;
  /** Reactions other members left on the post. */
  cheers: number;
  image: string;
}

export const WINS: Win[] = [
  { name: "Krisby", rank: "Legend I", quote: "I AM CRYING PEOPLE !!!!!! DREAM GOAL ACHIEVED !! Thank you Eixn", date: "Nov 2", cheers: 10, image: krisby },
  { rank: "Divine II", quote: "highest rank I have reached", date: "Nov 30", cheers: 7, image: kin },
  { rank: "Divine V", quote: "After watching 2 hours of 6slot replay today", date: "Nov 10", cheers: 14, image: missy },
  { rank: "Ancient III", quote: "FINALLY 4k, credits to my dazzle and Eixn tips. And it keeps going", date: "Nov 19", cheers: 15, image: sadek },
  { rank: "Legend I", quote: "lets gooooo, in the new patch as well. thanks for guides", date: "Nov 19", cheers: 7, image: kartoshka },
];

/** The line the section leads with: a member in her own words, after beating a pro player in ranked. */
export const LEAD_QUOTE = {
  context: "after beating a pro player in ranked",
  quote: "Everything Eixn has ever told me has come down to this one game.",
};
