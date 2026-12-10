# Mirella CRM v5.8 (Cloudflare R2 + Worker Sync & Lokaler Datei-Export)

- **Cloudflare R2 Integration (`mirella-crm-sync.mirella-aesthetik.workers.dev`):**
  - **Getrennte Blob-Speicherung (`blobs/<hash>.enc`):** Jedes Foto und Dokument wird clientseitig AES-256-GCM-verschlüsselt und einmalig nach SHA-256-Hash in R2 abgelegt. Bereits vorhandene Medien werden nicht erneut übertragen.
  - **Mehrgeräte-Nachladung:** Beim Laden eines R2-Standes auf einem zweiten Gerät (iPad, iPhone, MacBook) werden fehlende Medien automatisch über ihren Hash aus R2 in die lokale `IndexedDB` nachgeladen – kein Foto geht mehr verloren.
  - **Tages-Snapshots (`snapshots/MirellaKartei-JJJJ-MM-TT.mirella`):** Neben dem aktuellen Hauptstand (`state/MirellaKartei-Aktuell.mirella`) legt der Worker automatisch Tages-Snapshots in R2 an.
  - **Automatischer Abgleich beim Login:** Nach der Anmeldung prüft die App im Hintergrund, ob in R2 ein neuerer Stand vorliegt.
- **Echter lokaler Datei-Export:**
  - In den Backup-Einstellungen steht der Button **„Gesamt-Backup als Datei auf Gerät speichern (.mirella)“** bereit, der ein vollständiges, verschlüsseltes Gesamt-Paket direkt auf das Gerät exportiert.
