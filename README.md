# Mirella CRM — Cloud-Sync Paket (v5.3)

Dieses Paket enthält eine bereinigte, fehlerfreie Version für den Einsatz unter `resulsn.github.io/mirellacrm/` auf iOS (iPhone) und Android (Tablet).

## Was in v5.3 behoben wurde
1. **Einheitliches Cloud-Modal auf iOS & Android:** Beide Geräte zeigen denselben Dialog „Daten aus Cloud aktualisieren“ inklusive Direkt-Abruf aus dem Cloud-Ordner und manuellem `.mirella`-Datei-Import.
2. **Keine leeren Klammern `()` mehr:** Der Ordnername fällt sauber auf `MirellaKartei-Drive` (oder den konfigurierten Namen) zurück.
3. **Automatischer Abruf des aktuellsten Stands:** Beim Klick auf den Cloud-Pfeil (`btnCloudArrow`) oder beim Start (sofern Endpunkt + Passwort vorhanden sind) wird die aktuellste Datei aus dem Drive-Ordner abgefragt, entschlüsselt (`MIRELLA-CRM-BACKUP-V1` / AES-GCM + PBKDF2) und aktiviert.
4. **Saubere Fehler- und Statusmeldungen:** Keine stillen Abbrüche; fehlende Passwörter oder fehlende Endpunkte werden klar angezeigt.

## Dateien im ZIP
- `index.html`
- `styles.css`
- `app.js`
- `README.md`
