import { useSyncExternalStore } from 'react';
import { hydrate, type State } from '@/engine/progress';
import { storage } from './storage';

const KEY = 'bora:state';

let state: State = hydrate(storage.get(KEY));
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

/** Aplica un cambio, lo guarda en el teléfono y avisa a las pantallas. */
export function update(fn: (s: State) => State) {
  state = fn(state);
  storage.set(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function resetAll() {
  storage.remove(KEY);
  state = hydrate(null);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Estado completo; la referencia solo cambia cuando hay un `update`. */
export function useAppState(): State {
  return useSyncExternalStore(subscribe, getState, getState);
}
