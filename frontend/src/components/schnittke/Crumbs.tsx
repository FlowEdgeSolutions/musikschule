import Link from "next/link";
import "./crumbs.css";

/** „Startseite / Räume“ über dem Titel einer Unterseite (auf dunklem Grund). */
export const Crumbs = ({ links }: { links: { href: string; label: string }[] }) => (
  <nav aria-label="Brotkrümelnavigation" className="crumbs">
    {[{ href: "/", label: "Startseite" }, ...links].map((link) => (
      <Link key={link.href} href={link.href}>
        {link.label}
      </Link>
    ))}
  </nav>
);
