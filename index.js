const http = require('http');
http.createServer((req,res)=>{res.end('CARTER-MD is running')}).listen(process.env.PORT || 3000);const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const P = require('pino');
const PREFIX = '.';
const BOT_NUMBER = '254701547767';

const CMDS = {
general: ['menu','ping','alive','info','owner','help','about','rules','speed','uptime','profile','id','time','date','weather','quote','fact','bible','quran','prayer'],
fun: ['joke','meme','roast','compliment','pickup','truth','dare','8ball','coin','dice','rps','love','ship'],
media: ['play','song','video','image','sticker','toimg','tomp3','tovideo','audio','wallpaper','anime','manga','movie'],
tools: ['calc','translate','dictionary','google','wikipedia','qr','shorten','screenshot','password','currency','bmi','age'],
games: ['quiz','riddle','trivia','guess','word','mathquiz','hangman','tictactoe','puzzle','casino','slots'],
owner: ['broadcast','ban','unban','block','unblock','promote','demote','kick','add','mute','unmute','mode','public','private'],
ai: ['ai','chatgpt','ask','imagine','draw','story','poem','essay','code','debug','idea','advice','motivate','horoscope'],
download: ['ytmp3','ytmp4','tiktok','instagram','facebook','twitter','spotify','apk','app'],
group: ['tagall','hidetag','link','revoke','info2','members','admins','welcome','goodbye','antilink','setname','setdesc']
};

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, logger: P({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: ['CARTER-MD', 'Chrome', '1.0'] });
  sock.ev.on('creds.update', saveCreds);
  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 3000));
    const code = await sock.requestPairingCode(BOT_NUMBER);
    console.log('=== CARTER-MD PAIRING CODE: ' + code + ' ===');
    console.log('Go to WhatsApp > Linked Devices > Link with phone number > Enter this code');
  }
  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'open') console.log('CARTER-MD connected!');
    if (u.connection === 'close' && u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start();
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message) return;
    const from = msg.key.remoteJid;
    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    if (!body.startsWith(PREFIX)) return;
    const cmd = body.slice(1).trim().split(' ')[0].toLowerCase();
    const reply = (t) => sock.sendMessage(from, { text: t });
    const all = Object.values(CMDS).flat();
    if (cmd === 'menu') {
      let m = `╭───〔 *CARTER-MD* 〕───\n│ 👑 Owner: 254701547767\n│ ⚙️ Prefix: .\n│ 📦 Commands: ${all.length}\n│ ✅ Status: Online\n╰────────────────\n`;
      for (const [cat, list] of Object.entries(CMDS)) m += `\n╭───〔 ${cat.toUpperCase()} 〕───\n` + list.map(c => `│ .${c}`).join('\n') + `\n╰────────────────`;
      return reply(m + `\n\n*© CARTER-MD 2026*`);
    }
    if (cmd === 'ping') return reply('Pong! ⚡ CARTER-MD is fast!');
    if (cmd === 'alive') return reply('CARTER-MD is alive! 🔥');
    if (cmd === 'owner') return reply('CARTER-MD Owner is 254701547767 👑');
    if (cmd === 'joke') return reply('Why did the phone go to the doctor? Because it had a virus! 😂');
    if (all.includes(cmd)) return reply(`✅ *CARTER-MD* - Command *${PREFIX}${cmd}* received!`);
  });
}
start();
