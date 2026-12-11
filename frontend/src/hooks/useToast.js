import { useCallback, useEffect, useState } from "react";

export function useToast(ms = 2400) {
  const [message, setMessage] = useState("");
  useEffect(() => { 
    if (!message) return; 
    const t = setTimeout(() => setMessage(""), ms); 
    return () => clearTimeout(t); }, [message, ms]);
  return { message, show: useCallback(setMessage, []) };
}
