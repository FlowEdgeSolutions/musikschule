# Deployment auf dem IONOS VPS (Ubuntu 24.04)

Alles läuft in Containern: PostgreSQL, die Next.js-App und Caddy als Reverse Proxy
mit automatischem Let's-Encrypt-Zertifikat.

## 1. DNS

Beim Domain-Anbieter setzen, **bevor** Caddy startet — sonst schlägt die
Zertifikatsausstellung fehl:

```text
A     musikschule.flowedge.com    217.160.93.32
```

Prüfen: `dig +short musikschule.flowedge.com`

Jede Adresse in `SITE_ADDRESSES` (siehe `.env`) braucht einen solchen Eintrag.

## 2. Server vorbereiten

Als root oder mit `sudo`:

```bash
apt update && apt upgrade -y
apt install -y ca-certificates curl git ufw
```

Firewall — SSH zuerst freigeben, sonst sperrst du dich aus:

```bash
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

Unprivilegierten Benutzer anlegen (falls noch nicht vorhanden):

```bash
adduser schnittke
usermod -aG sudo schnittke
```

## 3. Docker installieren

Offizielles Docker-Repository für Ubuntu:

```bash
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  > /etc/apt/sources.list.d/docker.list

apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
usermod -aG docker schnittke
```

Ab hier als `schnittke` weiterarbeiten (`su - schnittke`), damit `docker` ohne sudo läuft.

## 4. Repository und Secrets

```bash
git clone <repo-url> schnittke-akademie
cd schnittke-akademie/infra/ionos
cp .env.example .env
```

Werte erzeugen und in `.env` eintragen:

```bash
openssl rand -hex 24    # POSTGRES_PASSWORD
openssl rand -base64 32    # ADMIN_SESSION_SECRET
```

Den Admin-Passwort-Hash auf dem **Entwicklungsrechner** erzeugen und einfügen:

```bash
cd frontend && npm run admin:hash -- "mein-langes-passwort"
```

`.env` ist per .gitignore ausgeschlossen und darf den Server nicht verlassen.

Das Admin-Passwort ist der wichtigste Schutz der Verwaltung: mindestens 16 Zeichen,
zufällig erzeugt (Passwort-Manager), nirgends sonst verwendet und **nicht** das
Passwort aus der lokalen `.env.local`. Der Hash muss mit `scrypt:` beginnen — das
frühere SHA-256-Format wird nicht mehr akzeptiert.

Ein neues `ADMIN_SESSION_SECRET` meldet alle angemeldeten Sitzungen ab. Das ist der
Weg, wenn ein Gerät verloren geht oder das Passwort geändert wurde.

### E-Mail-Versand der Eintrittskarten

Für die Karten mit QR-Code braucht der Server ein Postfach. In `.env` eintragen:
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` und `MAIL_FROM` (Absender, muss zum
Postfach passen). Danach `docker compose up -d`. Manche Hoster sperren ausgehende
SMTP-Ports; kommt keine Verbindung zustande, die Freischaltung beim Anbieter anfragen.

Prüfen: bei einem Testtermin selbst reservieren. Unter „Reservierungen“ steht danach
„Gesendet“ oder der Grund, warum es nicht ging; Einzelheiten zeigt
`docker compose logs web | grep karten`. Damit die Mails nicht im Spam landen, müssen
SPF und DKIM der Absender-Domain zum Mailanbieter passen.

## 5. Starten

```bash
cd ~/schnittke-akademie/infra/ionos
docker compose up -d --build
docker compose ps
```

Erwartung: `postgres` und `web` laufen, `caddy` läuft, `migrate` steht auf `exited (0)`.

Logs bei Problemen:

```bash
docker compose logs -f web
docker compose logs -f caddy
```

Caddy holt das Zertifikat beim ersten Aufruf der Domain — das dauert einige Sekunden.

## 6. Inhalte anlegen

Die Datenbank ist nach dem ersten Start leer. Die Website zeigt dann die
Standardinhalte aus `frontend/src/lib/cms/default-data.ts`.

Unter `https://musikschule.flowedge.com/admin` einloggen und einmal **Speichern** —
damit werden die Inhalte in die Datenbank geschrieben und sind ab dann redaktionell
pflegbar.

## 7. Updates ausrollen

```bash
cd ~/schnittke-akademie
git pull
cd infra/ionos
docker compose up -d --build
```

Der `migrate`-Service wendet neue Migrationen automatisch vor dem Start von `web` an.

### Einmalig: ausführliche Texte und Bilder der Termine

Nach dem Update, das die Terminseiten (`/veranstaltungen/…`) einführt, einmal ausführen:

```bash
docker compose run --rm migrate node scripts/import-event-details.mjs
```

Das Skript füllt nur leere Felder; im Admin Gepflegtes bleibt unverändert. Einen
schon geöffneten Admin danach neu laden, bevor dort gespeichert wird: Die alte
Fassung kennt die neuen Felder nicht und würde sie leeren.

## 8. Backups

