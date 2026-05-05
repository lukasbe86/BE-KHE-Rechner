# M3-T2 — BE/KHE Rechner

Modulabschlussprojekt (Modul 3) — Frontend & Fullstack Kurs (Kurs 25-06)

## Über das Projekt

Ein **BE/KHE-Rechner** (Broteinheiten / Kohlenhydrateinheiten) für Menschen mit Diabetes oder kohlenhydratbewusstem Ernährungsmanagement.

- **BE (Broteinheit):** 1 BE = 12g Kohlenhydrate
- **KHE (Kohlenhydrateinheit):** 1 KHE = 10g Kohlenhydrate

## Tech-Stack

| Bereich    | Technologie         |
|------------|---------------------|
| Frontend   | React (JavaScript)  |
| Backend    | FastAPI (Python)    |
| Datenbank  | PostgreSQL          |
| Deployment | EC2 + Docker        |

## Team

| Rolle       | Name            | GitHub                                          |
|-------------|-----------------|--------------------------------------------------|
| Maintainer  | David Vaupel    | [@MCCMDave](https://github.com/MCCMDave)         |
| Developer   | Lukas Behlau    | [@lukasbe86](https://github.com/lukasbe86)       |
| Developer   | Miguel Gil Vera | [@Zencey](https://github.com/Zencey)             |

## Projektstruktur

```
├── frontend/          # React App
├── backend/           # FastAPI
├── tools/
│   ├── ec2/           # EC2 SSH Connector
│   └── hooks/         # Pre-Commit Hook (Issue-Automatisierung)
└── setup-hooks.bat    # Hook-Installation (Windows)
```

## Schnellstart

### Hook-Installation

Der Pre-Commit Hook erstellt automatisch GitHub Issues aus `ideen.txt` und `stories.txt`.

**Windows:** Doppelklick auf `setup-hooks.bat`

**Mac/Linux:**
```bash
bash tools/hooks/setup-hooks.sh
```

### EC2 Verbindung

```powershell
.\tools\ec2\connect-ec2.ps1
# Oder Doppelklick auf tools/ec2/start-ec2.bat
```
