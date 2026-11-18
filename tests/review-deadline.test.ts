import {test} from 'node:test';import assert from 'node:assert/strict';
import {reviewDeadline} from '../src/lib/performance';
test('Un rendez-vous passé ou reporté ne déplace pas l’échéance de la campagne',()=>{assert.equal(reviewDeadline({meeting_at:'2026-11-01T10:00Z'},{ends_on:'2026-11-22'}),'2026-11-22');assert.equal(reviewDeadline({meeting_at:'2026-12-01T10:00Z'},{ends_on:'2026-11-22'}),'2026-11-22')});
