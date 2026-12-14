import type { Site } from "../../../packages/shared/browser";
export interface Selectors {
	composer: string;
	send: string;
	user: string;
	assistant: string;
	stream: string;
	done: string;
	edit: string;
	resubmit: string;
	retry: string;
	stop: string;
	model: string;
	failure: string;
	body: string;
}
const common = {
	edit: 'button[aria-label^="Edit message" i],button[aria-label="Edit" i]',
	resubmit:
		'button[data-testid="save-and-submit"],button[aria-label="Save and submit" i],button[aria-label="Update" i]',
	retry:
		'button[aria-label*="Regenerate" i],button[aria-label^="Retry" i],[data-testid="regenerate-button"]',
	stop: 'button[aria-label^="Stop" i],button[data-testid="stop-button"]',
	failure: '[data-testid="message-error"],[data-error="true"],.error-message',
	model: 'button[data-model-id],button[data-testid="model-switcher-dropdown"]',
	done: '[data-complete="true"],[data-testid="copy-turn-action-button"],button[aria-label="Copy" i]',
	stream: '[data-is-streaming="true"],.result-streaming,[aria-busy="true"]',
};
export const chatGPT: Selectors = {
	...common,
	composer: '#prompt-textarea,textarea[data-id="root"]',
	send: 'button[data-testid="send-button"],button[aria-label="Send prompt" i],#composer-submit-button',
	user: '[data-message-author-role="user"]',
	assistant: '[data-message-author-role="assistant"]',
	body: ".markdown,.whitespace-pre-wrap,[data-message-content]",
	edit: `${common.edit},[data-testid="edit-turn-action-button"]`,
};
export const claude: Selectors = {
	...common,
	composer:
		'div.ProseMirror[contenteditable="true"],[data-testid="chat-input"]',
	send: 'button[aria-label="Send message" i],button[data-testid="send-button"]',
	user: '[data-testid="user-message"]',
	assistant: '.font-claude-response,[data-testid="assistant-message"]',
	body: ".standard-markdown,[data-message-content],.whitespace-pre-wrap",
	model: `${common.model},[data-testid="model-selector-dropdown"]`,
	done: `${common.done},button[aria-label="Copy response" i]`,
};
export const gemini: Selectors = {
	...common,
	composer: 'rich-textarea [contenteditable="true"],.ql-editor[role="textbox"]',
	send: 'button.send-button,button[aria-label="Send message" i]',
	user: "user-query",
	assistant: "model-response",
	body: ".query-text,.markdown,message-content",
	model: `${common.model},bard-mode-switcher button`,
	edit: `${common.edit},button[aria-label="Edit prompt" i]`,
	retry: `${common.retry},button[aria-label="Redo" i]`,
	stream: `${common.stream},.response-container.streaming`,
	done: `${common.done},button[aria-label="Copy response" i]`,
};
export const adapters: Record<Site, Selectors> = {
	ChatGPT: chatGPT,
	Claude: claude,
	Gemini: gemini,
};
