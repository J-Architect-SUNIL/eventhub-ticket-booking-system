export const formatPrice = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const formatDate = (date) =>
  `${date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
export const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView?.({ behavior: "smooth" });
