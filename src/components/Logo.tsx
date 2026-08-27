type LogoProps = {
  size?: number;
  on?: "creme" | "sauge";
};

/**
 * The Cocon mark: an arch (the roof, the cocon) sheltering a honey dot (us,
 * inside). Below ~28px the dot drops per the brand guidelines — the arch
 * alone still reads at notification-icon size.
 */
export function Logo({ size = 40, on = "creme" }: LogoProps) {
  const s = size / 64;
  const border = Math.max(3, Math.round(6 * s));
  const archSize = Math.round(36 * s);
  const dotSize = Math.round(11 * s);
  const radius = Math.round(19 * s);
  const archRadius = Math.round(10 * s);
  const showDot = size > 28;
  const fill = on === "sauge" ? "var(--color-encre)" : "var(--color-terracotta)";
  const inner = on === "sauge" ? "var(--color-creme)" : "var(--color-ivoire)";

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: fill,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        paddingBottom: Math.round(size * 0.19),
        boxSizing: "border-box",
        flex: "none",
      }}
    >
      <div
        style={{
          width: archSize,
          height: archSize,
          borderRadius: `50% 50% ${archRadius}px ${archRadius}px`,
          border: `${border}px solid ${inner}`,
          borderBottom: "none",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        {showDot && (
          <div
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: "50%",
              background: "var(--color-miel)",
              marginBottom: Math.max(1, Math.round(2 * s)),
            }}
          />
        )}
      </div>
    </div>
  );
}
