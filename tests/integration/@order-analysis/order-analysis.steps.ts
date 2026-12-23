import type {
  AnsweredQuestion,
  AskRequest,
  ErrorBody,
  HelpAnswer,
  UnsupportedQuestion,
} from '@open-api/voila-server';
import {
  expect,
  Given,
  type Locator,
  type Page,
  readDemoOrderFile,
  selectOrderFile,
  Then,
  When,
} from '../../fixtures';

/** A small order file. The fixed answers of the server do not depend on its content. */
const ORDER_FILE_CONTENT = 'vestiging,vervoerder,beloofde_leverdatum,werkelijke_leverdatum\n';

/** The answer of the server to a question about the late orders per branch, in the server order. */
const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: false },
    { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'Utrecht heeft de meeste te late orders: 9 van 60.',
  explanation:
    'Per vestiging is het aantal te late orders geteld. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

/** The answer of the server to a question about the late percentage per branch. */
const LATE_PERCENTAGE_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vestiging',
  groups: [
    { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: true },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: false },
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'Zwolle heeft het hoogste percentage te laat: 40% (4 van 10 orders).',
  explanation:
    'Per vestiging is het percentage te late orders berekend: de te late orders gedeeld door de geleverde orders van die vestiging. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

/** The answer of the server to a question about the revenue, in the format of the server. */
const MISSING_REVENUE: UnsupportedQuestion = {
  status: 'unsupported',
  missingData: ['omzet per order'],
  explanation:
    'Deze vraag is niet te beantwoorden met dit bestand. Er ontbreekt: omzet per order. Het bestand bevat alleen de kolommen: vestiging, vervoerder, beloofde_leverdatum, werkelijke_leverdatum.',
};

/** The answer of the server to an unsupported question when the agent names no missing data. */
const MISSING_UNKNOWN_DATA: UnsupportedQuestion = {
  status: 'unsupported',
  missingData: [],
  explanation:
    'Deze vraag is niet te beantwoorden met dit bestand. Er ontbreekt: gegevens die niet in het bestand staan. Het bestand bevat alleen de kolommen: vestiging, vervoerder, beloofde_leverdatum, werkelijke_leverdatum.',
};

/** The answer of the server to a question about what the user can ask. */
const HELP_ANSWER: HelpAnswer = { status: 'help' };

/** The answer of the server to a wrong access code. */
const WRONG_ACCESS_CODE_ERROR: ErrorBody = {
  error: 'De toegangscode is onjuist.',
};

/** The label of the question field: one label before the first answer, one after it. */
const QUESTION_FIELD_LABEL = /^(Stel een vraag over je orders|Stel een vervolgvraag)$/;

/** The accessible name of each chart, for example "Aantal te late orders per vestiging". */
const CHART_NAME = / te late orders per /;

/** The text in the card of an unsupported question. */
const UNSUPPORTED_QUESTION_TEXT = 'Dit bestand kan deze vraag niet beantwoorden.';

/** The text in the card of a help question. */
const HELP_TEXT = 'Je kunt vragen stellen over te late leveringen.';

/** The names of the example questions in a card of the conversation. */
const EXAMPLE_QUESTIONS_NAME = /^(Dit kun je wel vragen:|Probeer bijvoorbeeld:)$/;

/** The line under a waiting question. */
const WAITING_TEXT = 'De AI-assistent kiest de berekening…';

/** The page of a server that fails without the JSON error body of voila-server. */
const SERVER_FAILURE_PAGE = '<html><body>Internal Server Error</body></html>';

Given('I selected the order file {string}', async ({ page }, fileName: string) => {
  await selectOrderFile(page, fileName, ORDER_FILE_CONTENT);
  await expect(getSelectedOrderFile(page)).toContainText(fileName);
});

When('I select the order file {string}', async ({ page }, fileName: string) => {
  await selectOrderFile(page, fileName, ORDER_FILE_CONTENT);
});

When('I drop the order file {string}', async ({ page }, fileName: string) => {
  const dataTransfer = await page.evaluateHandle(
    ({ name, content }) => {
      const droppedFiles = new DataTransfer();
      droppedFiles.items.add(new File([content], name, { type: 'text/csv' }));
      return droppedFiles;
    },
    { name: fileName, content: ORDER_FILE_CONTENT },
  );
  const dropArea = page.getByRole('group', { name: 'Nog geen CSV-bestand' });
  await dropArea.dispatchEvent('dragenter', { dataTransfer });
  await dropArea.dispatchEvent('dragover', { dataTransfer });
  await dropArea.dispatchEvent('drop', { dataTransfer });
});

Given('I selected the demo order file', async ({ page }) => {
  await selectOrderFile(page, 'demo-orders.csv', readDemoOrderFile());
  await expect(getSelectedOrderFile(page)).toContainText('112 orders');
});

When('I select the demo order file', async ({ page }) => {
  await selectOrderFile(page, 'demo-orders.csv', readDemoOrderFile());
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

Given('the server answers that the revenue is missing', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: MISSING_REVENUE }));
});

