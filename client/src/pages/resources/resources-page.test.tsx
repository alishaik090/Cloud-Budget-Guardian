import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cloudService } from "../../services/cloud.service";
import ResourcesPage from "./resources-page";

describe("resources page", () => {
  afterEach(() => vi.restoreAllMocks());

  it("requests search results and shows a useful empty state", async () => {
    const getResources = vi.spyOn(cloudService, "getResources").mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/resources"]}>
          <ResourcesPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("No resources match your filters")).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText("Search resources..."), "api");

    await waitFor(() => {
      expect(getResources).toHaveBeenLastCalledWith(expect.objectContaining({ search: "api", page: 1 }));
    });
  });
});
