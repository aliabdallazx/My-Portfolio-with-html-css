import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPortfolioFallbackResponse } from './assistant.service.js';

const portfolioContext = {
  profile: {
    name: 'Ali Abdalla',
    title: 'Full-Stack Software Developer',
    location: 'Rwanda.',
    summary: 'Builds user-friendly digital products.'
  },
  services: [
    {
      name: 'Custom Web Development',
      description: 'Responsive websites and web applications for business goals.'
    },
    {
      name: 'API & Backend Systems',
      description: 'REST APIs, authentication, and databases.'
    }
  ],
  skills: [{ name: 'JavaScript', category: 'frontend' }],
  projects: [{ title: 'Portfolio', description: 'A personal portfolio website.' }]
};

test('answers service questions from portfolio data without an AI provider', () => {
  const answer = buildPortfolioFallbackResponse('What services does he offer?', portfolioContext);

  assert.match(answer, /Custom Web Development/);
  assert.match(answer, /API & Backend Systems/);
  assert.match(answer, /Discuss a project with Ali/);
});

test('answers static portfolio questions without inventing unavailable database content', () => {
  const staticContext = { ...portfolioContext };
  delete staticContext.skills;
  delete staticContext.projects;

  assert.match(
    buildPortfolioFallbackResponse('What services does he offer?', staticContext),
    /Custom Web Development/
  );
  assert.equal(
    buildPortfolioFallbackResponse('What are his technical skills?', staticContext),
    null
  );
  assert.equal(
    buildPortfolioFallbackResponse('Show me his projects.', staticContext),
    null
  );
});

test('recommends the listed web service for business website requests', () => {
  const answer = buildPortfolioFallbackResponse('Can he build a website for my business?', portfolioContext);

  assert.match(answer, /Custom Web Development/);
  assert.match(answer, /business goals/);
  assert.match(answer, /Discuss a project with Ali/);
  assert.doesNotMatch(answer, /API & Backend Systems/);
});

test('answers other portfolio FAQs dynamically and leaves general questions to the AI', () => {
  assert.match(
    buildPortfolioFallbackResponse('What are his technical skills?', portfolioContext),
    /JavaScript/
  );
  assert.match(
    buildPortfolioFallbackResponse('Show me his best projects.', portfolioContext),
    /Portfolio: A personal portfolio website/
  );
  assert.equal(
    buildPortfolioFallbackResponse('Can you explain recursion?', portfolioContext),
    null
  );
});