Given('the server answers that unknown data is missing', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: MISSING_UNKNOWN_DATA }));
});

Given('the server answers that the user asks for help', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: HELP_ANSWER }));
});

Given('the server rejects the access code', async ({ page }) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({ status: 401, json: WRONG_ACCESS_CODE_ERROR }),
  );
});

Given(
  'the server answers with the error {string} and status {int}',
  async ({ page }, errorMessage: string, status: number) => {
    const errorBody: ErrorBody = { error: errorMessage };
    await page.route('**/api/ask', (route) => route.fulfill({ status, json: errorBody }));
  },
);

Given('the server cannot be reached', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.abort('connectionrefused'));
});

Given('the server fails without an error message', async ({ page }) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({ status: 500, contentType: 'text/html', body: SERVER_FAILURE_PAGE }),
  );
});

// The fake clock of the page lets a step move the time forward. The route never answers.
Given('the server answers slowly', async ({ page }) => {
  await page.clock.install();
  await page.route('**/api/ask', () => new Promise<void>(() => undefined));
});

When('{int} seconds pass', async ({ page }, seconds: number) => {
  await page.clock.runFor(seconds * 1000);
});

Given(
  'I asked {string} about the order file {string}',
  async ({ page }, question: string, fileName: string) => {
    await selectOrderFile(page, fileName, ORDER_FILE_CONTENT);
    await askQuestion(page, question);
    await expect(getConversationCard(page, question)).toBeVisible();
  },
);

When('I ask {string}', async ({ page }, question: string) => {
  await askQuestion(page, question);
});

When('I type {string} and press Enter', async ({ page }, question: string) => {
  await getQuestionField(page).fill(question);
  await getQuestionField(page).press('Enter');
});

When('I type {string} and press Shift+Enter', async ({ page }, question: string) => {
  await getQuestionField(page).fill(question);
  await getQuestionField(page).press('Shift+Enter');
});

Then('the question field shows a new line after {string}', async ({ page }, question: string) => {
  await expect(getQuestionField(page)).toHaveValue(`${question}\n`);
});

Then('I do not see the example questions', async ({ page }) => {
  await expect(page.getByRole('list', { name: 'Probeer bijvoorbeeld:' })).toBeHidden();
});

Then('the question field shows {string}', async ({ page }, question: string) => {
  await expect(getQuestionField(page)).toHaveValue(question);
});

Then('I cannot change the question', async ({ page }) => {
  await expect(getQuestionField(page)).not.toBeEditable();
});

Then(
  'the last step of the conversation is the waiting question {string}',
  async ({ page }, question: string) => {
    const lastStep = page.getByRole('list', { name: 'Gesprek' }).getByRole('listitem').last();
    await expect(lastStep.getByRole('heading', { name: question, exact: true })).toBeVisible();
    await expect(lastStep.getByText(WAITING_TEXT, { exact: true })).toBeVisible();
  },
);

Then('I do not see a waiting question', async ({ page }) => {
  await expect(page.getByText(WAITING_TEXT, { exact: true })).toBeHidden();
});

Then('the question field is empty', async ({ page }) => {
  await expect(getQuestionField(page)).toHaveValue('');
});

