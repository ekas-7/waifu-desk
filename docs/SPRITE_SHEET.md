# Making a new character or outfit

One picture with 14 poses becomes a full set of moods. Fill in the blanks below, paste the prompt into an image
generator (Gemini made both of the current sheets), then cut the result with the script.

## Prompt for a new character

Attach a reference picture of the character if you have one. Replace the parts in [brackets].

```text
Draw one sprite sheet of a single character, for a small animated desktop companion.

CHARACTER: [name or description: hair colour and style, eye colour, face, age (adult), personality]
OUTFIT: [clothes, colours, accessories]
STYLE: [anime, clean cel shading], bold dark outlines, flat colours, little fine detail.

SHEET LAYOUT
- One tall PNG, 1152 x 4032 px: 2 columns and 7 rows. Each cell is 576 x 576 px.
- Left column is frame A, right column is frame B.
- Fully transparent background. If that is not possible, plain pure white.
- No grid lines, labels, numbers, text, borders, shadows or watermark.
- Leave at least 40 px of empty space between rows and between the two columns. Nothing may cross into another cell.

IN EVERY CELL
- Head and upper body, facing forward, cut off in a straight horizontal line at the waist.
- The same character, the same outfit and the same accessories. If there is a necklace, it is in all 14.
- The same head size, in the same place in the cell.
- Never mirror the character. Hair parting, hair bun and accessories stay on the same side.
- Frame B is frame A with only the named change. Everything else stays identical, or the animation jitters.

POSES, TOP ROW TO BOTTOM
1. Idle.      A: calm, eyes open.                          B: the same, eyes closed (a blink).
2. Thinking.  A: hand on chin, looking up to the left.     B: the same, looking up to the right.
3. Working.   A: typing on a desk edge, left hand raised.  B: the same, right hand raised.
4. Happy.     A: gentle smile, eyes open.                  B: the same, eyes closed in a smile.
5. Worried.   A: frowning, one sweat drop by the forehead. B: the same, sweat drop lower on the cheek.
6. Sleepy.    A: eyes closed, head tilted, small "z".      B: head slightly lower, bigger "Z".
7. Head pat.  A: surprised and blushing.                   B: eyes squeezed shut, blushing, one small heart.

The "z" and the heart float close to the head, inside the same cell.
```

## Prompt for a new outfit

Attach the character's existing sheet (`sprites/sheet.png` for Annie) and use this instead:

```text
Redraw this sprite sheet with a different outfit: [clothes, colours, accessories].
Keep everything else exactly the same: the character, face, hair, art style, 2 x 7 layout, all 14 poses in the
same order, head size and position, and the transparent background.
Use the same outfit and accessories in all 14 cells. Do not mirror any pose. No text, labels or watermark.
```

## Check the picture first

- 14 figures, 2 across and 7 down, in the order above.
- Clear gaps between rows. The script stops if it cannot find 7 rows.
- The outfit and accessories match in every cell.
- Frames A and B of a row look like the same drawing.

If one row is wrong, ask for that row again: "Redraw only row 3, keep the rest the same." Image generators often
ignore the exact pixel size. That is fine as long as the layout is 2 x 7; a bigger picture gives sharper frames.

## Cut it into frames

Needs [uv](https://docs.astral.sh/uv/). Name it `character/outfit`. The names become the labels in the app, so
`red-kimono` shows as "Red Kimono".

```bash
uv run tools/cut_sheet.py my-sheet.png hinata/red-kimono
```

This writes 14 files to `~/.claude/waifu-sprites/characters/hinata/red-kimono/` and a `preview.png` beside them to
look over. A name with no slash is an outfit for Annie, saved in `~/.claude/waifu-sprites/outfits/`.

In Annie's Settings tab, pick the character and then the outfit. Both are also in her right-click menu, and by voice:
"Annie, switch to Hinata", "Annie, wear the red kimono". A character's first outfit is their default, and each one
remembers what they last wore.

Only the pictures change. The name, voice and wake word are still Annie's.

## Sharing

Only publish art you have the right to share. This repository is private because it holds Annie's art.
