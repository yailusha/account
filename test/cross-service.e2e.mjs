import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { test } from 'node:test';

const account = process.env.E2E_ACCOUNT_URL ?? 'http://localhost:19000/api/account';
const auth = process.env.E2E_AUTH_URL ?? 'http://localhost:19001/api/auth';
const transaction = process.env.E2E_TRANSACTION_URL ?? 'http://localhost:19002/api/transaction';

async function request(base, path, method = 'GET', body) {
  const response = await fetch(base + path, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : undefined; } catch { data = raw; }
  if (!response.ok) throw new Error(method + ' ' + base + path + ' returned ' + response.status + ': ' + raw);
  return data;
}

async function eventually(description, check, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let last;
  do {
    try {
      const result = await check();
      if (result) return result;
    } catch (error) { last = error; }
    await new Promise(resolve => setTimeout(resolve, 500));
  } while (Date.now() < deadline);
  throw new Error('Timed out waiting for ' + description + (last ? ': ' + last.message : ''));
}

function user(suffix, role) {
  const id = randomUUID();
  return {
    userId: id,
    login: 'e2e' + role + suffix,
    password: 'E2e!' + suffix,
    phone: '79' + randomBytes(7).toString('hex').slice(0, 9),
    firstName: 'E2E', lastName: role, middleName: 'Test',
    email: 'e2e-' + id + '@example.test',
  };
}

async function balance(userId) {
  return (await request(account, '/user/' + userId)).balance;
}

async function completedTransactions(userId, type) {
  const query = new URLSearchParams({ userIds: userId, type, status: 'COMPLETED' });
  return (await request(transaction, '?' + query)).items;
}

test('account, auth and transaction work together', { timeout: 240000 }, async () => {
  const suffix = randomBytes(4).toString('hex');
  const sender = user(suffix, 's');
  const recipient = user(suffix, 'r');
  const created = [];
  let testError;
  try {
    await eventually('services to start', async () => {
      await request(account, '/user?take=1');
      await request(transaction, '?take=1');
      const response = await fetch(auth + '/auth/login', { method: 'OPTIONS', signal: AbortSignal.timeout(3000) });
      return response.status < 500;
    }, 90000);

    await request(account, '/user', 'POST', sender);
    created.push(sender);
    assert.equal(await balance(sender.userId), '0');
    await request(account, '/user/' + sender.userId, 'PATCH', { firstName: 'Updated' });
    assert.equal((await request(account, '/user/' + sender.userId)).firstName, 'Updated');

    const tokens = await request(auth, '/auth/login', 'POST', { login: sender.login, password: sender.password });
    assert.ok(tokens.access && tokens.refresh, 'login should return both tokens');
    const refreshed = await request(auth, '/auth/refresh/token', 'POST', { refresh: tokens.refresh });
    assert.ok(refreshed.access && refreshed.refresh, 'refresh should return both tokens');

    await request(account, '/user', 'POST', recipient);
    created.push(recipient);
    await request(transaction, '', 'POST', { userId: sender.userId, amount: '1000', transactionType: 'DEPOSIT' });
    await eventually('deposit and sender balance 1000', async () =>
      (await balance(sender.userId)) === '1000' &&
      (await completedTransactions(sender.userId, 'DEPOSIT')).some(item => item.amount === '1000'));

    await request(transaction, '', 'POST', {
      userId: sender.userId, amount: '250', transactionType: 'TRANSFER', recipient: recipient.userId,
    });
    await eventually('transfer, balances 750 and 250', async () =>
      (await balance(sender.userId)) === '750' &&
      (await balance(recipient.userId)) === '250' &&
      (await completedTransactions(sender.userId, 'WITHDRAWL')).some(item => item.amount === '-250') &&
      (await completedTransactions(recipient.userId, 'DEPOSIT')).some(item => item.amount === '250'));
  } catch (error) {
    testError = error;
  } finally {
    for (const item of created.reverse()) {
      try {
        await request(account, '/user/' + item.userId, 'DELETE');
        assert.equal((await request(account, '/user/' + item.userId)).isDeleted, true);
      } catch (error) {
        testError = testError ? new AggregateError([testError, error], 'Test and cleanup failed') : error;
      }
    }
  }
  if (testError) throw testError;
});
