import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import ItemButton from ".";
import PotionIcon from "../../assets/potion.svg?react";
import { renderWithProviders } from "@test";

describe("<ItemButton />", () => {
  it("renders empty when quantity is 0", () => {
    renderWithProviders(
      <ItemButton
        quantity={0}
        isDisabled={false}
        label="Test item"
        description="This is a test item"
        onClick={() => {}}
        iconComponent={PotionIcon}
      />,
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders icon and quantity when quantity is greater than 0", () => {
    renderWithProviders(
      <ItemButton
        quantity={3}
        isDisabled={false}
        label="Test item"
        description="This is a test item"
        onClick={() => {}}
        iconComponent={PotionIcon}
      />,
    );
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("calls onClick when clicked and not disabled", () => {
    const onClick = vi.fn();
    renderWithProviders(
      <ItemButton
        quantity={1}
        isDisabled={false}
        onClick={onClick}
        label="Test item"
        description="This is a test item"
        iconComponent={PotionIcon}
      />,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("onClick is not called  when disabled", () => {
    const onClick = vi.fn();
    renderWithProviders(
      <ItemButton
        quantity={1}
        isDisabled={true}
        onClick={onClick}
        label="Test item"
        description="This is a test item"
        iconComponent={PotionIcon}
      />,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
