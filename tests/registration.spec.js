const { test, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

const password = 'SamplePass123';
const submit = '#registerButton';

test.beforeEach(async ({ page }) => {
  const [questions] = await Promise.all([
    page.waitForResponse('**/api/SecurityQuestions/'),
    page.goto('/#/register')
  ]);
  expect(questions.ok()).toBeTruthy();
  await questions.finished();
  await page.getByRole('button', { name: /close welcome banner/i }).click();
  await page.getByRole('button', { name: /dismiss cookie message/i }).click();
});

async function selectQuestion(page) {
  await page.getByRole('combobox').click();
  await page.getByRole('option').first().click();
}

async function fillForm(page, chooseQuestion = true) {
  const email = 'pr7-' + randomUUID() + '@example.test';
  await page.locator('#emailControl').fill(email);
  await page.locator('#passwordControl').fill(password);
  await page.locator('#repeatPasswordControl').fill(password);
  if (chooseQuestion) await selectQuestion(page);
  await page.locator('#securityAnswerControl').fill('Demo answer');
  return email;
}

test('REG-01 Регистрация и вход под новым адресом', async ({ page }) => {
  const email = await fillForm(page);
  await page.locator(submit).click();
  await expect(page).toHaveURL(/#\/login$/);
  await expect(page.getByText(/registration completed successfully/i)).toBeVisible();
  await page.getByLabel('Text field for the login email').fill(email);
  await page.getByLabel('Text field for the login password').fill(password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/#\/search$/);
  await page.locator('#navbarAccount').click();
  await expect(page.getByRole('menuitem').filter({ hasText: email })).toBeVisible();
});

for (const [title, field, value, message] of [
  ['REG-02 Пустой email', 'emailControl', '', 'Please provide an email address.'],
  ['REG-03 Email без @', 'emailControl', 'sample.example.test', 'Email address is not valid.'],
  ['REG-05 Несовпадение паролей', 'repeatPasswordControl', 'Different123', 'Passwords do not match'],
  ['REG-06 Пустой ответ', 'securityAnswerControl', '', 'Please provide an answer to your security question.']
]) {
  test(title, async ({ page }) => {
    await fillForm(page);
    const input = page.locator('#' + field);
    const valid = await input.inputValue();
    const error = page.locator('mat-form-field').filter({ has: input }).locator('mat-error');
    await expect(page.locator(submit)).toBeEnabled();
    await input.fill(value);
    await input.blur();
    await expect(error).toHaveText(message);
    await expect(error).toBeVisible();
    await expect(page.locator(submit)).toBeDisabled();
    await input.fill(valid);
    await input.blur();
    await expect(error).toBeHidden();
    await expect(page.locator(submit)).toBeEnabled();
  });
}

test('REG-04 Нижняя граница пароля', async ({ page }) => {
  await fillForm(page);
  const input = page.locator('#passwordControl');
  const repeat = page.locator('#repeatPasswordControl');
  const error = page.locator('mat-form-field').filter({ has: input }).locator('mat-error');
  await input.fill('Ab12');
  await repeat.fill('Ab12');
  await expect(error).toHaveText('Password must be 5-40 characters long.');
  await expect(error).toBeVisible();
  await expect(page.locator(submit)).toBeDisabled();
  await input.fill('Ab123');
  await repeat.fill('Ab123');
  await expect(error).toBeHidden();
  await expect(page.locator(submit)).toBeEnabled();
});

test('REG-07 Обязательный контрольный вопрос', async ({ page }) => {
  await fillForm(page, false);
  await expect(page.locator(submit)).toBeDisabled();
  await selectQuestion(page);
  await expect(page.locator(submit)).toBeEnabled();
});

test('REG-08 Верхняя граница пароля', async ({ page }) => {
  await fillForm(page);
  const input = page.locator('#passwordControl');
  const limit = 'Ab12'.repeat(10);
  await input.fill(limit);
  await page.locator('#repeatPasswordControl').fill(limit);
  await expect(input).toHaveValue(limit);
  await expect(page.locator(submit)).toBeEnabled();
  await input.press('End');
  await input.press('Z');
  await expect(input).toHaveValue(limit);
  await expect(page.locator(submit)).toBeEnabled();
});
