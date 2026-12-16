#!/usr/bin/env node
/**
 * tools/notify-telegram.mjs
 * Pengirim notifikasi, tombol klik (Inline Keyboard), & preview visual (PNG/album Carousel)
 * gratis via Telegram Bot API untuk sistem cron & QC founder digimong.id (0 API token AI).
 *
 * Penggunaan:
 *   node tools/notify-telegram.mjs --title "QC #1 Siap" --message "Isi ringkasan..."
 *   node tools/notify-telegram.mjs --title "QC #2 Siap" --message "..." --buttons "approve_brief:Approve Brief|revisi:Minta Revisi"
 *   node tools/notify-telegram.mjs --message "QC #3 Siap" --dir content/.../assets --buttons "approve_schedule:Approve & Jadwalkan|revisi:Minta Revisi"
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnv(path.join(ROOT_DIR, ".env"));
loadEnv(path.join(ROOT_DIR, ".env.local"));

function parseArgs(argv) {
  const opts = {
    title: "",
    message: "",
    file: "",
    photo: "",
    dir: "",
    album: [],
    caption: "",
    buttons: "",
    parseMode: "",
    silent: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--title") opts.title = argv[++i] ?? "";
    else if (arg === "--message" || arg === "--text" || arg === "-m") opts.message = argv[++i] ?? "";
    else if (arg === "--file" || arg === "-f") opts.file = argv[++i] ?? "";
    else if (arg === "--photo" || arg === "-p") opts.photo = argv[++i] ?? "";
    else if (arg === "--dir" || arg === "-d") opts.dir = argv[++i] ?? "";
    else if (arg === "--caption" || arg === "-c") opts.caption = argv[++i] ?? "";
    else if (arg === "--buttons" || arg === "-b") opts.buttons = argv[++i] ?? "";
    else if (arg === "--parse-mode") opts.parseMode = argv[++i] ?? "";
    else if (arg === "--silent") opts.silent = true;
    else if (arg === "--album" || arg === "-a") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("-")) {
        opts.album.push(argv[++i]);
      }
    }
  }
  return opts;
}

/**
 * Format --buttons:
 *   "callback_data:Label 1|callback_data2:Label 2;row2_cb:Label 3"
 *   `|` memisahkan tombol dalam 1 baris, `;` membuat baris baru.
 */
function buildReplyMarkup(buttonsSpec) {
  if (!buttonsSpec || !buttonsSpec.trim()) return undefined;
  const rows = buttonsSpec
    .split(";")
    .map((rowStr) =>
      rowStr
        .split("|")
        .map((pair) => {
          const idx = pair.indexOf(":");
          if (idx === -1) return null;
          const data = pair.slice(0, idx).trim();
          const text = pair.slice(idx + 1).trim();
          if (!data || !text) return null;
          return { text, callback_data: data.slice(0, 64) };
        })
        .filter(Boolean)
    )
    .filter((r) => r.length > 0);
  if (rows.length === 0) return undefined;
  return { inline_keyboard: rows };
}

function truncate(str, max) {
  if (!str) return "";
  if (str.length <= max) return str;
  return str.slice(0, max - 20) + "\n...(dipotong)";
}

function mimeForFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  return "application/octet-stream";
}

function resolveFile(p) {
  return path.isAbsolute(p) ? p : path.resolve(ROOT_DIR, p);
}

