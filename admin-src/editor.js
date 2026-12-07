// Post editor of the Schemax admin (the same editor as the W2R admin: TipTap with a dark toolbar).
//
// Source file. `npm run build:editor` bundles it with TipTap into admin/assets/editor.js, the file the
// admin loads (the admin's Content-Security-Policy allows scripts from the site only, no CDN).
//
// It turns <textarea data-editor> into the editor. The textarea keeps the HTML that is sent with the
// form; admin/inc/html.php cleans that HTML again on the server before it is saved.
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import { TextStyle, Color } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import { Table, TableRow, TableHeader, TableCell } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import BubbleMenu from "@tiptap/extension-bubble-menu";

const TEXT_COLORS = ["#000000", "#dc2626", "#ea580c", "#d97706", "#059669", "#2563eb", "#7c3aed", "#db2777", "#ffffff"];
const MARK_COLORS = ["#fef08a", "#fdba74", "#86efac", "#a5f3fc", "#ddd6fe", "#fbcfe8", "#e2e8f0"];
const PICTURE_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif"; // every one is saved as WebP

const meta = (name) => document.querySelector(`meta[name="${name}"]`)?.content || "";
const ADMIN = meta("admin-url") || "./";
const CSRF = meta("csrf-token");

/** Line icons (Lucide-style, drawn here so nothing is loaded from another site). */
const ICONS = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H6V4h8a4 4 0 0 1 0 8"/>',
  italic: '<path d="M19 4h-9M14 20H5M15 4 9 20"/>',
  underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16"/>',
  strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6M4 12h16"/>',
  sup: '<path d="m4 19 8-8M12 19l-8-8M20 12h-4c0-1.5.44-2 1.5-2.5S20 8.33 20 7.3c0-1.2-1-1.8-2-1.8-.8 0-1.6.5-2 1.2"/>',
  sub: '<path d="m4 5 8 8M12 5l-8 8M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14.3c0-1.2-1-1.8-2-1.8-.8 0-1.6.5-2 1.2"/>',
  bullets: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  numbers: '<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  tasks: '<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
  rule: '<path d="M3 12h18"/><path d="M8 7h8M8 17h8" opacity=".35"/>',
  left: '<path d="M21 6H3M15 12H3M17 18H3"/>',
  center: '<path d="M21 6H3M17 12H7M19 18H5"/>',
  right: '<path d="M21 6H3M21 12H9M21 18H7"/>',
  justify: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  color: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  marker: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  unlink: '<path d="m18.84 12.25 1.72-1.71a5 5 0 0 0-7.07-7.07l-1.72 1.71M5.17 11.75l-1.71 1.71a5 5 0 0 0 7.07 7.07l1.71-1.71M8 2v3M2 8h3M16 22v-3M22 16h-3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M12 3v18"/>',
  clear: '<path d="M4 7V4h16v3M5 20h6M13 4 8 20M15 15l5 5M20 15l-5 5"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  rowAdd: '<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M12 18v4M10 20h4"/>',
  colAdd: '<rect x="3" y="3" width="12" height="18" rx="2"/><path d="M18 12h4M20 10v4"/>',
  rowDel: '<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M10 20h4"/>',
  colDel: '<rect x="3" y="3" width="12" height="18" rx="2"/><path d="M18 12h4"/>',
  tableDel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m9 9 6 6M15 9l-6 6"/>',
  alt: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
};
const svg = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;

function el(tag, attrs = {}, html = "") {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    node.setAttribute(k, v === true ? "" : v);
  }
  if (html) node.innerHTML = html;
  return node;
}

const textarea = document.querySelector("textarea[data-editor]");
if (textarea) mount(textarea);

