export default function Button({
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={[
        "px-10 py-3 bg-amber-300 text-black font-bold rounded tracking-widest uppercase",
        "disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:bg-amber-200 transition-colors",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
