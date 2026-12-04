# Doctor

A simple, lightweight one-page documentation generator that turns an XML source file into a single, self-contained HTML file with zero external dependencies.

[Live Demo & Documentation](https://merkoba.github.io/Doctor/)

> Doctor is designed for writing clean single-page documentation quickly with minimal setup. It is not an automatic API doc generator from source code.

## Features

- **Single-file output** — bundles all HTML, CSS, and JavaScript into one portable `.html` file with no external assets required.
- **Full HTML support** — write plain text (single line breaks are preserved, and multiple blank lines collapse to at most one empty line) or embed any HTML inside sections and descriptions.
- **Built-in code blocks** — `<xcodex>` automatically escapes HTML tags and normalizes indentation for both inline and multi-line code samples.
- **Searchable slide-out sidebar** — click the colored left edge (or press `Esc`) to open the section drawer and filter by section title or body text.
- **Keyboard navigation** — navigate search results with `↑` / `↓`, jump with `Enter`, and reset or close with `Esc`.
- **Floating top navigation** — `Prev`, `Top`, `Bottom`, and `Next` controls appear automatically as you scroll.
- **Image lightbox modal** — clicking any standalone image opens it in a full-screen preview modal (close by clicking or pressing `Esc`).
- **Customizable** — configure theme color, custom CSS, custom JS, `<head>` tags, favicon, footer, and feature toggles.
- **Responsive & print-friendly** — adapts cleanly to mobile viewports and strips navigation chrome when printing.

## Installation

### Via npm (CLI)

```bash
npm install -g doctormake
```

### From source

```bash
git clone https://github.com/Merkoba/Doctor.git
cd Doctor
npm install
```

### Via Nix (Flakes)

Run `doctormake` directly without installing Node or npm dependencies globally:

```bash
nix run . -- input.xml output.html
```

Or use the included wrapper script:

```bash
./run_nix.sh input.xml output.html
```

To enter a development shell with Node.js:

```bash
nix develop
```

## Usage

Generate an HTML file from your XML source:

```bash
doctormake input.xml output.html
```

Or run directly with Node:

```bash
node doctor.js input.xml output.html
```

- `input.xml` (required) — path to your source file (any filename or extension works, though `.xml` or `.html` is recommended for editor syntax highlighting).
- `output.html` (optional) — output file path. If omitted, Doctor saves `index.html` in the same directory as the input file.
- `-h`, `--help` — show CLI usage.
- `-v`, `--version` — print the installed Doctor version.

## Quick Start

Create a file such as `documentation.xml`:

```xml
<doc title>My Project</doc>
<doc header>My Project</doc>
<doc theme>#4a6fa5</doc>
<doc footer>Built with Doctor</doc>

<doc description>
	A short introduction to my project.
</doc>

<doc section name='Getting Started'>
	Install the package:

	<xcodex>npm install my-project</xcodex>

	You can use <b>any HTML</b> here. Line breaks are preserved automatically.

	<xcodex>
		const app = require("my-project")

		if (app.ready && app.count < 10) {
			console.log("<div>Hello!</div>")
		}
	</xcodex>
</doc>

<doc section name='Configuration'>
	Each section automatically gets an anchor link at the top of the page and in the left sidebar menu.
</doc>
```

Then build it:

```bash
doctormake documentation.xml index.html
```

## Tag Reference

All configuration and content blocks use `<doc ...>...</doc>` tags:

| Tag | Description | Default |
| --- | --- | --- |
| `<doc title>` | Sets the HTML `<title>` in `<head>`. Falls back to `<doc header>` if omitted. | `""` |
| `<doc header>` | Main page heading (`<h1>`) and sidebar header. | `""` |
| `<doc description>` | Intro text displayed below the header. Supports HTML; preserves line breaks (at most one empty line). | `""` |
| `<doc section name='...'>` | Defines a documentation section with a heading, anchor link, and sidebar entry. Supports HTML; preserves line breaks (at most one empty line). | — |
| `<doc theme>` | Accent color (any valid CSS color) for the left bar, sidebar, links, and footer. Dark or medium tones are recommended for contrast. | `#757593` |
| `<doc footer>` | Footer content at the bottom of the page. Supports HTML. Omitted if empty. | `""` |
| `<doc favicon>` | URL or data URI for the page favicon. | Built-in icon |
| `<doc style>` | Extra CSS appended to `<head>` after Doctor's default styles. | `""` |
| `<doc script>` | Extra JavaScript appended to `<body>` after Doctor's built-in script. | `""` |
| `<doc head>` | Raw HTML elements (e.g. `<meta>`, `<link>`) inserted at the end of `<head>`. | `""` |
| `<doc keyboard>` | Enables or disables global `Esc` shortcut for opening the sidebar (`true` / `false`). | `true` |
| `<doc modal>` | Enables or disables the click-to-zoom image lightbox modal (`true` / `false`). | `true` |

### Code Samples (`<xcodex>`)

Wrap inline commands or multi-line snippets in `<xcodex>...</xcodex>`:

- Angle brackets (`<` and `>`) and nested `<xcodex>` pairs inside `<xcodex>` are automatically escaped so HTML/XML and comparison operators render literally.
- Common leading indentation is automatically stripped from multi-line blocks while preserving relative indentation.
- Placed on its own line (single-line or multi-line), `<xcodex>` renders as a scrollable code block; placed inside a sentence, it renders inline.

## Navigation & Shortcuts

- **Left colored edge**: Click (or press `Esc` when `<doc keyboard>` is enabled) to toggle the sidebar menu.
- **Sidebar search**: Type to filter sections by both title and content. Use `↑` / `↓` to select, `Enter` to jump, and `Esc` to clear the search or close the menu.
- **Top floating bar**: Appears while scrolled and provides `Prev`, `Top`, `Bottom`, and `Next` section navigation.
- **Section headings**: Click any section heading to update the URL hash for easy sharing.
- **Image modal**: Click any non-linked image to view it enlarged; click anywhere or press `Esc` to close.

## License

Doctor is licensed under the [Apache License 2.0](LICENSE).
