import assert from 'node:assert/strict';
import test from 'node:test';

import { initialState, reducer } from './review.js';

const photos = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
const run = (...actions) => actions.reduce(reducer, initialState);
const loaded = { type: 'loaded', photos };
const trash = (id) => ({ type: 'decide', id, choice: 'trash' });
const keep = (id) => ({ type: 'decide', id, choice: 'kept' });

test('decidir avanza y clasifica cada foto', () => {
  const state = run(loaded, trash('a'), keep('b'));
  assert.deepEqual([state.trash, state.kept, state.pos], [['a'], ['b'], 2]);
});

test('una decisión repetida no afecta a la foto siguiente', () => {
  const state = run(loaded, trash('a'), trash('a'));
  assert.deepEqual([state.trash, state.pos], [['a'], 1]);
});

test('deshacer saca la foto de la papelera y la vuelve a mostrar', () => {
  const state = run(loaded, trash('a'), { type: 'undo' });
  assert.deepEqual([state.trash, state.deck[state.pos].id], [[], 'a']);
});

test('una foto rescatada pasa a conservada', () => {
  const state = run(loaded, trash('a'), { type: 'rescue', id: 'a' });
  assert.deepEqual([state.trash, state.kept], [[], ['a']]);
});

test('al abrir se recuperan las decisiones y no se repiten fotos', () => {
  const state = run({ ...loaded, saved: { kept: ['a'], trash: ['b', 'ya-no-existe'] } });
  assert.deepEqual(state.deck.map(({ id }) => id), ['c', 'd']);
  assert.deepEqual(state.trash, ['b']);
});

test('tras borrar, la foto actual sigue siendo la misma y se puede deshacer', () => {
  const state = run(loaded, trash('a'), keep('b'), {
    type: 'loaded',
    photos: photos.slice(1),
  });
  assert.equal(state.deck[state.pos].id, 'c');
  assert.deepEqual(state.trash, []);
  const undone = reducer(state, { type: 'undo' });
  assert.equal(undone.deck[undone.pos].id, 'b');
});

test('empezar de nuevo conserva la papelera', () => {
  const state = run(loaded, trash('a'), keep('b'), { type: 'restart', photos });
  assert.deepEqual(state.deck.map(({ id }) => id), ['b', 'c', 'd']);
  assert.deepEqual([state.trash, state.kept], [['a'], []]);
});
