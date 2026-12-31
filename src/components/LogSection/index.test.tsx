import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LogSection from ".";
import { useLogStore } from "../../store";
import { logEntry } from "../../test/fixtures";
import { getMessageString } from "@/messages";

describe("<LogSection />", () => {
  it("shows no messages if there are no logs", () => {
    render(<LogSection />);
    expect(screen.getByText(getMessageString("noMessages"))).toBeInTheDocument();
  });

  it("shows log messages with their local time", () => {
    useLogStore.getState().addLog(logEntry);
    render(<LogSection />);
    expect(screen.getByText(logEntry.message)).toBeInTheDocument();
    expect(
      screen.getByText(
        `[${new Date(logEntry.timestamp).toLocaleTimeString()}]:`,
      ),
    ).toBeInTheDocument();
  });
});
