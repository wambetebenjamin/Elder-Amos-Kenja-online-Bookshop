import type { ReactNode } from "react";

/**
 * Root passthrough layout. The visible html and body live in
 * app/[locale]/layout.tsx so lang and dir can follow the locale.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