Then('I see the order file {string}', async ({ page }, fileName: string) => {
  await expect(getSelectedOrderFile(page)).toContainText(fileName);
});

Then('I do not see an order file', async ({ page }) => {
  await expect(getSelectedOrderFile(page)).toBeHidden();
});

Then('I see the text {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible();
});

Then('I do not see the text {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeHidden();
});

Then('I see the field {string}', async ({ page }, name: string) => {
  await expect(page.getByRole('textbox', { name, exact: true })).toBeVisible();
});

Then('I do not see the field {string}', async ({ page }, name: string) => {
  await expect(page.getByRole('textbox', { name, exact: true })).toBeHidden();
});

Then('I do not see a chart', async ({ page }) => {
  await expect(getChart(page)).toBeHidden();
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
  await expect(getAnswerCard(page)).toContainText(LATE_ORDERS_PER_BRANCH.explanation);
});

Then('the answer card shows {string}', async ({ page }, text: string) => {
  await expect(getAnswerCard(page)).toContainText(text);
});

Then('the answer card has the heading {string}', async ({ page }, heading: string) => {
  await expect(getAnswerCard(page).getByRole('heading', { level: 2 })).toHaveAccessibleName(
    heading,
  );
});

Then('I see the choice {string}', async ({ page }, choice: string) => {
  await expect(getAnswerCard(page).getByText(choice, { exact: true })).toBeVisible();
});

Then('the first bar of the chart is {string}', async ({ page }, groupName: string) => {
  await expect(getChartTable(page).getByRole('rowheader').first()).toHaveText(groupName);
});

Then('I see {int} answer card(s)', async ({ page }, answerCardCount: number) => {
  await expect(getAnswerCards(page)).toHaveCount(answerCardCount);
});

Then('I do not see an answer card', async ({ page }) => {
  await expect(getAnswerCards(page)).toHaveCount(0);
});

Then('I see the answer card {string}', async ({ page }, question: string) => {
  await expect(getConversationCard(page, question).getByRole('figure')).toBeVisible();
});

Then(
  'the answer card {string} shows {string} with {int} late orders',
  async ({ page }, question: string, groupName: string, lateCount: number) => {
    const groupRow = getConversationCard(page, question)
      .getByRole('table')
      .getByRole('row', { name: groupName });
    await expect(groupRow.getByRole('cell')).toHaveText(lateCount.toString());
  },
);

Then(
  'the answer card {string} shows {string} with {int}%',
  async ({ page }, question: string, groupName: string, latePercentage: number) => {
    const groupRow = getConversationCard(page, question)
      .getByRole('table')
      .getByRole('row', { name: groupName });
    await expect(
      groupRow.getByRole('cell', { name: `${latePercentage.toString()}%`, exact: true }),
    ).toBeVisible();
  },
);

Then(
  'the server receives {string} as an earlier question',
  async ({ page }, earlierQuestion: string) => {
    await expect
      .poll(async () => (await getLastAskRequest(page))?.earlierQuestions)
      .toEqual([earlierQuestion]);
  },
);

Then('I see that the question {string} cannot be answered', async ({ page }, question: string) => {
  await expect(
    getConversationCard(page, question).getByText(UNSUPPORTED_QUESTION_TEXT, { exact: true }),
  ).toBeVisible();
});

Then('I see the help card {string}', async ({ page }, question: string) => {
  await expect(
    getConversationCard(page, question).getByText(HELP_TEXT, { exact: true }),
  ).toBeVisible();
});

Then('the card of the question {string} shows no chart', async ({ page }, question: string) => {
  const conversationCard = getConversationCard(page, question);
  await expect(conversationCard).toBeVisible();
  await expect(conversationCard.getByRole('figure')).toHaveCount(0);
});

Then(
  'the card of the question {string} shows no example questions',
  async ({ page }, question: string) => {
    const conversationCard = getConversationCard(page, question);
    await expect(conversationCard).toBeVisible();
    await expect(conversationCard.getByRole('list', { name: EXAMPLE_QUESTIONS_NAME })).toBeHidden();
  },
);

