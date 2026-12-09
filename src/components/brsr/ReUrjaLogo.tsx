import reurjaMark from "./reurja-mark.svg";

export function ReUrjaLogo({ size = 32 }: { size?: number }) {
  const markSize = Math.floor(size * 0.75);

  return (
    <span className="inline-flex items-center gap-2.5 text-foreground">
      <span
        className="grid shrink-0 place-items-center rounded-[9px] border border-foreground/35"
        style={{ width: size, height: size }}
      >
        <img src={reurjaMark} width={markSize} height={markSize} alt="" />
      </span>
      <span className="font-display text-[1.05rem] font-bold leading-none tracking-tight">ReUrja</span>
    </span>
  );
}
