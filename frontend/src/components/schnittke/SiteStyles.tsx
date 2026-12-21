import { fonts, tokens } from "./theme";

/** Gemeinsame Stile der öffentlichen Seiten (Startseite, Impressum, Datenschutz). */
export const SiteStyles = () => (
  <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { overflow-x: hidden; }

        ::selection {
          background: ${tokens.color.goldMuted};
          color: ${tokens.color.ink};
        }

        .nav-link {
          position: relative;
          text-decoration: none;
          color: inherit;
          font-family: ${fonts.body};
          font-weight: 400;
          font-size: 13px;
          letter-spacing: 2.5px;
          text-transform: uppercase;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 0;
          height: 1px;
          background: ${tokens.color.gold};
          transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .nav-link:hover::after { width: 100%; }

        .desktop-nav { display: flex; gap: 36px; align-items: center; }
        .mobile-toggle { display: none; }
        @media (max-width: 768px) {
          .desktop-nav { display: none; }
          .mobile-toggle { display: inline-flex; }
        }

        .mobile-menu-link {
          transition: background 0.2s ease;
        }
        .mobile-menu-link:hover {
          background: rgba(208,0,0,0.10);
        }

        .event-row {
          border-bottom: 1px solid rgba(0,0,0,0.10);
          transition: background 0.3s ease;
        }
        .event-row:hover {
          background: ${tokens.color.goldMuted};
        }
        .event-grid {
          display: grid;
          grid-template-columns: 110px 210px minmax(0, 1fr) auto;
          gap: 24px;
          align-items: center;
          position: relative;
        }
        .event-thumb { aspect-ratio: 1 / 1; display: block; overflow: hidden; position: relative; }
        .event-title { color: inherit; text-decoration: none; }
        .event-title:hover { color: ${tokens.color.gold}; }
        .event-more {
          align-items: center;
          color: ${tokens.color.ink};
          display: inline-flex;
          font-family: ${fonts.body};
          font-size: 14px;
          font-weight: 600;
          gap: 6px;
          margin-top: 12px;
          padding: 4px 0;
          text-underline-offset: 4px;
        }
        .event-actions { text-align: right; }
        @media (min-width: 769px) and (max-width: 1080px) {
          .event-grid { grid-template-columns: 96px 150px minmax(0, 1fr) auto; }
        }
        .event-tickets {
          align-items: flex-end;
          color: rgba(0,0,0,0.66);
          display: flex;
          flex-direction: column;
          font-family: ${fonts.body};
          font-size: 14px;
          gap: 8px;
          margin-top: 14px;
        }
        .event-tickets a {
          align-items: center;
          color: ${tokens.color.gold};
          display: inline-flex;
          gap: 6px;
          padding: 4px 0;
          text-underline-offset: 3px;
        }
        .event-tickets__reserve {
          background: ${tokens.color.gold};
          color: #ffffff;
          cursor: pointer;
          font-size: 15px;
          font-weight: 600;
          padding: 13px 22px;
          transition: background 0.2s ease;
        }
        .event-tickets__reserve:hover { background: #a80000; }
        .event-tickets__soldout { color: #0a0a0a; font-weight: 600; }
        @media (max-width: 768px) {
          /* Datum neben Titel, Beschreibung und Karten darunter in voller Breite. */
          .event-grid { grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: start; }
          .event-main { display: contents; }
          .event-description, .event-actions, .event-thumb { grid-column: 1 / -1; margin-top: 0 !important; }
          .event-actions { text-align: left; }
          .event-thumb { order: 1; }
          .event-description { order: 2; }
          .event-actions { order: 3; }
          .event-tickets { align-items: flex-start; }
          .event-tickets__reserve { width: 100%; }
          .event-actions .event-price { margin-left: 0 !important; }
        }

        .site-header { padding: 24px 40px; }
        .site-header--scrolled { padding: 14px 40px; }
        @media (max-width: 768px) {
          /* Gleiche Kante wie der Inhalt (8 %). */
          .site-header { padding: 18px 8%; }
          .site-header--scrolled { padding: 10px 8%; }
          :root { --section-y: 64px; }
        }

        .gold-line {
          width: 60px;
          height: 1px;
          background: ${tokens.color.gold};
        }

        input:focus, textarea:focus {
          outline: none;
          border-color: ${tokens.color.gold} !important;
        }

        .room-card {
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.5s ease;
        }
        .room-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 50px rgba(0,0,0,0.08);
        }

        .footer-link {
          color: rgba(255,255,255,0.55);
          text-decoration: none;
          transition: color 0.3s;
        }
        .footer-link:hover {
          color: ${tokens.color.gold};
        }
  `}</style>
);
