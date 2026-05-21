import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import RulesDialog from ".";

describe("<RulesDialog />", () => {
  it("renders trigger button", () => {
    render(<RulesDialog />);

    expect(screen.getByRole("button", { name: "?" })).toBeInTheDocument();
  });

  it("does not show dialog content before trigger is clicked", () => {
    render(<RulesDialog />);

    expect(screen.queryByText("How to Play")).not.toBeInTheDocument();
  });

  it("opens dialog when trigger is clicked", () => {
    render(<RulesDialog />);

    fireEvent.click(screen.getByRole("button", { name: "?" }));

    expect(screen.getByText("How to Play")).toBeInTheDocument();
  });

  it("shows all rule sections", () => {
    render(<RulesDialog />);
    fireEvent.click(screen.getByRole("button", { name: "?" }));

    expect(screen.getByText("Objective")).toBeInTheDocument();
    expect(screen.getByText("Movement")).toBeInTheDocument();
    expect(screen.getByText("Health")).toBeInTheDocument();
    expect(screen.getByText("Pods")).toBeInTheDocument();
    expect(screen.getByText("Items")).toBeInTheDocument();
  });

  it("shows all item rule descriptions", () => {
    render(<RulesDialog />);
    fireEvent.click(screen.getByRole("button", { name: "?" }));

    expect(screen.getByText(/Health Potion/)).toBeInTheDocument();
    expect(screen.getByText(/Rock/)).toBeInTheDocument();
    expect(screen.getByText(/Holo Card/)).toBeInTheDocument();
  });

});
