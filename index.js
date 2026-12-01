
const qrcode = require('qrcode-terminal');
const pino = require('pino');

async function iniciarBot() {
  const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason
  } = await import('@whiskeysockets/baileys');

  const { state, saveCreds } =
    await useMultiFileAuthState('./auth_info');

  const bot = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' })
  });

  bot.ev.on('creds.update', saveCreds);

  bot.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('Escaneie o QR Code:');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      console.log('Bot conectado ao WhatsApp!');
    }

    if (connection === 'close') {
      const motivo = lastDisconnect?.error?.output?.statusCode;

      if (motivo !== DisconnectReason.loggedOut) {
        iniciarBot();
      } else {
        console.log('Conexão encerrada. Faça login novamente.');
      }
    }
  });
}

iniciarBot().catch(console.error);
