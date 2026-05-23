type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  isDisabled?: boolean;
};

export default function Button({
  className = "",
  children,
  isDisabled,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        "px-10 py-3 bg-amber-300 text-black font-bold rounded tracking-widest uppercase",
        "aria-disabled:opacity-30 aria-disabled:cursor-not-allowed cursor-pointer hover:bg-amber-200 transition-colors",
        className,
      ].join(" ")}
      aria-disabled={isDisabled ? true : undefined}
      onClick={(e) => {
        if (isDisabled) { e.preventDefault(); return; }
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
