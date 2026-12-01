# Mum2Mum video skills for Claude Code

Lets Claude Code make Mum2Mum videos, reels, talking-head edits and post pictures in the handmade felt style
(felt clothes, the pink heart, kraft tags, green and butter yellow, Tunisian dialect). Everything is drawn in code:
no image generation, no paid service.

## What is inside

| Folder | What it does |
|---|---|
| `skills/mum2mum` | The felt style: starter project, felt engine, fonts, examples, sounds (`assets/sfx`) |
| `skills/tunisian-script` | Rules for writing in real Tunisian dialect (used by `mum2mum`) |
| `skills/raw-footage-cut` | Cuts a raw phone video into clean takes (only for talking-head videos) |

## 1. Install the tools (once)

You need Windows 10/11 with:

- **Claude Code** (desktop app or terminal): https://claude.com/claude-code
- **Node.js 18+**: https://nodejs.org (LTS installer)
- **Python 3.10+**: https://python.org (tick "Add python.exe to PATH" in the installer), then `python -m pip install numpy`
- **ffmpeg**: `winget install Gyan.FFmpeg` (close and reopen the terminal after)
- **Microsoft Edge or Google Chrome** (Edge is already on Windows)
- Only for talking-head videos: `python -m pip install faster-whisper`

## 2. Install the skills

Download this repo (green **Code** button > **Download ZIP**, then unzip, or `git clone`), open PowerShell in the
folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1
```

It copies the skills into `%USERPROFILE%\.claude\skills` and tells you if a tool is missing.
To update later: get the new version of the repo and run it again.

## 3. Use it

Open Claude Code and ask in your own words, for example:

- "Make a 15 second Mum2Mum reel about clothes the baby never wore"
- "Make 5 Mum2Mum post pictures, 4:5"
- "Here is my video `C:\...\clip.mp4`, edit it in the Mum2Mum felt style"

Claude makes a project folder, then starts a small local preview. Open the link it gives you
(`http://localhost:8000/?play`) in Edge or Chrome, click once for sound, and tell Claude what to change.
When you like it, say "render it": the video lands in `render/video.mp4` inside the project folder.

## Editing the skill

The rules Claude follows are in `skills/mum2mum/SKILL.md` (plain text). Change a colour, a phrase, a rule there, run
`install.ps1` again, and start a new Claude Code chat. You can also just tell Claude "add this to the Mum2Mum skill".

Sounds in `skills/mum2mum/assets/sfx` are made in code by earshot (MIT, see `LICENSE-earshot.txt`).
