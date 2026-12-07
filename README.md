# Faculty Curriculum Management System

A personal learning-resource portal for **Rahul Babu**, Assistant Professor, Department of Computer Science and Engineering, **Viswajyothi College of Engineering and Technology (VJCET)**.

Students can browse notes, assignments, sample programs and question papers, organised as:

```
Academic Year → Branch → Semester → Subject → Module → Learning Materials
```

> This is an individual faculty resource portal. It is **not** the official VJCET website.

---

## Contents

1. [Technology](#1-technology)
2. [Folder structure](#2-folder-structure)
3. [Running the site locally](#3-running-the-site-locally)
4. [Changing faculty details](#4-changing-faculty-details)
5. [Replacing the photo and college logo](#5-replacing-the-photo-and-college-logo)
6. [How the academic content works](#6-how-the-academic-content-works)
7. [Adding learning materials](#7-adding-learning-materials)
8. [Adding a new subject](#8-adding-a-new-subject)
9. [Adding a new module](#9-adding-a-new-module)
10. [Adding a new semester, branch or academic year](#10-adding-a-new-semester-branch-or-academic-year)
11. [Removing or renaming materials](#11-removing-or-renaming-materials)
12. [File reference: academic-index.json, subject.json, materials.json](#12-file-reference)
13. [Supported file types](#13-supported-file-types)
14. [Publishing the site](#14-publishing-the-site)
15. [Troubleshooting](#15-troubleshooting)
16. [Privacy and safety rules](#16-privacy-and-safety-rules)

---

## 1. Technology

| Used | Not used |
|---|---|
| HTML5, CSS3, plain JavaScript | No React, Vue, Angular, Bootstrap or Tailwind |
| Local JSON files for content | No database, backend, login or external APIs |
| Any static web server | No build step, no `npm install` |

You can edit everything with a plain text editor (VS Code is recommended).

---

## 2. Folder structure

```
demo-vjcet/
│
├── index.html            Home page
├── subjects.html         Subject catalogue with Year / Branch / Semester filters
├── subject.html          One page for every subject (chosen by ?id=...)
├── archive.html          Subjects from previous academic years
├── profile.html          Faculty profile and contact
│
├── css/style.css         All styling
├── js/config.js          ★ Faculty details: edit this to personalise the site
├── js/app.js             Application logic (no need to edit)
│
├── assets/
│   ├── faculty-photo.jpg       ← add your photo here
│   ├── college-logo.png        ← add the official logo here
│   ├── placeholder-photo.svg   (shown until the photo is added)
│   ├── placeholder-logo.svg    (shown until the logo is added)
│   └── fonts/                  Archivo typeface (self-hosted, SIL Open Font License)
│
├── materials/
│   ├── academic-index.json     ★ Register every subject here
│   ├── 2026-2027/
│   │   └── CSE/
│   │       ├── S5/computer-networks/
│   │       └── S6/mobile-application-development/
│   └── 2025-2026/
│       └── CSE/
│           └── S7/web-programming/
│
└── README.md
```

### Inside every subject folder

```
computer-networks/
│
├── subject.json             Subject details and module names
├── materials.json           List of all files students can see
│
├── syllabus/
├── modules/
│   ├── module-01/
│   ├── module-02/
│   ├── module-03/
│   └── module-04/
├── assignments/
├── lab-materials/
├── sample-programs/
├── question-papers/
│   ├── internal-examinations/
│   └── previous-university-papers/
├── references/
└── additional-resources/
```

(Empty folders contain a hidden `.gitkeep` file so Git keeps them. You can ignore it.)

---

## 3. Running the site locally

> ⚠️ **Do not double-click `index.html`.** Browsers block JavaScript from reading JSON files opened straight from your disk (`file://...`), so no subjects will appear. The site must be served over **http://**.

Choose **one** of these:

**Option A: VS Code Live Server (easiest)**
1. Install the *Live Server* extension in VS Code.
2. Open the `demo-vjcet` folder in VS Code.
3. Right-click `index.html` → **Open with Live Server**.

**Option B: Python (already installed on most Linux/macOS machines)**
```bash
cd demo-vjcet
python3 -m http.server 8000
```
Then open <http://localhost:8000> in your browser.

---

## 4. Changing faculty details

Open **`js/config.js`**. Every personal detail is there: name, designation, department, qualifications, experience, biography, expertise, research interests, publications, achievements, email, phone, LinkedIn/Scholar links, the current academic year, the site title, the welcome message and the theme colours.

Rules:
- Keep the quotes and commas exactly as they are.
- **Optional fields:** set them to `""` (text) or `[]` (lists) and that section is hidden automatically.
- **Publications** use this format:
  ```js
  publications: [
    { title: "Paper title", venue: "Conference or Journal", year: "2027", url: "https://..." }
  ],
  ```
- **Achievements** are a list of sentences:
  ```js
  achievements: ["Best Teacher Award, 2027"],
  ```
- **`currentAcademicYear`** decides what counts as "current". Subjects from earlier years automatically move to the Academic Archive. Each new academic year, update only this value.

To set the site up for a different faculty member, edit `config.js` and replace the contents of `materials/`.

---

## 5. Replacing the photo and college logo

1. Save your photograph as **`assets/faculty-photo.jpg`** (a square photo of about 600×600 px works best).
2. Save the official college logo as **`assets/college-logo.png`**.
3. Refresh the browser.

Until those files exist, neutral placeholder images are shown. To use other file names, change `faculty.photo` and `college.logo` in `js/config.js`.

---

## 6. How the academic content works

Three kinds of JSON file drive the whole site:

| File | Purpose |
|---|---|
| `materials/academic-index.json` | The master list of **all subjects**. The Year, Branch and Semester filters are built from it. |
| `<subject>/subject.json` | The subject's description, scheme and **module names**. |
| `<subject>/materials.json` | The list of **files** students can view or download. |

**Important:** the website only shows files that are listed in `materials.json`. Copying a file into a folder is not enough on its own; it must also be registered. (Browsers cannot list folder contents on a static server, so this list is the source of truth.)

You never need to edit HTML, CSS or JavaScript to add content.

---

## 7. Adding learning materials

**Example:** add module 2 lecture notes for Computer Networks.

**Step 1. Copy the file into the right folder:**
```
materials/2026-2027/CSE/S5/computer-networks/modules/module-02/tcp-congestion-control.pdf
```

**Step 2. Register it in that subject's `materials.json`.** Add a new entry inside the `"materials": [ ... ]` list, with a comma between entries:
```json
{
  "title": "TCP Congestion Control — Lecture Notes",
  "category": "modules",
  "module": "module-02",
  "type": "Lecture Notes",
  "file": "modules/module-02/tcp-congestion-control.pdf",
  "description": "Slow start, congestion avoidance and fast recovery."
}
```

**Step 3. Refresh the browser.** It now appears under
*2026-2027 → CSE → Semester 5 → Computer Networks → Module 2*.

### Where things go

| Material | Folder | `category` | Example `type` |
|---|---|---|---|
| Syllabus | `syllabus/` | `syllabus` | `Syllabus` |
| Lecture notes | `modules/module-0N/` | `modules` | `Lecture Notes` |
| Slides | `modules/module-0N/` | `modules` | `Presentation` |
| Assignments | `assignments/` | `assignments` | `Assignment` |
| Lab manuals | `lab-materials/` | `lab-materials` | `Lab Manual` |
| Sample programs | `sample-programs/` | `sample-programs` | `Sample Program` |
| Internal exam papers | `question-papers/internal-examinations/` | `internal-examinations` | `Series Test 1` |
| University papers | `question-papers/previous-university-papers/` | `previous-university-papers` | `December 2026` |
| References | `references/` | `references` | `Reference` |
| Anything else | `additional-resources/` | `additional-resources` | `Video Links` |

Tips:
- Add `"module": "module-02"` to **any** material (an assignment or a program, for example) to show it under that module as well as in its own section.
- Materials whose `type` contains "Presentation" or "Slides" also appear in the **Presentations** section.
- You may invent new categories, e.g. `"category": "mini-projects"`. A new section appears automatically.
- File names may contain spaces, e.g. `"file": "assignments/assignment 02.pdf"`.

---

## 8. Adding a new subject

**Example:** Data Structures, CSE, Semester 3, 2026-2027.

**1. Create the folders** (copy an existing subject folder and empty it, or create them by hand):
```
materials/2026-2027/CSE/S3/data-structures/
├── subject.json
├── materials.json
├── syllabus/
├── modules/module-01/  … module-05/
├── assignments/
├── lab-materials/
├── sample-programs/
├── question-papers/internal-examinations/
├── question-papers/previous-university-papers/
├── references/
└── additional-resources/
```
Use lowercase letters and hyphens instead of spaces in the subject folder name.

**2. Create `subject.json`:**
```json
{
  "subjectName": "Data Structures",
  "subjectCode": "XXXXX",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S3",
  "scheme": "KTU 2024 Scheme",
  "description": "One or two sentences about the subject.",
  "modules": [
    { "id": "module-01", "name": "Module 1" },
    { "id": "module-02", "name": "Module 2" },
    { "id": "module-03", "name": "Module 3" },
    { "id": "module-04", "name": "Module 4" },
    { "id": "module-05", "name": "Module 5" }
  ]
}
```
Replace "Module 1" etc. with the real module titles when you have them.

**3. Create `materials.json`** (it can start empty):
```json
{
  "materials": []
}
```

**4. Register the subject in `materials/academic-index.json`.** Add an entry to the `"subjects"` list:
```json
{
  "id": "2026-2027-cse-s3-data-structures",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S3",
  "subjectName": "Data Structures",
  "subjectCode": "XXXXX",
  "path": "materials/2026-2027/CSE/S3/data-structures/"
}
```
- **`id`** must be unique and may contain only letters, numbers, `-`, `_` and `.`. The pattern `year-branch-semester-code` keeps it unique even when you teach the same subject again in another year or branch.
- **`path`** must start with `materials/` and point to the subject folder.

The subject's page address is `subject.html?id=<id>`, so students can bookmark and share it.

---

## 9. Adding a new module

1. Create the folder, e.g. `modules/module-05/`.
2. Add it to the `"modules"` list in `subject.json`:
   ```json
   { "id": "module-05", "name": "Advanced Topics" }
   ```
3. Add the module's files to `materials.json` with `"module": "module-05"`.

---

## 10. Adding a new semester, branch or academic year

Nothing special is needed. **Filters are generated automatically from `academic-index.json`.**

- **New semester:** create the semester folder (e.g. `materials/2026-2027/CSE/S7/`), add a subject inside it ([section 8](#8-adding-a-new-subject)) and register it.
- **New branch:** create the branch folder (e.g. `materials/2026-2027/ECE/S3/`), add a subject and register it with `"branch": "ECE"`.
- **New academic year:**
  1. Create `materials/2027-2028/`.
  2. Add the branch, semester and subject folders, each with its `subject.json` and `materials.json`.
  3. Register the subjects in `academic-index.json`.
  4. In `js/config.js`, set `currentAcademicYear: "2027-2028"`. The 2026-2027 subjects then move to the Academic Archive automatically.

Write academic years in the same format everywhere, e.g. `2026-2027`.

---

## 11. Removing or renaming materials

- **Remove:** delete the file **and** its entry in `materials.json`.
- **Replace with a newer version (same name):** overwrite the file. Nothing else changes.
- **Rename:** rename the file, then update its `"file"` value in `materials.json`.
- **Remove a subject:** delete its entry from `academic-index.json`. You can then delete or keep its folder.

---

## 12. File reference

### `materials/academic-index.json`
```json
{
  "subjects": [
    {
      "id": "unique-id",
      "academicYear": "2026-2027",
      "branch": "CSE",
      "semester": "S5",
      "subjectName": "Computer Networks",
      "subjectCode": "PCCST501",
      "path": "materials/2026-2027/CSE/S5/computer-networks/"
    }
  ]
}
```

### `subject.json`
| Field | Meaning |
|---|---|
| `subjectName`, `subjectCode` | Shown in the page title |
| `academicYear`, `branch`, `semester` | Shown in the breadcrumb and info panel |
| `scheme` | e.g. `KTU 2024 Scheme` |
| `description` | Short summary |
| `modules` | List of `{ "id": "module-01", "name": "…" }` |

### `materials.json`
| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Name shown to students |
| `file` | yes | Path **relative to the subject folder**, e.g. `modules/module-01/notes.pdf` |
| `category` | yes | Which section it appears in (see the table in section 7) |
| `module` | no | e.g. `module-01`: also show it inside that module |
| `type` | no | Small label, e.g. `Lecture Notes`, `Presentation` |
| `description` | no | One-line description |

For safety, `file` paths may not start with `/`, contain `..`, or be web addresses. Entries that break these rules are ignored.

---

## 13. Supported file types

| Type | Extensions | In-browser preview |
|---|---|---|
| PDF | `.pdf` | ✅ |
| Images | `.jpg .jpeg .png .webp` | ✅ |
| Text and Markdown | `.txt .md` | ✅ (Markdown is formatted) |
| Source code | `.py .c .cpp .java .js .sql .dart .php …` | ✅ shown as plain text, never executed |
| CSV | `.csv` | ✅ as text |
| Word / PowerPoint / Excel | `.doc .docx .ppt .pptx .xls .xlsx` | Open / Download |
| Archives | `.zip` | Download |

Tip: for the best student experience, export slides and documents as PDF as well.

---

## 14. Publishing the site

Upload the whole `demo-vjcet` folder (you can leave out `prompt/` and `.git/`) to any static host (GitHub Pages, Netlify, Cloudflare Pages, or the college web server). No build step or server configuration is needed. After adding materials, upload the changed files again.

---

## 15. Troubleshooting

| Problem | Fix |
|---|---|
| "This site must be opened through a web server" / nothing loads | You opened the file directly. Use Live Server or `python3 -m http.server` ([section 3](#3-running-the-site-locally)). |
| A subject is missing | Check its entry in `academic-index.json`: is the `path` correct, and is the `id` unique? |
| "Could not load …subject.json (HTTP 404)" | The `path` in `academic-index.json` doesn't match the folder name. Check spelling and capitals (`CSE` ≠ `cse` on most servers). |
| A file doesn't appear | It isn't registered in `materials.json`, or the JSON has a syntax error. |
| A file appears but Preview/Download fails | The `"file"` path doesn't match the real file name exactly (check capitals and extension). |
| Everything broke after editing a JSON file | Usually a missing or extra comma, or a missing quote. Paste the file into <https://jsonlint.com> to find the error. |
| Old content still shows | Hard-refresh with **Ctrl + Shift + R**. |
| Photo or logo not showing | Check the file name and location in `assets/`, and the paths in `js/config.js`. |

Open the browser's developer console (**F12 → Console**) to see warnings about skipped or invalid entries.

---

## 16. Privacy and safety rules

- Upload **only** material that may be shared publicly.
- Never upload student personal data, marks, confidential college documents, unreleased exam papers or answer keys.
- Never put passwords or API keys in any file.
- The included sample notes, assignments and programs are **demonstration materials** written for this portal. They are not official VJCET or KTU resources. Replace or delete them as needed.
