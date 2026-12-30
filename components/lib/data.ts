import strawberry from "../assets/strawberry.webp";
import mango from "../assets/mango.webp";
import pineapple from "../assets/pineapple.webp";
import kiwi from "../assets/kiwi.webp";
import orange from "../assets/orange.webp";

export type FlavourId = "strawberry" | "mango" | "pineapple" | "kiwi" | "orange";

export interface Flavour {
  id: FlavourId;
  name: string;
  image: string;
  /** liquid base colour */
  liquid: string;
  /** accent used in UI */
  accent: string;
  /** scene backdrop */
  bg: [string, string];
  price: number;
  tagline: string;
  headline: [string, string];
  short: string;
  long: string;
  ingredients: string[];
  kcal: number;
}

export const FLAVOURS: Flavour[] = [
  {
    id: "strawberry",
    name: "Strawberry",
    image: strawberry,
    liquid: "#f27f98",
    accent: "#ff6b8b",
    bg: ["#6e1530", "#1c040b"],
    price: 6.5,
    tagline: "The classic, perfected",
    headline: ["Sun-ripened", "& velvety."],
    short: "Hand-picked berries folded into thick vanilla cream.",
    long: "Whole strawberries, slowly blended with fresh milk and vanilla bean ice cream, finished with a cloud of whipped cream and one perfect berry.",
    ingredients: ["Strawberries", "Fresh milk", "Vanilla ice cream", "Whipped cream"],
    kcal: 390,
  },
  {
    id: "mango",
    name: "Mango",
    image: mango,
    liquid: "#ffb51f",
    accent: "#ffbd2e",
    bg: ["#8a4a04", "#1d0d02"],
    price: 7.0,
    tagline: "Liquid sunshine",
    headline: ["Golden,", "juicy, bold."],
    short: "Ripe mango pulp with a silky, tropical finish.",
    long: "Honey-sweet mango, chilled and blended until glossy, with fresh milk and a scoop of cream. Summer, poured into a glass.",
    ingredients: ["Ripe mango", "Fresh milk", "Cream", "Mango cubes"],
    kcal: 410,
  },
  {
    id: "pineapple",
    name: "Pineapple",
    image: pineapple,
    liquid: "#ffe27a",
    accent: "#ffe04d",
    bg: ["#6f5a08", "#171203"],
    price: 6.75,
    tagline: "Tropical and bright",
    headline: ["Sweet heat,", "cool cream."],
    short: "Zingy pineapple balanced with coconut-soft cream.",
    long: "Fresh pineapple with a bright, tangy edge, mellowed by creamy milk and a touch of coconut. Light on its feet, big on flavour.",
    ingredients: ["Pineapple", "Fresh milk", "Coconut cream", "Ice"],
    kcal: 360,
  },
  {
    id: "kiwi",
    name: "Kiwi",
    image: kiwi,
    liquid: "#aad25a",
    accent: "#a6e044",
    bg: ["#30540f", "#081202"],
    price: 7.25,
    tagline: "Zesty green goodness",
    headline: ["Tart, fresh", "& alive."],
    short: "Green-gold kiwi with its signature little seeds.",
    long: "Ripe kiwi gently pulsed to keep the crunch of its seeds, swirled with milk and honey for a sweet-tart finish.",
    ingredients: ["Kiwi", "Fresh milk", "Wildflower honey", "Ice cream"],
    kcal: 340,
  },
  {
    id: "orange",
    name: "Orange",
    image: orange,
    liquid: "#ff8c1f",
    accent: "#ff9228",
    bg: ["#8c3704", "#1c0901"],
    price: 6.5,
    tagline: "Creamsicle, grown up",
    headline: ["Zest meets", "pure cream."],
    short: "Fresh-squeezed orange whipped with vanilla.",
    long: "Cold-pressed oranges and real zest, whipped with vanilla cream into a nostalgic, sunlit shake with a clean citrus snap.",
    ingredients: ["Orange juice", "Orange zest", "Fresh milk", "Vanilla cream"],
    kcal: 350,
  },
];

export const SIZES = [
  { id: "S", label: "Small", ml: 300, mult: 0.85 },
  { id: "M", label: "Regular", ml: 450, mult: 1 },
  { id: "L", label: "Grande", ml: 650, mult: 1.3 },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];

export const getFlavour = (id: FlavourId) => FLAVOURS.find((f) => f.id === id)!;
export const priceOf = (id: FlavourId, size: SizeId) =>
  Math.round(getFlavour(id).price * SIZES.find((s) => s.id === size)!.mult * 100) / 100;
export const money = (n: number) => `$${n.toFixed(2)}`;
export const PROMO_CODE = "HAPPY20";
