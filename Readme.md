# terminal.portfolio - Shivprasad Patil

> Because a PDF resume is forgettable. A terminal that responds to your commands is not.

![Portfolio Preview](./assets/preview.png)

## Overview

`terminal.portfolio` is a browser-based interactive portfolio that looks and behaves like a Linux terminal.

Instead of scrolling through a typical landing page, visitors can explore the portfolio with commands like:

```bash
visitor@portfolio:~$ help
visitor@portfolio:~$ ls
visitor@portfolio:~$ cd about
visitor@portfolio:~$ gallery
```

Each section opens in its own floating window, with draggable desktop behavior on larger screens and full-screen windows on mobile devices.

## Features

- Boot sequence with typewriter animation
- Command history with Arrow Up and Arrow Down
- Tab completion for known commands
- Multi-window section system
- Working close, minimize, and maximize buttons
- Animated skill bars and staggered achievement entries
- Mobile quick-action buttons and keyboard launcher
- Static deployment with no build tools

![Multi-window Demo](./assets/multiwindow.png)

## Project Structure

The project is now split into separate files for easier maintenance:

```text
Portfolio/
|-- index.html
|-- Readme.md
`-- assets/
    |-- css/
    |   `-- styles.css
    |-- js/
    |   `-- app.js
    |-- multiwindow.png
    `-- preview.png
```

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts - JetBrains Mono
- GitHub Pages friendly static structure

No framework, bundler, or package installation is required.

## Commands

| Command | Description |
| --- | --- |
| `help` | Show available commands |
| `ls` | List portfolio sections and files |
| `cd <section>` | Open a section in a floating window |
| `cd ..` or `cd ~` | Return to the root path |
| `cat README.md` | Show the short profile intro |
| `cat resume.pdf` | Open the resume file in a new tab |
| `pwd` | Print the current path |
| `whoami` | Show Shivprasad's one-line intro |
| `echo <text>` | Echo text back |
| `uname -a` | Show the custom ShivOS string |
| `gallery` | Open the gallery window |
| `open project 1` | Open CodeArena project link |
| `open project 2` | Open Raspberry Pi Dashboard project link |
| `mail me` | Open the mail client |
| `linkedin` | Open the LinkedIn profile |
| `leetcode` | Open LeetCode and print streak info |
| `clear` | Clear terminal output |

## Responsive Behavior

The portfolio is responsive:

- The main terminal becomes full-screen on smaller devices
- Child windows also switch to full-screen on mobile
- Quick command buttons appear at the bottom of the screen
- A floating keyboard button focuses the hidden terminal input
- Tight layouts such as skills and gallery adjust for narrow screens

## Personalization Checklist

Before deploying, update these placeholders:

- `assets/js/app.js`
  - Replace `projectLinks` values from `#` to real GitHub repository URLs
  - Replace `galleryImages` placeholder URLs with real image paths
- Project root
  - Add a real `resume.pdf` next to `index.html` if you want `cat resume.pdf` to open an actual file

## Running Locally

You can run the project by opening the HTML file directly:

```bash
cd Portfolio
open index.html
```

You can also use a simple local preview tool such as VS Code Live Server while editing.

## Deploying to GitHub Pages

1. Push the project to GitHub
2. Open the repository settings
3. Go to Pages
4. Set the source to the main branch and root folder
5. Save and wait for GitHub Pages to publish the site

No build pipeline is required.

## Design Notes

- Warm linen background instead of a dark terminal theme
- JetBrains Mono for a consistent terminal feel
- macOS-style window chrome for familiar controls
- Interactive desktop-style behavior instead of a conventional portfolio layout

## License

MIT

Built with curiosity, one command at a time.
