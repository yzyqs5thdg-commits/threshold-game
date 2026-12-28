import type { ReactNode } from "react";

export function Bar({ children, home = "/" }: { children?: ReactNode; home?: string }) {
  return <header className="bar"><a href={home} className="mark">Stunt Double</a><nav>{children}</nav></header>;
}