Then('I do not see the missing data', async ({ page }) => {
  await expect(page.getByText(/^Er ontbreekt:/)).toBeHidden();
});

Then(
  'I see the table {string} with {int} orders',
  async ({ page }, name: string, orderCount: number) => {
    await expect(getOrderRows(page.getByRole('table', { name, exact: true }))).toHaveCount(
      orderCount,
    );
  },
);

// The panel of the sheet has a fixed position, so the dialog element itself has no size. The
// title of the dialog shows that the dialog is visible.
Then('I see the dialog {string}', async ({ page }, name: string) => {
  await expect(getDialog(page, name).getByRole('heading', { name, exact: true })).toBeVisible();
});

// A closed dialog leaves the page. The dialog element without a size counts as hidden while it
// is open, so this step checks that it is gone.
Then('I do not see the dialog {string}', async ({ page }, name: string) => {
  await expect(getDialog(page, name)).toHaveCount(0);
});

Then('I do not see the table {string}', async ({ page }, name: string) => {
  await expect(page.getByRole('table', { name, exact: true })).toBeHidden();
});

Then('the table has the columns {string}', async ({ page }, columnNames: string) => {
  await expect(getOrderTable(page).getByRole('columnheader')).toHaveText(columnNames.split(', '));
});

Then('the first order in the table is {string}', async ({ page }, orderId: string) => {
  await expect(getOrderRows(getOrderTable(page)).first().getByRole('cell').first()).toHaveText(
    orderId,
  );
});

// A screen reader reads the name of each cell. An empty cell has the name "Leeg", not its dash.
Then('the first order in the table shows {string}', async ({ page }, cellNames: string) => {
  const expectedCellNames = cellNames.split(', ');
  const orderCells = getOrderRows(getOrderTable(page)).first().getByRole('cell');

  await expect(orderCells).toHaveCount(expectedCellNames.length);

  for (const [cellIndex, cellName] of expectedCellNames.entries()) {
    await expect(orderCells.nth(cellIndex)).toHaveAccessibleName(cellName);
  }
});

async function askQuestion(page: Page, question: string): Promise<void> {
  await getQuestionField(page).fill(question);
  await page.getByRole('button', { name: 'Vraag stellen' }).click();
}

function getQuestionField(page: Page) {
  return page.getByRole('textbox', { name: QUESTION_FIELD_LABEL });
}

async function removeOrderFile(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'CSV-bestand sluiten' }).click();
}

function getDialog(page: Page, name: string) {
  return page
    .getByRole('dialog', { name, exact: true })
    .or(page.getByRole('alertdialog', { name, exact: true }));
}

function getSelectedOrderFile(page: Page) {
  return page.getByRole('group', { name: 'Gekozen CSV-bestand' });
}

// Each card of the conversation is a region with the question as its name.
function getConversationCard(page: Page, question: string) {
  return page.getByRole('region', { name: question, exact: true });
}

function getAnswerCards(page: Page) {
  return page.getByRole('region').filter({ has: page.getByRole('figure', { name: CHART_NAME }) });
}

// The newest answer card is the last one in the conversation.
function getAnswerCard(page: Page) {
  return getAnswerCards(page).last();
}

function getOrderTable(page: Page) {
  return page.getByRole('table', { name: 'Orders', exact: true });
}

// The header row has column headers and no cells, so only the rows of the orders remain.
function getOrderRows(table: Locator) {
  return table.getByRole('row').filter({ has: table.page().getByRole('cell') });
}

function getChart(page: Page) {
  return getAnswerCard(page).getByRole('figure', { name: CHART_NAME });
}

// The chart figure contains the drawn bars and a table with the same groups in the same order.
// The bars have no accessible names, so the steps read the table.
function getChartTable(page: Page) {
  return getChart(page).getByRole('table');
}

// The fixed answers come from `page.route`, so the steps read the request body from the page.
async function getLastAskRequest(page: Page): Promise<AskRequest | undefined> {
  const askRequests = (await page.requests()).filter((request) =>
    request.url().endsWith('/api/ask'),
  );
  return askRequests.at(-1)?.postDataJSON() as AskRequest | undefined;
}
