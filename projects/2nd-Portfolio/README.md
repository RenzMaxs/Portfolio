# Macas Portfolio

Personal portfolio of Rensford Dave Macas. Dark gym theme, built with Vite, React, TypeScript and Tailwind CSS.
There is no back-end. It is a static website that you can host for free on GitHub Pages.

The site is built in phases. Phase 1 made the setup, the dark/light theme button and the content file.
Phase 2 added the navbar, the Home section and the About Me file with its three stat cards.
Phase 3 added the Skills, Certificates, Hobbies (files with photo galleries) and Contact sections.
Phase 4 added the project windows: Calculator, Rock Paper Scissors and QUINTET (draggable windows with a taskbar).
Phase 5 added the ENTER welcome screen, the floating music player and some polish (crash protection and small details).

## Run it on Windows

1. Unzip the file (right-click the zip, then Extract All).
2. Open the unzipped `macas-portfolio` folder. Click the address bar of File Explorer, type `cmd`, press Enter.
3. Type `npm install` and press Enter. It downloads the libraries (about a minute).
4. Type `npm run dev` and press Enter. Open the address it shows (usually http://localhost:5173/).
5. To stop the website, click the terminal and press Ctrl + C.

Other commands:

- `npm run build` makes the final website in the `dist` folder.
- `npm run preview` lets you look at the built website on your computer.
- `npm run typecheck` asks TypeScript to look for mistakes. `npm run build` does not stop for type warnings,
  so run this one when you want to check your code.

## Where to edit

- `src/data/content.ts` has ALL your text and lists: name, skills, projects, hobbies, phone, address, music settings.
  Look for the comments that say EDIT ME.
- Projects: `projects`. Change `description`, `tech`, `liveUrl` ("Open live" button), `codeUrl` ("View code" button)
  and `githubRepo` (the repository name, used for the live GitHub info).
- Skill levels: `skills`, then `level` (0 to 10).
- Photos: `hobbies`, then `photos` (a `src`, an `alt` and a `caption` for each picture).
- Phone and address: `contact`, then `phone` and `address`. The Socials slot is `contact`, then `socials`.
- `public/` has your own files (see the next part).

## The music

- Put your MP3 here and name it exactly `fall-from-the-sky-slowed-reverb.mp3`: `public/audio/`
  (the name and the settings are in `src/data/content.ts`, under `music`).
- The visitor clicks **ENTER** on the welcome screen and the music starts (browsers do not allow music that starts alone).
  The small **Enter without sound** button enters silently. The song loops.
- The player in the bottom-right corner has Play / Pause, Mute, a volume slider and the equalizer.
  The volume and the mute choice are remembered for the next visit.
- If the MP3 is missing, the player shows a note with the file name instead of failing quietly.
- Two modes, in `content.ts`, `music`, `mode`: `"file"` (your own MP3, the default) or `"youtube"`
  (paste the video link in `youtubeUrl`).
- YouTube mode and YouTube's rules: YouTube says an embedded player must be at least 200 x 200 pixels and visible.
  By default the YouTube player is out of sight. To follow the rules, open `src/music/youtubeDriver.ts` and change
  `YOUTUBE_PLAYER_VISIBLE` to `true`. The default file mode does not use YouTube at all.
- Copyright: your MP3 is somebody else's song. On a public GitHub repository anyone can download it, and GitHub may
  remove it after a copyright claim.

## The project windows

- Drag a window by its title bar. Double-click the title bar to maximize or restore.
- The three buttons: Minimize (it waits in the taskbar at the bottom), Maximize or Restore, Close.
- Keyboard: **Esc** closes the window you are in. **Alt + arrow keys** move it.
- Calculator keyboard: type 0-9 . + - * / and =. Press C or Delete to clear.
- The Calculator does not use `eval()`. It uses a small safe parser (`src/lib/mathParser.ts`).
- No animation library is used. The windows use the browser's own pointer events, so there is nothing new to install.

## Files you add yourself

| Put this file | Here |
| --- | --- |
| Your song (MP3) | `public/audio/fall-from-the-sky-slowed-reverb.mp3` |
| Profile picture | `public/images/profile/` |
| Landscape photos | `public/images/landscape/` |
| Gym photos | `public/images/gym/` |

The certificate is already at `public/certificate.pdf`.
After you add a picture, write its path in `src/data/content.ts`, for example `images/landscape/lake.jpg`
(no slash at the start).

## Folder map

```
macas-portfolio/
  index.html        the one page, the theme script, the fonts
  package.json      the list of libraries (exact versions)
  vite.config.ts    Vite settings (React, Tailwind, base path)
  tsconfig*.json    TypeScript settings
  public/           files copied as they are: audio, images, certificate.pdf, favicon
  src/
    main.tsx        where the site starts
    App.tsx         the page (Phase 1: setup check)
    index.css       Tailwind, theme colors, fonts
    data/           content.ts (your content) and types.ts (its shape)
    hooks/          useTheme.tsx (dark/light logic)
    lib/            small helpers (safe storage, placeholder check, file addresses)
    components/     small pieces of the page (ThemeToggle)
    sections/       big parts of the page (Home, About Me, Projects, Skills, Certificates, Hobbies, Contact)
    music/          the music: file driver, YouTube driver, player, equalizer
    windows/        the window system: window manager, draggable window, taskbar, project info
    projects/       the apps inside the windows: Calculator, Rock Paper Scissors, website frame
    assets/         images used by the code (empty for now)
```

## Pinned versions

Exact numbers, with no ^ or ~ and no "latest", so every install gives the same code.

| Library | Version |
| --- | --- |
| react, react-dom | 19.3.1 |
| vite | 8.3.8 |
| @vitejs/plugin-react | 6.1.1 |
| tailwindcss, @tailwindcss/vite | 4.3.5 |
| typescript | 5.9.3 |
| @types/react, @types/react-dom | 19.3.0 |
| @types/node | 22.20.5 |

These versions were picked to work together with a recent Node.js. Your Node v22.22.1 is fine.
