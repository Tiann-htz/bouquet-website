import Link from "next/link";

// Cute 3D button. Renders a <Link> when `href` is given, otherwise a <button>.
// variant: "pink" (main action) | "white" (secondary). size: "sm" | "md" | "lg". icon: true for the round icon-only button.
export default function Button3D({
  href,
  variant = "pink",
  size = "md",
  icon = false,
  className = "",
  children,
  ...rest
}) {
  const classes = [
    "btn3d",
    variant === "white" ? "btn3d-white" : "btn3d-pink",
    size === "sm"
      ? "btn3d-sm md:!px-[1.4rem] md:!py-[0.65rem] md:!text-[1.05rem]"
      : size === "lg"
        ? "btn3d-lg md:!px-10 md:!py-[1.15rem] md:!text-[1.3rem]"
        : "md:!px-8 md:!py-[0.95rem] md:!text-[1.15rem]",
    icon ? "btn3d-icon md:!h-[3.4rem] md:!w-[3.4rem] md:!p-0" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
