import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { validateKeyAssessmentAuthoritative, validateKeyMessageAuthoritative } from './keys.js'
import type { FramedKeyAssessment, KeyMessage } from './keys.js'
import type { ReviewEvent } from './review-workflow.js'

const frame = { agent: 'divine', recipient: 'believers', domain: 'devotional', scope: 'universal', genre: 'prayer' } as const

const key = (over: Partial<FramedKeyAssessment> = {}): FramedKeyAssessment => ({
  id: 'mw:assessment:key:psalm-23-4:comfort:v0',
  passageId: 'mw:passage:psalm-23-4',
  contentId: 'mw:content:psalm-23-4:he',
  key: 'comfort',
  scheme: 'semantic-core:v0',
  method: 'mw:key-scheme:semantic-core:v0',
  assessor: 'mw:human:annotator-a',
  reviewer: 'mw:human:reviewer-a',
  evidenceIds: ['mw:evidence:lexicon-comfort'],
  relation: 'expresses',
  frame: { ...frame },
  direction: 2,
  intensity: 3,
  confidence: 0.82,
  weight: 1,
  reviewStatus: 'reviewed',
  ...over
})

const reviewedEvent = (subjectId: string): ReviewEvent => ({
  id: 'mw:review:evt-1',
  subjectId,
  from: 'draft',
  to: 'reviewed',
  at: '2026-10-24T10:00:00Z',
  actor: 'mw:human:reviewer-a',
  reason: 'Lexical evidence supports comfort.',
  evidenceIds: ['mw:evidence:lexicon-comfort'],
  previousEventId: null
})

const disputedEvent = (subjectId: string): ReviewEvent => ({
  id: 'mw:review:evt-2',
  subjectId,
  from: 'reviewed',
  to: 'disputed',
  at: '2026-10-24T11:00:00Z',
  actor: 'mw:human:reviewer-b',
  reason: 'Second reviewer disagrees with frame scope.',
  evidenceIds: ['mw:evidence:frame-objection'],
  previousEventId: 'mw:review:evt-1'
})

const msg = (over: Partial<KeyMessage> = {}): KeyMessage => ({
  id: 'mw:message:psalm-23-4:comfort:v0',
  passageId: 'mw:passage:psalm-23-4',
  method: 'mw:key-scheme:semantic-core:v0',
  frame: { ...frame },
  sourceKeyAssessmentIds: ['mw:assessment:key:psalm-23-4:comfort:v0'],
  message: 'The speaker witnesses trust in guidance amid danger.',
  boundaryNote: 'Not a claim that danger is good.',
  contextNote: 'Individual prayer in Hebrew poetic genre.',
  evidenceIds: ['mw:evidence:lexicon-comfort'],
  reviewStatus: 'reviewed',
  reviewer: 'mw:human:reviewer-a',
  ...over
})

describe('P18-017 chain-authoritative validation', () => {
  it('accepts a reviewed key with a valid chain reaching reviewed', () => {
    const errors = validateKeyAssessmentAuthoritative(key(), [reviewedEvent('mw:assessment:key:psalm-23-4:comfort:v0')])
    assert.deepEqual(errors, [])
  })

  it('rejects a reviewed key when the chain only reaches disputed', () => {
    const errors = validateKeyAssessmentAuthoritative(key(), [
      reviewedEvent('mw:assessment:key:psalm-23-4:comfort:v0'),
      disputedEvent('mw:assessment:key:psalm-23-4:comfort:v0')
    ])
    assert.equal(errors.some(e => e.includes('does not match audited status')), true)
  })

  it('rejects a reviewed key when the chain is empty', () => {
    // Empty chain means status stays 'draft'; claimed 'reviewed' is not honoured.
    const errors = validateKeyAssessmentAuthoritative(key(), [])
    assert.equal(errors.some(e => e.includes('does not match audited status')), true)
  })

  it('accepts a draft key without any review events', () => {
    const draft = key({ reviewStatus: 'draft', reviewer: undefined })
    const errors = validateKeyAssessmentAuthoritative(draft, [])
    assert.deepEqual(errors, [])
  })

  it('rejects a reviewed message whose chain only reaches disputed', () => {
    const errors = validateKeyMessageAuthoritative(msg(), [key()], [
      reviewedEvent('mw:message:psalm-23-4:comfort:v0'),
      disputedEvent('mw:message:psalm-23-4:comfort:v0')
    ])
    assert.equal(errors.some(e => e.includes('does not match audited status')), true)
  })

  it('accepts a reviewed message with a valid chain reaching reviewed', () => {
    const errors = validateKeyMessageAuthoritative(msg(), [key()], [
      reviewedEvent('mw:message:psalm-23-4:comfort:v0')
    ])
    assert.deepEqual(errors, [])
  })

  it('never loosens the base validator: shape errors still surface alongside chain errors', () => {
    const bad = key({ key: 'invalid-key' as any, reviewStatus: 'reviewed' })
    const errors = validateKeyAssessmentAuthoritative(bad, [reviewedEvent(bad.id)])
    assert.equal(errors.some(e => e.includes('controlled candidate registry')), true)
  })
})
