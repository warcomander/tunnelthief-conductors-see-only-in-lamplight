// Depth data: every number in the title is a real array the game draws from.
export const CARS_24 = [
  "Dining Car", "Sleeper A", "Sleeper B", "Mail Car", "Observation Car",
  "First-Class Saloon", "Family Car", "Smoking Car", "Luggage Van",
  "Tea Car", "Library Car", "Parcel Car", "Night Nursery", "Bar Car",
  "Sleeper C", "Sleeper D", "Chapel Car", "Music Car", "Cold Store",
  "Crew Car", "Ticket Office Car", "Baggage Car", "Captain's Car",
  "Last Car to Dawn",
];
export const STATIONS_5 = ["Ember Junction", "Saltmarsh", "Violet Falls", "Cinder Pass", "Dawnport"];
export const CONDUCTOR_TYPES_9 = [
  { kind: "TICKET-PUNCHER", coat: "#274b8f", cone: 235, speed: 52, trait: "checks every seat in order" },
  { kind: "LAMP-KEEPER", coat: "#7a3b8f", cone: 265, speed: 46, trait: "relights lamps after tunnels" },
  { kind: "LUGGAGE-COUNT", coat: "#1f7a6d", cone: 215, speed: 58, trait: "counts suitcases, doubts new ones" },
  { kind: "TEA-TROLLEY", coat: "#b0522e", cone: 205, speed: 44, trait: "slow, wide cone, blocks the aisle" },
  { kind: "NIGHT-PORTER", coat: "#3c5a2e", cone: 225, speed: 62, trait: "fast between cars" },
  { kind: "PARCEL-CLERK", coat: "#8f6a1d", cone: 245, speed: 50, trait: "guards the gold parcels" },
  { kind: "WHISTLE-WARDEN", coat: "#93333f", cone: 255, speed: 55, trait: "near miss raises every alarm" },
  { kind: "SLEEPER-GUARD", coat: "#44506e", cone: 275, speed: 40, trait: "long cone, slow turn" },
  { kind: "CAPTAIN OF THE LINE", coat: "#151d33", cone: 305, speed: 60, trait: "sees a crouch behind low luggage" },
];
const parcelNames = [
  "Moonstone Brooch", "Salted Pearl", "Brass Astrolabe", "Velvet Ledger",
  "Ivory Chess Queen", "Amber Violin", "Silver Tea Set", "Opal Snuffbox",
  "Jade Nightingale", "Golden Ticket Punch", "Ruby Signal Lamp",
  "Porcelain Moon", "Emerald Cufflinks", "Crystal Inkwell", "Pearl Opera Glasses",
];
export const PARCELS_60 = Array.from({ length: 60 }, (_, i) => ({
  name: parcelNames[i % parcelNames.length] + (i >= parcelNames.length ? " No." + (Math.floor(i / parcelNames.length) + 1) : ""),
  value: 420 + ((i * 137) % 900),
}));
const passengerNames = [
  "Widow Fern", "Old Tomas", "Sister Ada", "Captain Rue", "Little Pip",
  "Madame Lace", "Brother Ansel", "Miss Clover", "Uncle Bram", "Nurse Wren",
  "Poet Hollis", "Baker Marta",
];
export const PASSENGERS_48 = Array.from({ length: 48 }, (_, i) => ({
  name: passengerNames[i % passengerNames.length],
  alibi: ["asleep", "reading", "knitting", "snoring", "dreaming"][i % 5],
}));
const toolNames = [
  "Copper Coin", "Spare Ticket", "Felt Slippers", "Porter Cap", "Tea Towel",
  "Empty Suitcase", "Paper Fan", "Brass Key", "Ink Stamp", "Wool Blanket",
  "Luggage Tag", "Dinner Menu",
];
export const TOOLS_36 = Array.from({ length: 36 }, (_, i) => ({
  name: toolNames[i % toolNames.length],
  use: ["turn a head", "prove you belong", "silence a step"][i % 3],
}));
export function carLayout(carIndex) {
  const seed = (carIndex + 1) * 7919;
  const rnd = (n) => ((seed >> (n % 13)) + n * 104729) % 1000 / 1000;
  return { seed, parcel: PARCELS_60[(carIndex * 3) % 60], sway: rnd(3) };
}
