import { useRef, useEffect } from "react";
import { useLogStore } from "@store";
import { getMessage, getMessageString } from "@/messages";

export default function LogSection() {
  const { logs } = useLogStore();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  return (
    <section className="flex-1 min-h-0 flex flex-col border-2 border-border bg-surface p-6 gap-4 rounded">
      <h2 className="text-content font-bold text-lg">{getMessage("gameLog")}</h2>
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label={getMessageString("gameLog")}
        tabIndex={0}
        className="border rounded border-border min-h-0 flex flex-col px-2 overflow-y-auto focus:outline-none focus:ring-1 focus:ring-gray-500"
      >
        {logs.length > 0 ? (
          logs.map((log, index) => (
            <div
              key={index}
              className="not-last:border-b not-last:border-border p-2"
            >
              <span className="text-content font-medium text-sm mr-2">
                [{new Date(log.timestamp).toLocaleTimeString()}]:
              </span>
              <span className="text-content font-medium">{log.message}</span>
            </div>
          ))
        ) : (
          <span className="text-gray-400 text-center p-2">{getMessage("noMessages")}</span>
        )}
      </div>
    </section>
  );
}
