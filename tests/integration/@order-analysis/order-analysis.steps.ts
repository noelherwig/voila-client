import type { AnsweredQuestion, ErrorBody } from '@open-api/voila-server';
import { expect, Given, type Page, selectOrderFile, Then, When } from '../../fixtures';

/** A small order file. The fixed answers of the server do not depend on its content. */
const ORDER_FILE_CONTENT = 'vestiging,vervoerder,beloofde_leverdatum,werkelijke_leverdatum\n';

/** The answer of the server to a question about the late orders per branch, in the server order. */
const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15 },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20 },
    { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40 },
  ],
  openOrderCount: 12,
  explanation:
    'Ik heb per vestiging het aantal te late leveringen berekend. De vestiging Utrecht heeft de meeste te late leveringen: 9 van 60.',
};

/** The answer of the server to a question about the late percentage per branch. */
const LATE_PERCENTAGE_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vestiging',
  groups: [
    { name: 'Zwolle', lateCount: 3, deliveredCount: 12, latePercentage: 25 },
    { name: 'Eindhoven', lateCount: 4, deliveredCount: 20, latePercentage: 20 },
    { name: 'Utrecht', lateCount: 6, deliveredCount: 40, latePercentage: 15 },
  ],
  openOrderCount: 12,
  explanation:
    'Ik heb per vestiging het percentage te late leveringen berekend. De vestiging Zwolle heeft het hoogste percentage: 25,0% (3 van 12 leveringen).',
};

/** The answer of the server to a wrong access code. */
const WRONG_ACCESS_CODE_ERROR: ErrorBody = {
  error: 'De toegangscode is onjuist.',
};

Given('I selected the order file {string}', async ({ page }, fileName: string) => {
  await selectOrderFile(page, fileName, ORDER_FILE_CONTENT);
  await expect(getSelectedOrderFile(page)).toContainText(fileName);
});

When('I select the order file {string}', async ({ page }, fileName: string) => {
  await selectOrderFile(page, fileName, ORDER_FILE_CONTENT);
});

Given('I removed the order file', async ({ page }) => {
  await removeOrderFile(page);
  await expect(getSelectedOrderFile(page)).toBeHidden();
});

When('I remove the order file', async ({ page }) => {
  await removeOrderFile(page);
});

Given('the server answers with the late orders per branch', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: LATE_ORDERS_PER_BRANCH }));
});

Given('the server answers with the late percentage per branch', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: LATE_PERCENTAGE_PER_BRANCH }));
});

Given('the server rejects the access code', async ({ page }) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({ status: 401, json: WRONG_ACCESS_CODE_ERROR }),
  );
});

When('I ask {string}', async ({ page }, question: string) => {
  await page.getByLabel('Typ je vraag', { exact: true }).fill(question);
  await page.getByRole('button', { name: 'Vraag stellen' }).click();
});

Then('I see the order file {string}', async ({ page }, fileName: string) => {
  await expect(getSelectedOrderFile(page)).toContainText(fileName);
});

Then('I do not see an order file', async ({ page }) => {
  await expect(getSelectedOrderFile(page)).toBeHidden();
});

Then(
  'the chart shows {string} with {int} late orders',
  async ({ page }, groupName: string, lateCount: number) => {
    const groupRow = getChartTable(page).getByRole('row', { name: groupName });
    await expect(groupRow.getByRole('cell')).toHaveText(lateCount.toString());
  },
);

Then(
  'the chart shows {string} with {int}%',
  async ({ page }, groupName: string, latePercentage: number) => {
    const groupRow = getChartTable(page).getByRole('row', { name: groupName });
    await expect(
      groupRow.getByRole('cell', { name: `${latePercentage.toString()}%`, exact: true }),
    ).toBeVisible();
  },
);

Then(
  'the chart shows {string} for {string}',
  async ({ page }, orderCountText: string, groupName: string) => {
    const groupRow = getChartTable(page).getByRole('row', { name: groupName });
    await expect(groupRow.getByRole('cell', { name: orderCountText, exact: true })).toBeVisible();
  },
);

Then('I see the explanation of the answer', async ({ page }) => {
  await expect(getCalculationExplanation(page)).toContainText(LATE_ORDERS_PER_BRANCH.explanation);
});

Then('the explanation shows {string}', async ({ page }, text: string) => {
  await expect(getCalculationExplanation(page).getByText(text, { exact: true })).toBeVisible();
});

Then('the first bar of the chart is {string}', async ({ page }, groupName: string) => {
  await expect(getChartTable(page).getByRole('rowheader').first()).toHaveText(groupName);
});

async function removeOrderFile(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'CSV-bestand verwijderen' }).click();
}

function getSelectedOrderFile(page: Page) {
  return page.getByRole('group', { name: 'Gekozen CSV-bestand' });
}

// The chart figure contains the drawn bars and a table with the same groups in the same order.
// The bars have no accessible names, so the steps read the table.
function getChartTable(page: Page) {
  return page.getByRole('figure', { name: / te late orders per / }).getByRole('table');
}

function getCalculationExplanation(page: Page) {
  return page.getByRole('region', { name: 'Uitleg' });
}
