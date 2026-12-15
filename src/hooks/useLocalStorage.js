import { useState, useEffect } from "react";
import { readJson, writeJson } from "../utils/storage.js";

export function useLocalStorage(key, startingValue) {
  const [value, setValue] = useState(() => readJson(key, startingValue));

  useEffect(() => {
    writeJson(key, value);
  }, [key, value]);

  return [value, setValue];
}
