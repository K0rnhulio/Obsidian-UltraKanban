import { Modal, TextAreaComponent, TextComponent, ButtonComponent, Notice, MarkdownRenderer } from 'obsidian';
import { StateManager } from 'src/StateManager';
import { Item } from '../types';
import { c } from '../helpers';
import { BoardModifiers } from 'src/helpers/boardModifiers';
import { Path } from 'src/dnd/types';

export class CardModal extends Modal {
  item: Item;
  stateManager: StateManager;
  boardModifiers: BoardModifiers;
  path: Path;
  
  // Track toggle state
  isPreviewMode: boolean = true;

  constructor(stateManager: StateManager, item: Item, boardModifiers: BoardModifiers, path: Path) {
    super(stateManager.app);
    this.item = item;
    this.stateManager = stateManager;
    this.boardModifiers = boardModifiers;
    this.path = path;
    
    // Add a specific class to the container so we can make the background non-blocking
    this.containerEl.addClass('kanban-card-modal-container');
  }

  onOpen() {
    const { contentEl, titleEl } = this;
    
    // Attempt to grab just the first line as a title to display in modal header
    const titleMatch = this.item.data.titleRaw.trim().split('\n')[0];
    titleEl.setText(titleMatch || 'Task Card');
    
    contentEl.empty();
    contentEl.addClass(c('card-modal'));

    // Split title and content at the first newline
    const raw = this.item.data.titleRaw;
    const newlineIndex = raw.indexOf('\n');
    let titleStr = raw;
    let contentStr = '';
    if (newlineIndex !== -1) {
      titleStr = raw.substring(0, newlineIndex);
      contentStr = raw.substring(newlineIndex + 1);
    }

    // Title Field
    contentEl.createEl('h4', { text: 'Title', cls: c('card-modal-heading') });
    const titleInput = new TextComponent(contentEl).setValue(titleStr);
    titleInput.inputEl.style.width = '100%';
    titleInput.inputEl.style.marginBottom = '1rem';
    titleInput.inputEl.addClass(c('card-modal-title-input'));

    // Content Field Header with Toggle Button
    const contentHeaderContainer = contentEl.createDiv({ cls: c('card-modal-content-header') });
    contentHeaderContainer.style.display = 'flex';
    contentHeaderContainer.style.justifyContent = 'space-between';
    contentHeaderContainer.style.alignItems = 'center';
    contentHeaderContainer.style.marginBottom = '0.5rem';
    
    contentHeaderContainer.createEl('h4', { text: 'Content', cls: c('card-modal-heading'), attr: { style: 'margin: 0;' } });
    
    const toggleButton = new ButtonComponent(contentHeaderContainer)
      .setButtonText(this.isPreviewMode ? 'Edit' : 'Preview')
      .onClick(() => {
        this.isPreviewMode = !this.isPreviewMode;
        renderContentArea();
      });

    // Container for the changing content area
    const contentAreaContainer = contentEl.createDiv({ cls: c('card-modal-content-container') });
    contentAreaContainer.style.minHeight = '300px';
    contentAreaContainer.style.width = '100%';
    contentAreaContainer.style.border = '1px solid var(--background-modifier-border)';
    contentAreaContainer.style.borderRadius = '4px';
    contentAreaContainer.style.padding = '0.5rem';
    contentAreaContainer.style.overflowY = 'auto';

    let contentArea: TextAreaComponent | null = null;

    const renderContentArea = () => {
      contentAreaContainer.empty();
      toggleButton.setButtonText(this.isPreviewMode ? 'Edit' : 'Preview');

      if (this.isPreviewMode) {
        // Render Markdown
        contentAreaContainer.style.padding = '1rem';
        // Add a pointer cursor to indicate it's clickable
        contentAreaContainer.style.cursor = 'pointer';
        
        MarkdownRenderer.renderMarkdown(
          contentStr,
          contentAreaContainer,
          this.stateManager.file.path,
          this as any
        );
        contentArea = null;

        // Add click listener to switch to Edit mode
        contentAreaContainer.onclick = (e: MouseEvent) => {
          // If the user clicked a link or an image, let them click it! Don't switch modes.
          if (
            e.target instanceof HTMLAnchorElement ||
            (e.target instanceof HTMLElement && e.target.closest('a')) ||
            e.target instanceof HTMLImageElement ||
            (e.target instanceof HTMLElement && e.target.hasClass('task-list-item-checkbox'))
          ) {
            return;
          }
          
          this.isPreviewMode = false;
          renderContentArea();
        };

      } else {
        // Render Text Area
        contentAreaContainer.style.padding = '0';
        contentArea = new TextAreaComponent(contentAreaContainer).setValue(contentStr);
        contentArea.inputEl.style.width = '100%';
        contentArea.inputEl.style.height = '300px'; 
        contentArea.inputEl.style.resize = 'vertical';
        contentArea.inputEl.style.border = 'none';
        contentArea.inputEl.style.boxShadow = 'none';
        contentArea.inputEl.style.backgroundColor = 'transparent';
        contentArea.inputEl.addClass(c('card-modal-textarea'));

        // Shared handler for files (paste or drop)
        const handleFiles = async (files: FileList | undefined, e: Event) => {
          if (contentArea && files && files.length > 0) {
            e.preventDefault();
            
            for (let i = 0; i < files.length; i++) {
              const file = files[i];
              try {
                const arrayBuffer = await file.arrayBuffer();
                const activeFile = this.stateManager.app.workspace.getActiveFile();
                const attachmentPath = await this.stateManager.app.fileManager.getAvailablePathForAttachment(file.name, activeFile ? activeFile.path : '');
                
                await this.stateManager.app.vault.createBinary(attachmentPath, arrayBuffer);
                
                const linkText = `![[${attachmentPath}]]\n`;
                
                const start = contentArea.inputEl.selectionStart;
                const end = contentArea.inputEl.selectionEnd;
                const currentVal = contentArea.getValue();
                
                contentStr = currentVal.substring(0, start) + linkText + currentVal.substring(end);
                contentArea.setValue(contentStr);
                contentArea.inputEl.selectionStart = contentArea.inputEl.selectionEnd = start + linkText.length;
                new Notice(`Added ${file.name}`);
              } catch (err) {
                console.error('Error adding file', err);
                new Notice(`Failed to add file: ${err.message}`);
              }
            }
          }
        };

        // Paste listener
        contentArea.inputEl.addEventListener('paste', (e: ClipboardEvent) => handleFiles(e.clipboardData?.files, e));
        
        // Drop listener
        contentArea.inputEl.addEventListener('dragover', (e: DragEvent) => e.preventDefault());
        contentArea.inputEl.addEventListener('drop', (e: DragEvent) => handleFiles(e.dataTransfer?.files, e));

        // Track changes directly in contentStr
        contentArea.onChange((value) => {
          contentStr = value;
        });

        // Focus and place cursor at end
        setTimeout(() => {
          contentArea?.inputEl.focus();
          contentArea?.inputEl.setSelectionRange(contentStr.length, contentStr.length);
        }, 50);
      }
    };

    // Initial render
    renderContentArea();

    const buttonContainer = contentEl.createDiv({ cls: c('card-modal-buttons') });
    buttonContainer.style.display = 'flex';
    buttonContainer.style.justifyContent = 'flex-end';
    buttonContainer.style.marginTop = '1rem';
    buttonContainer.style.gap = '10px';

    new ButtonComponent(buttonContainer)
      .setButtonText('Cancel')
      .onClick(() => {
        this.close();
      });

    new ButtonComponent(buttonContainer)
      .setButtonText('Save')
      .setCta()
      .onClick(() => {
        const newTitle = titleInput.getValue().trim();
        // Use contentStr, not the contentArea state which might be destroyed if in Preview Mode
        const newValue = contentStr ? `${newTitle}\n${contentStr}` : newTitle;
        this.boardModifiers.updateItem(this.path, this.stateManager.updateItemContent(this.item, newValue));
        this.close();
      });
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();
  }
}
