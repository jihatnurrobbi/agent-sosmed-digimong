#!/usr/bin/env node
/**
 * tools/telegram-bridge.mjs
 * Level 2.5 Advance Telegram Control Center untuk digimong.id (0 API token AI!).
 *
 * Fitur:
 * 1. Strict Owner Lock: hanya memproses pesan dari TELEGRAM_CHAT_ID resmi di .env.
 * 2. Instant Local Commands (<1 detik, 0 token): /status, /queue, /ideas, /ping, /help.
 * 3. Auto-Save Foto Bukti Asli: kirim foto/screenshot ke bot -> otomatis tersimpan di brand/real-proof/ + dicatat ke INDEX.md.
 * 4. Inline Action Buttons: tangkap klik tombol (Approve / Revisi / Status) langsung dari HP.
 * 5. Full 2-Way AI Bridge ke T3 Code: simpan pesan terverifikasi ke tmp/telegram-inbox.json lalu trigger T3_WEBHOOK_URL (jika terisi di .env).
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const TMP_DIR = path.join(ROOT_DIR, "tmp");
const INBOX_PATH = path.join(TMP_DIR, "telegram-inbox.json");
const OFFSET_PATH = path.join(TMP_DIR, "telegram-offset.json");
const PID_PATH = path.join(TMP_DIR, "telegram-bridge.pid");
const LOG_PATH = path.join(TMP_DIR, "telegram-bridge.log");
const PROOF_DIR = path.join(ROOT_DIR, "brand", "real-proof");
const PROOF_INDEX = path.join(PROOF_DIR, "INDEX.md");

function loadEnvFiles() {
  for (const name of [".env", ".env.local"]) {
    const envPath = path.join(ROOT_DIR, name);
    if (!fs.existsSync(envPath)) continue;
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
      process.env[key] = val;
    }
  }
}

loadEnvFiles();

const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const OWNER_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").trim();

if (!TOKEN || !OWNER_CHAT_ID) {
  console.error("ERROR: TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID wajib ada di .env");
  process.exit(1);
}

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(PROOF_DIR, { recursive: true });

function logLine(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  try {
    fs.appendFileSync(LOG_PATH, line + "\n", "utf8");
  } catch {}
}

// Single-instance & self-healing watchdog guard:
// Default: jika instance lama masih hidup, keluar tenang (exit 0) agar watchdog tiap 15 menit tidak menimbulkan 409 Conflict.
// Gunakan flag --restart jika memang ingin mengganti instance lama secara paksa.
const FORCE_RESTART = process.argv.includes("--restart");

function isPidAlive(pid) {
  if (!pid || Number.isNaN(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

try {
  if (fs.existsSync(PID_PATH)) {
    const oldPid = Number(fs.readFileSync(PID_PATH, "utf8").trim());
    if (oldPid && oldPid !== process.pid && isPidAlive(oldPid)) {
      if (FORCE_RESTART) {
        try {
          process.kill(oldPid);
          logLine(`Menghentikan instance bridge lama (PID ${oldPid}) untuk restart.`);
        } catch {}
      } else {
        process.exit(0);
      }
    }
  }
  fs.writeFileSync(PID_PATH, String(process.pid), "utf8");
} catch {}

process.on("uncaughtException", (err) => {
  logLine(`[uncaughtException] ${err?.message || err}`);
});
process.on("unhandledRejection", (reason) => {
  logLine(`[unhandledRejection] ${reason?.message || reason}`);
});

function nowWibString() {
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const mi = String(wib.getUTCMinutes()).padStart(2, "0");
  return { iso: now.toISOString(), stamp: `${yyyy}-${mm}-${dd} ${hh}:${mi} WIB`, filePrefix: `${yyyy}-${mm}-${dd}-${hh}${mi}` };
}

function slugify(str) {
  return (str || "proof")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "proof";
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

async function tgCall(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  if (!res.ok || !data.ok) {
    throw new Error(`Telegram ${method} gagal: ${data.description || res.statusText}`);
  }
  return data.result;
}

async function reply(text, replyMarkup) {
  const body = {
    chat_id: OWNER_CHAT_ID,
    text: text.length > 4096 ? text.slice(0, 4070) + "\n...(dipotong)" : text,
    disable_web_page_preview: true,
  };
  if (replyMarkup) body.reply_markup = replyMarkup;
  return tgCall("sendMessage", body);
}

function buildStatusSummary() {
  const queue = readJsonSafe(path.join(ROOT_DIR, "calendar", "queue.json"), { items: [] });
  const cadence = readJsonSafe(path.join(ROOT_DIR, "calendar", "cadence.json"), {});
  const items = queue.items || [];
  const scheduled = items.filter((i) => i.status === "scheduled");
  const waitingQc = items.filter((i) => ["brief_review", "in_review"].includes(i.status));
  const drafts = items.filter((i) => i.status === "draft");

  loadEnvFiles();
  const webhookReady = Boolean((process.env.T3_WEBHOOK_URL || "").trim());

  const lines = [
    "[digimong.id] Status Sistem & Antrean",
    `Waktu: ${nowWibString().stamp}`,
    `Mode 2-Arah AI (Webhook T3): ${webhookReady ? "AKTIF" : "MENUNGGU T3_WEBHOOK_URL di .env"}`,
    `Fokus Konten: ${cadence.weeklyFrequency || 4}x/minggu Feed Single & Carousel (Reels: ${cadence.reelsPaused ? "PAUSE" : "AKTIF"})`,
    "",
    `Menunggu QC Founder (${waitingQc.length}):`,
    ...(waitingQc.length
      ? waitingQc.map((i) => `- [${i.status}] ${i.title}`)
      : ["- Tidak ada antrean menggantung (WIP bersih)"]),
    "",
    `Terjadwal di Metricool (${scheduled.length}):`,
    ...(scheduled.length
      ? scheduled.map((i) => `- ${i.scheduledAt || "-"} | ${i.title}`)
      : ["- Belum ada jadwal aktif"]),
    "",
    `Draft / Sampel tersimpan: ${drafts.length} item`,
  ];
  return lines.join("\n");
}

function buildQueueList() {
  const queue = readJsonSafe(path.join(ROOT_DIR, "calendar", "queue.json"), { items: [] });
  const items = queue.items || [];
  const groups = ["brief_review", "in_review", "approved", "scheduled", "published"];
  const lines = ["[digimong.id] Daftar Antrean Aktif"];
  let any = false;
  for (const st of groups) {
    const match = items.filter((i) => i.status === st);
    if (!match.length) continue;
    any = true;
    lines.push(`\nStatus: ${st.toUpperCase()} (${match.length})`);
    for (const item of match) {
      lines.push(`- ${item.title}${item.scheduledAt ? ` (${item.scheduledAt})` : ""}`);
    }
  }
  if (!any) lines.push("\nBelum ada item aktif selain sampel draft.");
  return lines.join("\n");
}

function buildIdeasPreview() {
  const memPath = path.join(ROOT_DIR, "memory", "CONTENT-MEMORY.md");
  if (!fs.existsSync(memPath)) return "File CONTENT-MEMORY.md tidak ditemukan.";
  const raw = fs.readFileSync(memPath, "utf8");
  const rows = raw
    .split(/\r?\n/)
    .filter((l) => l.startsWith("| `") && l.includes("| `idea`"))
    .filter((l) => !/Reels\s*\(/i.test(l) || /Carousel|Feed Single/i.test(l))
    .slice(-6);
  if (!rows.length) return "Belum ada ide Feed/Carousel di backlog.";
  const lines = ["[digimong.id] 6 Ide Feed/Carousel Terbaru di Backlog:"];
  rows.forEach((r, idx) => {
    const cols = r.split("|").map((c) => c.trim());
    lines.push(`${idx + 1}. ${cols[4] || cols[1]}\n   Format saran: ${cols[3] || "Feed/Carousel"}`);
  });
  lines.push("\nBalas angka/topik yang diinginkan untuk mulai menyusun brief.");
  return lines.join("\n");
}

function buildHelpText() {
  return [
    "[digimong.id] Telegram Control Center",
    "",
    "Perintah Instan (<1 detik, 0 token):",
    "/status  - Cek antrean QC, jadwal Metricool, & status bridge",
    "/queue   - Lihat daftar konten aktif per status",
    "/ideas   - Intip 6 ide Feed/Carousel terbaru di backlog",
    "/ping    - Cek apakah PC server & bridge hidup",
    "/help    - Tampilkan panduan ini",
    "",
    "Fitur Advance:",
    "- Kirim FOTO / SCREENSHOT + caption: otomatis tersimpan ke brand/real-proof/ untuk bahan konten asli.",
    "- Klik TOMBOL di pesan QC: langsung approve / minta revisi tanpa ngetik.",
    "- Chat BEBAS (mis. 'Pilih ide 1 Carousel M2' atau 'Approve, jadwalkan Jumat 12:00'): otomatis diteruskan ke Agent T3 Code di PC kamu.",
  ].join("\n");
}

async function saveProofPhoto(message) {
  const photos = message.photo || [];
  const largest = photos[photos.length - 1];
  if (!largest?.file_id) return;

  const fileInfo = await tgCall("getFile", { file_id: largest.file_id });
  const fileUrl = `https://api.telegram.org/file/bot${TOKEN}/${fileInfo.file_path}`;
  const res = await fetch(fileUrl);
  if (!res.ok) throw new Error(`Gagal unduh foto dari Telegram: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());

  const caption = (message.caption || "bukti-asli").trim();
  const ext = path.extname(fileInfo.file_path || ".jpg") || ".jpg";
  const ts = nowWibString();
  const filename = `${ts.filePrefix}-${slugify(caption)}${ext}`;
  const targetPath = path.join(PROOF_DIR, filename);
  fs.writeFileSync(targetPath, buf);

  if (!fs.existsSync(PROOF_INDEX)) {
    fs.writeFileSync(
      PROOF_INDEX,
      "# Real Proof Index (digimong.id)\n\n| Tanggal | File | Catatan Founder |\n| :--- | :--- | :--- |\n",
      "utf8"
    );
  }
  const safeCaption = caption.replace(/\|/g, "/").replace(/\r?\n/g, " ");
  fs.appendFileSync(PROOF_INDEX, `| ${ts.stamp} | \`${filename}\` | ${safeCaption} |\n`, "utf8");

  await reply(
    `[digimong.id] Foto bukti asli tersimpan!\nFile: brand/real-proof/${filename}\nCatatan: ${safeCaption}\n\nAgent bisa memakai aset asli ini untuk konten berikutnya.`
  );
}

async function enqueueAndTriggerWebhook(text, sourceType = "text") {
  loadEnvFiles();
  const webhookUrl = (process.env.T3_WEBHOOK_URL || "").trim();
  const webhookSecret = (process.env.T3_WEBHOOK_SECRET || "").trim();

  const inbox = readJsonSafe(INBOX_PATH, { items: [] });
  const entry = {
    id: `tg-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    receivedAt: nowWibString().stamp,
    receivedAtIso: new Date().toISOString(),
    sourceType,
    chatId: OWNER_CHAT_ID,
    text,
    status: "pending",
  };
  inbox.items = [...(inbox.items || []).slice(-29), entry];
  writeJsonSafe(INBOX_PATH, inbox);

  if (!webhookUrl) {
    await reply(
      `[digimong.id] Pesan dicatat di antrean lokal (${entry.id}), tapi T3_WEBHOOK_URL belum diisi di .env.\n\nAmbil Webhook URL dari T3 Code (Settings -> Scheduled Tasks -> Digimong: Telegram 2-Way Command Center), lalu simpan ke .env agar Agent T3 Code langsung memproses otomatis dari Telegram.`
    );
    return;
  }

  const payloadStr = JSON.stringify({
    event: "telegram_founder_command",
    id: entry.id,
    sourceType,
    receivedAt: entry.receivedAt,
  });

  const headers = { "Content-Type": "application/json" };
  if (webhookSecret) {
    const sig = crypto.createHmac("sha256", webhookSecret).update(payloadStr).digest("hex");
    headers["X-Digimong-Signature"] = `sha256=${sig}`;
  }

  try {
    const res = await fetch(webhookUrl, { method: "POST", headers, body: payloadStr });
    if (!res.ok) {
      const bodyTxt = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${bodyTxt.slice(0, 120)}`);
    }
    await reply(`[digimong.id] Diterima & sedang diproses Agent T3 Code...\nPerintah: "${text.slice(0, 160)}"`);
  } catch (err) {
    await reply(
      `[digimong.id] Pesan tersimpan (${entry.id}), tetapi gagal memicu Webhook T3 Code: ${err.message}\nCek apakah T3 Code & T3 Connect sedang aktif.`
    );
  }
}

const CALLBACK_MAP = {
  approve_brief: "Approve brief & caption (QC #2). Lanjut produksi visual 4:5 dan kirim preview PNG ke Telegram.",
  approve_schedule: "Approve visual final & caption (QC #3). Lanjut jadwalkan ke Metricool MCP sesuai slot dan jalankan self-improvement loop.",
  revisi: "Saya ingin minta revisi dulu sebelum lanjut. Tanyakan bagian mana yang ingin direvisi.",
  check_status: "__LOCAL_STATUS__",
};

async function handleUpdate(update) {
  // 1. Handle Inline Keyboard Button clicks
  if (update.callback_query) {
    const cq = update.callback_query;
    const chatId = String(cq.message?.chat?.id || cq.from?.id || "");
    if (chatId !== OWNER_CHAT_ID) return;

    const data = (cq.data || "").trim();
    await tgCall("answerCallbackQuery", { callback_query_id: cq.id, text: "Diproses..." }).catch(() => {});

    const mapped = CALLBACK_MAP[data] || `Aksi tombol Telegram: ${data}`;
    if (mapped === "__LOCAL_STATUS__") {
      await reply(buildStatusSummary());
      return;
    }
    await enqueueAndTriggerWebhook(mapped, "button");
    return;
  }

  // 2. Handle Regular Messages
  const msg = update.message;
  if (!msg || !msg.chat) return;
  if (String(msg.chat.id) !== OWNER_CHAT_ID) {
    console.log(`[SECURITY] Abaikan pesan dari chat asing: ${msg.chat.id}`);
    return;
  }

  // 2a. Photo upload -> Auto-save to brand/real-proof/
  if (Array.isArray(msg.photo) && msg.photo.length > 0) {
    await saveProofPhoto(msg);
    return;
  }

  const text = (msg.text || "").trim();
  if (!text) return;

  // 2b. Instant Local Slash Commands
  const cmd = text.split(/\s+/)[0].toLowerCase().replace(/@.*$/, "");
  if (cmd === "/start" || cmd === "/help") {
    await reply(buildHelpText(), {
      inline_keyboard: [[{ text: "Cek Status", callback_data: "check_status" }]],
    });
    return;
  }
  if (cmd === "/ping") {
    loadEnvFiles();
    const wh = Boolean((process.env.T3_WEBHOOK_URL || "").trim());
    await reply(`[digimong.id] PONG! PC Server & Telegram Bridge aktif.\nWaktu: ${nowWibString().stamp}\nWebhook T3: ${wh ? "Tersambung" : "Belum diisi"}`);
    return;
  }
  if (cmd === "/status") {
    await reply(buildStatusSummary());
    return;
  }
  if (cmd === "/queue") {
    await reply(buildQueueList());
    return;
  }
  if (cmd === "/ideas") {
    await reply(buildIdeasPreview());
    return;
  }

  // 2c. Natural Chat / Founder Instructions -> T3 Code Agent via Webhook
  await enqueueAndTriggerWebhook(text, "text");
}

async function pollLoop() {
  const saved = readJsonSafe(OFFSET_PATH, { offset: 0 });
  let offset = Number(saved.offset || 0);

  // Sync bot command menu in Telegram UI
  await tgCall("setMyCommands", {
    commands: [
      { command: "status", description: "Cek antrean QC, jadwal Metricool & bridge" },
      { command: "queue", description: "Lihat daftar konten aktif per status" },
      { command: "ideas", description: "Intip 6 ide Feed/Carousel terbaru" },
      { command: "ping", description: "Cek PC server & bridge aktif" },
      { command: "help", description: "Panduan perintah & fitur" },
    ],
  }).catch(() => {});

  logLine(`[digimong-tg-bridge] Aktif (PID ${process.pid})! Mendengarkan chat pribadi ${OWNER_CHAT_ID}...`);

  while (true) {
    try {
      const url = `https://api.telegram.org/bot${TOKEN}/getUpdates?timeout=25&offset=${offset}&allowed_updates=${encodeURIComponent(JSON.stringify(["message", "callback_query"]))}`;
      const res = await fetch(url);
      const data = await res.json().catch(() => ({ ok: false }));
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = Math.max(offset, update.update_id + 1);
          writeJsonSafe(OFFSET_PATH, { offset });
          try {
            await handleUpdate(update);
          } catch (innerErr) {
            logLine(`[handleUpdate error] ${innerErr.message}`);
          }
        }
      }
    } catch (err) {
      logLine(`[poll error] ${err.message}`);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}

pollLoop();
