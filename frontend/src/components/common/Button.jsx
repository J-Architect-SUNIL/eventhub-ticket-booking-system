const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-hover border-transparent",
  outline: "bg-surface text-ink border-line hover:border-brand",
  light: "bg-white text-[#102c3c] border-transparent hover:bg-white/90",
  ghostLight: "bg-transparent text-white border-white/50 hover:bg-white/10",
};
export default function Button({ as: Component = "button", variant = "primary", large = false, className = "", ...props }) {
  return (
    <Component
      className={`inline-flex items-center gap-2 rounded-[10px] border font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${large ? "px-6 py-3.5 text-base" : "px-[18px] py-2.5 text-sm"} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
