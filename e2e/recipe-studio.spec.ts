import { expect, test } from '@playwright/test';

test('author creates and publishes a recipe in demo mode', async ({ page }) => {
  await page.goto('/auth');
  await page.getByRole('button', { name: 'Открыть demo-кабинет' }).click();
  await expect(page).toHaveURL('/account');

  await page.getByRole('link', { name: 'Новое блюдо' }).click();
  await page.getByPlaceholder('Например, Golden Chicken Kabsa').fill('Манты с тыквой');
  await page.getByPlaceholder('Основное блюдо').fill('Основное блюдо');
  await page.getByPlaceholder('Кыргызская').fill('Кыргызская');
  await page.getByPlaceholder('Что делает это блюдо особенным?').fill(
    'Домашние манты с сочной тыквой и ароматными специями.',
  );
  await page.getByRole('textbox', { name: 'Ингредиент 1', exact: true }).fill('Тыква');
  await page.getByRole('textbox', { name: 'Количество 1', exact: true }).fill('500 г');
  await page.getByRole('textbox', { name: 'Ингредиент 2', exact: true }).fill('Лук');
  await page.getByRole('textbox', { name: 'Количество 2', exact: true }).fill('2 шт.');
  await page.getByPlaceholder(/Разделяйте шаги/).fill(
    'Замесите тесто и подготовьте начинку.\nСформируйте манты и готовьте на пару сорок минут.',
  );
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Сохранить рецепт' }).click();

  await expect(page).toHaveURL('/account');
  await expect(page.getByRole('heading', { name: 'Манты с тыквой' })).toBeVisible();

  await page.goto('/');
  await expect(page.locator('a[href^="/dish/"]', { hasText: 'Манты с тыквой' }).first()).toBeVisible();
});
