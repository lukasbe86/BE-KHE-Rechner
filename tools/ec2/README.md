# EC2 Connect

PowerShell-Script für einfache AWS EC2 SSH-Verbindungen.

---

## Features

- Multi-Instance Menü
- Automatischer Instance-Start
- Dynamische IP-Aktualisierung
- SSH-Alias Unterstützung
- AWS CLI Check (bietet Installation an)

---

## Schnellstart

**1. Key-Datei kopieren:**
```bash
# .pem Datei nach ~/.ssh/ kopieren
cp dein-key.pem ~/.ssh/
```

**2. Script starten:**
```powershell
.\connect-ec2.ps1
# Oder Doppelklick auf start-ec2.bat
```

**3. Credentials eingeben** (beim ersten Start)

---

## Credentials

Beim ersten Start werden AWS Credentials interaktiv abgefragt.

**Portal:** https://techstarter-sandboxes.awsapps.com/start/#/?tab=accounts

---

## Verwendung

**Interaktives Menü:**
```powershell
.\connect-ec2.ps1
```

**Kommandozeile:**
```powershell
.\connect-ec2.ps1 -Action status              # Alle Instanzen
.\connect-ec2.ps1 -Action connect -Instance prod
.\connect-ec2.ps1 -Action stop -Instance prod
```

**Nach erstem Connect (SSH-Alias):**
```bash
ssh mein-server    # Direkter SSH (Instanz muss laufen)
```

---

## API auf EC2 verwalten

```bash
# Verbinden
ssh mein-server

# Code aktualisieren
cd ~/projekt
git pull
sudo systemctl restart lernkarten

# Status prüfen
sudo systemctl status lernkarten

# Logs anzeigen
sudo journalctl -u lernkarten -f
```

---

## Anforderungen

- PowerShell 5.1+
- AWS CLI
- SSH Client
