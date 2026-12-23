<img src="web/icon.svg" width="72" alt="ALTHIVO logo">

# ALTHIVO

AI teammates that live on your own computer. Give each one a face, a name and a job, and talk to them by text or voice. They run on ALTHIVO Edge, a model that is free, private and works without internet.

![Alto, an ALTHIVO teammate, ready for a new chat](docs/home.jpg)

## Before you download

- **ALTHIVO is for learning about AI.** Do not use it for anything illegal, dangerous or harmful.
- **AI makes mistakes.** Check anything important. Nothing in ALTHIVO is financial, medical or legal advice.
- **It makes your computer work hard.** It downloads 5 to 15 GB of models, and your Mac can become warm and use a lot of battery.
- **It comes without any warranty,** and you use it at your own risk. You agree to the full terms when it opens.
- **You need an access code or an account** to open it. One code works on one device at a time.

## Try it in your browser

Open **[yahya-ahmed102.github.io/althivo](https://yahya-ahmed102.github.io/althivo/)** to look around, use your account and read live charts. The AI models run in the Mac app.

## Install on a Mac

Open Terminal, paste this line and press Return:

```bash
curl -fsSL https://raw.githubusercontent.com/yahya-ahmed102/althivo/main/install.sh | bash
```

ALTHIVO opens by itself, asks for a name and a birthday, and downloads its models. Run the same line again to update. Your chats stay.

You need macOS 14 or newer and about 9 GB of free space. ALTHIVO looks at your computer and picks the size of its model:

| Memory | ALTHIVO Edge 0.5 |
| --- | --- |
| 8 GB | Standard |
| 16 GB | Strong |
| 32 GB | Expert |
| 48 GB and more | Master |

## What it does

- **Teammates.** Ten characters, any color, six of them at a time. Each has its own name, job, memory, voice and browser. Pin them, duplicate them, put them in a group chat and call one with @.
- **Efforts.** Eco, Medium, Comfort and High, for each teammate. Switch on Constant and a teammate keeps improving its work until you press Stop.
- **Jarvis (beta).** Talk to it, interrupt it, give it files. For big questions it sends a crew of small helpers: each has one task and its own browser. They collect data, draw charts, check each other and write a report.
- **Auto work.** Give several teammates a goal and watch them work, each with its own pointer in its own browser.
- **Teams.** Give a pack of teammates a manager who tracks their work and writes honest reports.
- **Projects and folders.** Chats, instructions and memory that belong together. Teammates can sort and write files in a folder you choose, and ask before they replace, move or delete anything.
- **Voice.** Dictate a message or have a conversation, in English and Arabic.
- **Explore.** Search open models, see which ones run well on your computer (green, yellow or red), and download them.
- **ALTHIVO Trade.** Charts for crypto, stocks, currencies and more, with levels, volume and patterns drawn on them. Auto trade uses practice money only.
- **Server mode.** Let one computer run the AI for your phone and your other devices at home.
- **Six themes**, each in light and dark, in English and Arabic.

| | |
| --- | --- |
| ![Jarvis with its crew, charts and a report](docs/jarvis.jpg) | ![A chart in ALTHIVO Trade](docs/trade.jpg) |
| ![Alto's brain, made of stars](docs/brain.jpg) | ![ALTHIVO in light mode](docs/light.jpg) |

## Your data

Chats, projects, memories, keys and voice recordings stay in `~/Library/Application Support/Althivo` on your Mac. Recordings are deleted as soon as they are turned into text.

The ALTHIVO database, hosted by Supabase in Frankfurt, keeps only what the service needs: your email and first name, your age group, your access codes and devices, how much you use each model, and messages you send to support. Your birthday never leaves your computer.

Two things send more, and both are your choice: a chat goes to Claude, ChatGPT, Gemini or another provider when you connect that account, and new chats are shared to train later versions of ALTHIVO if an adult switches on **Help improve ALTHIVO**. That switch starts off.

To remove ALTHIVO, delete your account in Settings, move the app to the Trash and delete that folder.

## Accounts

- **Claude** works through the Claude Code program and **ChatGPT** through the Codex program. You sign in on their own pages, and those programs keep your sign-in. ALTHIVO never sees it.
- **Gemini** needs a key from Google AI Studio, which is free to start.
- Other API keys are under **Settings › Developer**.

## For developers

You need Node.js 22 or newer.

```bash
npm install
npm start          # opens the desktop window
npm run web        # the same app at http://127.0.0.1:4848
npm test           # checks the server, the safety rules, the installer and the translations
npm run preview    # writes dist/preview.html, a single page without models
npm run site       # writes dist/site, the website
```

Outside a Mac, ALTHIVO needs an [Ollama](https://ollama.com) program that you installed yourself: start it with `ALTHIVO_ENGINE=/path/to/ollama npm start`.

| Folder | What it holds |
| --- | --- |
| `althivo.json` | The version, and every download with its address and fingerprint |
| `install.sh` | Puts the Mac app together from the official parts |
| `src/` | The desktop window and the local server: models, voice, accounts, folders, prices |
| `web/` | Everything you see, in plain JavaScript and CSS |
| `supabase/` | The database: members, codes, devices, support and the admin functions |
| `mac/`, `build/` | The app icon and the Mac app's details, with the scripts that make them |

Security is described in [SECURITY.md](SECURITY.md).

## License

You can use ALTHIVO for free. You may not sell it or share your own copies. See [LICENSE](LICENSE). The open models and software inside it are credited in [THIRD-PARTY.md](THIRD-PARTY.md).
