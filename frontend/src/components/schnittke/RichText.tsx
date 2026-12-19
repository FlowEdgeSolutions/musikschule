import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Stellt den Text eines Beitrags dar. Bewusst kein HTML: Der Text kommt aus dem Admin,
 * also nur eine kleine, sichere Auswahl an Formatierungen:
 *
 *   Leerzeile        neuer Absatz
 *   ## Überschrift   Zwischenüberschrift
 *   - Punkt          Aufzählung
 *   **fett**         Hervorhebung
 *   [Text](Ziel)     Link (nur /…, #…, https://, mailto:, tel:)
 */

const SAFE_LINK = /^(\/(?!\/)|#|https:\/\/|mailto:|tel:)/;

const renderInline = (text: string, keyPrefix: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${index++}`;

    if (match[1] !== undefined) {
      nodes.push(<strong key={key}>{match[1]}</strong>);
    } else {
      const [label, href] = [match[2], match[3]];
      if (!SAFE_LINK.test(href)) {
        nodes.push(label);
      } else if (href.startsWith("/")) {
        nodes.push(
          <Link key={key} href={href}>
            {label}
          </Link>,
        );
      } else {
        const external = href.startsWith("https://");
        nodes.push(
          <a key={key} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {label}
          </a>,
        );
      }
    }
    last = pattern.lastIndex;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

/** Zeilenumbrüche innerhalb eines Absatzes bleiben erhalten. */
const withLineBreaks = (text: string, keyPrefix: string) =>
  text.split("\n").flatMap((line, i) => (i === 0 ? renderInline(line, `${keyPrefix}-${i}`) : [<br key={`${keyPrefix}-br-${i}`} />, ...renderInline(line, `${keyPrefix}-${i}`)]));

export const RichText = ({ text }: { text: string }) => {
  const blocks = text.replace(/\r\n/g, "\n").trim().split(/\n\s*\n/);

  return (
    <div className="rich-text">
      {blocks.map((block, i) => {
        const key = `b${i}`;
        if (block.startsWith("## ")) return <h2 key={key}>{renderInline(block.slice(3).trim(), key)}</h2>;

        const lines = block.split("\n");
        if (lines.every((line) => line.trimStart().startsWith("- "))) {
          return (
            <ul key={key}>
              {lines.map((line, j) => (
                <li key={`${key}-${j}`}>{renderInline(line.trimStart().slice(2), `${key}-${j}`)}</li>
              ))}
            </ul>
          );
        }

        return <p key={key}>{withLineBreaks(block, key)}</p>;
      })}
    </div>
  );
};

/** Text ohne Formatierungszeichen, z. B. für Vorschauen und Metadaten. */
export const plainText = (text: string) =>
  text
    .replace(/^## /gm, "")
    .replace(/^- /gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
