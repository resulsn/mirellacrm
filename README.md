# Mirella CRM v5.7 (Korrigierte Version auf Basis von v5.5 & v5.6)

- **Fehlerbehebung gegenüber v5.6:**
  - Behebt den JavaScript-Syntaxfehler (`SyntaxError: Invalid or unexpected token`) in `runDualBackup` (mehrzeilige Zeilenumbrüche in `okLines.join('\n')`, `errLines.join('\n')` und `parts.join('\n\n')`), der verhinderte, dass das Hauptskript ausgeführt und die Anzeigemaske aufgebaut wurde.
- **Vollständiger Funktionsumfang aus v5.5 + v5.6:**
  - Komplette Kundenkartei, Termine (inkl. nachträglichem Bearbeiten & `.ics`), Notizen, Fotos & Dokumente (inkl. Benennung & Kommentaren), Benutzerverwaltung, Google-Drive-Sync & Web-App-Anbindung.
  - Inkrementelles Manifest-Backup (überträgt nur neue/geänderte Medien), automatische WebP/JPEG-Bildkomprimierung beim Import sowie nicht-blockierender Hintergrund-Worker mit Live-Statusanzeige.
  - Vollständiges Paket inklusive `index.html`, `manifest.json`, `sw.js`, `icon.png` und `logo.png`.
