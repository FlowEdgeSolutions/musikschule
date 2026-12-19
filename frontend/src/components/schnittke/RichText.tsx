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

const toBlocks = (text: string) => text.replace(/\r\n/g, "\n").trim().split(/\n\s*\n/);

/** Sprungmarke für eine Zwischenüberschrift, z. B. "Der Saal" -> "der-saal". */
const anchorFor = (heading: string) =>
  plainText(heading)
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Zwischenüberschriften eines Beitrags, für das Inhaltsverzeichnis. */
export const headingsOf = (text: string) =>
  toBlocks(text)
    .filter((block) => block.startsWith("## "))
    .map((block) => {
      const title = block.slice(3).trim();
      return { id: anchorFor(title), title: plainText(title) };
    });

/** Ungefähre Lesezeit in Minuten (200 Wörter pro Minute). */
export const readingMinutes = (text: string) => Math.max(1, Math.round(plainText(text).split(/\s+/).filter(Boolean).length / 200));

const isList = (block: string) => block.split("\n").every((line) => line.trimStart().startsWith("- "));
const isCard = (block: string) => !block.startsWith("## ") && !isList(block) && block.split("\n").length >= 2;

/** Direkt aufeinanderfolgende Kasten-Absätze (Adresse, dann Telefon/E-Mail) bilden einen Kasten. */
const groupBlocks = (blocks: string[]) =>
  blocks.reduce<(string | string[])[]>((groups, block) => {
    const last = groups[groups.length - 1];
    if (isCard(block)) {
      if (Array.isArray(last)) last.push(block);
      else groups.push([block]);
    } else {
      groups.push(block);
    }
    return groups;
  }, []);

export const RichText = ({ text, dropCap = false }: { text: string; dropCap?: boolean }) => (
  <div className={dropCap ? "rich-text rich-text--dropcap" : "rich-text"}>
    {groupBlocks(toBlocks(text)).map((block, i) => {
      const key = `b${i}`;

      // Adressen, Kontodaten und Kontakte stehen über mehrere Zeilen: als Kasten absetzen.
      if (Array.isArray(block)) {
        return (
          <div key={key} className="rich-text__card">
            {block.map((part, j) => (
              <p key={`${key}-${j}`}>{withLineBreaks(part, `${key}-${j}`)}</p>
            ))}
          </div>
        );
      }

      if (block.startsWith("## ")) {
        const title = block.slice(3).trim();
        return (
          <h2 key={key} id={anchorFor(title)}>
            {renderInline(title, key)}
          </h2>
        );
      }

      if (isList(block)) {
        return (
          <ul key={key}>
            {block.split("\n").map((line, j) => (
              <li key={`${key}-${j}`}>{renderInline(line.trimStart().slice(2), `${key}-${j}`)}</li>
            ))}
          </ul>
        );
      }

      return <p key={key}>{withLineBreaks(block, key)}</p>;
    })}
  </div>
);

/** Text ohne Formatierungszeichen, z. B. für Vorschauen und Metadaten. */
export const plainText = (text: string) =>
  text
    .replace(/^## /gm, "")
    .replace(/^- /gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
