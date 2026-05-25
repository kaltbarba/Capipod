import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import RulesDialog from ".";
import { getMessageString } from "@/messages";

describe("<RulesDialog />", () => {
  it("renders trigger button", () => {
    render(<RulesDialog />);

    expect(
      screen.getByRole("button", { name: getMessageString("howToPlay") }),
    ).toBeInTheDocument();
  });

  it("does not show dialog content before trigger is clicked", () => {
    render(<RulesDialog />);

    expect(
      screen.queryByText(getMessageString("howToPlay")),
    ).not.toBeInTheDocument();
  });

  it("opens dialog when trigger is clicked", () => {
    render(<RulesDialog />);

    fireEvent.click(
      screen.getByRole("button", { name: getMessageString("howToPlay") }),
    );

    expect(screen.getByText(getMessageString("howToPlay"))).toBeInTheDocument();
  });

  it("shows all rule sections", () => {
    render(<RulesDialog />);
    fireEvent.click(
      screen.getByRole("button", { name: getMessageString("howToPlay") }),
    );

    expect(screen.getByText(getMessageString("objective"))).toBeInTheDocument();
    expect(screen.getByText(getMessageString("movement"))).toBeInTheDocument();
    expect(screen.getByText(getMessageString("health"))).toBeInTheDocument();
    expect(screen.getByText(getMessageString("pods"))).toBeInTheDocument();
    expect(screen.getByText(getMessageString("items"))).toBeInTheDocument();
  });

  it("shows all item rule descriptions", () => {
    render(<RulesDialog />);
    fireEvent.click(
      screen.getByRole("button", { name: getMessageString("howToPlay") }),
    );

    expect(
      screen.getByText(new RegExp(getMessageString("potionItem"))),
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(getMessageString("rockItem"))),
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(getMessageString("holoItem"))),
    ).toBeInTheDocument();
  });
});
