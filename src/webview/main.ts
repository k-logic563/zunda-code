import { isExtensionMessage } from '../shared/messages';
import type { CharacterState } from '../core/character-state';

type WebviewApi = {
  postMessage(message: { type: 'ready' | 'characterClicked' }): void;
};
declare function acquireVsCodeApi(): WebviewApi;

const api = acquireVsCodeApi();
const sprite = document.querySelector<HTMLImageElement>('.sprite-sheet');
if (!sprite) throw new Error('Sprite element is missing');
const image = sprite;
const room = document.querySelector<HTMLElement>('.room');
const button = document.querySelector<HTMLButtonElement>('.character-button');
const bubble = document.querySelector<HTMLElement>('.speech-bubble');
const speech = document.querySelector<HTMLElement>('.speech-text');
if (!room || !button || !bubble || !speech)
  throw new Error('Room elements are missing');
const roomElement = room;
const bubbleElement = bubble;
const speechElement = speech;
const states: CharacterState[] = [
  'IDLE',
  'WORKING',
  'HAPPY',
  'ERROR',
  'SLEEPING',
  'INTERACTING',
];
const sources = new Map<CharacterState, string>();
for (const state of states) {
  const source = image.getAttribute(`data-src-${state.toLowerCase()}`);
  if (source) sources.set(state, source);
}
const broken = new Set<CharacterState>();
sources.set('INTERACTING', sources.get('HAPPY') ?? '');
let desired: CharacterState = 'IDLE';
let current: CharacterState = 'IDLE';
let sequence = -1;

function render(state: CharacterState): void {
  const assetState = state === 'INTERACTING' ? 'HAPPY' : state;
  const selected =
    broken.has(assetState) || !sources.get(assetState) ? 'IDLE' : state;
  if (broken.has(selected) || !sources.get(selected)) {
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
  broken.add(current === 'INTERACTING' ? 'HAPPY' : current);
  if (current === 'IDLE') image.hidden = true;
  else render('IDLE');
});
window.addEventListener('message', (event: MessageEvent<unknown>) => {
  if (!isExtensionMessage(event.data) || event.data.sequence <= sequence)
    return;
  sequence = event.data.sequence;
  if (event.data.type === 'stateChanged') {
    desired = event.data.state;
    render(desired);
  } else if (event.data.type === 'dialogueChanged') {
    speechElement.textContent = event.data.text ?? '';
    bubbleElement.classList.toggle('is-visible', event.data.text !== null);
  } else if (event.data.type === 'timeOfDayChanged') {
    roomElement.dataset.timeOfDay = event.data.timeOfDay;
  } else {
    roomElement.dataset.animationEnabled = String(event.data.animationEnabled);
    roomElement.dataset.spriteSize = event.data.spriteSize;
    button.disabled = !event.data.interactionEnabled;
    button.tabIndex = event.data.interactionEnabled ? 0 : -1;
    button.setAttribute('aria-hidden', String(!event.data.interactionEnabled));
  }
});

button.addEventListener('click', () =>
  api.postMessage({ type: 'characterClicked' }),
);

// Local images are cached by the webview. Broken files are remembered and never retried.
for (const state of states) {
  if (state === 'IDLE' || state === 'INTERACTING') continue;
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