Datenbank täglich sichern (als `schnittke`, `crontab -e`):

```cron
0 3 * * * cd /home/schnittke/schnittke-akademie/infra/ionos && docker compose exec -T postgres pg_dump -U schnittke schnittke | gzip > /home/schnittke/backups/db-$(date +\%F).sql.gz
```

Verzeichnis vorher anlegen: `mkdir -p ~/backups`

Uploads liegen im Volume `ionos_uploads` (den genauen Namen zeigt
`docker volume ls`, er trägt den Compose-Projektnamen als Präfix):

```bash
docker run --rm -v ionos_uploads:/data -v ~/backups:/backup alpine \
  tar czf /backup/uploads-$(date +%F).tar.gz -C /data .
```

Alte Sicherungen regelmäßig auf einen anderen Rechner kopieren — ein Backup, das
nur auf demselben Server liegt, ist kein Backup.

## Wiederherstellung

```bash
gunzip -c ~/backups/db-2026-07-21.sql.gz | docker compose exec -T postgres psql -U schnittke schnittke
```

## 9. Server absichern (einmalig)

**SSH nur mit Schlüssel.** Erst prüfen, dass der Login mit Schlüssel funktioniert,
dann das Passwort-Login abschalten — sonst sperrst du dich aus:

```bash
# auf dem eigenen Rechner
ssh-copy-id schnittke@217.160.93.32

# auf dem Server
sudo tee /etc/ssh/sshd_config.d/99-haertung.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
CONF
sudo sshd -t && sudo systemctl reload ssh
```

In einem **zweiten** Terminal testen, bevor das erste geschlossen wird.

**Automatische Sicherheitsupdates und Schutz gegen SSH-Raten:**

```bash
sudo apt install -y unattended-upgrades fail2ban
sudo dpkg-reconfigure -plow unattended-upgrades
sudo systemctl enable --now fail2ban
```

**Firewall im IONOS Cloud Panel.** Docker veröffentlicht Ports an `ufw` vorbei —
eine `ufw`-Regel für 80/443 wirkt auf die Container **nicht**. Verbindlich ist
deshalb die Firewall-Richtlinie im IONOS Cloud Panel (Netzwerk → Firewall-Richtlinien):
eingehend nur 22, 80 und 443, alles andere gesperrt. Port 22 nach Möglichkeit auf
die eigene feste IP-Adresse beschränken.

## 10. Cloudflare vor dem Server

Cloudflare filtert Angriffe, bevor sie den Server erreichen. Das wirkt nur, wenn
niemand an Cloudflare vorbei direkt auf den Server zugreifen kann.

Stand 19.12.2026: Die Domain ist bei IONOS registriert, die Nameserver zeigen auf
Cloudflare, alle DNS-Einträge stehen noch auf „Nur DNS“.

**Die Reihenfolge der Schritte 1 bis 4 ist verbindlich.** Dem Origin-Zertifikat
vertraut nur Cloudflare, kein Browser. Wird es in Caddy aktiviert, solange
Besucher den Server noch direkt erreichen, sehen sie eine Zertifikatswarnung,
die sich wegen HSTS nicht wegklicken lässt.

1. **Zertifikat vorbereiten (ändert noch nichts an der Seite).** Den privaten
   Schlüssel auf dem Server erzeugen, damit er ihn nie verlässt:

   ```bash
   cd ~/schnittke-akademie/infra/ionos
   mkdir -p certs && chmod 700 certs
   openssl req -new -newkey rsa:2048 -nodes \
     -keyout certs/origin-key.pem -out certs/origin.csr \
     -subj "/CN=schnittke-akademie.de"
   chmod 600 certs/origin-key.pem
   cat certs/origin.csr
   ```

   In Cloudflare unter SSL/TLS → Ursprungsserver → „Zertifikat erstellen“ die
   Option „Meinen privaten Schlüssel und CSR verwenden“ wählen, die Ausgabe von
   `cat` einfügen, Hostnamen `schnittke-akademie.de` und `*.schnittke-akademie.de`,
   Gültigkeit 15 Jahre. Das angezeigte Zertifikat (PEM) auf dem Server als
   `certs/origin.pem` speichern. Die CSR und das Zertifikat sind nicht geheim,
   der Schlüssel `origin-key.pem` schon — nie per Chat oder E-Mail verschicken.

   `CADDY_TLS` in `.env` bleibt in diesem Schritt noch **leer**.
2. **Proxy einschalten.** In Cloudflare den SSL/TLS-Modus auf **Full (strict)**
   stellen, dann die Einträge `@` und `www` auf „Proxied“ (orange Wolke). Das
   funktioniert sofort, weil das bisherige Let's-Encrypt-Zertifikat gültig ist.
   Niemals „Flexible“ wählen — dann liefe die Strecke Cloudflare → Server
   unverschlüsselt und die Seite gerät in eine Umleitungsschleife. Dazu „Always
   Use HTTPS“ an, minimale TLS-Version 1.2.

   Die Mail-Einträge (MX, SPF, DKIM, DMARC, Autodiscover) bleiben auf „Nur DNS“.
   Kein anderer Eintrag darf als „Nur DNS“ auf die Server-IP zeigen — er würde
   die Adresse verraten. Das betrifft auch `musikschule.flowedge.com` in der Zone
   flowedge.com: löschen und aus `SITE_ADDRESSES` in `.env` entfernen.
