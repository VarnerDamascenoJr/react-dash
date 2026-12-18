import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import type { SalesAnalyticsDocument } from '../../src/analytics/analytics.types';
import { loadLocalSalesApi, readSalesApiEnv, signInWithDemoAccount } from './salesApiFlow';

// These assertions rely on a single completed sale in a disposable database.
const saleId = process.env.PORTFOLIO_SALE_ID;
const env = readSalesApiEnv();
test.skip(!saleId || !env.supportApiKey, 'See the optional Sales API checks in docs/testing.md.');
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('an empty live event shows zero and disables exports that require rows', async ({ page }) => {
  await loadLocalSalesApi(page, { ...env, salesEventId: randomUUID() });
  const events = page.locator('.kpiCard').filter({ hasText: 'Eventos coletados' });
  await expect(events.locator('strong')).toHaveText('0');
  for (const name of ['CSV de eventos', 'CSV de janelas', 'PNG de janelas', 'PNG de tipos de evento']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeDisabled();
  }
  await expect(page.getByRole('button', { name: 'JSON completo' })).toBeEnabled();
});

test('reconciles the actual payment, issued tickets and admission with dashboard KPIs', async ({ page }) => {
  await loadLocalSalesApi(page, env);
  for (const [label, value] of [
    ['Vendas concluídas', '1'],
    ['Ingressos emitidos', '2'],
    ['Check-ins', '1'],
  ]) {
    const card = page.locator('.kpiCard').filter({ hasText: label });
    await expect(card.locator('strong')).toHaveText(value);
  }
  await expect(page.locator('.kpiCard').filter({ hasText: 'Receita observada' }))
    .toContainText(/200,00/);
});

test('downloads the exact live export and includes the correlated sale in CSV', async ({ page }) => {
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url().includes('/analytics/export?') && r.ok()),
    loadLocalSalesApi(page, env),
  ]);
  const document: SalesAnalyticsDocument = await response.json();
  expect(document.events.some(e => e.saleId === saleId && e.eventType === 'checkin.completed')).toBe(true);
  await page.getByRole('link', { name: 'Exportações' }).click();
  for (const name of ['JSON completo', 'CSV de eventos']) {
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name, exact: true }).click();
    const content = await readFile(await (await pending).path(), 'utf8');
    if (name === 'JSON completo') expect(JSON.parse(content)).toEqual(document);
    else expect(content).toContain(saleId);
  }
});

test('recovers from a real 403 without persisting either API key', async ({ page }) => {
  const checkInKey = process.env.SALES_CHECK_IN_API_KEY;
  if (!checkInKey || !env.supportApiKey) {
    throw new Error('Set SALES_CHECK_IN_API_KEY and SALES_SUPPORT_API_KEY for the role check.');
  }
  await signInWithDemoAccount(page);
  await page.getByRole('link', { name: 'Configuração' }).click();
  await page.getByLabel('Evento de vendas', { exact: true }).fill(env.salesEventId);
  const field = page.getByLabel('Chave da API', { exact: true });
  const load = page.getByRole('button', { name: 'Carregar API', exact: true });
  await field.fill(checkInKey);
  const [forbidden] = await Promise.all([
    page.waitForResponse(r => r.url().includes('/analytics/export?')),
    load.click(),
  ]);
  expect(forbidden.status()).toBe(403);
  await expect(page.getByText(/não tem permissão.*Exibindo dados de demonstração/)).toBeVisible();
  await field.fill(env.supportApiKey);
  await load.click();
  await expect(page.getByText('API do Sales', { exact: true })).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  expect(stored.includes(checkInKey) || stored.includes(env.supportApiKey)).toBe(false);
  await page.reload();
  await expect(field).toHaveValue('');
});
