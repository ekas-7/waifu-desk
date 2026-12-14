# Anime companion (private)

A personal desktop and Claude Code companion for macOS. The app is called Annie, and she can look like any of
these characters, each answering to their own name: Annie, Hinata, Shinobu, Yor, Maki and Mitsuri.

- `mod/`: Claude Code mod that shows her in a pane.
- `desktop/`: floating app with voice chat, Allow/Deny cards, Spotify commands and session picking.
- `sprites/`: the frames and sprite sheets, with other characters in `sprites/characters/`.
- `docs/SPRITE_SHEET.md`: the prompt for drawing a new character or outfit, and how to add it.
- `tools/cut_sheet.py`: cuts a sheet into frames.

## What she can do

Voice and typed chat, a Kokoro voice, reminders, opening apps, Spotify, reading the screen when you
mention it, files dropped on her, web search, and Claude's tools behind Allow/Deny cards.
Say "Annie" and what you need: her name is recognised on the Mac, and no audio is sent anywhere.
Safe actions such as opening apps, YouTube and Spotify run without asking. Other actions show a card you can
answer by voice ("yes", "no" or "always") or click. Deleting, sending and similar commands always need a click.

Her base model is Haiku, with Sonnet for continued sessions and "think hard" questions. Say "switch your base
model to Opus" (or Sonnet, Haiku, Haiku only), or use Model in her right-click menu.

After she asks a question by voice, answer without saying her name. Tap her while she talks to interrupt.

Say "remember that..." or "forget..." for long-term memory, and "open your settings" for the window with her
memory, current chat, permissions, model and voice. Memories are kept in `~/.claude/annie-desktop/memory.json`
on the Mac and sent to Claude with each chat.

The Tools tab switches each ability on or off, and sets reminders, calendar, notes and file edits to Ask or
Always allow. Those run as named tools served by the app itself (`Annie --tools-for`), not as scripts. Reading
reminders, calendar and notes does not ask, and what she reads goes to Claude. The command line can reach some
things whose own switch is off, so switch it off too for a strict limit.

Skills are instructions for a kind of task. Say "make a skill called..." or use New skill in the Skills tab; they
are saved as `~/.claude/annie-desktop/skills/<name>/SKILL.md`. Skills in `~/.claude/skills` are listed too and stay
off until switched on. Only names and descriptions are sent with each chat, and the steps load when one is used.

Pick a character and then an outfit in the Settings tab, in her right-click menu, or by saying "switch to Hinata"
or "change your outfit".

She goes by the character's name: pick Hinata and you say "Hinata" to wake her. "Annie" always works too. If your
Mac keeps mishearing a name, add the spellings it hears, one a line, to `sounds-like.txt` in that character's folder.

Change her voice in that window, or with the `ANNIE_VOICE` default in `desktop/voice.py`, such as `af_bella` or `bf_emma`.

## Install

Needs Apple's command line tools, Claude Code, and `uv` for the Kokoro voice.

    cp -R mod ~/.claude/skills/annie
    ./desktop/install.sh
    claude auth login

Existing frames in `~/.claude/waifu-sprites/` are kept.

Keep this repository private: the artwork shows a character from Attack on Titan.
No voice clips are included.
