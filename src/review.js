// Lógica pura de la revisión: qué foto toca y qué se decidió sobre cada una.
//
// - deck:    fotos en orden; las anteriores a `pos` ya se decidieron en esta sesión
// - history: decisiones de esta sesión, una por cada foto anterior a `pos`
// - kept / trash: ids decididos (se guardan entre sesiones)

export const initialState = {
  ready: false,
  deck: [],
  pos: 0,
  history: [],
  kept: [],
  trash: [],
  undone: null,
};

const without = (ids, id) => ids.filter((other) => other !== id);

export function reducer(state, action) {
  switch (action.type) {
    // Fotos leídas del carrete (al abrir, o cuando la galería cambia).
    case 'loaded': {
      const kept = action.saved?.kept ?? state.kept;
      const savedTrash = action.saved?.trash ?? state.trash;
      const byId = new Map(action.photos.map((photo) => [photo.id, photo]));

      // Las que ya no existen salen de la papelera y del historial.
      const trash = savedTrash.filter((id) => byId.has(id));
      const history = state.history.filter(({ id }) => byId.has(id));
      const done = new Set([...kept, ...trash, ...history.map(({ id }) => id)]);

      return {
        ...state,
        ready: true,
        kept,
        trash,
        history,
        pos: history.length,
        deck: [
          ...history.map(({ id }) => byId.get(id)),
          ...action.photos.filter(({ id }) => !done.has(id)),
        ],
      };
    }

    case 'decide': {
      // Ignora decisiones repetidas sobre una foto que ya no es la de arriba.
      if (state.deck[state.pos]?.id !== action.id) return state;
      const list = action.choice === 'trash' ? 'trash' : 'kept';
      return {
        ...state,
        pos: state.pos + 1,
        history: [...state.history, { id: action.id, choice: list }],
        [list]: [...state[list], action.id],
        undone: null,
      };
    }

    case 'undo': {
      const last = state.history.at(-1);
      if (!last) return state;
      return {
        ...state,
        pos: state.pos - 1,
        history: state.history.slice(0, -1),
        kept: without(state.kept, last.id),
        trash: without(state.trash, last.id),
        undone: last,
      };
    }

    // Salvar una foto desde la papelera.
    case 'rescue':
      if (!state.trash.includes(action.id)) return state;
      return {
        ...state,
        trash: without(state.trash, action.id),
        kept: [...state.kept, action.id],
      };

    // Volver a revisar las conservadas. La papelera no se toca.
    case 'restart': {
      const trash = new Set(state.trash);
      return {
        ...state,
        deck: action.photos.filter(({ id }) => !trash.has(id)),
        pos: 0,
        history: [],
        kept: [],
        undone: null,
      };
    }

    default:
      return state;
  }
}
