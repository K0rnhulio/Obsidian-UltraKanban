# Obsidian UltraKanban

**Obsidian UltraKanban** is a highly customized and heavily enhanced fork of the original [Obsidian Kanban plugin by mgmeyers](https://github.com/mgmeyers/obsidian-kanban), adding critical quality-of-life features required for seamless markdown organization, file attachment management, and beautiful board aesthetics.

## 🔥 Ultra Features Added

### 1. Board-Level Drag and Drop (Tree View)
You no longer have to open a Kanban card to attach a file to it! 
- Simply grab an image, a note, or an attachment directly from your Obsidian sidebar and **drag and drop it onto any active card on the Kanban board**. 
- The plugin instantly links the file and renders it beautifully indented underneath the card's Title like a **nested tree file system**, making it completely visible right from the board overview.

### 2. Live Preview / True Edit Toggle Modes & Interactive Checkboxes
Cards are no longer limited to just simple text checkboxes! Clicking on any card opens a massive Card Modal.
- The Card Modal fully separates the card **Title** from the raw **Content**.
- **Preview Mode**: By default, the Content window displays fully-rendered Interactive Markdown. Your images load seamlessly, and your `[[internal]]` and external links are 100% clickable directly out of the modal. **Checkboxes** are fully interactive natively inside the preview without needing to drop to edit mode!
- **Click-to-Edit**: Click anywhere on the text in Preview Mode to instantly swap the window into raw text Edit Mode. Your cursor will automatically focus so you can begin typing immediately.
- **Auto-Continue Lists**: While in Edit mode, typing a list like `- [ ] Task`, `- bullet`, or `1. numbering` and hitting Enter will intelligently and automatically extend your list onto the next line.
- Inside Edit Mode you can drag-and-drop or paste attachments, and they are automatically uploaded to your Obsidian vault!

### 3. Native Card Coloring
Add extreme visual clarity to your workflow by coloring Kanban cards instantly from the board.
- Right-click or hit the 3-dots icon on any card on the board.
- Select **"Card Color"** and instantly flag the card with Red, Orange, Yellow, Green, Blue, Purple, or Pink.
- Colors are exquisitely styled to conform safely to both Light Mode and Dark Mode Obsidian.

## 📦 Installation
*Note: Since this is a custom fork, it is not distributed via the native Obsidian Community Plugins browser.*

1. Download this repository.
2. Inside your Obsidian Vault, navigate to `.obsidian/plugins/obsidian-kanban`. (If it doesn't exist, create it).
3. Copy the `main.js`, `styles.css`, and `manifest.json` files from this repo into that folder.
4. Open Obsidian -> Settings -> Community Plugins.
5. Reload your plugins and enable **Kanban**.

## 📖 Original Documentation

For standard Kanban capabilities (date parsing, lane dragging, board creation), find the original plugin documentation here: [Obsidian Kanban Plugin Documentation](https://publish.obsidian.md/kanban/)

---
*Fork heavily customized for speed, drag-and-drop workflow, and aesthetics.*
