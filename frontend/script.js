const API_BASE_URL = 'http://localhost:5000';
class MemoryChatApp {
  constructor() {
    this.conversations = [];
    this.currentConversationId = null;
    this.isLoading = false;
    this.errorVisible = false;
    this.isNewConversation = false;
    this.selectedModel = 'memory';

    this.elements = {
      modelPickerBtn: document.getElementById('model-picker-btn'),
      modelPickerMenu: document.getElementById('model-picker-menu'),
      modelPickerLabel: document.querySelector('.model-picker-label'),
      conversationList: document.getElementById('conversation-list'),
      newChatBtn: document.getElementById('new-chat-btn'),
      chatTitle: document.getElementById('chat-title'),
      closeChatBtn: document.getElementById('close-chat-btn'),
      chatScroll: document.getElementById('chat-scroll'),
      messageArea: document.getElementById('message-area'),
      loadingIndicator: document.getElementById('loading-indicator'),
      errorState: document.getElementById('error-state'),
      errorDismiss: document.getElementById('error-dismiss'),
      composerForm: document.getElementById('composer-form'),
      messageInput: document.getElementById('message-input'),
      sendBtn: document.getElementById('send-btn'),
      conversationItemTemplate: document.getElementById('conversation-item-template'),
      memoriesBtn: document.getElementById('memories-btn'),
      memoriesModal: document.getElementById('memories-modal'),
      closeMemoriesBtn: document.getElementById('close-memories-btn'),
      memoriesList: document.getElementById('memories-list'),
    };

      this.initEventListeners();
      this.loadConversations();
      this.autoResizeTextarea();
  }

