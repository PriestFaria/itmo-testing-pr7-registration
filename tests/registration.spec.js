const { test, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

const password = 'SamplePass123';
const submit = '#registerButton';

test.beforeEach(async ({ page }) => {
  await page.goto('/#/register');
  await expect(page.locator('#emailControl')).toBeVisible();
  const dismiss = page.getByRole('button', { name: /close welcome banner/i });
  await dismiss.click();
  const cookies = page.getByRole('button', { name: /dismiss cookie message/i });
  await cookies.click();
});

async function fillForm(page, chooseQuestion = true) {
  await page.locator('#emailControl').fill('pr7-' + randomUUID() + '@example.test');
  await page.locator('#passwordControl').fill(password);
  await page.locator('#repeatPasswordControl').fill(password);
  if (chooseQuestion) {
    await page.getByRole('combobox').click();
    await page.getByRole('option').first().click();
  }
  await page.locator('#securityAnswerControl').fill('Synthetic answer');
}

test('REG-01 Успешная регистрация', async ({ page }) => {
  await fillForm(page);
  await page.locator(submit).click();
  await expect(page).toHaveURL(/#\/login$/);
  await expect(page.getByText(/registration completed successfully/i)).toBeVisible();
});

for (const [title, field, value] of [
  ['REG-02 Обязательный email', 'emailControl', ''],
  ['REG-03 Формат email', 'emailControl', 'sample.example.test'],
  ['REG-04 Короткий пароль', 'passwordControl', 'abcd'],
  ['REG-05 Подтверждение отличается', 'repeatPasswordControl', 'Different123'],
  ['REG-06 Обязательный ответ', 'securityAnswerControl', '']
]) {
  test(title, async ({ page }) => {
    await fillForm(page);
    await expect(page.locator(submit)).toBeEnabled();
    const input = page.locator('#' + field);
    await input.fill(value);
    if (field === 'passwordControl') await page.locator('#repeatPasswordControl').fill(value);
    await input.focus();
    await input.blur();
    await expect(page.locator('mat-form-field').filter({ has: input }).locator('mat-error')).toBeVisible();
    await expect(page.locator(submit)).toBeDisabled();
  });
}

test('REG-07 Обязательный контрольный вопрос', async ({ page }) => {
  await fillForm(page, false);
  await expect(page.locator(submit)).toBeDisabled();
  await page.getByRole('combobox').click();
  await page.getByRole('option').first().click();
  await expect(page.locator(submit)).toBeEnabled();
});
