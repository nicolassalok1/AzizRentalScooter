import test from 'node:test'
import assert from 'node:assert/strict'
import { changePassword, revokePasswordSessions, validateNewPassword } from '../src/lib/passwordChange.ts'

const example = 'test-only-new-password'
test('rejects short or mismatched passwords', () => {
  assert.ok(validateNewPassword('short', 'short'))
  assert.ok(validateNewPassword(example, `${example}!`))
  assert.equal(validateNewPassword(example, example), null)
})
test('validates session before any password mutation', async () => {
  let mutations = 0
  const auth = {
    getUser: async () => ({ data: { user: null }, error: null }),
    updateUser: async () => { mutations++; return { error: null } },
    signOut: async () => ({ error: null }),
  }
  await assert.rejects(changePassword(auth, example), /session has expired/)
  assert.equal(mutations, 0)
})
test('updates only the authenticated user and revokes globally afterwards', async () => {
  const steps = []
  const auth = {
    getUser: async () => { steps.push('verify'); return { data: { user: {} }, error: null } },
    updateUser: async (attributes) => { assert.deepEqual(attributes, { password: example }); steps.push('update'); return { error: null } },
    signOut: async (options) => { assert.deepEqual(options, { scope: 'global' }); steps.push('revoke'); return { error: null } },
  }
  await changePassword(auth, example)
  await revokePasswordSessions(auth)
  assert.deepEqual(steps, ['verify', 'update', 'verify', 'revoke'])
})
test('backend errors are not exposed; a rejected change is not success', async () => {
  const auth = {
    getUser: async () => ({ data: { user: {} }, error: null }),
    updateUser: async () => ({ error: new Error('private backend details') }),
    signOut: async () => ({ error: null }),
  }
  await assert.rejects(changePassword(auth, example), (error) => !error.message.includes('private backend details'))
})
test('revocation failures are distinct from password-change failures and can be retried', async () => {
  let calls = 0
  const auth = {
    getUser: async () => ({ data: { user: {} }, error: null }),
    signOut: async () => ({ error: calls++ === 0 ? new Error('private') : null }),
  }
  await assert.rejects(revokePasswordSessions(auth), /password was changed/)
  await revokePasswordSessions(auth)
  assert.equal(calls, 2)
})
test('missing or expired session never claims global revocation success', async () => {
  let calls = 0
  for (const response of [
    { data: { user: null }, error: null },
    { data: { user: {} }, error: new Error('expired') },
  ]) {
    await assert.rejects(revokePasswordSessions({
      getUser: async () => response,
      signOut: async () => { calls++; return { error: null } },
    }), /requires a valid session/)
  }
  assert.equal(calls, 0)
})
