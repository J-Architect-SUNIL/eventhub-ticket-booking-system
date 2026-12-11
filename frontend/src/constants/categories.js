import { Drama, Mic, Music, Trophy } from "lucide-react";

export const CATEGORIES = [
  { id: "concert", label: "Concerts", icon: Music, tint: "bg-[#eaf4fb] text-[#347ca4]" },
  { id: "conference", label: "Conferences", icon: Mic, tint: "bg-[#e8f5f2] text-[#378978]" },
  { id: "sports", label: "Sports", icon: Trophy, tint: "bg-[#fbf2df] text-[#a97924]" },
  { id: "theatre", label: "Theatre", icon: Drama, tint: "bg-[#f7eaf0] text-[#aa5475]" },
];
export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id);