async function tgCall(token, method, body, isMultipart = false) {
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const res = await fetch(url, {
    method: "POST",
    headers: isMultipart ? undefined : { "Content-Type": "application/json" },
    body: isMultipart ? body : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  if (!res.ok || !data.ok) {
    throw new Error(`Telegram ${method} gagal: ${data.description || res.statusText}`);
  }
  return data.result;
}

async function resolveChatId(token) {
  if (process.env.TELEGRAM_CHAT_ID && process.env.TELEGRAM_CHAT_ID.trim()) {
    return process.env.TELEGRAM_CHAT_ID.trim();
  }
  const url = `https://api.telegram.org/bot${token}/getUpdates?limit=10`;
  const res = await fetch(url);
  const data = await res.json().catch(() => ({ ok: false }));
  if (data.ok && Array.isArray(data.result)) {
    for (let i = data.result.length - 1; i >= 0; i--) {
      const msg = data.result[i]?.message || data.result[i]?.channel_post;
      if (msg?.chat?.id && msg.chat.type === "private") return String(msg.chat.id);
    }
  }
  throw new Error("TELEGRAM_CHAT_ID belum diset di .env.");
}

async function sendText(token, chatId, text, parseMode, silent, replyMarkup) {
  const payload = {
    chat_id: chatId,
    text: truncate(text, 4096),
    disable_notification: silent,
    disable_web_page_preview: true,
  };
  if (parseMode) payload.parse_mode = parseMode;
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return tgCall(token, "sendMessage", payload, false);
}

async function sendPhoto(token, chatId, photoPath, caption, parseMode, silent, replyMarkup) {
  const absPath = resolveFile(photoPath);
  if (!fs.existsSync(absPath)) throw new Error(`File foto tidak ditemukan: ${absPath}`);
  const buf = fs.readFileSync(absPath);
  const form = new FormData();
  form.append("chat_id", chatId);
  if (caption) form.append("caption", truncate(caption, 1024));
  if (parseMode) form.append("parse_mode", parseMode);
  if (silent) form.append("disable_notification", "true");
  if (replyMarkup) form.append("reply_markup", JSON.stringify(replyMarkup));
  form.append("photo", new Blob([buf], { type: mimeForFile(absPath) }), path.basename(absPath));
  return tgCall(token, "sendPhoto", form, true);
}

async function sendAlbum(token, chatId, filePaths, caption, parseMode, silent) {
  const limited = filePaths.slice(0, 10);
  if (limited.length === 1) {
    return sendPhoto(token, chatId, limited[0], caption, parseMode, silent, undefined);
  }
  const form = new FormData();
  form.append("chat_id", chatId);
  if (silent) form.append("disable_notification", "true");

  const media = [];
  limited.forEach((p, idx) => {
    const absPath = resolveFile(p);
    if (!fs.existsSync(absPath)) throw new Error(`File album tidak ditemukan: ${absPath}`);
    const attachKey = `file${idx}`;
    const buf = fs.readFileSync(absPath);
    form.append(attachKey, new Blob([buf], { type: mimeForFile(absPath) }), path.basename(absPath));
    const item = { type: "photo", media: `attach://${attachKey}` };
    if (idx === 0 && caption) {
      item.caption = truncate(caption, 1024);
      if (parseMode) item.parse_mode = parseMode;
    }
    media.push(item);
  });

  form.append("media", JSON.stringify(media));
  return tgCall(token, "sendMediaGroup", form, true);
}

async function main() {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  if (!token) {
    console.error("ERROR: TELEGRAM_BOT_TOKEN tidak ditemukan di .env");
    process.exit(1);
  }

  const opts = parseArgs(process.argv.slice(2));
  const chatId = await resolveChatId(token);
  const replyMarkup = buildReplyMarkup(opts.buttons);

  let bodyText = opts.message;
  if (opts.file) {
    const absTextFile = resolveFile(opts.file);
    bodyText = fs.readFileSync(absTextFile, "utf8").trim();
  }
  const fullText = [opts.title ? `[digimong.id] ${opts.title}` : "", bodyText]
    .filter(Boolean)
    .join("\n\n");

  const albumFiles = [...opts.album];
  if (opts.dir) {
    const absDir = resolveFile(opts.dir);
    if (!fs.existsSync(absDir)) throw new Error(`Folder tidak ditemukan: ${absDir}`);
    const found = fs
      .readdirSync(absDir)
      .filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !f.startsWith("tmp-"))
      .sort()
      .map((f) => path.join(absDir, f));
    albumFiles.push(...found);
  }

  if (albumFiles.length > 0) {
    const albumCaption = opts.caption || (fullText.length <= 1024 && !replyMarkup ? fullText : opts.title || "Preview Visual");
    await sendAlbum(token, chatId, albumFiles, albumCaption, opts.parseMode, opts.silent);
    if (replyMarkup || (fullText && fullText !== albumCaption)) {
      const followText = fullText && fullText !== albumCaption ? fullText : "Pilih tindakan untuk preview di atas:";
      await sendText(token, chatId, followText, opts.parseMode, opts.silent, replyMarkup);
    }
    console.log(`OK: Terkirim album (${Math.min(albumFiles.length, 10)} gambar) ke Telegram chat ${chatId}.`);
    return;
  }

  if (opts.photo) {
    const photoCaption = opts.caption || (fullText.length <= 1024 ? fullText : opts.title || "Preview Visual");
    await sendPhoto(token, chatId, opts.photo, photoCaption, opts.parseMode, opts.silent, fullText.length <= 1024 ? replyMarkup : undefined);
    if (fullText && fullText !== photoCaption) {
      await sendText(token, chatId, fullText, opts.parseMode, opts.silent, replyMarkup);
    }
    console.log(`OK: Terkirim foto (${path.basename(opts.photo)}) ke Telegram chat ${chatId}.`);
    return;
  }

  if (!fullText) {
    console.error("ERROR: Berikan minimal --message, --file, --photo, --dir, atau --album.");
    process.exit(1);
  }

  await sendText(token, chatId, fullText, opts.parseMode, opts.silent, replyMarkup);
  console.log(`OK: Terkirim pesan notifikasi ke Telegram chat ${chatId}.`);
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
