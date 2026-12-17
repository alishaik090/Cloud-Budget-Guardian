import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("authenticated application shell", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("shows a sign-in form with client-side email and password validation", async () => {
    renderAt("/login");
    expect(screen.getByRole("heading", { name: "Sign in to your workspace" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
  });

  it("redirects unauthenticated users from protected pages to login", async () => {
    renderAt("/dashboard");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Sign in to your workspace" })).toBeInTheDocument();
    });
  });

  it("provides a route to registration", () => {
    renderAt("/login");
    expect(screen.getByRole("link", { name: /create an account/i })).toHaveAttribute("href", "/register");
  });

  it("shows a real not-found page for unknown routes", () => {
    renderAt("/missing");
    expect(screen.getByRole("heading", { name: /this page isn’t in your cloud/i })).toBeInTheDocument();
  });
});
