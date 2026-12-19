import { useCallback, useLayoutEffect, useRef } from 'react';

export const useBulkRowFocus = (fieldsLength: number) => {
  const kindSelectTriggerRefs = useRef(new Map<number, HTMLButtonElement>());
  const kindSelectTriggerCallbacksRef = useRef(
    new Map<number, (node: HTMLButtonElement | null) => void>(),
  );
  const pendingKindFocusRowIndexRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (pendingKindFocusRowIndexRef.current === null) return;

    const targetIndex = pendingKindFocusRowIndexRef.current;
    pendingKindFocusRowIndexRef.current = null;

    const trigger = kindSelectTriggerRefs.current.get(targetIndex);
    if (!trigger) return;

    trigger.focus();
  }, [fieldsLength]);

  const registerKindSelectTrigger = useCallback((index: number) => {
    const existing = kindSelectTriggerCallbacksRef.current.get(index);
    if (existing) {
      return existing;
    }

    const callback = (node: HTMLButtonElement | null) => {
      if (node) {
        kindSelectTriggerRefs.current.set(index, node);
        return;
      }

      kindSelectTriggerRefs.current.delete(index);
    };

    kindSelectTriggerCallbacksRef.current.set(index, callback);
    return callback;
  }, []);

  const setPendingKindFocusRowIndex = useCallback((index: number | null) => {
    pendingKindFocusRowIndexRef.current = index;
  }, []);

  return {
    registerKindSelectTrigger,
    setPendingKindFocusRowIndex,
  };
};
