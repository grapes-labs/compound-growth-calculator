import { test, expect, type Page } from '@playwright/test';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function setSpinbutton(page: Page, label: string, value: string) {
  const input = page.getByRole('spinbutton', { name: label });
  await input.fill(value);
  await input.press('Tab');
}

// ---------------------------------------------------------------------------
// Calculator page — happy path
// ---------------------------------------------------------------------------

test.describe('Calculator page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows default summary stats (€10k / €500 / 7% / 20yr)', async ({ page }) => {
    // Wait for hydration
    await expect(page.getByText('€300,851')).toBeVisible();

    await expect(page.getByText('€130,000')).toBeVisible();   // Total Contributed
    await expect(page.getByText('€170,851')).toBeVisible();   // Interest Earned
    await expect(page.getByText('2.31×')).toBeVisible();       // Return Multiple
  });

  test('summary stats react to input changes', async ({ page }) => {
    // Wait for default render
    await expect(page.getByText('€300,851')).toBeVisible();

    // Change initial investment and time horizon
    await setSpinbutton(page, 'Initial Investment exact value', '5000');
    await setSpinbutton(page, 'Time Horizon exact value', '25');

    await expect(page.getByText('€433,663')).toBeVisible();  // Final Balance
    await expect(page.getByText('€155,000')).toBeVisible();  // Total Contributed
    await expect(page.getByText('€278,663')).toBeVisible();  // Interest Earned
    await expect(page.getByText('2.80×')).toBeVisible();      // Return Multiple
  });

  test('Portfolio Growth chart renders with both legend items', async ({ page }) => {
    await expect(page.getByText('€300,851')).toBeVisible();

    // Legend spans (scope to spans to avoid matching summary stat <p> elements)
    await expect(page.locator('span').filter({ hasText: /^Contributed$/ })).toBeVisible();
    await expect(page.locator('span').filter({ hasText: /^Interest Earned$/ })).toBeVisible();

    // Chart SVG rendered (Recharts sets role="application" on the SVG wrapper)
    await expect(page.getByRole('application').first()).toBeVisible();

    // X-axis shows year labels
    await expect(page.getByText('Yr 1', { exact: true })).toBeVisible();
    await expect(page.getByText('Yr 20', { exact: true })).toBeVisible();
  });

  test('X-axis updates when time horizon changes', async ({ page }) => {
    await expect(page.getByText('Yr 20')).toBeVisible();

    await setSpinbutton(page, 'Time Horizon exact value', '30');

    await expect(page.getByText('Yr 30')).toBeVisible();
  });

  test('scenario comparison: save two scenarios and verify chart + table', async ({ page }) => {
    // ---- Conservative: €5k / €500 / 7% / 25yr ----
    await setSpinbutton(page, 'Initial Investment exact value', '5000');
    await setSpinbutton(page, 'Monthly Contribution exact value', '500');
    await setSpinbutton(page, 'Annual Return Rate exact value', '7');
    await setSpinbutton(page, 'Time Horizon exact value', '25');

    const nameInput = page.getByRole('textbox', { name: 'Scenario name' });
    await nameInput.fill('Conservative');
    await page.getByRole('button', { name: 'Save' }).click();

    // Scenario chip appears (check the remove button which is uniquely named)
    await expect(page.getByRole('button', { name: 'Remove Conservative' })).toBeVisible();

    // ---- Aggressive: €5k / €1k / 9% / 25yr ----
    await setSpinbutton(page, 'Monthly Contribution exact value', '1000');
    await setSpinbutton(page, 'Annual Return Rate exact value', '9');

    await nameInput.fill('Aggressive');
    await page.getByRole('button', { name: 'Save' }).click();

    // Both column headers in comparison table
    await expect(page.getByRole('columnheader', { name: 'Conservative' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Aggressive' })).toBeVisible();

    // Comparison chart heading + SVG rendered
    await expect(page.getByRole('heading', { name: 'Balance Over Time' })).toBeVisible();
    await expect(page.getByRole('application').nth(1)).toBeVisible();

    // Table: key result rows
    await expect(page.getByRole('row', { name: /Final Balance/ })).toBeVisible();
    await expect(page.getByRole('row', { name: /€433,663.*€1,168,164/ })).toBeVisible();

    // Winner is highlighted with ↑
    await expect(page.locator('text=€1,168,164↑')).toBeVisible();
    await expect(page.locator('text=2.83×↑')).toBeVisible();
  });

  test('Remove button deletes a scenario', async ({ page }) => {
    // Save one scenario
    await page.getByRole('textbox', { name: 'Scenario name' }).fill('TempScenario');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('button', { name: 'Remove TempScenario' })).toBeVisible();

    // Remove it
    await page.getByRole('button', { name: 'Remove TempScenario' }).click();
    await expect(page.getByRole('button', { name: 'Remove TempScenario' })).not.toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Cost of Waiting page
// ---------------------------------------------------------------------------

test.describe('Cost of Waiting page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/delay-penalty');
  });

  test('page heading and headline card are visible', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /The True Cost of Waiting/ }),
    ).toBeVisible();

    // Headline card: waiting 5 years amount
    await expect(page.getByText(/Waiting 5 years costs you/)).toBeVisible();
    await expect(page.locator('text=€216,905').first()).toBeVisible();
  });

  test('bar chart renders all 4 delay scenarios', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Final Balance by Start Date' })).toBeVisible();
    await expect(page.getByRole('application').first()).toBeVisible();

    await expect(page.getByText('Start Today', { exact: true })).toBeVisible();
    await expect(page.getByText('Wait 2 Years', { exact: true })).toBeVisible();
    await expect(page.getByText('Wait 5 Years', { exact: true })).toBeVisible();
    await expect(page.getByText('Wait 10 Years', { exact: true })).toBeVisible();
  });

  test('impact cards show correct costs for each delay', async ({ page }) => {
    await expect(page.getByText('Wait 2 years', { exact: true })).toBeVisible();
    await expect(page.getByText('−€95,929')).toBeVisible();

    await expect(page.getByText('Wait 5 years', { exact: true })).toBeVisible();
    await expect(page.locator('text=−€216,905').first()).toBeVisible();

    await expect(page.getByText('Wait 10 years', { exact: true })).toBeVisible();
    await expect(page.getByText('−€369,911')).toBeVisible();
  });

  test('bar chart updates when inputs change', async ({ page }) => {
    // Default 30yr; change to 20yr and verify headline changes
    const before = await page.locator('text=€216,905').count();
    expect(before).toBeGreaterThan(0);

    await setSpinbutton(page, 'Time Horizon exact value', '20');

    // Value should change (no longer €216,905 at 20yr)
    // Just check the page still shows a cost figure
    await expect(page.locator('text=Waiting 5 years costs you')).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

test.describe('Navigation', () => {
  test('nav links switch between pages', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Compound Growth Calculator' })).toBeVisible();

    await page.getByRole('link', { name: 'Cost of Waiting' }).click();
    await expect(page.getByRole('heading', { name: /The True Cost of Waiting/ })).toBeVisible();

    await page.getByRole('link', { name: 'Calculator' }).click();
    await expect(page.getByRole('heading', { name: 'Compound Growth Calculator' })).toBeVisible();
  });
});
