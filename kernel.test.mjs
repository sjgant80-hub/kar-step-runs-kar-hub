import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as K from './kernel.mjs';
import { MAX_QUESTION_ID, validateQuestionId, runChecker, summarizeResult } from './kernel.mjs';

// kernel.test.mjs
// Node.js test suite for kernel.mjs – no import statements required.
// The test runner provides `test`, `describe`, `it` from node:test
// and `assert` from node:assert/strict, plus all named exports from kernel.mjs.

describe('kernel utilities – validation and edge cases', () => {
  // validateQuestionId – good ids
  it('validateQuestionId accepts lowest valid id (1) and highest valid id (MAX)', () => {
    assert.deepStrictEqual(validateQuestionId(1), { ok: true, value: 1 })
    assert.deepStrictEqual(validateQuestionId(MAX_QUESTION_ID), {
      ok: true,
      value: MAX_QUESTION_ID,
    })
  })

  // validateQuestionId – boundary failures
  it('validateQuestionId rejects zero and negative ids', () => {
    assert.deepStrictEqual(validateQuestionId(0), {
      ok: false,
      why: `question id must be between 1 and ${MAX_QUESTION_ID}`,
    })
    assert.deepStrictEqual(validateQuestionId(-5), {
      ok: false,
      why: `question id must be between 1 and ${MAX_QUESTION_ID}`,
    })
  })

  // validateQuestionId – type and integer checks
  it('validateQuestionId rejects non‑number and non‑integer values', () => {
    assert.deepStrictEqual(validateQuestionId('42'), {
      ok: false,
      why: 'question id must be an integer',
    })
    assert.deepStrictEqual(validateQuestionId(3.14), {
      ok: false,
      why: 'question id must be an integer',
    })
  })

  // runChecker – basic behaviour
  it('runChecker passes when answer contains "verified" (case‑insensitive)', () => {
    const res = runChecker('What?', 'This is verified evidence.')
    assert.deepStrictEqual(res, { ok: true, result: true })
  })

  // runChecker – keyword case insensitivity
  it('runChecker is case‑insensitive for the keyword', () => {
    const res = runChecker('Q?', 'This is VERIFIED evidence.')
    assert.deepStrictEqual(res, { ok: true, result: true })
  })

  // runChecker – reject empty question string
  it('runChecker rejects an empty question string', () => {
    const res = runChecker('', 'verified answer')
    assert.deepStrictEqual(res, {
      ok: false,
      why: 'question must be a non‑empty string',
    })
  })

  // runChecker – reject whitespace‑only question string
  it('runChecker rejects a whitespace‑only question string', () => {
    const res = runChecker('   ', 'verified answer')
    assert.deepStrictEqual(res, {
      ok: false,
      why: 'question must be a non‑empty string',
    })
  })

  // runChecker – reject non‑string question (mutation && → || would allow this)
  it('runChecker rejects a non‑string question value', () => {
    const res = runChecker(123, 'verified answer')
    assert.deepStrictEqual(res, {
      ok: false,
      why: 'question must be a non‑empty string',
    })
  })

  // runChecker – reject empty answer string
  it('runChecker rejects an empty answer string', () => {
    const res = runChecker('Q?', '')
    assert.deepStrictEqual(res, {
      ok: false,
      why: 'answer must be a non‑empty string',
    })
  })

  // runChecker – reject whitespace‑only answer string
  it('runChecker rejects a whitespace‑only answer string', () => {
    const res = runChecker('Q?', '   ')
    assert.deepStrictEqual(res, {
      ok: false,
      why: 'answer must be a non‑empty string',
    })
  })

  // summarizeResult – malformed element where ok is false but result is boolean
  it('summarizeResult detects elements with ok:false even if result exists', () => {
    const bad = [{ ok: false, result: true }]
    assert.deepStrictEqual(summarizeResult(bad), {
      ok: false,
      why: 'each result must be a successful runChecker object',
    })
  })

  // summarizeResult – malformed element where result is not boolean
  it('summarizeResult detects elements with non‑boolean result', () => {
    const bad = [{ ok: true, result: 'yes' }]
    assert.deepStrictEqual(summarizeResult(bad), {
      ok: false,
      why: 'each result must be a successful runChecker object',
    })
  })

  // summarizeResult – normal aggregation sanity check
  it('summarizeResult aggregates passed/failed correctly', () => {
    const results = [
      runChecker('Q1', 'verified answer'),
      runChecker('Q2', 'no keyword here'),
      runChecker('Q3', 'also VERIFIED'),
    ]
    const sum = summarizeResult(results)
    assert.deepStrictEqual(sum, {
      ok: true,
      summary: { passed: 2, failed: 1 },
    })
  })
})
