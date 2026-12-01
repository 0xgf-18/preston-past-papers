/* ============================================================
   PROGRAM FOLDERS — the 6 tiles shown on the website.

   HOW TO GET A FOLDER LINK (2 minutes per folder, one time only):

     1. Open your Drive and create this structure (you already have it):
          Past Papers/
            ├─ BBA/
            ├─ BBA (IT)/
            ├─ BBA (E)/
            ├─ BBA (IT) Eve/
            ├─ BSCS/
            └─ BSCS (E)/
        Inside each program folder keep one sub-folder per subject,
        and inside it the paper PDFs, e.g.
          BSCS/Data Structures & Algorithms/2025 Fall Final.pdf

     2. Sharing (very important): right-click ONLY the top folder
        ("Past Papers") → Share → set
        "General access → Anyone with the link → Viewer".
        Permission flows down to every sub-folder automatically —
        you never touch sharing again.

     3. Right-click each program folder (BBA, BSCS, ...) → Share →
        Copy link. Each link looks like:
          https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp
        (this folder link is MORE reliable than single-file links:
         students can see every subject inside it)

     4. Paste each link below in place of
        PASTE-DRIVE-FOLDER-LINK-HERE
        then Commit changes. Done!

   AFTER THAT: adding new papers = just uploading PDFs to Drive.
   The website never needs to be updated again.
   ============================================================ */

window.FOLDERS = [
  { name: "BBA (IT) Eve",   url: "https://drive.google.com/drive/folders/1B3YYbk_-oHSKpo4ld_yKcZ8wSk4ZvgLt" },
  { name: "BBA (IT)",       url: "https://drive.google.com/drive/folders/1m7uXBxGdq3jZyFt_dZhhCY3vqDuGIOBg" },
  { name: "BBA (E)",        url: "https://drive.google.com/drive/folders/1CxDhR98LooMeu4yTZbignFlm6mQrqxqv" },
  { name: "BBA",            url: "https://drive.google.com/drive/folders/1Ru-PtX-nmT-6DYw41C6uPQKJa3ROR9_F" },
  { name: "BSCS",           url: "https://drive.google.com/drive/folders/1LgWKpXQMlCbDu6ndJR8MLtjjykb-x8-O" },
  { name: "BSCS (E)",       url: "https://drive.google.com/drive/folders/1U6ycI3yzrd71smep1PSHZu7i7syn_OjI" },
];

/* ------------------------------------------------------------
   Notes:
   • Keep folder names EXACTLY as on your Drive — they are what
     students see.
   • If "Link not added yet" shows on the website, that entry failed
     strict validation: HTTPS only, host drive.google.com, and the
     /drive/folders/<folder-id> format are required (security-utils.js).
   ------------------------------------------------------------ */
