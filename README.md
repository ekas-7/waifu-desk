# Waifu Assistant

A voice assistant for macOS that lives on your desktop as an anime character, with Claude Code as its brain.
The app is called Annie, and she can look like Annie, Hinata, Shinobu, Yor, Maki or Mitsuri, each answering to
their own name.

This is an unofficial, non-commercial fan project. See [License and fair use](#license-and-fair-use).

## Architecture

```mermaid
flowchart LR
    you([You]) -- voice --> mic["Microphone and<br/>Apple speech recognition"]
    you -- typing, files --> app
    mic -- text --> app["Desktop app<br/>Swift, AppKit, SwiftUI"]
    app -- stream-json --> claude["Claude Code<br/>long-running process"]
    claude -- permission requests --> app
    claude -- tool calls --> tools["Tool server<br/>the same app binary"]
    tools --> mac["Reminders, Calendar, Notes,<br/>apps, media"]
    claude <--> cloud(("Anthropic API"))
    app -- reply text --> tts["Kokoro voice<br/>Python helper on the Mac"]
    tts -- audio --> app
    app --> you
```

| Part | What it does |
| --- | --- |
| `desktop/Annie.swift` | The whole app, in one file: the floating character, chat, settings window, listening, permission cards, memory, skills and the tool server. |
| Claude Code | Started once and fed messages as JSON lines. It asks the app before anything that needs permission. |
| Tool server | The app run as `Annie --tools-for`, an MCP server offering named tools for the Mac. |
| `desktop/voice.py` | Turns reply text into speech with Kokoro. |
| Frames | 14 pictures for each character and outfit, two for each of seven moods, read from `~/.claude/waifu-sprites/`. |

**What stays on the Mac and what leaves it.** Speech is recognised by macOS, on the device where the Mac supports
it, and the reply voice is made on the device. The text of your requests, saved memories, and whatever she reads
to answer you (files, screenshots, calendar, notes) go to Anthropic through your own Claude Code sign-in.

## Repository

- `mod/`: Claude Code mod that shows her in a pane.
- `desktop/`: floating app with voice chat, Allow/Deny cards, Spotify commands and session picking.
- `sprites/`: the frames and sprite sheets, with other characters in `sprites/characters/`.
- `docs/SPRITE_SHEET.md`: the prompt for drawing a new character or outfit, and how to add it.
- `tools/cut_sheet.py`: cuts a sheet into frames.

## What she can do

Voice and typed chat, a Kokoro voice, reminders, opening apps, Spotify, reading the screen when you
mention it, files dropped on her, web search, and Claude's tools behind Allow/Deny cards.
Say "Annie" and what you need: her name is recognised on the Mac.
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

## License and fair use

The **code** is under the [MIT License](LICENSE).

The **artwork and character names are not**. The license gives no rights to anything under `sprites/` or to the
app icon. These are AI-generated fan drawings of characters that belong to their creators and publishers:

| Character | Series | Creator / publisher |
| --- | --- | --- |
| Annie Leonhart | Attack on Titan | Hajime Isayama / Kodansha |
| Hinata Hyuga | Naruto | Masashi Kishimoto / Shueisha |
| Shinobu Kocho, Mitsuri Kanroji | Demon Slayer | Koyoharu Gotouge / Shueisha |
| Yor Forger | Spy x Family | Tatsuya Endo / Shueisha |
| Maki Zenin | Jujutsu Kaisen | Gege Akutami / Shueisha |

We do not own these characters, and this project is not affiliated with or endorsed by their rights holders or by
Anthropic. It is shared for personal, non-commercial use. [Fair use](https://www.copyright.gov/fair-use/) is a
limited legal defence decided case by case, and this notice is not a permission to reuse the artwork. If you hold
rights to any of it and want it removed, open an issue and it will be taken down.

Third-party software used but not included: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0)
and [mlx-audio](https://github.com/Blaizzy/mlx-audio) (MIT). No voice clips or music are included.
