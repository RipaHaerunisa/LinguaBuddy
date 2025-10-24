// === Import dan setup bot ===
const TelegramBot = require('node-telegram-bot-api');
const token = '8432943773:AAF7tOS90kxM2r7nb-2yb4lx_vZ9ZKvDVk4'; // 👉 Ganti dengan token dari @BotFather
const bot = new TelegramBot(token, { polling: true });

// === Data dan state user ===
const userStates = new Map();

const Bahasa = {
  "Bahasa Inggris": 250000,
  "Bahasa Jepang": 300000,
  "Bahasa Korea": 280000,
};

const Jadwal = [
  "Senin & Rabu (10.00 - 11.00)",
  "Selasa & Kamis (13.00 - 14.00)",
  "Sabtu & Minggu (09.00 - 10.30)"
];

const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "📚 Pilih Bahasa", callback_data: "pilih_bahasa" }],
      [{ text: "🗓 Pilih Jadwal", callback_data: "pilih_jadwal" }],
      [{ text: "ℹ️ Tentang Kami", callback_data: "tentang" }],
    ],
  },
};

// === START COMMAND ===
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    `Halo *${msg.from.first_name || 'teman'}*! 👋  
Selamat datang di *Kursus Bahasa Online* 🎓  

Silakan pilih menu di bawah ini:`,
    { parse_mode: 'Markdown', ...mainMenu }
  );
});

// === CALLBACK HANDLER (untuk tombol inline) ===
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  if (data === 'pilih_bahasa') {
    let text = 'Pilih bahasa yang ingin kamu pelajari:\n\n';
    for (const [nama, harga] of Object.entries(Bahasa)) {
      text += `• *${nama}* — Rp${harga.toLocaleString('id-ID')}\n`;
    }
    text += '\nKetik nama bahasa yang kamu pilih ✏️';
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
    userStates.set(chatId, 'waiting_for_order');

  } else if (data === 'pilih_jadwal') {
    const jadwalButtons = Jadwal.map((j) => [{ text: j, callback_data: `jadwal_${j}` }]);
    await bot.sendMessage(chatId, 'Pilih jadwal kursus yang kamu inginkan 🗓:', {
      reply_markup: { inline_keyboard: jadwalButtons },
    });

  } else if (data.startsWith('jadwal_')) {
    const selected = data.replace('jadwal_', '');
    await bot.sendMessage(chatId, `
✅ Kamu memilih jadwal:
*${selected}*

Terima kasih! Kami akan segera mengonfirmasi jadwalmu. 📩
`, { parse_mode: 'Markdown', ...mainMenu });

  } else if (data === 'tentang') {
    await bot.sendMessage(chatId, `
📖 *Tentang Kami*  
Kami adalah platform kursus bahasa asing online dengan pengajar berpengalaman.  
Belajar di mana saja, kapan saja!

Hubungi admin: @adminKursus
`, { parse_mode: 'Markdown', ...mainMenu });
  }

  await bot.answerCallbackQuery(query.id);
});

// === HANDLE PESAN USER ===
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const state = userStates.get(chatId);

  if (state === 'waiting_for_order') {
    await handleOrder(msg);
  } else if (state === 'waiting_for_confirmation') {
    await handleConfirmation(msg);
  }
});

// === FUNGSI UNTUK HANDLE PILIHAN BAHASA ===
async function handleOrder(msg) {
  const chatId = msg.chat.id;
  const text = msg.text.trim();
  const found = Object.keys(Bahasa).find((b) => b.toLowerCase() === text.toLowerCase());

  if (found) {
    const harga = Bahasa[found];
    await bot.sendMessage(chatId, `
✅ Kamu memilih *${found}*  
💰 Biaya: Rp${harga.toLocaleString('id-ID')}

Ketik *ya* untuk lanjut atau *tidak* untuk batal.
`, { parse_mode: 'Markdown' });

    userStates.set(chatId, 'waiting_for_confirmation');
  } else {
    await bot.sendMessage(chatId, "Maaf, bahasa tidak ditemukan. Coba ketik ulang ya.", mainMenu);
  }
}

// === FUNGSI UNTUK HANDLE “YA / TIDAK” ===
async function handleConfirmation(msg) {
  const chatId = msg.chat.id;
  const text = msg.text.toLowerCase();

  if (text === 'ya') {
    await bot.sendMessage(chatId, `
Terima kasih! 🎉  
Admin kami akan segera menghubungi kamu untuk konfirmasi lebih lanjut.  
`, { parse_mode: 'Markdown', ...mainMenu });
    userStates.delete(chatId);
  } else if (text === 'tidak') {
    await bot.sendMessage(chatId, `
Baik, pesanan dibatalkan 😌  
Silakan pilih menu lain di bawah ini.
`, { parse_mode: 'Markdown', ...mainMenu });
    userStates.delete(chatId);
  } else {
    await bot.sendMessage(chatId, `
Ketik *ya* untuk lanjut atau *tidak* untuk batal.
`, { parse_mode: 'Markdown' });
  }
}
