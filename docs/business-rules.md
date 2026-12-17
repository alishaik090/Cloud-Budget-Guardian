# Cost governance rules

## Idle resources

A resource is idle when all three conditions are true:

- CPU utilization is below 10%.
- Memory utilization is below 20%.
- Last activity was more than seven days ago.

Stopped resources remain stopped. An idle resource raises an alert and its monthly estimated cost contributes to potential savings.

## Budgets

Current estimated spend is the sum of the owner's monthly resource estimates. Remaining budget is `max(0, budget limit - current spend)`. Utilization is `current spend / budget limit × 100` and may exceed 100%.

- Below 80%: no budget alert is created.
- At 80% and below 100%: warning.
- At or above 100%: critical; an active warning is resolved when the critical alert supersedes it.

## Mock data

Sample spend and savings are illustrative only. They are not sourced from a cloud provider and should not be used for billing or financial decisions.
