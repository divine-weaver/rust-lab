import { useState } from 'react';

export function useRun<Value>(initial: Value) {
  const [run, setRun] = useState({ value: initial, id: 0 });
  const start = (value: Value) => setRun({ value, id: run.id + 1 });
  return { ...run, start };
}
