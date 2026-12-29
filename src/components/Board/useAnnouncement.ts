import { useRef, useState } from "react";

export function useAnnouncement() {
  const [announcement, setAnnouncement] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const announce = (text: string) => {
    setAnnouncement("");
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAnnouncement(text), 10);
  };

  return { announcement, announce };
}