  initEventListeners() {

    this.elements.modelPickerBtn.addEventListener('click', () => {
      const menu = this.elements.modelPickerMenu;
      const isOpen = !menu.hidden;

      menu.hidden = isOpen;

      this.elements.modelPickerBtn.setAttribute(
        'aria-expanded',
        String(!isOpen)
      );
    });


    this.elements.modelPickerMenu.addEventListener('click', (event) => {

      const option = event.target.closest('.model-option');

      if (!option) return;

      const model = option.dataset.model;

      this.selectedModel = model;

      this.elements.modelPickerLabel.textContent =
        option.querySelector('.model-option-name').textContent.trim();

      this.elements.modelPickerMenu
        .querySelectorAll('.model-option')
        .forEach((item) => {
          item.classList.remove('selected');
        });

      option.classList.add('selected');

      this.elements.modelPickerMenu.hidden = true;

      this.elements.modelPickerBtn.setAttribute(
        'aria-expanded',
        'false'
      );
    });


    document.addEventListener('click', (event) => {

      if (
        !event.target.closest('.model-picker')
      ) {

        this.elements.modelPickerMenu.hidden = true;

        this.elements.modelPickerBtn.setAttribute(
          'aria-expanded',
          'false'
        );
      }

    });
    this.elements.newChatBtn.addEventListener('click', () => this.startNewConversation());
    this.elements.closeChatBtn.addEventListener('click', () => this.clearCurrentConversation());
    this.elements.composerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      this.sendMessage();
    });
    this.elements.messageInput.addEventListener('input', () => this.autoResizeTextarea());
    this.elements.messageInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.sendMessage();
      }
    });
    this.elements.errorDismiss.addEventListener('click', () => this.hideError());
    this.elements.conversationList.addEventListener('click', (event) => {
      const item = event.target.closest('.conversation-item');
      if (!item) return;
      const id = item.dataset.conversationId;
      if (event.target.closest('.rename-conv-btn')) {
        this.promptRenameConversation(id);
        return;
      }
      if (event.target.closest('.delete-conv-btn')) {
        this.deleteConversation(id);
        return;
      }
      this.selectConversation(id);
    });
    this.elements.conversationList.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const item = event.target.closest('.conversation-item');
        if (item) {
          event.preventDefault();
          this.selectConversation(item.dataset.conversationId);
        }
      }
    });

    this.elements.memoriesBtn.addEventListener('click', () => {
      this.openMemoriesModal();
    });

    this.elements.closeMemoriesBtn.addEventListener('click', () => {
      this.closeMemoriesModal();
    });

    this.elements.memoriesModal.addEventListener('click', (event) => {
      if (event.target === this.elements.memoriesModal) {
        this.closeMemoriesModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        !this.elements.memoriesModal.hidden
      ) {
        this.closeMemoriesModal();
      }
    });
  }

  getConversationById(id) {
    return this.conversations.find((conversation) => conversation.id === id);
  }

  startNewConversation() {
    this.createConversation();
  }

  async selectConversation(id) {
    if (!id) return;

    this.currentConversationId = id;
    this.isNewConversation = false;

    const conversation = this.getConversationById(id);

    if (!conversation) return;

    this.selectedModel = conversation.model || 'memory';

    const modelOption = this.elements.modelPickerMenu.querySelector(
      `.model-option[data-model="${this.selectedModel}"]`
    );

    if (modelOption) {
      this.elements.modelPickerLabel.textContent =
        modelOption.querySelector('.model-option-name').textContent.trim();

      this.elements.modelPickerMenu
        .querySelectorAll('.model-option')
        .forEach((item) => {
          item.classList.remove('selected');
        });

      modelOption.classList.add('selected');
    }

    this.elements.chatTitle.textContent = conversation.title;

    this.hideError();
    this.setLoading(false);

    await this.loadMessages(id);

    this.renderMessages(conversation.messages);
    this.renderConversationList();
    this.scrollToBottom();
  }

  async renameConversation(id, newTitle) {
    const conversation = this.getConversationById(id);

    if (!conversation) return;

    const title = newTitle.trim();

    if (!title) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/conversations/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to rename conversation');
      }

      const updatedConversation = await response.json();

      conversation.title = updatedConversation.title;

      if (this.currentConversationId === id) {
        this.elements.chatTitle.textContent = conversation.title;
      }

      this.renderConversationList();
    } catch (error) {
      console.error('Failed to rename conversation:', error);
      this.showError();
    }
  }

  promptRenameConversation(id) {
    const conversation = this.getConversationById(id);
    if (!conversation) return;
    const newTitle = window.prompt('Rename conversation', conversation.title);
    if (newTitle !== null) {
      this.renameConversation(id, newTitle);
    }
  }

async deleteConversation(id) {
  const conversation = this.getConversationById(id);

  if (!conversation) return;

  const confirmed = window.confirm(
    `Delete "${conversation.title}"?`
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/conversations/${id}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete conversation');
    }

    const index = this.conversations.indexOf(conversation);

    if (index !== -1) {
      this.conversations.splice(index, 1);
    }

    if (this.currentConversationId === id) {
      if (this.conversations.length > 0) {
        await this.selectConversation(this.conversations[0].id);
      } else {
        this.currentConversationId = null;
        this.elements.chatTitle.textContent = 'New Conversation';
        this.renderMessages([]);
        this.renderConversationList();
      }
    } else {
      this.renderConversationList();
    }
  } catch (error) {
    console.error('Failed to delete conversation:', error);
    this.showError();
  }
}

clearCurrentConversation() {
  const conversation = this.getConversationById(this.currentConversationId);

  if (!conversation) return;

  this.currentConversationId = null;
  this.isNewConversation = true;

  this.elements.chatTitle.textContent = 'New Conversation';

  this.renderMessages([]);
  this.renderConversationList();

  this.hideError();
  this.setLoading(false);
  this.scrollToBottom();
}

