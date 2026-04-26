// === DATA ===
    const SEP = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━";
    const projectLinks = {
      1: "#",
      2: "#"
    };
    // Replace these GitHub URLs with your actual project links.
    const galleryImages = [
      // Replace these src URLs with your actual photo paths.
      { src: "https://picsum.photos/300/400?random=11", label: "Portfolio still 01" },
      { src: "https://picsum.photos/300/400?random=12", label: "Portfolio still 02" },
      { src: "https://picsum.photos/300/400?random=13", label: "Portfolio still 03" },
      { src: "https://picsum.photos/300/400?random=14", label: "Portfolio still 04" },
      { src: "https://picsum.photos/300/400?random=15", label: "Portfolio still 05" }
    ];

    const portfolio = {
      name: "Shivprasad Patil",
      role: "MCA Student | Backend Developer",
      location: "Kolhapur / Pune, Maharashtra",
      phone: "+91 7823821232",
      email: "pshivprasad14@gmail.com",
      linkedinLabel: "linkedin.com/in/shivprasadpatil",
      linkedinUrl: "https://linkedin.com/in/shivprasadpatil",
      tagline: "\"Building systems that monitor, compete, and lead.\"",
      readmeLines: [
        SEP,
        "  Shivprasad Patil — MCA Student & Developer",
        "  \u{1F4CD} Kolhapur / Pune, Maharashtra, India",
        "  \"Building systems that monitor, compete, and lead.\"",
        "",
        "  Backend developer with a passion for competitive",
        "  platforms and real-time systems.",
        SEP
      ]
    };

    const rootSections = [
      "about",
      "skills",
      "projects",
      "experience",
      "education",
      "achievements",
      "contact"
    ];

    const childWindowTitles = {
      about: "~/about",
      skills: "~/skills",
      projects: "~/projects",
      experience: "~/experience",
      education: "~/education",
      achievements: "~/achievements",
      contact: "~/contact",
      gallery: "~/gallery"
    };

    const skillData = [
      { label: "Python", fill: 12, total: 14, pct: "88%" },
      { label: "Java", fill: 10, total: 14, pct: "75%" },
      { label: "SQL", fill: 11, total: 14, pct: "82%" },
      { label: "Flask", fill: 10, total: 14, pct: "76%" },
      { label: "MySQL", fill: 10, total: 14, pct: "74%" },
      { label: "C#.NET", fill: 8, total: 14, pct: "60%" },
      { label: "Raspberry Pi", fill: 9, total: 14, pct: "70%" }
    ];

    const achievementsData = [
      "★  AIR 210 in MCA CET — 99.11 percentile",
      "★  Vice President, MCA Student Association (MCASA)",
      "★  Managed state-level techno fest — 350+ participants",
      "★  Managed National-Level Technical Event — INSPERIA",
      "★  100+ LeetCode problems solved, 100-day challenge",
      "★  Best Youth Parliamentarian — University Level",
      "★  Selected as \"One Day Principal\" — led inst. operations",
      "★  Winner — multiple state & national debate competitions"
    ];

    const dom = {
      terminalWindow: document.getElementById("terminalWindow"),
      mainHeader: document.getElementById("mainHeader"),
      mainClose: document.getElementById("mainClose"),
      mainMinimize: document.getElementById("mainMinimize"),
      mainMaximize: document.getElementById("mainMaximize"),
      restoreTooltip: document.getElementById("restoreTooltip"),
      windowTitle: document.getElementById("windowTitle"),
      terminalScroll: document.getElementById("terminalScroll"),
      output: document.getElementById("output"),
      promptLine: document.getElementById("promptLine"),
      promptPrefix: document.getElementById("promptPrefix"),
      typedInput: document.getElementById("typedInput"),
      hiddenInput: document.getElementById("hiddenInput"),
      windowLayer: document.getElementById("windowLayer"),
      closeOverlay: document.getElementById("closeOverlay"),
      confirmClose: document.getElementById("confirmClose"),
      cancelClose: document.getElementById("cancelClose"),
      sessionEnded: document.getElementById("sessionEnded"),
      keyboardButton: document.getElementById("keyboardButton"),
      mobileQuickActions: document.getElementById("mobileQuickActions")
    };

    const state = {
      cwd: "",
      booted: false,
      inputEnabled: false,
      history: [],
      historyIndex: null,
      historyDraft: "",
      queue: Promise.resolve(),
      awaitingPythonInput: false,
      sessionClosed: false,
      windowOffset: 0,
      zIndex: 120
    };

    // === ANIMATIONS ===
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    function scrollTerminalToBottom(behavior = "smooth") {
      dom.terminalScroll.scrollTo({
        top: dom.terminalScroll.scrollHeight,
        behavior
      });
    }

    function enqueue(task) {
      state.queue = state.queue.then(task).catch((error) => {
        console.error(error);
      });
      return state.queue;
    }

    function normalizeSegments(content) {
      if (Array.isArray(content)) {
        return content.map((segment) =>
          typeof segment === "string" ? { text: segment, className: "" } : { className: "", ...segment }
        );
      }
      return [{ text: String(content), className: "" }];
    }

    function createOutputEntry(extraClass = "") {
      const entry = document.createElement("div");
      entry.className = `output-entry ${extraClass}`.trim();
      dom.output.appendChild(entry);
      requestAnimationFrame(() => entry.classList.add("is-visible"));
      scrollTerminalToBottom("smooth");
      return entry;
    }

    async function typeSegments(entry, content, options = {}) {
      const segments = normalizeSegments(content);
      const totalLength = segments.reduce((sum, segment) => sum + segment.text.length, 0);
      const instant = options.instant ?? totalLength > (options.instantThreshold ?? 300);
      const delay = options.charDelay ?? 15;

      for (const segment of segments) {
        const span = document.createElement("span");
        if (segment.className) {
          span.className = segment.className;
        }
        entry.appendChild(span);

        if (instant || delay <= 0) {
          span.textContent = segment.text;
          continue;
        }

        for (const char of segment.text) {
          span.textContent += char;
          scrollTerminalToBottom("auto");
          await sleep(delay);
        }
      }

      scrollTerminalToBottom("smooth");
    }

    async function printLine(content, options = {}) {
      const entry = createOutputEntry(options.className || "");
      const joined = normalizeSegments(content).map((item) => item.text).join("");
      await typeSegments(entry, joined.length ? content : " ", options);
      return entry;
    }

    async function printLines(lines, options = {}) {
      for (const line of lines) {
        await printLine(line, options);
      }
    }

    async function printPromptEcho(command) {
      await printLine([
        { text: buildPromptPrefix(), className: "prompt-prefix" },
        { text: command }
      ], { instant: true });
    }

    async function runHackAnimation() {
      const entry = createOutputEntry();
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
      for (let frame = 0; frame < 14; frame += 1) {
        let line = "";
        for (let index = 0; index < 52; index += 1) {
          line += chars[Math.floor(Math.random() * chars.length)];
        }
        entry.textContent = line;
        scrollTerminalToBottom("auto");
        await sleep(55);
      }
      entry.textContent = "Access denied. Nice try, script kiddie.";
      entry.classList.add("text-red");
    }

    function showRestoreTooltip() {
      dom.restoreTooltip.classList.add("is-visible");
      clearTimeout(showRestoreTooltip.timer);
      showRestoreTooltip.timer = setTimeout(() => {
        dom.restoreTooltip.classList.remove("is-visible");
      }, 1800);
    }

    // === TERMINAL HELPERS ===
    function promptPath() {
      return state.cwd ? `~/${state.cwd}` : "~";
    }

    function buildPromptPrefix() {
      return `visitor@portfolio:${promptPath()}$ `;
    }

    function updatePrompt() {
      dom.promptPrefix.textContent = buildPromptPrefix();
      dom.windowTitle.textContent = `visitor@portfolio ${promptPath()}`;
    }

    function updateVisibleInput() {
      dom.typedInput.textContent = dom.hiddenInput.value;
      scrollTerminalToBottom("auto");
    }

    function setPromptVisibility(visible) {
      dom.promptLine.classList.toggle("is-hidden", !visible);
      dom.promptLine.setAttribute("aria-hidden", String(!visible));
      if (visible) {
        requestAnimationFrame(() => dom.promptLine.classList.add("is-visible"));
      } else {
        dom.promptLine.classList.remove("is-visible");
      }
    }

    function setInputEnabled(enabled) {
      state.inputEnabled = enabled && !state.sessionClosed;
      dom.hiddenInput.readOnly = !state.inputEnabled;

      if (state.inputEnabled) {
        setPromptVisibility(true);
        updatePrompt();
        updateVisibleInput();
        dom.hiddenInput.focus({ preventScroll: true });
      } else {
        setPromptVisibility(false);
        dom.hiddenInput.blur();
      }
    }

    function currentDirectoryPath() {
      return state.cwd ? `/home/visitor/portfolio/${state.cwd}` : "/home/visitor/portfolio";
    }

    function commonPrefix(items) {
      if (!items.length) return "";
      return items.reduce((prefix, item) => {
        let index = 0;
        while (index < prefix.length && index < item.length && prefix[index] === item[index]) {
          index += 1;
        }
        return prefix.slice(0, index);
      });
    }

    function pushHistory(command) {
      if (!command) return;
      state.history.push(command);
      if (state.history.length > 20) {
        state.history.shift();
      }
      state.historyIndex = null;
      state.historyDraft = "";
    }

    function historyUp() {
      if (!state.history.length) return;
      if (state.historyIndex === null) {
        state.historyDraft = dom.hiddenInput.value;
        state.historyIndex = state.history.length - 1;
      } else if (state.historyIndex > 0) {
        state.historyIndex -= 1;
      }
      dom.hiddenInput.value = state.history[state.historyIndex] || "";
      updateVisibleInput();
    }

    function historyDown() {
      if (state.historyIndex === null) return;
      if (state.historyIndex < state.history.length - 1) {
        state.historyIndex += 1;
        dom.hiddenInput.value = state.history[state.historyIndex] || "";
      } else {
        state.historyIndex = null;
        dom.hiddenInput.value = state.historyDraft;
      }
      updateVisibleInput();
    }

    function autocompleteInput() {
      const current = dom.hiddenInput.value;
      const trimmed = current.trimStart();
      const commands = [
        "help",
        "ls",
        "cd",
        "cat",
        "pwd",
        "whoami",
        "clear",
        "uname -a",
        "echo",
        "gallery",
        "open project",
        "mail me",
        "linkedin",
        "leetcode",
        "sudo rm -rf /",
        "vim",
        "nano",
        "hack",
        "python",
        "shivprasad"
      ];

      let replacement = null;

      if (/^cd\s+/i.test(trimmed)) {
        const partial = trimmed.replace(/^cd\s+/i, "").toLowerCase();
        const options = rootSections.filter((section) => section.startsWith(partial));
        if (options.length === 1) {
          replacement = `cd ${options[0]}`;
        } else if (options.length > 1) {
          const prefix = commonPrefix(options);
          if (prefix.length > partial.length) {
            replacement = `cd ${prefix}`;
          }
        }
      } else if (/^cat\s+/i.test(trimmed)) {
        const partial = trimmed.replace(/^cat\s+/i, "").toLowerCase();
        const files = ["README.md", "resume.pdf"];
        const options = files.filter((file) => file.toLowerCase().startsWith(partial));
        if (options.length === 1) {
          replacement = `cat ${options[0]}`;
        }
      } else if (/^open\s+project\s+/i.test(trimmed)) {
        const partial = trimmed.replace(/^open\s+project\s+/i, "");
        const options = ["1", "2"].filter((item) => item.startsWith(partial));
        if (options.length === 1) {
          replacement = `open project ${options[0]}`;
        }
      } else {
        const options = commands.filter((command) =>
          command.toLowerCase().startsWith(trimmed.toLowerCase())
        );
        if (options.length === 1) {
          replacement = options[0];
          if (["cd", "cat", "echo", "open project"].includes(replacement)) {
            replacement += " ";
          }
        } else if (options.length > 1) {
          const prefix = commonPrefix(options.map((item) => item.toLowerCase()));
          if (prefix.length > trimmed.toLowerCase().length) {
            replacement = options.find((item) => item.toLowerCase() === prefix) || prefix;
          }
        }
      }

      if (replacement) {
        dom.hiddenInput.value = replacement;
        updateVisibleInput();
      }
    }

    function listRootEntries() {
      return [
        [{ text: "drwxr-xr-x  " }, { text: "about/", className: "dir" }],
        [{ text: "drwxr-xr-x  " }, { text: "skills/", className: "dir" }],
        [{ text: "drwxr-xr-x  " }, { text: "projects/", className: "dir" }],
        [{ text: "drwxr-xr-x  " }, { text: "experience/", className: "dir" }],
        [{ text: "drwxr-xr-x  " }, { text: "education/", className: "dir" }],
        [{ text: "drwxr-xr-x  " }, { text: "achievements/", className: "dir" }],
        [{ text: "drwxr-xr-x  " }, { text: "contact/", className: "dir" }],
        [{ text: "-rw-r--r--  " }, { text: "resume.pdf" }],
        [{ text: "-rw-r--r--  " }, { text: "README.md" }]
      ];
    }

    function helpTable() {
      const rows = [
        ["help", "Show available commands"],
        ["ls", "List all sections and files"],
        ["cd <section>", "Open a section in a child window"],
        ["cd .. | cd ~", "Return to the root path"],
        ["cat README.md", "Open the intro card"],
        ["cat resume.pdf", "Launch the resume PDF"],
        ["pwd", "Print current path"],
        ["whoami", "Print identity"],
        ["echo <text>", "Echo text back"],
        ["uname -a", "Show ShivOS build info"],
        ["gallery", "Open the gallery window"],
        ["open project <n>", "Open project link"],
        ["mail me", "Open the email client"],
        ["linkedin", "Open LinkedIn"],
        ["leetcode", "Open LeetCode"],
        ["clear", "Clear terminal output"]
      ];

      const left = 18;
      const right = 34;
      const lines = [`┌${"─".repeat(left + 2)}┬${"─".repeat(right + 2)}┐`];

      rows.forEach((row, index) => {
        lines.push([
          { text: "│ " },
          { text: row[0].padEnd(left, " "), className: "text-green" },
          { text: ` │ ${row[1].padEnd(right, " ")} │` }
        ]);

        if (index < rows.length - 1) {
          lines.push(`├${"─".repeat(left + 2)}┼${"─".repeat(right + 2)}┤`);
        }
      });

      lines.push(`└${"─".repeat(left + 2)}┴${"─".repeat(right + 2)}┘`);
      return lines;
    }

    function asciiName() {
      return [
        "███████╗██╗  ██╗██╗██╗   ██╗██████╗ ██████╗  █████╗ ███████╗ █████╗ ██████╗ ",
        "██╔════╝██║  ██║██║██║   ██║██╔══██╗██╔══██╗██╔══██╗██╔════╝██╔══██╗██╔══██╗",
        "███████╗███████║██║██║   ██║██████╔╝██████╔╝███████║███████╗███████║██║  ██║",
        "╚════██║██╔══██║██║╚██╗ ██╔╝██╔═══╝ ██╔══██╗██╔══██║╚════██║██╔══██║██║  ██║",
        "███████║██║  ██║██║ ╚████╔╝ ██║     ██║  ██║██║  ██║███████║██║  ██║██████╔╝",
        "╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝  ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═════╝ "
      ];
    }

    // === WINDOW MANAGER ===
    function bringWindowToFront(windowEl) {
      state.zIndex += 1;
      windowEl.style.zIndex = String(state.zIndex);
    }

    function createWindowScaffold(title) {
      const child = document.createElement("section");
      child.className = "child-window";
      child.setAttribute("role", "dialog");
      child.setAttribute("aria-modal", "true");

      const offsetIndex = state.windowOffset % 6;
      const left = Math.max(16, Math.min(120 + offsetIndex * 24, window.innerWidth - 360));
      const top = Math.max(16, Math.min(90 + offsetIndex * 24, window.innerHeight - 260));
      child.style.left = `${left}px`;
      child.style.top = `${top}px`;
      child.style.zIndex = String(++state.zIndex);
      state.windowOffset += 1;

      child.innerHTML = `
        <header class="window-header">
          <div class="window-controls">
            <button type="button" class="window-dot close" aria-label="Close window"></button>
            <button type="button" class="window-dot minimize" aria-label="Minimize window"></button>
            <button type="button" class="window-dot maximize" aria-label="Maximize window"></button>
          </div>
          <div class="window-title">${title}</div>
          <div class="window-header-spacer"></div>
        </header>
        <div class="child-window-body">
          <div class="child-window-scroll"></div>
        </div>
      `;

      const header = child.querySelector(".window-header");
      const scroll = child.querySelector(".child-window-scroll");
      const close = child.querySelector(".window-dot.close");
      const minimize = child.querySelector(".window-dot.minimize");
      const maximize = child.querySelector(".window-dot.maximize");

      child.addEventListener("pointerdown", () => bringWindowToFront(child));
      close.addEventListener("click", () => closeChildWindow(child));
      minimize.addEventListener("click", () => child.classList.toggle("is-minimized"));
      maximize.addEventListener("click", () => {
        child.classList.remove("is-minimized");
        child.classList.toggle("is-maximized");
      });

      makeDraggable(child, header);
      dom.windowLayer.appendChild(child);
      requestAnimationFrame(() => child.classList.add("is-open"));

      return { child, scroll };
    }

    function closeChildWindow(child) {
      child.classList.add("is-closing");
      setTimeout(() => {
        child.remove();
      }, 200);
    }

    function makeDraggable(child, header) {
      header.addEventListener("pointerdown", (event) => {
        if (event.target.closest(".window-controls")) return;
        if (child.classList.contains("is-maximized")) return;
        if (window.innerWidth <= 768) return;

        bringWindowToFront(child);
        child.classList.add("dragging");

        const rect = child.getBoundingClientRect();
        const startX = event.clientX;
        const startY = event.clientY;
        const startLeft = rect.left;
        const startTop = rect.top;

        header.setPointerCapture(event.pointerId);

        const onMove = (moveEvent) => {
          const maxLeft = Math.max(0, window.innerWidth - rect.width);
          const maxTop = Math.max(0, window.innerHeight - rect.height);
          const nextLeft = Math.min(Math.max(startLeft + moveEvent.clientX - startX, 0), maxLeft);
          const nextTop = Math.min(Math.max(startTop + moveEvent.clientY - startY, 0), maxTop);
          child.style.left = `${nextLeft}px`;
          child.style.top = `${nextTop}px`;
        };

        const onUp = () => {
          child.classList.remove("dragging");
          header.removeEventListener("pointermove", onMove);
          header.removeEventListener("pointerup", onUp);
          header.removeEventListener("pointercancel", onUp);
        };

        header.addEventListener("pointermove", onMove);
        header.addEventListener("pointerup", onUp);
        header.addEventListener("pointercancel", onUp);
      });
    }

    function appendSectionHeader(container, title) {
      const shell = document.createElement("div");
      shell.className = "content-shell";

      const titleEl = document.createElement("div");
      titleEl.className = "content-title";
      titleEl.textContent = title;

      const sepEl = document.createElement("div");
      sepEl.className = "content-separator";
      sepEl.textContent = SEP;

      shell.appendChild(titleEl);
      shell.appendChild(sepEl);
      container.appendChild(shell);
      return shell;
    }

    function appendLine(parent, text, className = "body-line") {
      const line = document.createElement("div");
      line.className = className;
      line.textContent = text;
      parent.appendChild(line);
      return line;
    }

    function renderAboutWindow(container) {
      const shell = appendSectionHeader(container, "[ ABOUT ME ]");
      [
        "Name     : Shivprasad Patil",
        "Role     : MCA Student | Backend Developer",
        "Location : Kolhapur / Pune, Maharashtra",
        "Phone    : +91 7823821232",
        "Email    : pshivprasad14@gmail.com",
        "LinkedIn : linkedin.com/in/shivprasadpatil",
        "Status   : Open to internships & opportunities"
      ].forEach((line) => appendLine(shell, line, "info-row"));
      appendLine(shell, "");
      appendLine(shell, "\"Building systems that monitor, compete, and lead.\"", "quote-line");
    }

    async function animateSkillBars(container) {
      const rows = Array.from(container.querySelectorAll("[data-skill-row]"));
      for (const row of rows) {
        const fillEl = row.querySelector(".fill");
        const emptyEl = row.querySelector(".empty");
        const total = Number(row.dataset.total);
        const fill = Number(row.dataset.fill);
        fillEl.textContent = "";
        emptyEl.textContent = "░".repeat(total);
        for (let index = 1; index <= fill; index += 1) {
          fillEl.textContent = "█".repeat(index);
          emptyEl.textContent = "░".repeat(total - index);
          await sleep(30);
        }
      }
    }

    function renderSkillsWindow(container) {
      const shell = appendSectionHeader(container, "[ SKILLS ]");
      const skillsShell = document.createElement("div");
      skillsShell.className = "skills-shell";

      skillData.forEach((skill) => {
        const row = document.createElement("div");
        row.className = "skill-row";
        row.dataset.skillRow = "true";
        row.dataset.fill = String(skill.fill);
        row.dataset.total = String(skill.total);
        row.innerHTML = `
          <div class="skill-label">${skill.label}</div>
          <div class="skill-bar"><span class="fill"></span><span class="empty">${"░".repeat(skill.total)}</span></div>
          <div class="skill-pct">${skill.pct}</div>
        `;
        skillsShell.appendChild(row);
      });

      shell.appendChild(skillsShell);
      requestAnimationFrame(() => {
        animateSkillBars(skillsShell);
      });
    }

    function renderProjectsWindow(container) {
      const shell = appendSectionHeader(container, "[ PROJECTS ]");

      const blocks = [
        [
          "[1] CodeArena — Social Coding & Competitive Learning Platform",
          "    → Social platform with leaderboards, activity tracking, user profiles",
          "    → Backend: submissions engine, performance metrics, ranking system",
          "    → APIs for contest participation, evaluation, result tracking",
          "    → Optimized SQL queries for analytics & leaderboard retrieval",
          "    → Stack: Python · Flask · MySQL · SQL",
          "    → Type 'open project 1' to view on GitHub"
        ],
        [
          "[2] Raspberry Pi Dashboard — Real-Time Monitoring System",
          "    → Real-time system metrics dashboard on Raspberry Pi hardware",
          "    → Flask web interface for remote visualization and access",
          "    → Data logging, SSH/VNC remote access, automated startup",
          "    → Optimized for minimal hardware resources",
          "    → Stack: Python · Flask · Raspberry Pi · SSH/VNC",
          "    → Type 'open project 2' to view on GitHub"
        ]
      ];

      blocks.forEach((block) => {
        const panel = document.createElement("div");
        panel.className = "panel-block";
        block.forEach((line, index) => {
          appendLine(panel, line, index === 0 ? "panel-heading" : "sub-block-line");
        });
        shell.appendChild(panel);
      });
    }

    function renderEducationWindow(container) {
      const shell = appendSectionHeader(container, "[ EDUCATION ]");
      const panelOne = document.createElement("div");
      panelOne.className = "panel-block";
      appendLine(panelOne, "◆ Master of Computer Applications (MCA)", "panel-heading");
      appendLine(panelOne, "  Pimpri Chinchawad College of Engineering, Pune");
      appendLine(panelOne, "  Aug 2025 – May 2027  |  CGPA: 8.4 / 10");

      const panelTwo = document.createElement("div");
      panelTwo.className = "panel-block";
      appendLine(panelTwo, "◆ Bachelor of Science — Computer Science", "panel-heading");
      appendLine(panelTwo, "  Doodhasakhar Mahavidyalaya, Kolhapur");
      appendLine(panelTwo, "  Aug 2022 – May 2025  |  CGPA: 8.9 / 10");

      shell.appendChild(panelOne);
      shell.appendChild(panelTwo);
    }

    function renderAchievementsWindow(container) {
      const shell = appendSectionHeader(container, "[ ACHIEVEMENTS & LEADERSHIP ]");
      const list = document.createElement("div");
      list.className = "achievement-list";

      achievementsData.forEach((item) => {
        const row = document.createElement("div");
        row.className = "achievement-item";
        row.textContent = item;
        list.appendChild(row);
      });

      shell.appendChild(list);

      requestAnimationFrame(() => {
        Array.from(list.children).forEach((child, index) => {
          setTimeout(() => child.classList.add("is-visible"), index * 150);
        });
      });
    }

    function renderContactWindow(container) {
      const shell = appendSectionHeader(container, "[ CONTACT ]");
      [
        "Email    : pshivprasad14@gmail.com",
        "Phone    : +91 7823821232",
        "LinkedIn : linkedin.com/in/shivprasadpatil",
        "Location : Kolhapur / Pune, Maharashtra",
        "",
        "Type 'mail me' to open email client.",
        "Type 'linkedin' to open LinkedIn profile."
      ].forEach((line) => appendLine(shell, line, line.startsWith("Type ") ? "hint-line" : "info-row"));
    }

    function renderExperienceWindow(container) {
      const shell = appendSectionHeader(container, "[ EXPERIENCE ]");
      [
        "No formal experience listed yet.",
        "But here's what I've built and led:",
        "",
        "→ State-level Techno Fest — 350+ participants",
        "→ National-Level Event — INSPERIA",
        "→ MCA Student Association VP",
        "→ \"One Day Principal\" — Institutional Leadership",
        "",
        "Open to internship opportunities!",
        "Type 'mail me' to reach out."
      ].forEach((line) => appendLine(shell, line));
    }

    function renderGalleryWindow(container) {
      const shell = appendSectionHeader(container, "[ GALLERY ]");
      appendLine(shell, "Placeholder images below — swap them with your real work or portraits.", "hint-line");
      const grid = document.createElement("div");
      grid.className = "gallery-grid";

      galleryImages.forEach((item) => {
        const card = document.createElement("div");
        card.className = "gallery-card";

        const image = document.createElement("img");
        image.src = item.src;
        image.alt = item.label;
        image.loading = "lazy";

        const label = document.createElement("span");
        label.textContent = item.label;

        card.appendChild(image);
        card.appendChild(label);
        grid.appendChild(card);
      });

      shell.appendChild(grid);
    }

    function openChildWindow(section) {
      const title = childWindowTitles[section] || section;
      const { scroll } = createWindowScaffold(title);

      if (section === "about") renderAboutWindow(scroll);
      if (section === "skills") renderSkillsWindow(scroll);
      if (section === "projects") renderProjectsWindow(scroll);
      if (section === "education") renderEducationWindow(scroll);
      if (section === "achievements") renderAchievementsWindow(scroll);
      if (section === "contact") renderContactWindow(scroll);
      if (section === "experience") renderExperienceWindow(scroll);
      if (section === "gallery") renderGalleryWindow(scroll);
    }

    // === COMMAND HANDLER ===
    async function handleCd(rawTarget) {
      const target = rawTarget.trim().toLowerCase();

      if (!target || target === "~" || target === ".." || target === "/") {
        state.cwd = "";
        updatePrompt();
        await printLine("Returned to root.");
        return;
      }

      if (!rootSections.includes(target)) {
        await printLine([
          { text: `cd: ${rawTarget}: no such section`, className: "text-red" }
        ], { instant: true });
        return;
      }

      state.cwd = target;
      updatePrompt();
      openChildWindow(target);
      await printLine(`Opening ./${target} in new window...`);
    }

    async function handleCat(argument) {
      const normalized = argument.trim().toLowerCase();

      if (normalized === "readme.md") {
        await printLines(portfolio.readmeLines, {
          instant: false,
          charDelay: 15,
          instantThreshold: 400
        });
        return;
      }

      if (normalized === "resume.pdf") {
        await printLine("Launching resume...");
        window.open("resume.pdf", "_blank", "noopener");
        return;
      }

      await printLine([
        { text: `cat: ${argument}: No such file`, className: "text-red" }
      ], { instant: true });
    }

    async function handleClear() {
      dom.terminalScroll.classList.add("is-clearing");
      await sleep(200);
      dom.output.innerHTML = "";
      dom.terminalScroll.classList.remove("is-clearing");
      scrollTerminalToBottom("auto");
    }

    async function handleOpenProject(index) {
      const link = projectLinks[index];
      if (!link) {
        await printLine([
          { text: `open: project ${index}: not found`, className: "text-red" }
        ], { instant: true });
        return;
      }
      window.open(link, "_blank", "noopener");
      await printLine(`Opening project ${index}...`);
    }

    async function executeCommand(rawCommand) {
      const command = rawCommand.trim();
      const lower = command.toLowerCase();

      if (!command) {
        return;
      }

      if (state.awaitingPythonInput) {
        state.awaitingPythonInput = false;
        await printLine([
          { text: "SyntaxError: this is a terminal, not a REPL", className: "text-red" }
        ], { instant: true });
        return;
      }

      if (lower === "help") return printLines(helpTable());
      if (lower === "ls") return printLines(listRootEntries(), { instant: true });
      if (lower === "pwd") return printLine(currentDirectoryPath());
      if (lower === "whoami") return printLine("shivprasad — mca student, backend dev, debate champion");
      if (lower === "clear") return handleClear();
      if (lower === "uname -a") return printLine("ShivOS 2025 x86_64 MCA-Edition GNU/Flask");
      if (lower === "gallery") {
        openChildWindow("gallery");
        return printLine("Opening ./gallery in new window...");
      }
      if (lower === "mail me") {
        await printLine("Opening mail client...");
        window.location.href = "mailto:pshivprasad14@gmail.com";
        return;
      }
      if (lower === "linkedin") {
        await printLine("Opening LinkedIn...");
        window.open("https://linkedin.com/in/shivprasadpatil", "_blank", "noopener");
        return;
      }
      if (lower === "leetcode") {
        await printLine(`100+ problems solved. 100-day streak completed. \u{1F525}`);
        window.open("https://leetcode.com", "_blank", "noopener");
        return;
      }
      if (lower === "sudo rm -rf /") {
        return printLine("Permission denied. Nice try. (protecting this system since 2025)");
      }
      if (lower === "vim" || lower === "nano") {
        return printLine("You've entered vim. Good luck. (type ':q!' to escape — just kidding, we don't have vim here)");
      }
      if (lower === "hack") {
        return runHackAnimation();
      }
      if (lower === "python") {
        state.awaitingPythonInput = true;
        return printLine("Python 3.11.0 (ShivOS) >>> ");
      }
      if (lower === "shivprasad") {
        return printLines(asciiName(), { instant: true });
      }
      if (lower === ":q!") {
        return printLine("Escaped successfully.");
      }

      if (/^echo\s+/i.test(command)) {
        return printLine(command.slice(5));
      }

      if (/^cd(?:\s|$)/i.test(command)) {
        return handleCd(command.slice(2));
      }

      if (/^cat\s+/i.test(command)) {
        return handleCat(command.slice(4));
      }

      const projectMatch = lower.match(/^open\s+project\s+([12])$/);
      if (projectMatch) {
        return handleOpenProject(projectMatch[1]);
      }

      await printLine([
        { text: `bash: ${command}: command not found. Type 'help' for available commands.`, className: "text-red" }
      ], { instant: true });
    }

    async function submitCurrentCommand(forcedCommand = null) {
      if (!state.inputEnabled && forcedCommand === null) {
        return;
      }

      const command = forcedCommand ?? dom.hiddenInput.value;
      setInputEnabled(false);
      await printPromptEcho(command);

      dom.hiddenInput.value = "";
      updateVisibleInput();

      if (command.trim()) {
        pushHistory(command.trim());
      }

      await executeCommand(command);
      setInputEnabled(true);
    }

    // === BOOT SEQUENCE ===
    async function runBootSequence() {
      const bootLines = [
        "Initializing ShivOS v1.0...",
        "Loading modules: [██████████] 100%",
        "Mounting filesystem...",
        "",
        "Welcome to Shivprasad's Portfolio Terminal",
        "Type 'help' to see available commands.",
        "Type 'ls' to explore sections."
      ];

      for (const line of bootLines) {
        await printLine(line, {
          charDelay: 40,
          instant: false,
          instantThreshold: 400
        });
      }

      state.booted = true;
      setInputEnabled(true);
    }

    // === SESSION CONTROLS ===
    function toggleMainMaximize() {
      if (dom.terminalWindow.classList.contains("is-minimized")) {
        dom.terminalWindow.classList.remove("is-minimized");
      }
      dom.terminalWindow.classList.toggle("is-maximized");
    }

    function toggleMainMinimize() {
      const willMinimize = !dom.terminalWindow.classList.contains("is-minimized");
      dom.terminalWindow.classList.toggle("is-minimized");
      if (willMinimize) {
        showRestoreTooltip();
      }
    }

    function openCloseOverlay() {
      dom.closeOverlay.classList.add("is-visible");
      dom.closeOverlay.setAttribute("aria-hidden", "false");
    }

    function closeCloseOverlay() {
      dom.closeOverlay.classList.remove("is-visible");
      dom.closeOverlay.setAttribute("aria-hidden", "true");
    }

    async function endSession() {
      state.sessionClosed = true;
      setInputEnabled(false);
      closeCloseOverlay();
      dom.terminalWindow.classList.add("is-session-hidden");
      dom.windowLayer.classList.add("is-hidden");
      await sleep(280);
      dom.sessionEnded.classList.add("is-visible");
      dom.sessionEnded.setAttribute("aria-hidden", "false");
    }

    // === EVENT WIRING ===
    dom.hiddenInput.addEventListener("input", updateVisibleInput);

    dom.hiddenInput.addEventListener("keydown", (event) => {
      if (!state.inputEnabled) {
        event.preventDefault();
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        enqueue(() => submitCurrentCommand());
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        historyUp();
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        historyDown();
        return;
      }

      if (event.key === "Tab") {
        event.preventDefault();
        autocompleteInput();
      }
    });

    dom.terminalWindow.addEventListener("click", () => {
      if (state.sessionClosed) return;
      if (dom.terminalWindow.classList.contains("is-minimized")) {
        dom.terminalWindow.classList.remove("is-minimized");
        return;
      }
      if (state.booted) {
        dom.hiddenInput.focus({ preventScroll: true });
      }
    });

    dom.mainHeader.addEventListener("dblclick", () => {
      if (!state.sessionClosed) {
        toggleMainMaximize();
      }
    });

    dom.mainClose.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!state.sessionClosed) {
        openCloseOverlay();
      }
    });

    dom.mainMinimize.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!state.sessionClosed) {
        toggleMainMinimize();
      }
    });

    dom.mainMaximize.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!state.sessionClosed) {
        toggleMainMaximize();
      }
    });

    dom.confirmClose.addEventListener("click", () => {
      enqueue(endSession);
    });

    dom.cancelClose.addEventListener("click", closeCloseOverlay);
    dom.closeOverlay.addEventListener("click", (event) => {
      if (event.target === dom.closeOverlay) {
        closeCloseOverlay();
      }
    });

    dom.keyboardButton.addEventListener("click", () => {
      if (!state.sessionClosed) {
        dom.hiddenInput.focus({ preventScroll: true });
      }
    });

    dom.mobileQuickActions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-command]");
      if (!button || state.sessionClosed || !state.booted) return;
      enqueue(() => submitCurrentCommand(button.dataset.command));
    });

    document.addEventListener("keydown", (event) => {
      if (!state.booted || state.sessionClosed) return;
      if (event.key === "/" && document.activeElement !== dom.hiddenInput) {
        dom.hiddenInput.focus({ preventScroll: true });
      }
      if (event.key === "Escape" && dom.closeOverlay.classList.contains("is-visible")) {
        closeCloseOverlay();
      }
    });

    window.addEventListener("load", () => {
      updatePrompt();
      requestAnimationFrame(() => {
        enqueue(runBootSequence);
      });
    });

