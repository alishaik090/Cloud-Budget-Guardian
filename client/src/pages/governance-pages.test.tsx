import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cloudService } from "../services/cloud.service";
import AlertsPage from "./alerts/alerts-page";
import BudgetsPage from "./budgets/budgets-page";
import RecommendationsPage from "./recommendations/recommendations-page";

function renderWithQueries(ui: React.ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe("cost governance pages", () => {
  afterEach(() => vi.restoreAllMocks());

  it("creates a monthly budget from the form", async () => {
    vi.spyOn(cloudService, "getBudgets").mockResolvedValue([]);
    const createBudget = vi.spyOn(cloudService, "createBudget").mockResolvedValue({
      _id: "budget-1",
      month: new Date().toISOString().slice(0, 7),
      budgetLimit: 1000,
      currentSpend: 0,
      remainingBudget: 1000,
      percentUsed: 0,
    });
    const user = userEvent.setup();
    renderWithQueries(<BudgetsPage />);

    await user.click(await screen.findByRole("button", { name: "Create budget" }));

    await waitFor(() => expect(createBudget).toHaveBeenCalledWith({
      month: new Date().toISOString().slice(0, 7),
      budgetLimit: 1000,
    }));
  });

  it("resolves an alert and offers an empty state for recommendations", async () => {
    vi.spyOn(cloudService, "getAlerts").mockResolvedValue([{
      _id: "alert-1",
      title: "Budget near limit",
      severity: "Warning",
      message: "Spend reached 80%.",
      resolved: false,
      createdAt: new Date().toISOString(),
    }]);
    const resolveAlert = vi.spyOn(cloudService, "resolveAlert").mockResolvedValue({
      _id: "alert-1",
      title: "Budget near limit",
      severity: "Warning",
      message: "Spend reached 80%.",
      resolved: true,
      createdAt: new Date().toISOString(),
    });
    const user = userEvent.setup();
    renderWithQueries(<AlertsPage />);

    await user.click(await screen.findByRole("button", { name: "Mark resolved" }));
    await waitFor(() => expect(resolveAlert).toHaveBeenCalledWith("alert-1", true));

    vi.spyOn(cloudService, "getRecommendations").mockResolvedValue([]);
    renderWithQueries(<RecommendationsPage />);
    expect(await screen.findByText("No recommendations yet")).toBeInTheDocument();
  });
});
