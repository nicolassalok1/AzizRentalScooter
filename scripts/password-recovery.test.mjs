import test from 'node:test'
import assert from 'node:assert/strict'

let sequence = 0
async function store(hash, initial = null, storageDisabled = false) {
  const values = new Map(initial ? [['aziz-password-recovery', initial]] : [])
  globalThis.window = { location: { hash } }
  globalThis.sessionStorage = {
    getItem: (key) => { if (storageDisabled) throw new Error('disabled'); return values.get(key) ?? null },
    setItem: (key, value) => { if (storageDisabled) throw new Error('disabled'); values.set(key, value) },
    removeItem: (key) => values.delete(key),
  }
  return import(`../src/lib/passwordRecovery.ts?test=${++sequence}`)
}

test('recovery landing is recognized before SDK clears hash; reload retains only UI flag', async () => {
  const recovery = await store('#type=recovery')
  assert.equal(recovery.getPasswordRecoveryRequired(), true)
  assert.equal(sessionStorage.getItem('aziz-password-recovery'), '1')
  const reload = await store('', '1')
  assert.equal(reload.getPasswordRecoveryRequired(), true)
})
test('normal navigation is unaffected; callback notifies listeners and leave clears flag', async () => {
  const recovery = await store('#fleet')
  assert.equal(recovery.getPasswordRecoveryRequired(), false)
  let notifications = 0
  const unsubscribe = recovery.subscribePasswordRecovery(() => notifications++)
  recovery.setPasswordRecoveryRequired(true)
  assert.equal(recovery.getPasswordRecoveryRequired(), true)
  recovery.setPasswordRecoveryRequired(false)
  assert.equal(sessionStorage.getItem('aziz-password-recovery'), null)
  assert.equal(notifications, 2)
  unsubscribe()
  recovery.setPasswordRecoveryRequired(true)
  assert.equal(notifications, 2)
})
test('expired links show recovery UI instead of silently opening the dashboard', async () => {
  const recovery = await store('#error=access_denied&error_code=otp_expired')
  assert.equal(recovery.getPasswordRecoveryRequired(), true)
})
test('recovery remains usable when browser storage is disabled', async () => {
  const recovery = await store('#type=recovery', null, true)
  assert.equal(recovery.getPasswordRecoveryRequired(), true)
  recovery.setPasswordRecoveryRequired(false)
  assert.equal(recovery.getPasswordRecoveryRequired(), false)
})

test('callback cleanup replaces history without preserving auth error or code, keeps unrelated params', async () => {
  const recovery = await store('')
  for (const callback of [
    'https://example.test/?booking=ok#error=access_denied&type=recovery&error_description=expired',
    'https://example.test/?booking=ok&code=test-only-invalid-code',
    'https://example.test/?booking=ok#type=recovery',
  ]) {
    let replaced
    window.location.href = callback
    window.history = { state: { index: 1 }, replaceState: (state, title, url) => { replaced = url; assert.deepEqual(state, { index: 1 }) } }
    recovery.clearAuthCallbackUrl()
    assert.equal(replaced, '/?booking=ok')
  }
})
test('normal URL fragments are not rewritten', async () => {
  const recovery = await store('#fleet')
  window.location.href = 'https://example.test/#fleet'
  window.history = { replaceState: () => assert.fail('normal URL must not change') }
  recovery.clearAuthCallbackUrl()
})
