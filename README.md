# Mirella CRM v5.6 (Performance- & Backup-Upgrade auf Basis von v5.5)

- **1. Inkrementelles Backup (Manifest-basiert):**
  - Trennt strukturierte Kundendaten/Termine/Notizen (Spur A) von Behandlungsfotos und Dokumenten (Spur B).
  - Merkt sich per SHA-256-Hash und Dateigröße im Manifest, welche Medien bereits gesichert wurden, und überträgt bei Folge-Backups **nur noch neu hinzugekommene Dateien**.
  - Im Backup-Dialog siehst du jederzeit die Gesamtanzahl der Medien, bereits gesicherte Dateien sowie neu ausstehende Dateien – inklusive Option für ein Komplett-Backup bei Bedarf.
- **2. Automatische Bildkomprimierung beim Import (WebP / JPEG):**
  - Hochauflösende Fotos (z. B. vom iPhone/iPad) werden beim Import automatisch auf max. 1600 px Kantenlänge skaliert und als WebP (bzw. JPEG-Fallback) gespeichert (~75–85 % geringeres Datenvolumen bei gestochen scharfer Dokumentationsqualität).
- **3. Nicht-blockierender Hintergrund-Worker & Statusanzeige:**
  - Backups laufen entkoppelt über eine Hintergrund-Warteschlange mit Zeitscheiben-Yielding, sodass die Oberfläche jederzeit flüssig bedienbar bleibt.
  - Die Status-Pill oben zeigt live an, wenn eine Sicherung im Hintergrund läuft (`Sicherung läuft…` / `Upload (… KB)…`).
