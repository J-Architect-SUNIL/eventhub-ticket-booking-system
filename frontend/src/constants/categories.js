import { Drama, Mic, Music, Ticket, Trophy } from "lucide-react";

const CATEGORY_PRESENTATION = {
  concert: { icon: Music, tint: "bg-[#eaf4fb] text-[#347ca4]" },
  conference: { icon: Mic, tint: "bg-[#e8f5f2] text-[#378978]" },
  sports: { icon: Trophy, tint: "bg-[#fbf2df] text-[#a97924]" },
  theatre: { icon: Drama, tint: "bg-[#f7eaf0] text-[#aa5475]" },
};

export const categoryPresentation = (id) =>
  CATEGORY_PRESENTATION[id] || { icon: Ticket, tint: "bg-soft text-softink" };