function mount(ta) {
  const form = ta.form;
  const darkKey = "sx-editor-dark";
  let dark = localStorage.getItem(darkKey) !== "0";

  const wrapper = el("div", { class: "te-wrapper" });
  const toolbar = el("div", { class: "te-toolbar", role: "toolbar", "aria-label": "Formatting" });
  const shell = el("div", { class: "te-editor-shell" });
  const area = el("div");
  const status = el("div", { class: "te-status", "aria-live": "polite" });
  const bubble = el("div", { class: "te-bubble-menu" });
  shell.append(area);
  wrapper.append(toolbar, shell, status);
  ta.before(wrapper);
  ta.hidden = true;

  let dirty = false;
  const prefix = () => (document.querySelector("[data-slug]")?.value || "").trim();

  const editor = new Editor({
    element: area,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
        code: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } },
        undoRedo: { depth: 300 },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "Start writing here…" }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Superscript,
      Subscript,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      BubbleMenu.configure({
        element: bubble,
        shouldShow: ({ editor }) => editor.isActive("image"),
      }),
    ],
    content: ta.value,
    editorProps: {
      attributes: { class: "tiptap-area", "aria-label": "Post text", spellcheck: "true" },
      handlePaste(view, event) {
        const files = Array.from(event.clipboardData?.files || []).filter((f) => f.type.startsWith("image/"));
        if (files.length) {
          event.preventDefault();
          files.forEach((f) => upload(f));
          return true;
        }
        // "Copy image address" can copy the picture itself (data:image/…;base64,…): upload it like a picture file.
        const text = (event.clipboardData?.getData("text/plain") || "").trim();
        if (/^data:image\//i.test(text)) {
          event.preventDefault();
          const file = window.sxPictureFile?.(text, prefix() || "pasted-picture");
          if (file) upload(file);
          else say("error", "This picture could not be read. Save it on your PC and add it with the picture button.");
          return true;
        }
        // Pasted HTML keeps its headings, lists and links, but not the other site's colours.
        const html = event.clipboardData?.getData("text/html");
        if (!html) return false;
        const doc = new DOMParser().parseFromString(html, "text/html");
        doc.querySelectorAll("script,style,meta,link").forEach((n) => n.remove());
        // Pictures must be on this website (the blog refuses others): drop pictures of other sites.
        // A picture inside the pasted HTML itself (data:image/…;base64) is uploaded after the text.
        let outside = 0;
        const inline = [];
        doc.querySelectorAll("img").forEach((n) => {
          const src = n.getAttribute("src") || "";
          const file = /^data:image\//i.test(src) ? window.sxPictureFile?.(src, prefix() || "pasted-picture") : null;
          if (file) { inline.push(file); n.remove(); }
          else if (src.startsWith(location.origin + "/")) n.setAttribute("src", src.slice(location.origin.length));
          else if (!/^\/[A-Za-z0-9]/.test(src)) { n.remove(); outside++; }
        });
        if (outside) say("warn", `${outside} picture${outside > 1 ? "s" : ""} from another website left out: save ${outside > 1 ? "them" : "it"} and add ${outside > 1 ? "them" : "it"} with the picture button.`);
        doc.querySelectorAll("[style]").forEach((n) => {
          n.style.removeProperty("color");
          n.style.removeProperty("background");
          n.style.removeProperty("background-color");
          if (!n.getAttribute("style")?.trim()) n.removeAttribute("style");
        });
        event.preventDefault();
        editor.chain().focus().insertContent(doc.body.innerHTML || event.clipboardData.getData("text/plain")).run();
        inline.forEach((f) => upload(f));
        return true;
      },
      handleDrop(view, event, slice, moved) {
        const files = Array.from(event.dataTransfer?.files || []).filter((f) => f.type.startsWith("image/"));
        if (moved || !files.length) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY });
        if (pos) editor.commands.setTextSelection(pos.pos);
        files.forEach((f) => upload(f));
        return true;
      },
    },
    onUpdate: () => { dirty = true; sync(); },
    onSelectionUpdate: () => refresh(),
    onTransaction: () => refresh(),
  });

  /* ---------- toolbar ---------- */

  const buttons = [];
  let openPop = null;

  function group(extra = "") {
    const g = el("div", { class: `te-group ${extra}`.trim() });
    toolbar.append(g);
    return g;
  }
  function btn(g, { icon, text, title, run, active, enabled, cls = "" }) {
    const b = el("button", { type: "button", class: `te-btn ${cls}`.trim(), title, "aria-label": title }, icon ? svg(icon) : text);
    b.addEventListener("mousedown", (e) => e.preventDefault()); // keep the selection in the text
    b.addEventListener("click", () => run(b));
    g.append(b);
    buttons.push({ b, active, enabled });
    return b;
  }
  const chain = () => editor.chain().focus();

  let g = group();
  btn(g, { icon: "undo", title: "Undo (Ctrl+Z)", run: () => chain().undo().run(), enabled: () => editor.can().undo() });
  btn(g, { icon: "redo", title: "Redo (Ctrl+Y)", run: () => chain().redo().run(), enabled: () => editor.can().redo() });

  g = group();
  const select = el("select", { class: "te-select", title: "Text style", "aria-label": "Text style" },
    '<option value="0">Paragraph</option><option value="2">Heading 2</option><option value="3">Heading 3</option><option value="4">Heading 4</option>');
  select.addEventListener("change", () => {
    const level = Number(select.value);
    if (level === 0) chain().setParagraph().run();
    else chain().setHeading({ level }).run();
  });
  g.append(select);

  g = group();
  btn(g, { icon: "bold", title: "Bold (Ctrl+B)", run: () => chain().toggleBold().run(), active: () => editor.isActive("bold") });
  btn(g, { icon: "italic", title: "Italic (Ctrl+I)", run: () => chain().toggleItalic().run(), active: () => editor.isActive("italic") });
  btn(g, { icon: "underline", title: "Underline (Ctrl+U)", run: () => chain().toggleUnderline().run(), active: () => editor.isActive("underline") });
  btn(g, { icon: "strike", title: "Strike through", run: () => chain().toggleStrike().run(), active: () => editor.isActive("strike") });
  btn(g, { icon: "sup", title: "Superscript", run: () => chain().toggleSuperscript().run(), active: () => editor.isActive("superscript") });
  btn(g, { icon: "sub", title: "Subscript", run: () => chain().toggleSubscript().run(), active: () => editor.isActive("subscript") });

  g = group();
  btn(g, { icon: "bullets", title: "Bullet list", run: () => chain().toggleBulletList().run(), active: () => editor.isActive("bulletList") });
  btn(g, { icon: "numbers", title: "Numbered list", run: () => chain().toggleOrderedList().run(), active: () => editor.isActive("orderedList") });
  btn(g, { icon: "tasks", title: "Check list", run: () => chain().toggleTaskList().run(), active: () => editor.isActive("taskList") });

  g = group();
  btn(g, { icon: "quote", title: "Quote or tip box", run: () => chain().toggleBlockquote().run(), active: () => editor.isActive("blockquote") });
  btn(g, { icon: "rule", title: "Divider line", run: () => chain().setHorizontalRule().run() });

  g = group();
  for (const [a, label] of [["left", "Align left"], ["center", "Align centre"], ["right", "Align right"], ["justify", "Justify"]]) {
    btn(g, { icon: a, title: label, run: () => chain().setTextAlign(a).run(), active: () => editor.isActive({ textAlign: a }) });
  }

  g = group("te-pop-group");
  palette(g, "color", "Text colour", TEXT_COLORS, (c) => chain().setColor(c).run(), () => chain().unsetColor().run(), () => editor.getAttributes("textStyle").color);
  g = group("te-pop-group");
  palette(g, "marker", "Highlight", MARK_COLORS, (c) => chain().setHighlight({ color: c }).run(), () => chain().unsetHighlight().run(), () => editor.getAttributes("highlight").color, true);

  g = group();
  btn(g, { icon: "link", title: "Link (select the words first)", run: link, active: () => editor.isActive("link") });
  btn(g, { icon: "unlink", title: "Remove link", run: () => chain().extendMarkRange("link").unsetLink().run(), enabled: () => editor.isActive("link") });
  btn(g, { icon: "image", title: "Add pictures", run: pickPictures });
  btn(g, { icon: "table", title: "Insert a table", run: () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() });

  const tableGroup = group("te-table-tools");
  btn(tableGroup, { icon: "rowAdd", title: "Add a row below", run: () => chain().addRowAfter().run() });
  btn(tableGroup, { icon: "colAdd", title: "Add a column on the right", run: () => chain().addColumnAfter().run() });
  btn(tableGroup, { icon: "rowDel", title: "Delete this row", run: () => chain().deleteRow().run() });
  btn(tableGroup, { icon: "colDel", title: "Delete this column", run: () => chain().deleteColumn().run() });
  btn(tableGroup, { icon: "tableDel", title: "Delete the table", run: () => chain().deleteTable().run(), cls: "danger" });

  g = group();
  btn(g, { icon: "clear", title: "Clear formatting", run: () => chain().unsetAllMarks().clearNodes().run() });
  btn(g, { icon: "trash", title: "Delete the selected picture", run: deleteImage, active: () => editor.isActive("image"), enabled: () => editor.isActive("image") });

  g = group("te-right");
  const themeBtn = btn(g, { icon: dark ? "moon" : "sun", title: dark ? "Light editor" : "Dark editor", run: () => setDark(!dark) });

  function palette(g, icon, title, colors, apply, clear, current, isMark = false) {
    const trigger = btn(g, { icon, title, cls: "te-swatch-btn", run: () => toggle(), active: () => !!current() });
    const bar = el("span", { class: "te-swatch-bar" });
    trigger.append(bar);
    const pop = el("div", { class: "te-popover", role: "group", "aria-label": title, hidden: true });
    const box = el("div", { class: isMark ? "te-highlight-palette" : "te-color-palette" });
    for (const c of colors) {
      const s = el("button", { type: "button", class: isMark ? "te-highlight" : "te-color", title: c, "aria-label": `${title} ${c}` });
      s.style.background = c;
      s.addEventListener("mousedown", (e) => e.preventDefault());
      s.addEventListener("click", () => { apply(c); close(); });
      box.append(s);
    }
    const x = el("button", { type: "button", class: `${isMark ? "te-highlight" : "te-color"} clear`, title: `No ${title.toLowerCase()}` }, "✕");
    x.addEventListener("mousedown", (e) => e.preventDefault());
    x.addEventListener("click", () => { clear(); close(); });
    box.append(x);
    pop.append(box);
    g.append(pop);
    buttons.push({ b: trigger, active: () => !!current(), paint: () => { bar.style.background = current() || (isMark ? "#fef08a" : "currentColor"); } });
    function toggle() { if (openPop === pop) close(); else { closePops(); pop.hidden = false; openPop = pop; } }
    function close() { pop.hidden = true; if (openPop === pop) openPop = null; }
  }
  function closePops() { if (openPop) { openPop.hidden = true; openPop = null; } }
  document.addEventListener("click", (e) => { if (openPop && !e.target.closest(".te-pop-group")) closePops(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePops(); });

  /* ---------- picture bubble (shows on a selected picture) ---------- */

  const altBtn = el("button", { type: "button", class: "te-bubble-btn", title: "Describe the picture (alt text)" }, `${svg("alt")}<span>Alt text</span>`);
  const delBtn = el("button", { type: "button", class: "te-bubble-btn delete", title: "Delete the picture" }, `${svg("trash")}<span>Delete</span>`);
  altBtn.addEventListener("click", () => {
    const now = editor.getAttributes("image").alt || "";
    const alt = window.prompt("Describe the picture (for Google Images and screen readers):", now);
    if (alt !== null) chain().updateAttributes("image", { alt: alt.trim() }).run();
  });
  delBtn.addEventListener("click", deleteImage);
  bubble.append(altBtn, delBtn);

  /* ---------- actions ---------- */

  function link() {
    const prev = editor.getAttributes("link").href || "";
    if (editor.state.selection.empty && !prev) {
      say("warn", "Select the words that should become the link first.");
      return;
    }
    const url = window.prompt("Link address (https://… or /blog/…). Leave empty to remove the link:", prev || "https://");
    if (url === null) return;
    const v = url.trim();
    if (v === "" || v === "https://") { chain().extendMarkRange("link").unsetLink().run(); return; }
    if (!/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(v)) { say("error", "Use an address that starts with https://, / or #."); return; }
    chain().extendMarkRange("link").setLink({ href: v }).run();
  }

  function deleteImage() {
    if (editor.isActive("image")) chain().deleteSelection().run();
  }

  function pickPictures() {
    const input = el("input", { type: "file", accept: PICTURE_TYPES, multiple: true });
    input.addEventListener("change", () => Array.from(input.files || []).forEach((f) => upload(f)));
    input.click();
  }

  let uploading = 0;
  async function upload(file) {
    const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
    const data = new FormData();
    data.append("image", file);
    data.append("name", prefix() || alt);
    uploading++;
    sync();
    try {
      const res = await fetch(ADMIN + "upload.php", {
        method: "POST",
        body: data,
        credentials: "same-origin",
        headers: { "X-CSRF-Token": CSRF, Accept: "application/json" },
      });
      const json = await res.json().catch(() => ({ ok: false, error: "The upload failed." }));
      if (!json.ok) throw new Error(json.error || "The upload failed.");
      editor.chain().focus().setImage({ src: json.path, alt }).run();
    } catch (err) {
      say("error", `${file.name}: ${err.message || "The upload failed."}`);
    } finally {
      uploading--;
      sync();
    }
  }

  function setDark(on) {
    dark = on;
    localStorage.setItem(darkKey, on ? "1" : "0");
    wrapper.classList.toggle("te-dark", on);
    themeBtn.innerHTML = svg(on ? "moon" : "sun");
    themeBtn.title = on ? "Light editor" : "Dark editor";
    themeBtn.setAttribute("aria-label", themeBtn.title);
  }

  /* ---------- state ---------- */

  function refresh() {
    for (const { b, active, enabled, paint } of buttons) {
      if (active) b.classList.toggle("active", !!active());
      if (enabled) b.disabled = !enabled();
      if (paint) paint();
    }
    const level = editor.isActive("heading") ? editor.getAttributes("heading").level : 0;
    select.value = String(level || 0);
    tableGroup.hidden = !editor.isActive("table");
  }

  // A message in the admin's popup (admin.js); a plain browser alert if that is not loaded.
  function say(type, text) {
    if (window.sxNotice) window.sxNotice(type, text);
    else window.alert(text);
  }

  function sync() {
    ta.value = editor.isEmpty ? "" : editor.getHTML();
    const words = editor.getText().trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 200));
    status.textContent = `${words.toLocaleString()} words · about ${mins} min read${uploading ? ` · uploading ${uploading} picture${uploading > 1 ? "s" : ""}…` : ""}`;
    ta.dispatchEvent(new Event("editor-change", { bubbles: true }));
  }

  setDark(dark);
  refresh();
  sync();

  form.addEventListener("submit", (e) => {
    if (uploading) {
      e.preventDefault();
      say("warn", "Wait until the pictures have finished uploading.");
      return;
    }
    sync();
    dirty = false;
  });
  form.addEventListener("input", (e) => { if (!wrapper.contains(e.target)) dirty = true; });
  form.addEventListener("reset", () => {
    setTimeout(() => {
      editor.commands.setContent(ta.defaultValue || "", { emitUpdate: false });
      sync();
      dirty = false; // everything is back as it was loaded
    }, 0);
  });
  window.addEventListener("beforeunload", (e) => {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  window.sxEditor = editor; // for admin.js (SEO preview, clear form) and for testing
}
