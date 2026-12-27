import test from 'node:test';
import assert from 'node:assert/strict';
import { previous } from '../examples/demo.mjs';
import { checkUpdate, transition, validateApplication } from '../src/coordination.mjs';

const at = '2026-06-02T14:00:00Z';
const later = '2026-06-02T15:00:00Z';
const reserved = {
  ...structuredClone(previous[0]),
  status: 'reserved',
  reserved_at: '2026-06-02T12:00:00Z',
  updated_at: '2026-06-02T12:00:00Z',
  submitted_on: null,
  note: undefined
};
delete reserved.note;

const sentWithoutActor = transition(reserved, {
  status: 'submitted', at, submitted_on: at, evidence: 'receipt-1'
});
const sentWithAgent = transition(reserved, {
  status: 'submitted', at, submitted_on: at, evidence: 'receipt-1', actor: 'Agent 1'
});

test('legacy records and transitions without actor remain valid', () => {
  validateApplication(previous[0]);
  validateApplication(sentWithoutActor);
  checkUpdate(reserved, sentWithoutActor);
  assert.equal(Object.hasOwn(sentWithoutActor.history[0], 'actor'), false);
  assert.equal(sentWithoutActor.history[0].actor, undefined);

  const legacy = {
    ...sentWithoutActor,
    history: [{ from: 'reserved', to: 'submitted', at, evidence: 'receipt-1' }]
  };
  validateApplication(legacy);
  const reviewed = transition(legacy, { status: 'under_review', at: later, evidence: 'review-1' });
  checkUpdate(legacy, reviewed);
  assert.equal(Object.hasOwn(reviewed.history[0], 'actor'), false);
  assert.equal(Object.hasOwn(reviewed.history[1], 'actor'), false);
  assert.deepEqual(reviewed.history[0], legacy.history[0]);
});

test('transitions keep a provided actor on the new history event', () => {
  checkUpdate(reserved, sentWithAgent);
  assert.equal(sentWithAgent.history[0].actor, 'Agent 1');
  const human = transition(reserved, {
    status: 'uncertain', at, evidence: 'No receipt after click', actor: 'human'
  });
  checkUpdate(reserved, human);
  assert.equal(human.history[0].actor, 'human');
  const next = transition(sentWithAgent, {
    status: 'under_review', at: later, evidence: 'review-1', actor: 'Agent 2'
  });
  checkUpdate(sentWithAgent, next);
  assert.equal(next.history[0].actor, 'Agent 1');
  assert.equal(next.history[1].actor, 'Agent 2');
});

test('invalid actor values are rejected', () => {
  for (const actor of [1, true, {}, [], null, '', '   ', '\n\t']) {
    assert.throws(() => transition(reserved, {
      status: 'submitted', at, submitted_on: at, evidence: 'receipt-1', actor
    }), /Invalid actor/);
    const bad = structuredClone(sentWithoutActor);
    bad.history[0].actor = actor;
    assert.throws(() => validateApplication(bad), /Invalid actor/);
  }
});

test('prior history events cannot rewrite, add or strip actor', () => {
  const reviewed = transition(sentWithAgent, {
    status: 'under_review', at: later, evidence: 'review-1', actor: 'Agent 2'
  });
  checkUpdate(sentWithAgent, reviewed);

  const rewritten = structuredClone(reviewed);
  rewritten.history[0].evidence = 'changed';
  assert.throws(() => checkUpdate(sentWithAgent, rewritten), /preserved/);

  const altered = structuredClone(reviewed);
  altered.history[0].actor = 'human';
  assert.throws(() => checkUpdate(sentWithAgent, altered), /preserved/);

  const stripped = structuredClone(reviewed);
  delete stripped.history[0].actor;
  assert.throws(() => checkUpdate(sentWithAgent, stripped), /preserved/);

  const legacyReviewed = transition(sentWithoutActor, {
    status: 'under_review', at: later, evidence: 'review-1'
  });
  checkUpdate(sentWithoutActor, legacyReviewed);
  const added = structuredClone(legacyReviewed);
  added.history[0].actor = 'human';
  assert.throws(() => checkUpdate(sentWithoutActor, added), /preserved/);
});

test('human resolution of uncertain submissions works with and without actor', () => {
  const uncertain = transition(reserved, {
    status: 'uncertain', at, evidence: 'No receipt after click'
  });
  validateApplication(uncertain);

  const submitted = transition(uncertain, {
    status: 'submitted', at: later, submitted_on: later, evidence: 'receipt-2'
  });
  checkUpdate(uncertain, submitted);
  assert.equal(Object.hasOwn(submitted.history.at(-1), 'actor'), false);

  const submittedByHuman = transition(uncertain, {
    status: 'submitted', at: later, submitted_on: later, evidence: 'receipt-2', actor: 'human'
  });
  checkUpdate(uncertain, submittedByHuman);
  assert.equal(submittedByHuman.history.at(-1).actor, 'human');
  assert.equal(Object.hasOwn(submittedByHuman.history[0], 'actor'), false);

  const notSubmitted = transition(uncertain, {
    status: 'not_submitted', at: later, evidence: 'Confirmed the form was never sent'
  });
  checkUpdate(uncertain, notSubmitted);
  assert.equal(Object.hasOwn(notSubmitted.history.at(-1), 'actor'), false);

  const notSubmittedByHuman = transition(uncertain, {
    status: 'not_submitted', at: later, evidence: 'Confirmed the form was never sent', actor: 'human'
  });
  checkUpdate(uncertain, notSubmittedByHuman);
  assert.equal(notSubmittedByHuman.history.at(-1).actor, 'human');
});
