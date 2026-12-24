# Happy New Year, CSE EBAUB

An animated New Year card for the teachers and students of the Department of Computer Science and Engineering, EXIM Bank Agricultural University Bangladesh.

**Open it: https://maksbloxx.github.io/HNY/** (in English: https://maksbloxx.github.io/HNY/?lang=en)

![2027 in party hats on a rooftop, with fireworks and a brick wall that says Dept. of CSE, EBAUB](images/share.jpg)

The last digit of the old year wakes up, shows its photos of the year and says goodbye. You light the fuse, it flies off like a rocket, and the new digit lands in its place. The new year talks about what may come, and then the party starts, with a message to teachers and students painted on the wall.

| Start | Memories | The wall | The sky |
| :---: | :---: | :---: | :---: |
| ![Start screen: 2026 is asleep](images/phone-start.jpg) | ![2026 remembers CSE Day](images/phone-memories.jpg) | ![The message on the brick wall](images/phone-wall.jpg) | ![A heart of fireworks over the city](images/phone-sky.jpg) |

## At the party

| Do this | And this happens |
| --- | --- |
| Tap the sky | A firework goes off there, and the wall sinks so you can see more sky |
| Tap a fanush | It opens with a wish |
| Tap the wall | The wall comes back up so you can read the message |
| Tap a digit | It jumps |
| Move the mouse from the wall to the sky, or back | The wall sinks or comes back without a click |
| Press <kbd>Space</kbd> or <kbd>Enter</kbd> | A firework |
| Press <kbd>↑</kbd> or <kbd>↓</kbd> | Look at the sky, or at the wall |

If the page is open on the night of 31 December, the fuse lights by itself and the launch lands on midnight.

## Send it to one person

Add `?to=` and a name to the link, for example `https://maksbloxx.github.io/HNY/?to=Rahim%20Sir` (`%20` is a space). The name shows under "Happy New Year". The share button sends the ordinary link, so copy a personal link from the address bar yourself.

## Run it

Download the files and open `index.html` in a browser. There is nothing to install or build.

## Put it online

1. In the repository, open **Settings**, then **Pages**.
2. Under **Branch**, choose `main` and `/ (root)`, then **Save**.
3. After a minute or two the page is at `https://maksbloxx.github.io/HNY/`. Keep `HNY` in capitals.

If the page moves to another address, change the links near the top of `index.html`. WhatsApp, Messenger and Facebook use them for the picture under the link.

## Change the words

Everything the page says is in [`js/text.js`](js/text.js), first in Bangla (`bn`), then in English (`en`). Change both.

| To change | Look for |
| --- | --- |
| The old year's memories | `oldStory` |
| What the new year says | `newStory` |
| The message on the wall | `letter` |
| The wishes inside the fanush | `wishes` |
| The message sent with the share button | `message` |
| The name on the wall | `DEPT`, at the end of the file |

`{old}` and `{new}` turn into the two years. The full department name on the start screen is in `index.html`.

## Next year

The digits and the countdown follow the calendar. From July the page looks ahead to the next year.

1. In `js/text.js`, copy the `2026` list inside `oldStory`, rename the copy to `2027` and write the new memories, in both languages. Without a list, the page tells a general story that fits any year.
2. Pick a picture for each memory with `art`: `adda`, `award`, `class`, `family`, `icpc`, `lecture`, `medal`, `rally`, `semester`, `trip` or `yes`.
3. Change the year in the title and description at the top of `index.html`, and replace `images/share.jpg` (1200 × 630).

## Files

```
index.html       the page, and the title and picture for shared links
css/style.css    all the styles
js/text.js       all the words, Bangla and English
js/main.js       the story, fireworks, sound and controls
fonts/           Fredoka and Baloo Da 2, with their licences
images/          icon, share picture and the screenshots above
```

It is plain HTML, CSS and JavaScript, with no libraries. The characters and the city are SVG, the fireworks are drawn on canvas, and the sound is made in the browser with Web Audio. Browsers keep the sound off until the first tap. The page loads nothing from other sites, and it moves less for people who have asked their device for reduced motion.

## Fonts

[Fredoka](https://fonts.google.com/specimen/Fredoka) and [Baloo Da 2](https://fonts.google.com/specimen/Baloo+Da+2), both under the SIL Open Font License. The licence texts are in `fonts/`.