async sendMessage() {
  const text = this.elements.messageInput.value.trim();

  if (!text || this.isLoading) return;

  let conversation = this.getConversationById(
    this.currentConversationId
  );

  // Create a new conversation automatically if this is a new/empty chat
  if (!conversation || this.isNewConversation) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/conversations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: text,
            conversationId: conversation.id,
            model: this.selectedModel,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to create conversation');
      }

      const createdConversation = await response.json();

      conversation = {
        id: createdConversation._id,
        title: createdConversation.title,
        model: this.selectedModel,
        messages: [],
      };

      this.conversations.unshift(conversation);

      this.currentConversationId = conversation.id;
      this.isNewConversation = false;

      this.elements.chatTitle.textContent = conversation.title;

      this.renderConversationList();

    } catch (error) {
      console.error('Failed to create conversation:', error);
      this.showError();
      return;
    }
  }

  conversation.messages.push({
    role: 'user',
    content: text,
  });

  this.elements.messageInput.value = '';
  this.autoResizeTextarea();

  this.renderMessages(conversation.messages);

  this.hideError();
  this.setLoading(true);
  this.scrollToBottom();

  try {
    const response = await fetch(
      `${API_BASE_URL}/chat`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          conversationId: conversation.id,
          model: this.selectedModel,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

    conversation.model = this.selectedModel;

    // Update conversation title after the first message
    if (data.title && conversation.title !== data.title) {
      conversation.title = data.title;
      this.elements.chatTitle.textContent = data.title;
      this.renderConversationList();
    }

    conversation.messages.push({
      role: 'assistant',
      content: data.response,
    });

    this.renderMessages(conversation.messages);
    this.scrollToBottom();

  } catch (error) {
    console.error('Chat error:', error);
    this.showError();

  } finally {
    this.setLoading(false);
    this.autoResizeTextarea();
  }
}

    renderMessages(messages) {
    this.elements.messageArea.innerHTML = '';

    if (!messages || messages.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
        <svg class="empty-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z" fill="currentColor"/>
            <path d="M12 10.5l2-2 1.5 1.5-2 2-2-2z" fill="currentColor"/>
        </svg>
        <p>Start a conversation. Messages will appear here.</p>
        `;
        this.elements.messageArea.appendChild(emptyState);
        return;
    }

    messages.forEach((message) => {
      const messageRow = document.createElement('div');
      messageRow.className = `message-row ${message.role}`;

      const bubble = document.createElement('div');
      bubble.className = 'message-bubble';

      if (message.role === 'assistant') {
        const markdownHTML = marked.parse(message.content);
        bubble.innerHTML = DOMPurify.sanitize(markdownHTML);
      } else {
        bubble.textContent = message.content;
      }

      messageRow.appendChild(bubble);
      this.elements.messageArea.appendChild(messageRow);
    });
    }

  renderConversationList() {
    this.elements.conversationList.innerHTML = '';

    this.conversations.forEach((conversation) => {
      const template = this.elements.conversationItemTemplate.content.cloneNode(true);
      const item = template.querySelector('.conversation-item');
      item.dataset.conversationId = conversation.id;
      item.setAttribute('role', 'listitem');
      item.setAttribute('tabindex', '0');

      const title = template.querySelector('.conversation-item-title');
      title.textContent = conversation.title;

      if (conversation.id === this.currentConversationId) {
        item.classList.add('selected');
        item.setAttribute('aria-current', 'true');
      }

      const renameBtn = template.querySelector('.rename-conv-btn');
      renameBtn.setAttribute('aria-label', `Rename ${conversation.title}`);
      const deleteBtn = template.querySelector('.delete-conv-btn');
      deleteBtn.setAttribute('aria-label', `Delete ${conversation.title}`);

      this.elements.conversationList.appendChild(template);
    });
  }

  setLoading(loading) {
    this.isLoading = loading;

    this.elements.loadingIndicator.hidden = !loading;

    if (loading) {
      this.hideError();
    }

    this.autoResizeTextarea();
  }

  showError() {
    this.errorVisible = true;
    this.elements.errorState.hidden = false;
  }

  hideError() {
    this.errorVisible = false;
    this.elements.errorState.hidden = true;
  }

  scrollToBottom() {
    requestAnimationFrame(() => {
      this.elements.chatScroll.scrollTop = this.elements.chatScroll.scrollHeight;
    });
  }

  autoResizeTextarea() {
    const textarea = this.elements.messageInput;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
    this.elements.sendBtn.disabled = textarea.value.trim().length === 0 || this.isLoading;
  }

  async loadConversations() {
    try {
      const response = await fetch('http://localhost:5000/conversations');

      if (!response.ok) {
        throw new Error('Failed to load conversations');
      }

      const conversations = await response.json();

      this.conversations = conversations.map((conversation) => ({
        id: conversation._id,
        title: conversation.title,
        model: conversation.model || 'memory',
        messages: [],
      }));

      this.renderConversationList();

      if (this.conversations.length > 0) {
        await this.selectConversation(this.conversations[0].id);
      } else {
        this.currentConversationId = null;
        this.isNewConversation = true;

        this.elements.chatTitle.textContent = 'New Conversation';

        this.renderConversationList();
        this.renderMessages([]);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
      this.showError();
    }
  }

async loadMessages(conversationId) {
  try {
    const response = await fetch(
      `http://localhost:5000/conversations/${conversationId}/messages`
    );

    if (!response.ok) {
      throw new Error('Failed to load messages');
    }

    const messages = await response.json();

    const conversation = this.getConversationById(conversationId);

    if (!conversation) return;

    conversation.messages = messages.map((message) => ({
      role: message.role,
      content: message.content,
    }));
  } catch (error) {
    console.error('Failed to load messages:', error);
    this.showError();
  }
}

