import { afterEach, describe, expect, it, vi } from "vitest";
import { createBudget } from "./budgets.controller.js";
import { Budget } from "../models/budget.model.js";
import { Resource } from "../models/resource.model.js";

describe("budget spending", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("uses historical cost entries and only falls back to monthly cost for the current month", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T00:00:00.000Z"));

    vi.spyOn(Budget, "findOne").mockReturnValue({ lean: () => Promise.resolve(null) } as never);
    const create = vi.spyOn(Budget, "create").mockResolvedValue({} as never);
    vi.spyOn(Resource, "find").mockReturnValue({
      select: () => ({
        lean: () => Promise.resolve([
          {
            monthlyCost: 70,
            costHistory: [
              { month: "2026-11", amount: 40 },
              { month: "2026-12", amount: 50 },
            ],
          },
          { monthlyCost: 30, costHistory: [] },
        ]),
      }),
    } as never);

    const createForMonth = async (month: string) => {
      const response = {
        locals: { auth: { userId: "owner-id" } },
        status: () => ({ json: () => undefined }),
      };
      await createBudget({ body: { month, budgetLimit: 1_000 } } as never, response as never, vi.fn());
    };

    await createForMonth("2026-11");
    await createForMonth("2026-12");

    expect(create).toHaveBeenNthCalledWith(1, expect.objectContaining({ month: "2026-11", currentSpend: 40 }));
    expect(create).toHaveBeenNthCalledWith(2, expect.objectContaining({ month: "2026-12", currentSpend: 80 }));
  });
});
