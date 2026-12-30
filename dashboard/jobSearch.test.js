import assert from 'node:assert/strict';
import test from 'node:test';
import { buildApplicationDraft, buildJobSearchLinks } from './jobSearch.js';

test('builds Rwanda and worldwide remote searches with part-time filters', () => {
  const links = buildJobSearchLinks({
    roles: 'Full-Stack Developer, Frontend Developer, Backend Developer, AI Integration',
    location: 'Rwanda',
    employmentType: 'Part-time'
  });
  const rwandaLink = new URL(links.find(({ label }) => label.startsWith('Job in Rwanda:')).url);
  const localLinkedIn = new URL(links.find(({ label }) => label.startsWith('Search LinkedIn in')).url);
  const remoteLinkedIn = new URL(links.find(({ label }) => label.includes('remote roles')).url);

  assert.equal(rwandaLink.searchParams.get('filter_titles_field'), 'Full-Stack Developer');
  assert.equal(localLinkedIn.searchParams.get('f_JT'), 'P');
  assert.match(localLinkedIn.searchParams.get('keywords'), /Frontend Developer/);
  assert.equal(remoteLinkedIn.searchParams.get('location'), 'Worldwide');
  assert.equal(remoteLinkedIn.searchParams.get('f_WT'), '2');
  assert.equal(remoteLinkedIn.searchParams.get('f_JT'), 'P');
});

test('builds an editable application draft from portfolio facts without submitting it', () => {
  const draft = buildApplicationDraft({
    role: 'Part-time Full-Stack Developer',
    company: 'Example Company',
    requirements: 'JavaScript and API development',
    profile: {
      name: 'Ali Abdalla',
      title: 'Full-Stack Software Developer',
      location: 'Rwanda; available for remote opportunities.',
      summary: 'Builds user-friendly digital products.',
      contactEmail: 'ali@example.com'
    },
    skills: [{ name: 'JavaScript' }, { name: 'Node.js' }]
  });

  assert.match(draft, /Part-time Full-Stack Developer/);
  assert.match(draft, /Example Company/);
  assert.match(draft, /JavaScript, Node\.js/);
  assert.match(draft, /Rwanda/);
  assert.doesNotMatch(draft, /submit|application form/i);
});

test('rejects incomplete job-search criteria and drafts', () => {
  assert.throws(
    () => buildJobSearchLinks({ roles: ',,', location: 'Rwanda', employmentType: 'Part-time' }),
    /valid employment type/
  );
  assert.throws(
    () => buildApplicationDraft({ role: 'Developer', company: '', requirements: 'APIs', profile: {} }),
    /are required/
  );
});
