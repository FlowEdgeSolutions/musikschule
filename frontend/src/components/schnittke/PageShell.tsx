import type { PropsWithChildren } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SiteStyles } from "./SiteStyles";

/** Rahmen einer öffentlichen Unterseite. */
export const PageShell = ({ children }: PropsWithChildren) => (
  <>
    <SiteStyles />
    <Header />
    <main>{children}</main>
    <Footer />
  </>
);
