import { Calendar } from "lucide-react";

export default function Brand({ small = false }) {
  return (
    <a href="#top" aria-label="EventHub home" className={`flex items-center gap-2.5 font-extrabold ${small ? "text-base" : "text-xl"}`}>
      <span className={`grid place-items-center rounded-[9px] bg-brand text-white ${small ? "h-7 w-7" : "h-[34px] w-[34px]"}`}><Calendar size={small ? 15 : 18} /></span>
      EventHub
    </a>
  );
}
