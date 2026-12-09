// kernel.mjs
// Pure utility functions for a client‑side deterministic checker.
// No imports, no I/O, all errors reported via {ok:false, why:…}

export const MAX_QUESTION_ID = 9999

// Helper: ensure a value is a non‑empty string.
function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0
}

/**
 * Validate that a question identifier is a positive integer within the allowed range.
 * @param {any} id – the identifier to validate
 * @returns {{ok:true,value:number}|{ok:false,why:string}}
 */
export function validateQuestionId(id) {
  if (typeof id !== 'number' || !Number.isInteger(id)) {
    return { ok: false, why: 'question id must be an integer' }
  }
  if (id <= 0 || id > MAX_QUESTION_ID) {
    return { ok: false, why: `question id must be between 1 and ${MAX_QUESTION_ID}` }
  }
  return { ok: true, value: id }
}

/**
 * Run a very small deterministic “single‑question” checker.
 * The rule is deliberately simple: the answer must contain the word
 * “verified” (case‑insensitive) and must be a non‑empty string.
 *
 * @param {string} question – the question text (only checked for being a string)
 * @param {string} answer   – the AI‑generated answer to be checked
 * @returns {{ok:true,result:boolean}|{ok:false,why:string}}
 */
export function runChecker(question, answer) {
  if (!isNonEmptyString(question)) {
    return { ok: false, why: 'question must be a non‑empty string' }
  }
  if (!isNonEmptyString(answer)) {
    return { ok: false, why: 'answer must be a non‑empty string' }
  }
  const passes = /verified/i.test(answer)
  return { ok: true, result: passes }
}

/**
 * Summarise an array of checker results.
 * Each element must be the object returned by `runChecker` with ok:true.
 *
 * @param {Array<{ok:true,result:boolean}>} results
 * @returns {{ok:true,summary:{passed:number,failed:number}}|
 *          {ok:false,why:string}}
 */
export function summarizeResult(results) {
  if (!Array.isArray(results)) {
    return { ok: false, why: 'results must be an array' }
  }
  let passed = 0
  let failed = 0
  for (const r of results) {
    if (
      !r ||
      typeof r !== 'object' ||
      r.ok !== true ||
      typeof r.result !== 'boolean'
    ) {
      return { ok: false, why: 'each result must be a successful runChecker object' }
    }
    if (r.result) passed++
    else failed++
  }
  return { ok: true, summary: { passed, failed } }
}
