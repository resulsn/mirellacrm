(() => {
  "use strict";

  const STORAGE_KEYS = {
    settings: "mirella_crm_v53_settings",
    activeDataset: "mirella_crm_v53_active_dataset",
    sessionPassword: "mirella_crm_v53_session_pw"
  };

  const DEFAULT_SETTINGS = {
    folderName: "MirellaKartei-Drive",
    folderId: "",
    endpointUrl: "",
    autoFetchOnStart: true,
    lastConnectedFile: "",
    lastConnectedUpdatedAt: ""
  };

  const els = {
    statusBanner: document.getElementById("statusBanner"),
    btnOpenCloudModal: document.getElementById("btnOpenCloudModal"),
    btnCloudArrow: document.getElementById("btnCloudArrow"),
    btnAutoSyncNow: document.getElementById("btnAutoSyncNow"),
    btnCloseCloudModal: document.getElementById("btnCloseCloudModal"),
    cloudModalBackdrop: document.getElementById("cloudModalBackdrop"),
    cloudFolderLabel: document.getElementById("cloudFolderLabel"),
    lastConnectedInfo: document.getElementById("lastConnectedInfo"),
    driveEndpointInput: document.getElementById("driveEndpointInput"),
    driveFolderIdInput: document.getElementById("driveFolderIdInput"),
    modalBackupPassword: document.getElementById("modalBackupPassword"),
    autoFetchOnStartCheckbox: document.getElementById("autoFetchOnStartCheckbox"),
    btnDirectDriveSync: document.getElementById("btnDirectDriveSync"),
    manualFileInput: document.getElementById("manualFileInput"),
    manualFilePassword: document.getElementById("manualFilePassword"),
    btnImportManualFile: document.getElementById("btnImportManualFile"),
    modalFeedback: document.getElementById("modalFeedback"),
    loginForm: document.getElementById("loginForm"),
    usernameInput: document.getElementById("usernameInput"),
    passwordInput: document.getElementById("passwordInput"),
    activeDatasetMeta: document.getElementById("activeDatasetMeta"),
    lastCloudCheckMeta: document.getElementById("lastCloudCheckMeta"),
    workspaceSection: document.getElementById("workspaceSection"),
    datasetPreview: document.getElementById("datasetPreview"),
    btnLogout: document.getElementById("btnLogout")
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        folderName: (parsed.folderName && String(parsed.folderName).trim()) || DEFAULT_SETTINGS.folderName
      };
    } catch (_) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(next) {
    const clean = {
      ...DEFAULT_SETTINGS,
      ...next,
      folderName: (next.folderName && String(next.folderName).trim()) || DEFAULT_SETTINGS.folderName
    };
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(clean));
    syncUIWithSettings(clean);
    return clean;
  }

  function formatGermanDate(isoOrDate) {
    if (!isoOrDate) return "unbekannt";
    const d = new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return String(isoOrDate);
    return d.toLocaleString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function setBanner(type, message) {
    els.statusBanner.className = `status-banner ${type}`;
    els.statusBanner.textContent = message;
  }

  function setModalFeedback(type, message) {
    if (!message) {
      els.modalFeedback.className = "modal-feedback hidden";
      els.modalFeedback.textContent = "";
      return;
    }
    els.modalFeedback.className = `modal-feedback ${type}`;
    els.modalFeedback.textContent = message;
  }

  function syncUIWithSettings(settings) {
    els.cloudFolderLabel.textContent = settings.folderName || DEFAULT_SETTINGS.folderName;
    els.driveEndpointInput.value = settings.endpointUrl || "";
    els.driveFolderIdInput.value = settings.folderId || "";
    els.autoFetchOnStartCheckbox.checked = Boolean(settings.autoFetchOnStart);

    if (settings.lastConnectedFile) {
      const timePart = settings.lastConnectedUpdatedAt
        ? ` (${formatGermanDate(settings.lastConnectedUpdatedAt)})`
        : "";
      els.lastConnectedInfo.textContent =
        `Zuletzt verbundene Cloud-Datei: ${settings.lastConnectedFile}${timePart}`;
    } else {
      els.lastConnectedInfo.textContent =
        "Zuletzt verbundene Cloud-Datei: Noch keine Verbindung gespeichert";
    }
  }

  function renderActiveDataset() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.activeDataset);
      if (!raw) {
        els.activeDatasetMeta.textContent = "Noch kein Datensatz geladen";
        return null;
      }
      const parsed = JSON.parse(raw);
      const label = `${parsed.fileName || "MirellaKartei-Aktuell.mirella"} · Stand ${formatGermanDate(parsed.updatedAt)}`;
      els.activeDatasetMeta.textContent = label;
      return parsed;
    } catch (_) {
      els.activeDatasetMeta.textContent = "Datensatz-Metadaten nicht lesbar";
      return null;
    }
  }

  function base64ToBytes(b64) {
    const bin = atob(String(b64).replace(/\s+/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Entschlüsselt MIRELLA-CRM-BACKUP-V1 (PBKDF2 + AES-GCM) oder übernimmt unverschlüsseltes JSON,
   * falls ein Test-Backup nicht verschlüsselt ist.
   */
  async function decodeBackupPayload(rawText, password) {
    if (!rawText || typeof rawText !== "string") {
      throw new Error("Leere Backup-Antwort erhalten.");
    }

    let envelope;
    try {
      envelope = JSON.parse(rawText);
    } catch (_) {
      throw new Error("Backup-Inhalt ist kein gültiges JSON.");
    }

    // Unverschlüsseltes Backup-Objekt (z. B. lokale Entwicklung)
    if (envelope && envelope.encrypted === false && envelope.payload) {
      return envelope.payload;
    }

    const content = envelope.content && typeof envelope.content === "object"
      ? envelope.content
      : envelope;

    if (!content.encrypted) {
      if (content.records || content.clients || content.appointments || content.data) {
        return content.data || content;
      }
      throw new Error("Unbekanntes Backup-Format.");
    }

    const pw = (password || "").trim();
    if (!pw) {
      throw new Error("Bitte das Backup-Passwort eingeben, um die Datei zu entschlüsseln.");
    }

    if (!content.salt || !content.iv || !content.data) {
      throw new Error("Verschlüsseltes Backup ist unvollständig (salt, iv oder data fehlt).");
    }

    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Web Crypto API ist in diesem Browser-Kontext nicht verfügbar (HTTPS erforderlich).");
    }

    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(pw),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );

    const iterations = Number(content.iterations) > 0 ? Number(content.iterations) : 100000;
    const key = await window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: base64ToBytes(content.salt),
        iterations,
        hash: "SHA-256"
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(content.iv) },
      key,
      base64ToBytes(content.data)
    );

    const plainText = new TextDecoder().decode(decryptedBuffer);
    return JSON.parse(plainText);
  }

  /**
   * Holt die aktuellste Datei aus dem konfigurierten Drive-Ordner / Endpunkt.
   * Erwartet entweder ein JSON-Objekt mit { ok: true, fileName, updatedAt, content }
   * oder ein Array von Dateien, aus dem automatisch der neueste Eintrag gewählt wird.
   */
  async function fetchLatestFromDriveFolder(settings) {
    const endpoint = (settings.endpointUrl || "").trim();
    if (!endpoint) {
      throw new Error(
        "Kein Drive-Endpunkt hinterlegt. Bitte im Cloud-Modal eine Endpunkt-URL eintragen oder eine .mirella-Datei manuell wählen."
      );
    }

    const url = new URL(endpoint);
    url.searchParams.set("action", "latest");
    url.searchParams.set("t", String(Date.now()));
    if (settings.folderId) {
      url.searchParams.set("folderId", settings.folderId.trim());
    }
    if (settings.folderName) {
      url.searchParams.set("folderName", settings.folderName.trim());
    }

    const res = await fetch(url.toString(), {
      method: "GET",
      cache: "no-store"
    });

    if (!res.ok) {
      throw new Error(`Cloud-Abruf fehlgeschlagen (HTTP ${res.status}).`);
    }

    const payload = await res.json();

    if (payload && payload.ok === false) {
      throw new Error(payload.error || "Cloud-Endpunkt meldete einen Fehler.");
    }

    // Falls eine Liste von Dateien zurückkommt, nach updatedAt / modifiedTime absteigend sortieren
    if (Array.isArray(payload.files) && payload.files.length > 0) {
      const sorted = [...payload.files].sort((a, b) => {
        const ta = new Date(a.updatedAt || a.modifiedTime || 0).getTime();
        const tb = new Date(b.updatedAt || b.modifiedTime || 0).getTime();
        return tb - ta;
      });
      const newest = sorted[0];
      return {
        fileName: newest.name || newest.fileName || "MirellaKartei-Aktuell.mirella",
        updatedAt: newest.updatedAt || newest.modifiedTime || new Date().toISOString(),
        rawContent: typeof newest.content === "string" ? newest.content : JSON.stringify(newest.content)
      };
    }

    const fileName = payload.fileName || payload.name || "MirellaKartei-Aktuell.mirella";
    const updatedAt = payload.updatedAt || payload.modifiedTime || new Date().toISOString();
    const rawContent = typeof payload.content === "string"
      ? payload.content
      : JSON.stringify(payload);

    return { fileName, updatedAt, rawContent };
  }

  async function activateDecodedDataset(decodedData, metaInfo) {
    const record = {
      fileName: metaInfo.fileName || "MirellaKartei-Aktuell.mirella",
      updatedAt: metaInfo.updatedAt || new Date().toISOString(),
      activatedAt: new Date().toISOString(),
      data: decodedData
    };

    localStorage.setItem(STORAGE_KEYS.activeDataset, JSON.stringify(record));

    const currentSettings = loadSettings();
    saveSettings({
      ...currentSettings,
      lastConnectedFile: record.fileName,
      lastConnectedUpdatedAt: record.updatedAt
    });

    renderActiveDataset();
    els.datasetPreview.textContent = JSON.stringify(decodedData, null, 2);
  }

  function resolvePassword(explicitPassword) {
    return (
      (explicitPassword || "").trim() ||
      (els.modalBackupPassword.value || "").trim() ||
      (els.passwordInput.value || "").trim() ||
      (sessionStorage.getItem(STORAGE_KEYS.sessionPassword) || "").trim()
    );
  }

  async function runLatestDriveSync({ interactive = false, explicitPassword = "" } = {}) {
    const currentInputSettings = {
      ...loadSettings(),
      endpointUrl: (els.driveEndpointInput.value || loadSettings().endpointUrl || "").trim(),
      folderId: (els.driveFolderIdInput.value || loadSettings().folderId || "").trim(),
      autoFetchOnStart: Boolean(els.autoFetchOnStartCheckbox.checked)
    };
    saveSettings(currentInputSettings);

    els.lastCloudCheckMeta.textContent = formatGermanDate(new Date().toISOString());

    const password = resolvePassword(explicitPassword);
    if (!password) {
      const msg = "Bitte das Backup-Passwort eingeben, um den aktuellsten Cloud-Stand automatisch zu entschlüsseln.";
      setBanner("info", msg);
      if (interactive) setModalFeedback("info", msg);
      return { ok: false, reason: "missing_password" };
    }

    try {
      setBanner("info", "Prüfe Drive-Ordner auf aktuellste Backup-Datei...");
      if (interactive) setModalFeedback("info", "Lade aktuellste Datei aus Cloud-Ordner...");

      const latest = await fetchLatestFromDriveFolder(currentInputSettings);
      const existing = renderActiveDataset();

      // Prüfen, ob bereits ein neuerer oder identischer Stand aktiv ist
      const existingTime = existing && existing.updatedAt ? new Date(existing.updatedAt).getTime() : 0;
      const incomingTime = latest.updatedAt ? new Date(latest.updatedAt).getTime() : 0;

      const decoded = await decodeBackupPayload(latest.rawContent, password);
      await activateDecodedDataset(decoded, latest);

      const statusText = incomingTime && existingTime && incomingTime === existingTime
        ? `Aktuellster Stand (${latest.fileName}, ${formatGermanDate(latest.updatedAt)}) ist bereits aktiv.`
        : `Aktualisiert auf neuesten Stand: ${latest.fileName} (${formatGermanDate(latest.updatedAt)}).`;

      setBanner("ok", statusText);
      if (interactive) setModalFeedback("ok", statusText);
      return { ok: true };
    } catch (err) {
      const errMsg = err && err.message ? err.message : "Unbekannter Fehler beim Cloud-Abgleich.";
      setBanner("err", `Cloud-Sync: ${errMsg}`);
      if (interactive) setModalFeedback("err", errMsg);
      return { ok: false, error: errMsg };
    }
  }

  function openCloudModal() {
    const settings = loadSettings();
    syncUIWithSettings(settings);
    setModalFeedback(null, "");
    els.cloudModalBackdrop.classList.remove("hidden");
  }

  function closeCloudModal() {
    els.cloudModalBackdrop.classList.add("hidden");
    setModalFeedback(null, "");
  }

  // Event-Listener
  els.btnOpenCloudModal.addEventListener("click", openCloudModal);
  els.btnCloseCloudModal.addEventListener("click", closeCloudModal);

  els.cloudModalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.cloudModalBackdrop) {
      closeCloudModal();
    }
  });

  // Klick auf den Pfeil neben dem Cloud-Ordner zieht direkt die aktuellste Datei aus dem Drive-Ordner
  els.btnCloudArrow.addEventListener("click", async () => {
    const res = await runLatestDriveSync({ interactive: false });
    if (!res.ok && res.reason === "missing_password") {
      openCloudModal();
      setModalFeedback("info", "Bitte Backup-Passwort eingeben und auf „Direkt aus Cloud-Ordner aktualisieren“ klicken.");
    }
  });

  els.btnAutoSyncNow.addEventListener("click", async () => {
    const res = await runLatestDriveSync({ interactive: false });
    if (!res.ok && res.reason === "missing_password") {
      openCloudModal();
      setModalFeedback("info", "Bitte Backup-Passwort eingeben, um den neuesten Drive-Stand zu laden.");
    }
  });

  els.btnDirectDriveSync.addEventListener("click", async () => {
    els.btnDirectDriveSync.disabled = true;
    try {
      const pw = (els.modalBackupPassword.value || "").trim() || (els.passwordInput.value || "").trim();
      if (pw) {
        sessionStorage.setItem(STORAGE_KEYS.sessionPassword, pw);
      }
      await runLatestDriveSync({ interactive: true, explicitPassword: pw });
    } finally {
      els.btnDirectDriveSync.disabled = false;
    }
  });

  els.btnImportManualFile.addEventListener("click", async () => {
    const file = els.manualFileInput.files && els.manualFileInput.files[0];
    if (!file) {
      setModalFeedback("err", "Bitte zuerst eine .mirella-Backup-Datei auswählen.");
      return;
    }

    const pw = (els.manualFilePassword.value || "").trim() || (els.modalBackupPassword.value || "").trim();
    els.btnImportManualFile.disabled = true;
    try {
      setModalFeedback("info", `Lese Datei „${file.name}“...`);
      const text = await file.text();
      const decoded = await decodeBackupPayload(text, pw);
      if (pw) {
        sessionStorage.setItem(STORAGE_KEYS.sessionPassword, pw);
      }
      await activateDecodedDataset(decoded, {
        fileName: file.name,
        updatedAt: file.lastModified ? new Date(file.lastModified).toISOString() : new Date().toISOString()
      });
      const okMsg = `Datei „${file.name}“ erfolgreich entschlüsselt und aktiviert.`;
      setModalFeedback("ok", okMsg);
      setBanner("ok", okMsg);
    } catch (err) {
      setModalFeedback("err", err && err.message ? err.message : "Datei konnte nicht importiert werden.");
    } finally {
      els.btnImportManualFile.disabled = false;
    }
  });

  els.loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = (els.usernameInput.value || "").trim();
    const pw = (els.passwordInput.value || "").trim();

    if (!user || !pw) {
      setBanner("err", "Bitte Benutzername und Passwort eingeben.");
      return;
    }

    sessionStorage.setItem(STORAGE_KEYS.sessionPassword, pw);

    const settings = loadSettings();
    if (settings.autoFetchOnStart && settings.endpointUrl) {
      await runLatestDriveSync({ interactive: false, explicitPassword: pw });
    }

    const active = renderActiveDataset();
    if (!active) {
      setBanner("err", "Kein entschlüsselter Datensatz vorhanden. Bitte zuerst Cloud-Sync oder Datei-Import ausführen.");
      return;
    }

    els.workspaceSection.classList.remove("hidden");
    setBanner("ok", `Angemeldet als ${user}. Aktiver Stand: ${active.fileName}.`);
  });

  els.btnLogout.addEventListener("click", () => {
    els.workspaceSection.classList.add("hidden");
    setBanner("info", "Abgemeldet.");
  });

  // Start-Initialisierung
  (async function init() {
    const settings = saveSettings(loadSettings());
    renderActiveDataset();

    const savedPw = (sessionStorage.getItem(STORAGE_KEYS.sessionPassword) || "").trim();
    if (settings.autoFetchOnStart && settings.endpointUrl && savedPw) {
      await runLatestDriveSync({ interactive: false, explicitPassword: savedPw });
    } else if (settings.autoFetchOnStart && settings.endpointUrl) {
      setBanner("info", "Bereit: Passwort eingeben oder Cloud-Button klicken, um automatisch den neuesten Drive-Stand zu laden.");
    } else {
      setBanner("info", "Bereit. Über den Cloud-Button lässt sich jederzeit die aktuellste Datei prüfen.");
    }
  })();
})();