async deleteMemory(id) {
  const confirmed = window.confirm(
    'Delete this memory? The AI will no longer be able to retrieve it.'
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/memories/${id}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete memory');
    }

    await this.loadMemories();
  } catch (error) {
    console.error('Failed to delete memory:', error);
    this.showError();
  }
}

async loadMemories() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/memories`
    );

    if (!response.ok) {
      throw new Error('Failed to load memories');
    }

    this.memories = await response.json();

    this.renderMemories();
  } catch (error) {
    console.error('Failed to load memories:', error);
    this.showError();
  }
}

renderMemories() {
  this.elements.memoriesList.innerHTML = '';

  if (!this.memories || this.memories.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'memories-empty';
    emptyState.textContent = 'No memories saved yet.';
    this.elements.memoriesList.appendChild(emptyState);
    return;
  }

  this.memories.forEach((memory) => {
    const item = document.createElement('div');
    item.className = 'memory-item';

    const content = document.createElement('div');
    content.className = 'memory-item-content';

    const key = document.createElement('div');
    key.className = 'memory-item-key';
    key.textContent = this.formatMemoryKey(memory.key);

    const value = document.createElement('div');
    value.className = 'memory-item-value';
    value.textContent = memory.value;

    content.appendChild(key);
    content.appendChild(value);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'icon-btn memory-delete-btn';
    deleteButton.type = 'button';
    deleteButton.setAttribute(
      'aria-label',
      `Delete memory: ${this.formatMemoryKey(memory.key)}`
    );

    deleteButton.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"
          stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;

    deleteButton.addEventListener('click', () => {
      this.deleteMemory(memory._id);
    });

    item.appendChild(content);
    item.appendChild(deleteButton);

    this.elements.memoriesList.appendChild(item);
  });
}

async openMemoriesModal() {
  this.elements.memoriesModal.hidden = false;
  await this.loadMemories();
}

closeMemoriesModal() {
  this.elements.memoriesModal.hidden = true;
}

async createConversation() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/conversations`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'New Conversation',
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to create conversation');
    }

    const conversation = await response.json();

    const newConversation = {
      id: conversation._id,
      title: conversation.title,
      model: this.selectedModel,
      messages: [],
    };

    this.conversations.unshift(newConversation);

    this.isNewConversation = false;

    this.renderConversationList();
    await this.selectConversation(newConversation.id);

  } catch (error) {
    console.error('Failed to create conversation:', error);
    this.showError();
  }
}

formatMemoryKey(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new MemoryChatApp();
  window.app = app;
});