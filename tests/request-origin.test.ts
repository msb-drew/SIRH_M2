import {test} from 'node:test';import assert from 'node:assert/strict';import {isSameRequestOrigin} from '../src/lib/request-origin';
test('Origine : conserve le contrôle même si Next canonicalise localhost',()=>{
 assert.equal(isSameRequestOrigin('http://127.0.0.1:3003','127.0.0.1:3003','http://localhost:3003/api/avatar'),true);
 assert.equal(isSameRequestOrigin('https://preview.vercel.app','preview.vercel.app','https://preview.vercel.app/api/avatar'),true);
});
test('Origine : refuse absence, domaine ou port différent, et protocole différent',()=>{
 for(const origin of [null,'null','https://evil.test','http://preview.vercel.app','https://preview.vercel.app:444','https://user:pw@preview.vercel.app'])assert.equal(isSameRequestOrigin(origin,'preview.vercel.app','https://preview.vercel.app/api/avatar'),false);
});
