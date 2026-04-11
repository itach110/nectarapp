import { useCallback, useEffect, useRef, useState } from 'react';

export default function useStorage(initialValue, { read, write, validate }) {
  const [value, setValue] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(false);
  const isMountedRef = useRef(true);
  const normalize = useCallback(
    (nextValue) => (validate ? validate(nextValue) : nextValue),
    [validate]
  );

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const setMountedValue = useCallback((nextValue) => {
    if (isMountedRef.current) {
      setValue(nextValue);
    }
  }, []);

  const setMountedLoading = useCallback((nextLoading) => {
    if (isMountedRef.current) {
      setIsLoading(nextLoading);
    }
  }, []);

  const load = useCallback(async () => {
    if (!read) {
      return initialValue;
    }

    setMountedLoading(true);

    try {
      const storedValue = await read();
      const nextValue = normalize(storedValue);
      setMountedValue(nextValue);
      return nextValue;
    } catch (error) {
      console.error('Error loading storage value', error);
      setMountedValue(initialValue);
      return initialValue;
    } finally {
      setMountedLoading(false);
    }
  }, [initialValue, normalize, read, setMountedLoading, setMountedValue]);

  const save = useCallback(async (nextValue) => {
    if (!write) {
      return null;
    }

    setMountedLoading(true);

    try {
      const savedValue = await write(nextValue);

      if (savedValue == null) {
        return null;
      }

      const normalizedValue = normalize(savedValue);
      setMountedValue(normalizedValue);
      return normalizedValue;
    } catch (error) {
      console.error('Error saving storage value', error);
      return null;
    } finally {
      setMountedLoading(false);
    }
  }, [normalize, setMountedLoading, setMountedValue, write]);

  return {
    isLoading,
    load,
    save,
    setValue: setMountedValue,
    value,
  };
}
