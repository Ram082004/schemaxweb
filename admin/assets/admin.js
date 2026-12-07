// Schemax admin helpers. Loaded as a file: the admin's Content-Security-Policy blocks inline scripts.
(function () {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const meta = (name) => ($(`meta[name="${name}"]`) || {}).content || "";
  const CSRF = meta("csrf-token");
  const ADMIN = meta("admin-url") || "./";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------- popups: messages (success, note, error) and "are you sure?" ---------- */

  const ICONS = {
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5.5"/>',
    warn: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    error: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    ask: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  };
  const TITLES = { ok: "Done", warn: "Please note", error: "Something went wrong" };
  const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  // One popup at a time: the others wait their turn.
  const queue = [];
  const showNext = () => {
    if (document.querySelector("dialog.notice[open]") || !queue.length) return;
    const d = queue.shift();
    if (!d.isConnected) document.body.appendChild(d);
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    const focus = d.querySelector("[autofocus]");
    if (focus) focus.focus();
  };
  const enqueue = (d) => {
    d.addEventListener("close", () => { if (d.dataset.temp) d.remove(); setTimeout(showNext, 60); });
    // A click on the dark area around the popup closes it (not for "are you sure?").
    d.addEventListener("click", (e) => { if (e.target === d && !d.classList.contains("confirm")) d.close("ok"); });
    queue.push(d);
    showNext();
  };
  const build = (type, message, title, extraHtml = "", iconName = type) => {
    const d = document.createElement("dialog");
    d.className = `notice ${type}`;
    d.dataset.temp = "1";
    d.setAttribute("role", type === "error" ? "alertdialog" : "dialog");
    d.setAttribute("aria-label", title);
    d.innerHTML = `<div class="notice-ico" aria-hidden="true">${icon(iconName)}</div><h2>${esc(title)}</h2>`
      + (message ? `<p>${esc(message)}</p>` : "") + extraHtml;
    return d;
  };

  // Messages the page was sent with (open in the page): shown again as modal popups.
  $$("dialog[data-notice]").forEach((d) => { d.removeAttribute("open"); enqueue(d); });

  /** A message popup from scripts (the post editor uses it): type ok, warn or error. */
  window.sxNotice = (type, message, title) => {
    const t = TITLES[type] ? type : "ok";
    const d = build(t, message, title || TITLES[t],
      `<form method="dialog" class="notice-foot"><button class="btn ${t === "error" ? "danger" : "primary"}" value="ok" autofocus>OK</button></form>`);
    enqueue(d);
  };

  /**
   * "Copy image address" on many pictures (search results, some sites) copies the picture itself:
   * data:image/jpeg;base64,… instead of an address. This turns it into a picture file, so it is uploaded,
   * checked and saved as WebP like any other upload. Returns null if it is not such a picture.
   */
  window.sxPictureFile = (text, name = "pasted-picture") => {
    const m = /^data:(image\/(?:jpe?g|png|webp|gif|bmp|avif));base64,([A-Za-z0-9+/=\s]+)$/i.exec(String(text).trim());
    if (!m) return null;
    try {
      const bin = atob(m[2].replace(/\s+/g, ""));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const type = m[1].toLowerCase().replace("jpg", "jpeg");
      return new File([bytes], `${name}.${type.split("/")[1].replace("jpeg", "jpg")}`, { type });
    } catch {
      return null; // broken base64
    }
  };

  /** "Are you sure?" popup; resolves true when the action button is pressed. */
  const ask = (message, action) => new Promise((resolve) => {
    const danger = /delete|remove|new key/i.test(`${message} ${action}`);
    const d = build("confirm", message, "Are you sure?",
      `<form method="dialog" class="notice-foot"><button class="btn cancel" value="no" autofocus>Cancel</button><button class="btn ${danger ? "danger" : "primary"}" value="yes">${esc(action)}</button></form>`,
      /delete/i.test(`${message} ${action}`) ? "ask" : "warn");
    d.classList.add(danger ? "error" : "warn");
    d.addEventListener("close", () => resolve(d.returnValue === "yes"));
    enqueue(d);
  });

  /* Forms or buttons marked data-confirm (delete, remove phone, new n8n key) ask first, in a popup. */
  document.addEventListener("submit", (e) => {
    const form = e.target;
    const question = (e.submitter && e.submitter.dataset.confirm) || form.dataset.confirm;
    if (!question) return;
    if (form.dataset.confirmed) { delete form.dataset.confirmed; return; }
    e.preventDefault();
    const submitter = e.submitter;
    const action = (submitter && (submitter.textContent.trim() || submitter.title)) || "Yes";
    ask(question, action).then((yes) => {
      if (!yes) return;
      form.dataset.confirmed = "1";
      if (form.requestSubmit) form.requestSubmit(submitter && submitter.form === form ? submitter : undefined); else form.submit();
    });
  });

  /* Copy buttons (n8n address, key and categories). */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy-text]");
    if (!btn) return;
    const text = btn.dataset.copyText;
    const done = () => {
      btn.classList.add("copied");
      const old = btn.getAttribute("title");
      btn.setAttribute("title", "Copied ✓");
      if (btn.classList.contains("btn")) { btn.dataset.was = btn.dataset.was || btn.innerHTML; btn.textContent = "Copied ✓"; }
      setTimeout(() => {
        btn.classList.remove("copied");
        if (old !== null) btn.setAttribute("title", old);
        if (btn.dataset.was) btn.innerHTML = btn.dataset.was;
      }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => window.sxNotice("error", "Copy did not work. Select the text and copy it by hand."));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch { /* the text stays visible to copy by hand */ }
      ta.remove();
    }
  });

  /* Drop-down boxes (n8n): close on a click outside or with Esc. */
  const menus = $$("details[data-menu]");
  if (menus.length) {
    document.addEventListener("click", (e) => menus.forEach((m) => { if (m.open && !m.contains(e.target) && !e.target.closest("dialog")) m.open = false; }));
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      menus.forEach((m) => { if (m.open && !document.querySelector("dialog.notice[open]")) { m.open = false; m.querySelector("summary").focus(); } });
    });
  }

  /* Preview: Cancel (or Esc) closes the preview tab; if the browser keeps it open, it goes back to the admin. */
  const cancel = $("[data-close-preview]");
  if (cancel) {
    const leave = (e) => {
      if (e) e.preventDefault();
      window.close();
      setTimeout(() => { if (!window.closed) location.href = cancel.href; }, 150);
    };
    cancel.addEventListener("click", leave);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) leave(e); });
  }

  /* Filter menus that apply as soon as they change (posts list). */
  $$("select[data-autosend]").forEach((sel) => sel.addEventListener("change", () => (sel.form.requestSubmit ? sel.form.requestSubmit() : sel.form.submit())));

  /* Forms marked data-busy="Checking…": the button shows it is working and the form is not sent twice. */
  const submitButton = (form) => form.querySelector('button[type="submit"], button:not([type])');
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (e.defaultPrevented || !form.hasAttribute("data-busy")) return;
    if (form.dataset.sent) { e.preventDefault(); return; }
    form.dataset.sent = "1";
    const btn = submitButton(form);
    if (!btn) return;
    btn.dataset.label = btn.textContent;
    btn.textContent = form.dataset.busy || "Working…";
    btn.disabled = true;
  });
  // Coming back with the browser's Back button shows the page as it was left: make the button usable again.
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    $$("form[data-sent]").forEach((form) => {
      delete form.dataset.sent;
      const btn = submitButton(form);
      if (btn && btn.dataset.label) { btn.textContent = btn.dataset.label; btn.disabled = false; }
    });
  });

  /* Every password box: a Show/Hide button and a Caps Lock note. */
  $$('input[type="password"]').forEach((input) => {
    const hadFocus = document.activeElement === input;
    const wrap = document.createElement("span");
    wrap.className = "pw";
    input.before(wrap);
    wrap.appendChild(input);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pw-toggle";
    btn.textContent = "Show";
    btn.setAttribute("aria-label", "Show password");
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
      btn.setAttribute("aria-pressed", String(show));
      input.focus();
    });
    wrap.appendChild(btn);

    const caps = document.createElement("span");
    caps.className = "caps-warn";
    caps.textContent = "Caps Lock is on";
    caps.hidden = true;
    wrap.after(caps);
    const capsCheck = (e) => { if (e.getModifierState) caps.hidden = !e.getModifierState("CapsLock"); };
    input.addEventListener("keydown", capsCheck);
    input.addEventListener("keyup", capsCheck);
    input.addEventListener("blur", () => { caps.hidden = true; });

    // Password managers only offer to save a box that is a password box when the form is sent.
    if (input.form) input.form.addEventListener("submit", () => { input.type = "password"; });
    if (hadFocus) input.focus();
  });

  /* The code box sends the form by itself once 6 digits are typed or pasted (backup codes need the button). */
  $$("[data-autosubmit]").forEach((input) => {
    input.addEventListener("input", () => {
      const form = input.form;
      if (!/^\d{6}$/.test(input.value.replace(/\s+/g, "")) || form.dataset.sent) return;
      if (form.requestSubmit) form.requestSubmit(); else form.submit();
    });
  });

  /* Time left to type the code after the password. */
  $$("[data-countdown]").forEach((el) => {
    const end = Date.now() + Number(el.dataset.countdown) * 1000;
    const tick = () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      if (left === 0) {
        clearInterval(timer);
        el.classList.add("late");
        el.innerHTML = `Time is up. <a href="${esc(ADMIN)}login.php">Sign in again</a>.`;
        return;
      }
      el.textContent = `Time left to type the code: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    };
    const timer = setInterval(tick, 1000);
    tick();
  });

  /* "52 / 60" counters under SEO fields. */
  $$("[data-count]").forEach((el) => {
    const max = Number(el.dataset.count);
    const out = document.createElement("span");
    out.className = "counter";
    out.setAttribute("aria-live", "polite");
    el.insertAdjacentElement("afterend", out);
    const update = () => {
      const n = el.value.length;
      out.textContent = `${n} / ${max}`;
      out.classList.toggle("over", n > max);
    };
    el.addEventListener("input", update);
    update();
  });

  /* Length guide under the post fields: data-len="min,max" counts characters, data-len-items="min,max" counts
     comma-separated items (tags, keywords). data-len-extra: characters added after it (the " | Schemax" of a
     Google title). data-len-empty: what happens when it is left empty (then it is not a problem). */
  $$("[data-len], [data-len-items]").forEach((el) => {
    const items = el.hasAttribute("data-len-items");
    const [min, max] = (el.dataset.len || el.dataset.lenItems).split(",").map(Number);
    const extra = Number(el.dataset.lenExtra || 0);
    const unit = items ? el.dataset.lenUnit || "items" : "characters";
    const out = document.createElement("span");
    out.setAttribute("aria-live", "polite");
    el.insertAdjacentElement("afterend", out);
    const update = () => {
      const v = el.value.trim();
      const n = items ? v.split(",").map((x) => x.trim()).filter(Boolean).length : v ? v.length + extra : 0;
      const empty = el.dataset.lenEmpty;
      const state = !n ? (empty ? "" : "warn") : n < min ? "warn" : n > max ? "bad" : "good";
      const word = !n ? (empty || "Empty") : n < min ? "Short" : n > max ? "Too long" : "Good";
      out.className = `len ${state}`;
      out.innerHTML = `<span><b>${n.toLocaleString()}</b> ${esc(unit)}${extra && n ? esc(el.dataset.lenExtraLabel || "") : ""} · <b>${esc(word)}</b></span>`
        + `<span class="len-aim">Aim for ${min}–${max}</span>`;
    };
    el.addEventListener("input", update);
    update();
  });

  /* Slug follows the title until it is typed by hand. */
  const slugify = (s) =>
    s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 200);
  const slug = $("[data-slug]");
  const title = $("[data-slug-source]");
  if (slug && title) {
    let auto = slug.hasAttribute("data-slug-auto");
    title.addEventListener("input", () => { if (auto) slug.value = slugify(title.value); });
    slug.addEventListener("input", () => { auto = slug.value === ""; });
    slug.addEventListener("change", () => { slug.value = slugify(slug.value); });
  }

  /* QR code for the authenticator app (drawn here, so the key never leaves this page). */
  const qrBoxes = $$("[data-otpauth]");
  if (qrBoxes.length) {
    const s = document.createElement("script");
    s.src = ADMIN + "assets/qrcode.js";
    s.onload = () =>
      qrBoxes.forEach((el) => {
        const qr = window.qrcode(0, "M");
        qr.addData(el.dataset.otpauth);
        qr.make();
        el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
      });
    document.head.appendChild(s);
  }

  /* Copy or download the backup codes. */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy],[data-download]");
    if (!btn) return;
    const list = $(btn.dataset.copy || btn.dataset.download);
    const text = $$("code", list).map((c) => c.textContent).join("\n");
    if (btn.dataset.copy) {
      navigator.clipboard.writeText(text).then(() => { btn.textContent = "Copied ✓"; });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([`Schemax Admin backup codes (each works once)\n\n${text}\n`], { type: "text/plain" }));
      a.download = btn.dataset.filename || "backup-codes.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  });

  /* Posts list: tick posts, then "Delete selected". */
  const bulk = $("form[data-bulk]");
  if (bulk) {
    const picks = $$("[data-pick]", bulk);
    const all = $("[data-pick-all]", bulk);
    const bar = $("[data-bulk-bar]", bulk);
    const count = $("[data-bulk-count]", bulk);
    const update = () => {
      const n = picks.filter((c) => c.checked).length;
      picks.forEach((c) => c.closest("[data-row]").classList.toggle("is-picked", c.checked));
      bar.hidden = n === 0;
      count.textContent = String(n);
      $("[data-bulk-delete]", bulk).dataset.confirm = `Delete ${n} selected post${n === 1 ? "" : "s"} for good? This cannot be undone.`;
      all.checked = n > 0 && n === picks.length;
      all.indeterminate = n > 0 && n < picks.length;
    };
    picks.forEach((c) => c.addEventListener("change", update));
    all.addEventListener("change", () => { picks.forEach((c) => { c.checked = all.checked; }); update(); });
    $("[data-bulk-clear]", bulk).addEventListener("click", () => { picks.forEach((c) => { c.checked = false; }); update(); });
    update();
  }

  /* Blog studio (post.php): cover picture, save button, SEO fields filled from the title, Google preview. */
  const studio = $("form[data-studio]");
  if (studio) blogStudio(studio);

  function blogStudio(form) {
    const field = (name) => form.elements.namedItem(name);

    // The save button says what will happen.
    const status = $("[data-status]", form);
    const save = $("[data-save]", form);
    const saveLabel = () => { $("span", save).textContent = status.value === "published" ? save.dataset.labelLive : save.dataset.labelDraft; };
    status.addEventListener("change", saveLabel);

    // Cover: Upload or URL, a thumbnail, and the ✕ that takes it off.
    const cover = $("[data-cover]", form);
    const fileIn = $("[data-cover-file]", cover);
    const urlIn = $("[data-cover-url]", cover);
    const thumb = $("[data-thumb]", cover);
    const img = $("[data-thumb-img]", cover);
    const dropped = $("[data-cover-removed]", cover);
    const dropText = $("[data-drop-text]", cover);
    // savedSrc: the cover stored in the database; startSrc / startMode / startText: as the page was loaded
    // (after a failed save the page can already show the cover removed or replaced).
    const savedSrc = dropped.dataset.savedSrc || "";
    const startSrc = img.getAttribute("src") || "";
    const startMode = field("cover_mode").value || "file";
    const startText = dropText.textContent;
    let blobUrl = "";
    const show = (src) => { if (src) img.src = src; else img.removeAttribute("src"); thumb.hidden = !src; };
    const setMode = (mode) => {
      cover.dataset.mode = mode;
      field("cover_mode").value = mode;
      $$("[data-set-mode]", cover).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setMode === mode)));
      $$("[data-pane]", cover).forEach((p) => { p.hidden = p.dataset.pane !== mode; });
      $$("[data-pane-hint]", cover).forEach((p) => { p.hidden = p.dataset.paneHint !== mode; });
    };
    $$("[data-set-mode]", cover).forEach((b) => b.addEventListener("click", () => setMode(b.dataset.setMode)));
    fileIn.addEventListener("change", () => {
      const file = fileIn.files[0];
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = file ? URL.createObjectURL(file) : "";
      if (file) { dropped.checked = false; urlIn.value = ""; dropText.textContent = file.name; }
      show(blobUrl || (dropped.checked ? "" : startSrc));
    });
    urlIn.addEventListener("input", () => {
      const v = urlIn.value.trim();
      // A pasted data:image/…;base64 picture becomes an upload (same checks, saved as WebP).
      if (/^data:/i.test(v)) {
        const file = window.sxPictureFile(v);
        urlIn.value = "";
        if (!file) {
          window.sxNotice("error", "This picture could not be read. Save it on your PC and choose Upload.");
          show(dropped.checked ? "" : startSrc);
          return;
        }
        const list = new DataTransfer();
        list.items.add(file);
        fileIn.files = list.files;
        setMode("file");
        fileIn.dispatchEvent(new Event("change"));
        dropText.textContent = "Pasted picture";
        return;
      }
      if (v) { dropped.checked = false; fileIn.value = ""; }
      show(v || (dropped.checked ? "" : startSrc));
    });
    $("[data-cover-remove]", cover).addEventListener("click", () => {
      fileIn.value = "";
      urlIn.value = "";
      dropped.checked = !!savedSrc;
      dropText.textContent = "Upload image";
      show("");
    });
    // Drag a picture onto the Upload box.
    const drop = $(".drop", cover);
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      if (!e.dataTransfer.files.length) return;
      fileIn.files = e.dataTransfer.files;
      fileIn.dispatchEvent(new Event("change"));
    });

    // New posts only: the SEO fields follow the title and subtitle until they are typed in by hand.
    const STOP = new Set("this that with from than used uses been have were into your their only more about what when which will how for and the are is a an of to in on".split(" "));
    const keywords = (t) => [...new Set(t.toLowerCase().replace(/[^a-z0-9ऀ-ॿ ]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)))].join(", ");
    const follow = (sourceName, pairs) => {
      const src = field(sourceName);
      let last = src.value;
      src.addEventListener("input", () => {
        for (const [target, make] of pairs) {
          const t = field(target);
          if (t.value === "" || t.value === make(last)) { t.value = make(src.value); t.dispatchEvent(new Event("input", { bubbles: true })); }
        }
        last = src.value;
      });
    };
    if (form.hasAttribute("data-autofill")) {
      follow("title", [["seo_title", (v) => v], ["seo_keywords", keywords]]);
      follow("subtitle", [["summary", (v) => v], ["seo_description", (v) => v]]);
    }

    // Google preview, with the rules of the blog page: "<Meta title or title> | Schemax".
    const serp = $("[data-serp]", form);
    const host = form.dataset.host;
    const suffix = form.dataset.titleSuffix || "";
    const clip = (t, n) => (t.length > n ? `${t.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : t);
    const bodyText = () => (window.sxEditor ? window.sxEditor.getText() : "").replace(/\s+/g, " ").trim();
    const preview = () => {
      const title = field("seo_title").value.trim() || field("title").value.trim();
      if (!title) { serp.hidden = true; return; }
      serp.hidden = false;
      const full = `${title}${suffix}`;
      const ownDesc = field("seo_description").value.trim();
      const desc = ownDesc || field("summary").value.trim() || clip(bodyText(), 155);
      const slug = field("slug").value.trim() || "…";
      $("[data-serp-url]", serp).textContent = `${host} › ${field("language").value === "hi" ? "hi › " : ""}blog › ${slug}`;
      $("[data-serp-title]", serp).textContent = clip(full, 62);
      $("[data-serp-desc]", serp).textContent = desc ? clip(desc, 160) : "Write an excerpt or a meta description: Google shows it under the title.";
      const tl = $("[data-serp-tlen]", serp);
      tl.textContent = `Title ${full.length} / 60`;
      tl.className = `badge ${full.length <= 60 ? "good" : "bad"}`;
      const dl = $("[data-serp-dlen]", serp);
      dl.textContent = `Description ${desc.length} / 160`;
      dl.className = `badge ${desc.length >= 50 && desc.length <= 160 ? "good" : "bad"}`;
      const notes = [];
      if (full.length > 60) notes.push("Google cuts titles longer than about 60 characters. Write a shorter Meta title; the post keeps its full title.");
      if (!ownDesc) notes.push(field("summary").value.trim() ? "No meta description, so the excerpt is used." : "No meta description or excerpt, so the start of the post is used.");
      else if (ownDesc.length < 50) notes.push("The meta description is short: write one or two full sentences (50–160 characters).");
      const ul = $("[data-serp-notes]", serp);
      ul.innerHTML = notes.map((n) => `<li>${esc(n)}</li>`).join("");
      ul.hidden = !notes.length;
    };
    form.addEventListener("input", preview);
    form.addEventListener("change", preview);
    form.addEventListener("editor-change", preview);

    // Length check of the whole post (under the editor): words, sections, paragraphs, sentences, pictures.
    const check = $("[data-len-check]", form);
    let checkTimer = 0;
    const lengthCheck = () => {
      if (!check || !window.sxEditor) return;
      const doc = new DOMParser().parseFromString(window.sxEditor.getHTML(), "text/html");
      const wordsOf = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
      const words = wordsOf(doc.body.textContent || "");
      const hindi = field("language").value === "hi";
      const h2 = doc.querySelectorAll("h2").length;
      const paras = $$("p", doc.body).map((p) => wordsOf(p.textContent || "")).filter(Boolean);
      const longParas = paras.filter((n) => n > 100).length;
      const sentences = $$("p, li", doc.body)
        .filter((el) => !el.querySelector("p"))
        .flatMap((el) => (el.textContent || "").split(/(?<=[.!?।])\s+/))
        .map(wordsOf).filter(Boolean);
      const avg = sentences.length ? Math.round(sentences.reduce((a, b) => a + b, 0) / sentences.length) : 0;
      const longSent = sentences.filter((n) => n > 30).length;
      const pics = doc.querySelectorAll("img").length;
      const per = h2 ? Math.round(words / h2) : 0;
      const rows = [
        ["Words", words.toLocaleString(), words >= 800 && words <= 2500 ? "good" : words < 300 || words > 4000 ? "bad" : "warn", "aim 800–2,500"],
        ["Reading time", `${Math.max(1, Math.round(words / (hindi ? 160 : 200)))} min`, words >= 800 ? "good" : "warn", "aim 4–12 min"],
        ["Sections (Heading 2)", String(h2), words < 400 || (h2 >= 3 && per <= 400) ? "good" : h2 === 0 ? "bad" : "warn", h2 ? `one every ${per.toLocaleString()} words · aim 150–400` : "one every 150–400 words"],
        ["Long paragraphs", String(longParas), longParas === 0 ? "good" : longParas > 2 ? "bad" : "warn", "over 100 words · aim 0 (2–4 sentences each)"],
        ["Average sentence", `${avg} words`, !avg || avg <= 20 ? "good" : avg <= 25 ? "warn" : "bad", "aim 12–20 words"],
        ["Long sentences", String(longSent), longSent === 0 ? "good" : longSent > 3 ? "bad" : "warn", "over 30 words · aim 0"],
        ["Pictures", String(pics), pics > 0 || words < 400 ? "good" : "warn", "aim 1 every 300–500 words"],
      ];
      $("[data-len-rows]", check).innerHTML = rows
        .map(([label, value, state, aim]) => `<li class="${state}"><span>${esc(label)}</span><b>${esc(value)}</b><small>${esc(aim)}</small></li>`)
        .join("");
      check.hidden = false;
    };
    const lengthSoon = () => { clearTimeout(checkTimer); checkTimer = setTimeout(lengthCheck, 250); };
    form.addEventListener("editor-change", lengthSoon);
    field("language").addEventListener("change", lengthSoon);
    window.addEventListener("load", lengthCheck);
    setTimeout(lengthCheck, 400);

    // "Clear form" / "Undo changes" puts everything back as it was loaded.
    form.addEventListener("reset", () => setTimeout(() => {
      // A hidden input's defaultValue follows its value, so the starting mode is kept in startMode.
      dropped.checked = dropped.defaultChecked;
      if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = ""; }
      setMode(startMode);
      show(startSrc);
      dropText.textContent = startText;
      saveLabel();
      $$("[data-count], [data-len], [data-len-items]", form).forEach((el) => el.dispatchEvent(new Event("input")));
      preview();
    }, 0));

    saveLabel();
    preview();
  }

  /* Phones: the menu is one row that scrolls sideways; bring the current page's link into view. */
  const here = $(".nav a[aria-current='page']");
  if (here && here.parentElement.scrollWidth > here.parentElement.clientWidth) {
    const nav = here.parentElement;
    nav.scrollLeft += here.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - here.offsetWidth) / 2;
  }

  /*
   * Side drawers (Admin users). A button with data-open="#id" opens that <dialog class="drawer">; its
   * data-fill (JSON) fills the form fields of the same names and the [data-fill-text] spots. data-close
   * closes it. A drawer marked data-autoopen (its form had a problem) opens by itself with what was typed.
   */
  const parseFill = (json) => { try { return JSON.parse(json || "{}"); } catch { return {}; } };
  const drawerOpen = (d, data) => {
    if (!d || d.open) return;
    const form = $("form", d);
    if (form) form.reset();
    Object.entries(data || {}).forEach(([key, value]) => {
      const field = form && form.elements.namedItem(key);
      if (field && "value" in field) field.value = value;
      $$(`[data-fill-text="${key}"]`, d).forEach((el) => { el.textContent = value; });
    });
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    const first = $("[autofocus], input:not([type=hidden])", $(".drawer-body", d) || d);
    if (first) first.focus();
  };
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open]");
    if (opener) {
      const d = $(opener.dataset.open);
      if (!d) return;
      e.preventDefault();
      $$(".drawer-error", d).forEach((el) => el.remove()); // the problems of an earlier try
      drawerOpen(d, parseFill(opener.dataset.fill));
      return;
    }
    const closer = e.target.closest("[data-close]");
    if (closer && closer.closest("dialog")) closer.closest("dialog").close();
  });
  // A click on the dark area beside a drawer closes it.
  $$("dialog.drawer").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
  const again = $("dialog.drawer[data-autoopen]");
  if (again) drawerOpen(again, parseFill(again.dataset.fill));
})();
