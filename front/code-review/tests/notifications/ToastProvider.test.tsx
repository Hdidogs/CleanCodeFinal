import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  TOAST_DURATION_MS,
  ToastProvider,
  useToast,
} from "../../src/notifications/ToastProvider";

function Trigger() {
  const { notifyError, notifySuccess } = useToast();
  return (
    <>
      <button onClick={() => notifyError("Fiche introuvable.")}>error</button>
      <button onClick={() => notifySuccess("Fiche créée.")}>success</button>
    </>
  );
}

function renderWithProvider() {
  return render(
    <ToastProvider>
      <Trigger />
    </ToastProvider>,
  );
}

describe("ToastProvider", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows error toasts as alerts", async () => {
    renderWithProvider();

    await userEvent.click(screen.getByText("error"));

    expect(screen.getByRole("alert")).toHaveTextContent("Fiche introuvable.");
  });

  it("shows success toasts as status", async () => {
    renderWithProvider();

    await userEvent.click(screen.getByText("success"));

    expect(screen.getByRole("status")).toHaveTextContent("Fiche créée.");
  });

  it("dismisses a toast on close", async () => {
    renderWithProvider();
    await userEvent.click(screen.getByText("error"));

    await userEvent.click(screen.getByRole("button", { name: "Fermer" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("dismisses a toast automatically", () => {
    vi.useFakeTimers();
    renderWithProvider();

    act(() => screen.getByText("error").click());
    expect(screen.getByRole("alert")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("refuses use outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<Trigger />)).toThrow(
      "useToast doit être utilisé dans un ToastProvider.",
    );
  });
});
