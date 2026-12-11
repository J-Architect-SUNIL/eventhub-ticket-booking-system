export default function Toast({ message }) {
  return (
    <div role="status" className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-ink px-[18px] py-3 text-sm font-semibold text-bg transition-opacity ${message ? "opacity-100" : "pointer-events-none opacity-0"}`}>
      {message}
    </div>
  );
}
