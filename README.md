<!-- ════════════════════════════════════════════════════════════════════════ -->
<!--  Allied School Challan Generator · Developed by Syed Muhammad Tayyab      -->
<!-- ════════════════════════════════════════════════════════════════════════ -->

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:14213d,55:1f3a68,100:fca311&height=200&section=header&text=Allied%20School%20Challan%20Generator&fontSize=40&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Developed%20by%20Syed%20Muhammad%20Tayyab&descSize=18&descAlignY=58" width="100%" alt="Allied School Challan Generator — Developed by Syed Muhammad Tayyab"/>

<img src="https://readme-typing-svg.demolab.com?font=Poppins&weight=600&size=22&pause=1000&color=FCA311&center=true&vCenter=true&width=720&lines=Generate+school+fee+challans+in+seconds;Import+from+Excel+or+CSV+%E2%80%94+or+type+them+in;Print+Parents+%26+School+copies+%7C+Save+as+PDF;100%25+offline+%C2%B7+no+server+%C2%B7+your+data+stays+with+you" alt="typing banner"/>

<br/>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![SheetJS](https://img.shields.io/badge/SheetJS-Excel%20%2F%20CSV-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white)
![jsPDF](https://img.shields.io/badge/jsPDF-PDF-D93025?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)

![No Backend](https://img.shields.io/badge/Backend-None-success?style=flat-square)
![Offline](https://img.shields.io/badge/Works-Offline-00b894?style=flat-square)
![PWA Ready](https://img.shields.io/badge/Static-Site-6c5ce7?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![Made in](https://img.shields.io/badge/Made%20in-Pakistan%20%F0%9F%87%B5%F0%9F%87%B0-01411C?style=flat-square)
![Maintained](https://img.shields.io/badge/Maintained-yes-brightgreen?style=flat-square)

<br/>

**[✨ Features](#-features) · [🖼️ Gallery](#️-gallery) · [🚀 Quick Start](#-quick-start) · [📥 Importing](#-importing-students) · [🧾 Layouts](#-copies--layouts) · [🧩 How It Works](#-how-it-works) · [🛠️ Tech](#️-tech-stack) · [🗺️ Roadmap](#️-roadmap) · [❓ FAQ](#-faq)**

</div>

---

<div align="center">

### 🎓 Turn a class list into print-ready fee challans — in under a minute.

</div>

**Allied School Challan Generator** is a lightweight, offline-first web app that produces monthly fee challans that match the official **Allied School (Rafiqabad Campus)** slip — *Parents Copy* and *School Copy* on one page, with a dotted cut line. Add students by importing an **Excel/CSV** file or typing them in, tick which copies to print, and export to **PDF** or send straight to the printer. No installation, no internet, no database — everything runs in the browser and saves itself locally.

> Built on the author's earlier **[FeeForge](https://github.com/Syed-Muhammad-Tayyab/FeeForge)** voucher tool, rebuilt around the Allied School challan.

---

<details>
<summary><b>📑 Table of Contents</b> (click to expand)</summary>

- [✨ Features](#-features)
- [🖼️ Gallery](#️-gallery)
- [🚀 Quick Start](#-quick-start)
- [📥 Importing Students](#-importing-students)
- [🧾 Copies & Layouts](#-copies--layouts)
- [🧩 How It Works](#-how-it-works)
- [🗂️ Project Structure](#️-project-structure)
- [🛠️ Tech Stack](#️-tech-stack)
- [🎨 Colour Palette](#-colour-palette)
- [🖥️ Desktop App (.exe)](#️-desktop-app-exe)
- [🗺️ Roadmap](#️-roadmap)
- [❓ FAQ](#-faq)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)
- [👤 Developer](#-developer)

</details>

---

## ✨ Features

| | Feature | What it does |
|:--:|:--|:--|
| 🧾 | **Exact challan layout** | School name + campus, address, contacts, *Monthly Fee (Month Year)*, AD date, Annual Fee Month, Name / Class / Challan#, full fee table, Stamp, Due Date, Late Fee Fine, and **Parents / School copies** with a dotted cut line. |
| 🔒 | **Locked school identity** | *Allied School*, *Rafiqabad Campus* and *Rafiqabad, Narang Mandi* are fixed — they can't be edited, removed or replaced, and survive refresh, reset and restore. |
| 📥 | **Import from any file** | `.csv` `.xlsx` `.xls` `.ods` `.tsv` `.txt` `.json` — or paste from Excel/WhatsApp. Columns auto-detect, with a mapping screen to fix anything. |
| ✍️ | **Manual entry** | Quick-add bar + inline editable table, per-student challan number, fee overrides and remarks. |
| 🏫 | **Class fee structure** | Set the monthly fee per class once; blank fee cells fall back to it automatically. |
| 🧮 | **Smart defaults** | Auto challan numbers, Annual Fee Month derived from the AD date, totals calculated live. |
| 🖨️ | **Copies & layouts** | Tick **Student / Parents / School / Bank** copy. *Option 1:* 1 student/page, up to 4 copies. *Option 2:* 2 students/page, 2 copies each. |
| 📄 | **Print & PDF** | Pixel-accurate A4 output using mm-based CSS; one-click PDF download. |
| 💾 | **Offline & private** | No server, no sign-up. Auto-saves in the browser; backup/restore as JSON; export the list to Excel. |
| 🖼️ | **Official logo** | Allied School crest shown in the header and on every challan copy. |

---

## 🖼️ Gallery

<div align="center">

### ⚙️ Setup — school, challan details, fee columns & copies
<img src="docs/setup-tab.png" width="90%" alt="Setup tab"/>

### 👨‍🎓 Students — import, edit, search
<img src="docs/students-tab.png" width="90%" alt="Students tab"/>

### 🧾 Challan — Parents Copy + School Copy
<img src="docs/challan-preview.png" width="78%" alt="Challan preview"/>

</div>

---

## 🚀 Quick Start

```bash
# 1. Clone
git clone https://github.com/Syed-Muhammad-Tayyab/Allied-School-Challan-Generator.git
cd Allied-School-Challan-Generator

# 2. Run — no build, no install
#    Just open index.html in Chrome or Edge.
```

> 💡 Everything (libraries + fonts) is bundled, so it works **fully offline** from a `file://` path or any static host.

<details>
<summary><b>Serve it locally (optional)</b></summary>

```bash
# Python
python -m http.server 8080
# or Node
npx serve .
# then open http://localhost:8080
```
</details>

---

## 📥 Importing Students

The importer recognises these headings (any order, case-insensitive):

| Challan field | Accepted headings |
|:--|:--|
| **Student name** | `Name`, `Student Name`, `Full Name` |
| **Class** | `Class`, `Grade` |
| **Challan #** | `Challan No`, `Voucher No`, `Invoice No` |
| **AD date** | `AD Date`, `Admission Date`, `DOA` |
| **Annual fee month** | `Annual Fee Month` |
| **Fee columns** | your headings + `Tuition`, `Transport/Van`, `Arrears/Balance`… |
| **Remarks** | `Remarks`, `Notes` |

Ready-made files live in [`samples/`](samples) — or click **Template .csv / .xlsx** inside the app.

```text
Student Name , Class , Challan No , AD Date    , Fee  , Fare , Books , Remarks
M. Hammad    , Nursery,           , 09-02-2026 , 3000 , 0    , 0     ,
Ayesha Bibi  , Prep   ,           , 15-03-2025 ,      , 500  , 0     , Books issued
```

---

## 🧾 Copies & Layouts

Every page is **A4**, split into four equal sections.

```mermaid
flowchart LR
    A[Student list] --> B{Layout?}
    B -->|Option 1| C[1 student / page<br/>up to 4 copies<br/>Student · Parents · School · Bank]
    B -->|Option 2| D[2 students / page<br/>2 copies each]
    C --> E[🖨️ Print / 📄 PDF]
    D --> E
```

| | Option 1 | Option 2 |
|:--|:--|:--|
| **Students per page** | 1 | 2 |
| **Copies** | up to 4 | 2 |
| **Best for** | full copy set per student | bulk printing |

---

## 🧩 How It Works

```mermaid
flowchart TD
    subgraph Input
      X1[Excel / CSV / TXT / JSON] --> P[SheetJS parser]
      X2[Paste / Manual entry] --> P
    end
    P --> M[Column mapping + validation]
    M --> S[(localStorage<br/>auto-save)]
    S --> R[Render engine<br/>mm-based CSS]
    R --> V[Live preview]
    V --> O1[🖨️ Print]
    V --> O2[📄 jsPDF + html2canvas]
    S --> O3[📊 Export list → Excel]
    S --> O4[💾 Backup → JSON]
```

<details>
<summary><b>Under the hood</b></summary>

- **No framework** — one `app.js` module (state → import → table → render → print/PDF).
- **Challan is pure HTML/CSS** sized in `mm`/`pt`, so screen, print and PDF match exactly.
- **Fonts bundled** (TeX Gyre Pagella, a Book-Antiqua-style face) for identical output on any PC.
- **Data model** persists to `localStorage`; nothing leaves the device.

</details>

---

## 🗂️ Project Structure

```text
Allied-School-Challan-Generator/
├── 📄 index.html              # App shell — 3 tabs + modals
├── 📂 css/
│   ├── challan.css            # The printed challan (mm/pt units)
│   └── app.css                # App UI + print rules
├── 📂 js/
│   └── app.js                 # State, import/mapping, table, render, print, PDF
├── 📂 lib/                     # SheetJS · jsPDF · html2canvas (bundled)
├── 📂 fonts/                   # TeX Gyre Pagella (GUST licence)
├── 📂 assets/
│   └── allied-school-logo.png # Official crest (header + challan)
├── 📂 samples/                 # Sample CSV / XLSX / TXT
├── 📂 docs/                    # Screenshots
└── 📄 README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|:--|:--|
| **Markup** | HTML5 (semantic, single-page) |
| **Styling** | CSS3 — mm/pt print units, CSS variables, `@media print`, `@page` |
| **Logic** | Vanilla JavaScript (ES2020, no framework) |
| **Spreadsheets** | [SheetJS / xlsx](https://sheetjs.com) |
| **PDF** | [jsPDF](https://github.com/parallax/jsPDF) + [html2canvas](https://html2canvas.hertzen.com) |
| **Fonts** | TeX Gyre Pagella (Book-Antiqua-style) |
| **Storage** | Browser `localStorage` |
| **Hosting** | Any static host · GitHub Pages ready |

---

## 🎨 Colour Palette

| Swatch | Name | Hex | Use |
|:--:|:--|:--|:--|
| ![#14213d](https://placehold.co/18x18/14213d/14213d.png) | Navy | `#14213D` | Header / primary |
| ![#1f3a68](https://placehold.co/18x18/1f3a68/1f3a68.png) | Navy 2 | `#1F3A68` | Gradient |
| ![#fca311](https://placehold.co/18x18/fca311/fca311.png) | Gold | `#FCA311` | Accent / brand |
| ![#1f6feb](https://placehold.co/18x18/1f6feb/1f6feb.png) | Blue | `#1F6FEB` | Primary action |
| ![#16a34a](https://placehold.co/18x18/16a34a/16a34a.png) | Green | `#16A34A` | Success / export |
| ![#eef1f6](https://placehold.co/18x18/eef1f6/eef1f6.png) | Mist | `#EEF1F6` | Background |

---

## 🖥️ Desktop App (.exe)

This static app can be wrapped as an offline Windows program with **Electron**:

```bash
npm i -D electron electron-builder
npx electron-builder --win       # → installer in dist/
```

A simple `main.js` loads `index.html` in a window; `electron-builder` produces an installer with a desktop shortcut and the crest as the icon. For a vector PDF inside the desktop build, use Electron's native `webContents.printToPDF`.

---

## 🗺️ Roadmap

- [x] Exact Allied School challan layout
- [x] Excel / CSV / TXT / JSON import with column mapping
- [x] Locked school identity (Rafiqabad Campus)
- [x] Copy checkboxes + two A4 layouts
- [x] Logo on header and challans
- [x] Print + PDF + Excel export + JSON backup
- [ ] Per-student fee history across months
- [ ] Bulk WhatsApp/email dispatch of challans
- [ ] Paid/unpaid tracking & receipts
- [ ] Multi-campus profiles

---

## ❓ FAQ

<details>
<summary><b>Does it need internet?</b></summary>
No. Everything is bundled; it runs fully offline from <code>index.html</code>.
</details>

<details>
<summary><b>Where is my data stored?</b></summary>
In your browser's <code>localStorage</code> — on your device only. Use <b>Backup</b> to move it to another PC.
</details>

<details>
<summary><b>Can I change the school or campus name?</b></summary>
No — the school name, campus and address are permanently locked. Contacts and all fee fields stay editable.
</details>

<details>
<summary><b>The PDF is large / slow for a big school.</b></summary>
Use <b>Print → Save as PDF</b> for the smallest, sharpest file. The in-app PDF button renders images and suits small batches.
</details>

<details>
<summary><b>Can I add a Bank Copy?</b></summary>
Yes — tick it in <b>Copies to print</b> and use <b>Option 1</b> (up to 4 copies per page).
</details>

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

```bash
# Fork → branch → commit → PR
git checkout -b feature/your-idea
git commit -m "feat: add your idea"
git push origin feature/your-idea
```

---

## 📜 License

Released under the **MIT License** — see [LICENSE](LICENSE).
Bundled font: **TeX Gyre Pagella** under the GUST Font License (see [`fonts/`](fonts)).

---

## 👤 Developer

<div align="center">

### Developed by **Syed Muhammad Tayyab**

[![GitHub](https://img.shields.io/badge/GitHub-Syed--Muhammad--Tayyab-14213d?style=for-the-badge&logo=github)](https://github.com/Syed-Muhammad-Tayyab)

*BSCS · Information Security · Full-Stack & Web Development*

<br/>

⭐ **If this project helped you, consider giving it a star!** ⭐

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:fca311,45:1f3a68,100:14213d&height=120&section=footer&text=Developed%20by%20Syed%20Muhammad%20Tayyab&fontSize=16&fontColor=ffffff&fontAlignY=78" width="100%" alt="footer"/>

</div>
