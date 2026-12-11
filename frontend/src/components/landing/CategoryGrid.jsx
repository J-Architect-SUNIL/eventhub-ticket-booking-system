import { CATEGORIES } from "../../constants/categories.js";
import Section from "./Section.jsx";

export default function CategoryGrid({ counts, onSelect }) {
  return (
    <Section id="categories" title="Browse by category" subtitle="Whatever you’re into, there’s a seat for you.">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {CATEGORIES.map((c) => {
          const CategoryIcon = c.icon;
          return (
            <button key={c.id} onClick={() => onSelect(c.id)} className="group rounded-xl border border-line bg-surface p-5 text-left transition hover:border-brand hover:shadow-[0_10px_30px_rgba(16,44,60,0.07)]">
              <span className={`mb-4 grid h-11 w-11 place-items-center rounded-full ${c.tint}`}><CategoryIcon size={21} /></span>
              <b className="block text-[17px]">{c.label}</b>
              <span className="mt-1 block text-[13px] text-muted">{counts[c.id] || 0} upcoming</span>
            </button>
          );
        })}
      </div>
    </Section>
  );
}