3. **Caddy auf das Origin-Zertifikat umstellen.** Frühestens 10 Minuten nach
   Schritt 2, damit kein Besucher mehr die alte, direkte Adresse im DNS-Cache hat.
   In `.env` eintragen und Caddy neu starten:

   ```bash
   # .env
   CADDY_TLS=tls /etc/caddy/certs/origin.pem /etc/caddy/certs/origin-key.pem

   docker compose up -d caddy
   curl -sI https://schnittke-akademie.de | head -1     # erwartet: HTTP/2 200
   ```

   Zurück geht es jederzeit: `CADDY_TLS=` leeren und Caddy neu starten.
4. **Server abschotten.** Erst jetzt in der IONOS-Firewall die Ports 80 und 443
   nur für die Cloudflare-Adressbereiche öffnen (<https://www.cloudflare.com/ips/>).
   Dieselbe Liste steht im `Caddyfile` unter `trusted_proxies` — ändert Cloudflare
   sie, beide Stellen anpassen. Vor Schritt 3 wäre das falsch: Let's Encrypt
   könnte das alte Zertifikat nicht mehr erneuern.
5. **Schutzregeln** (Security → WAF), alle im kostenlosen Tarif möglich:
   - „Bot Fight Mode“ einschalten.
   - Rate-Limiting-Regel: Pfad beginnt mit `/admin/login` oder `/api/tickets`,
     mehr als 10 Anfragen in 10 Sekunden je IP → blockieren.
   - Eigene Regel: Pfad beginnt mit `/admin` **und** Land ist nicht Deutschland →
     „Managed Challenge“.
6. **Zweite Tür vor der Verwaltung (empfohlen):** Cloudflare Zero Trust → Access →
   Anwendung für `schnittke-akademie.de/admin*` und `/api/admin*` anlegen, Zugriff
   nur für die E-Mail-Adressen der Redaktion. Wer die Verwaltung öffnet, muss dann
   zuerst einen Code aus seinem Postfach eingeben — erst danach erscheint das
   Passwortfeld. Bis 50 Nutzer kostenlos.
7. **Caching:** Standard belassen. Keine Regel „Cache Everything“ anlegen — sonst
   könnten Seiten der Verwaltung im Cache landen.
8. **Datenschutz:** Cloudflare verarbeitet die IP-Adressen der Besucher. In die
   Datenschutzerklärung aufnehmen; der Auftragsverarbeitungsvertrag (DPA) ist
   Bestandteil der Cloudflare-Nutzungsbedingungen.

## 11. Konten und Domain

Die meisten Übernahmen kleiner Websites laufen nicht über den Server, sondern über
ein gekapertes Konto.

- **Zwei-Faktor-Anmeldung** bei Cloudflare, IONOS, dem Git-Anbieter und dem
  E-Mail-Postfach, auf das diese Konten registriert sind.
- **Domain:** Transfersperre (Registrar Lock) aktiv lassen, DNSSEC einschalten.
- **E-Mail-Fälschung verhindern:** SPF-, DKIM- und DMARC-Einträge für die Domain
  setzen, damit niemand Mails im Namen der Akademie verschicken kann.
- **Alte WordPress-Installation** (Mittwald): Webspace und Datenbank löschen bzw.
  Vertrag kündigen, alte FTP- und Datenbank-Passwörter nirgends weiterverwenden.

## 12. Laufende Pflege

Monatlich, und sofort bei einer Sicherheitsmeldung zu Next.js:

```bash
# auf dem Entwicklungsrechner
cd frontend && npm audit --omit=dev      # muss "found 0 vulnerabilities" melden
npm update && npm run build              # danach committen und ausrollen

# auf dem Server
cd ~/schnittke-akademie/infra/ionos
docker compose pull postgres caddy && docker compose up -d --build
docker image prune -f
```

Fehlgeschlagene und gesperrte Anmeldeversuche stehen im Protokoll:

```bash
docker compose logs web | grep admin-login
```

## Wenn doch etwas passiert

1. `ADMIN_SESSION_SECRET` und Admin-Passwort neu erzeugen, `docker compose up -d`.
2. In Cloudflare „Under Attack Mode“ einschalten, falls die Seite überlastet wird.
3. Zugriffsprotokoll sichern: `docker compose exec caddy cat /data/access.log`.
4. Datenbank und Uploads aus der letzten Sicherung wiederherstellen (siehe oben),
   wenn Inhalte verändert wurden.
5. Sind Reservierungsdaten (Namen, E-Mail-Adressen) abgeflossen, besteht eine
   Meldepflicht an die Datenschutzbehörde binnen 72 Stunden (Art. 33 DSGVO).
