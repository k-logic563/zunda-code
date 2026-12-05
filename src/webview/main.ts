import { isExtensionMessage } from '../shared/messages';
import type { CharacterState } from '../core/character-state';

type WebviewApi = { postMessage(message: { type: 'ready' }): void };
declare function acquireVsCodeApi(): WebviewApi;

const api = acquireVsCodeApi();
const sprite = document.querySelector<HTMLImageElement>('.sprite-sheet');
if (!sprite) throw new Error('Sprite element is missing');
const image = sprite;
const states: CharacterState[] = [
  'IDLE',
  'WORKING',
  'HAPPY',
  'ERROR',
  'SLEEPING',
];
const sources = new Map<CharacterState, string>();
for (const state of states) {
  const source = image.getAttribute(`data-src-${state.toLowerCase()}`);
  if (source) sources.set(state, source);
}
const broken = new Set<CharacterState>();
let desired: CharacterState = 'IDLE';
let current: CharacterState = 'IDLE';
let sequence = -1;

function render(state: CharacterState): void {
  const selected = broken.has(state) || !sources.has(state) ? 'IDLE' : state;
  if (broken.has(selected) || !sources.has(selected)) {
    image.hidden = true;
    return;
  }
  if (current === selected && !image.hidden) return;
  current = selected;
  image.hidden = false;
  image.dataset.state = selected;
  image.src = sources.get(selected)!;
}

image.addEventListener('error', () => {
  broken.add(current);
  if (current === 'IDLE') image.hidden = true;
  else render('IDLE');
});
window.addEventListener('message', (event: MessageEvent<unknown>) => {
  if (!isExtensionMessage(event.data) || event.data.sequence <= sequence)
    return;
  sequence = event.data.sequence;
  desired = event.data.state;
  render(desired);
});

// Local images are cached by the webview. Broken files are remembered and never retried.
for (const state of states) {
  if (state === 'IDLE') continue;
  const source = sources.get(state);
  if (!source) continue;
  const preload = new Image();
  preload.addEventListener('error', () => {
    broken.add(state);
    if (desired === state) render('IDLE');
  });
  preload.src = source;
}
api.postMessage({ type: 'ready' });
