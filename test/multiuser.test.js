import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createTenantStore, runWithStore, store } from '../src/store.js'

test('tenant settings remain isolated during concurrent message handling', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'whisper-tenant-test-'))
  try {
    const first = createTenantStore(path.join(root, 'first', 'settings.json'))
    const second = createTenantStore(path.join(root, 'second', 'settings.json'))
    const values = await Promise.all([
      runWithStore(first, async () => {
        store.db.prefix = 'first!'
        store.group('group-a').welcome = true
        await new Promise(resolve => setTimeout(resolve, 15))
        store.save()
        return store.db.prefix
      }),
      runWithStore(second, async () => {
        store.db.prefix = 'second!'
        store.group('group-b').antilink = true
        await new Promise(resolve => setTimeout(resolve, 5))
        store.save()
        return store.db.prefix
      })
    ])
    assert.deepEqual(values, ['first!', 'second!'])
    const a = JSON.parse(await fs.readFile(path.join(root, 'first', 'settings.json'), 'utf8'))
    const b = JSON.parse(await fs.readFile(path.join(root, 'second', 'settings.json'), 'utf8'))
    assert.equal(a.prefix, 'first!')
    assert.equal(a.groups['group-a'].welcome, true)
    assert.equal(a.groups['group-b'], undefined)
    assert.equal(b.prefix, 'second!')
    assert.equal(b.groups['group-b'].antilink, true)
    assert.equal(b.groups['group-a'], undefined)
  } finally {
    await fs.rm(root, { recursive: true, force: true })
  }
})
