# Mirella CRM v5.9 (iPhone Button-Fix, R2-Einlesen-Fix & Aufgeräumtes Backup-Menü)

- **iPhone-Layout & Button-Fix:** Alle Buttons erlauben jetzt sauberen mehrzeiligen Zeilenumbruch (`white-space: normal; overflow-wrap: anywhere`), sodass kein Text mehr auf schmalen iPhone-Displays aus den Buttons herausragt.
- **Aufgeräumtes Backup-Menü:** Im Hauptbereich stehen nur noch die **2 klaren Hauptaktionen** (**„In Cloudflare R2 sichern“** und **„Aktuellen Stand aus R2 laden“**). Seltener benötigte Optionen (lokale Gesamt-Datei, Komplett-Upload erzwingen, Worker-URL & API-Token) sind ordentlich unter **„Erweiterte Optionen & R2-Zugangsdaten“** eingeklappt.
- **R2-Abruf & Passwort-Abgleich verbessert:** Übernimmt beim Laden aus R2 direkt das eingegebene Passwort und prüft zusätzlich automatisch das Standard-Passwort (`MirellaBackup2026`), falls auf dem zweiten Gerät noch ein abweichendes Passwort stand.
