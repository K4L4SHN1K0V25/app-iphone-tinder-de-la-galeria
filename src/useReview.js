import AsyncStorage from '@react-native-async-storage/async-storage';
import { Asset, AssetField, MediaType, Query, addListener } from 'expo-media-library';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { initialState, reducer } from './review';

const STORAGE_KEY = 'revision-v1';

const fetchPhotos = () =>
  new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
    .exeForMetadata();

async function readSaved() {
  try {
    return JSON.parse(await AsyncStorage.getItem(STORAGE_KEY)) ?? undefined;
  } catch {
    return undefined;
  }
}

export function useReview() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [error, setError] = useState(null);
  const firstLoad = useRef(true);

  const reload = useCallback(async () => {
    try {
      const saved = firstLoad.current ? await readSaved() : undefined;
      const photos = await fetchPhotos();
      firstLoad.current = false;
      dispatch({ type: 'loaded', photos, saved });
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    reload();
    let timer;
    const subscription = addListener((event) => {
      // Los cambios de metadatos (iCloud, favoritos...) no alteran la lista.
      const listChanged =
        !event.hasIncrementalChanges ||
        event.insertedAssets?.length ||
        event.deletedAssets?.length;
      if (!listChanged) return;
      clearTimeout(timer);
      timer = setTimeout(reload, 400);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [reload]);

  // Guarda el progreso agrupando escrituras, y al salir de la app.
  const { ready, kept, trash } = state;
  useEffect(() => {
    if (!ready) return;
    const save = () =>
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ kept, trash })).catch(() => {});
    const timer = setTimeout(save, 500);
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') save();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [ready, kept, trash]);

  const decide = useCallback((id, choice) => dispatch({ type: 'decide', id, choice }), []);
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const rescue = useCallback((id) => dispatch({ type: 'rescue', id }), []);
  const restart = useCallback(async () => {
    try {
      dispatch({ type: 'restart', photos: await fetchPhotos() });
    } catch (e) {
      setError(e);
    }
  }, []);

  // Borra todo en una sola llamada para que iOS pida confirmación una única vez.
  const deleteTrash = useCallback(async () => {
    await Asset.delete(trash.map((id) => new Asset(id)));
    await reload();
  }, [trash, reload]);

  return { ...state, error, reload, decide, undo, rescue, restart, deleteTrash };
}
