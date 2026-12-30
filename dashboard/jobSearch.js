const employmentTypeFilters = {
  'Part-time': 'P',
  'Full-time': 'F',
  Contract: 'C',
  Internship: 'I'
};

export const buildJobSearchLinks = ({ roles, location, employmentType }) => {
  const roleTerms = String(roles || '')
    .split(/[,\n;]+/)
    .map((role) => role.trim())
    .filter(Boolean)
    .slice(0, 5);
  const searchLocation = String(location || '').trim();
  if (!roleTerms.length || !searchLocation || !['Part-time', 'Full-time', 'Contract', 'Internship', 'Any'].includes(employmentType)) {
    throw new Error('Enter job titles, a location, and a valid employment type.');
  }

  const roleQuery = roleTerms.length > 1
    ? `(${roleTerms.map((role) => `"${role}"`).join(' OR ')})`
    : `"${roleTerms[0]}"`;
  const keywords = employmentType === 'Any' ? roleQuery : `${roleQuery} ${employmentType}`;
  const localSearch = new URL('https://www.linkedin.com/jobs/search/');
  localSearch.searchParams.set('keywords', keywords);
  localSearch.searchParams.set('location', searchLocation);

  const remoteSearch = new URL('https://www.linkedin.com/jobs/search/');
  remoteSearch.searchParams.set('keywords', keywords);
  remoteSearch.searchParams.set('location', 'Worldwide');
  remoteSearch.searchParams.set('f_WT', '2');

  const typeFilter = employmentTypeFilters[employmentType];
  if (typeFilter) {
    localSearch.searchParams.set('f_JT', typeFilter);
    remoteSearch.searchParams.set('f_JT', typeFilter);
  }

  const links = [];
  if (/rwanda/i.test(searchLocation)) {
    roleTerms.forEach((role) => {
      const rwandaSearch = new URL('https://www.jobinrwanda.com/jobs/search-result');
      rwandaSearch.searchParams.set('filter_titles_field', role);
      links.push({
        label: `Job in Rwanda: ${role}`,
        description: 'Official Rwanda listings. Confirm location and employment type on the job board.',
        url: rwandaSearch.href
      });
    });
  }

  links.push(
    {
      label: `Search LinkedIn in ${searchLocation}`,
      description: 'Official listings filtered by your role and employment type.',
      url: localSearch.href
    },
    {
      label: 'Search remote roles worldwide on LinkedIn',
      description: 'Remote-work listings; verify that the employer hires in Rwanda.',
      url: remoteSearch.href
    }
  );
  return links;
};

export const buildApplicationDraft = ({ role, company, requirements, profile, skills = [] }) => {
  const jobTitle = String(role || '').trim();
  const employer = String(company || '').trim();
  const jobRequirements = String(requirements || '').trim().replace(/\s+/g, ' ').slice(0, 360);
  if (!jobTitle || !employer || !jobRequirements || !profile?.title || !profile?.name) {
    throw new Error('Job title, company, requirements, and portfolio profile are required.');
  }

  const baseLocation = String(profile.location || '').split(';')[0].trim().replace(/[.,;]+$/, '');
  const listedSkills = skills
    .map((skill) => String(skill.name || '').trim())
    .filter(Boolean)
    .slice(0, 8);
  const skillsParagraph = listedSkills.length
    ? ` My listed skills include ${listedSkills.join(', ')}.`
    : '';
  return [
    `Dear Hiring Team at ${employer},`,
    '',
    `I am applying for the ${jobTitle} position. I am a ${profile.title}${baseLocation ? ` based in ${baseLocation}` : ''}.`,
    '',
    `My portfolio describes my background as follows: ${profile.summary || 'Please see my portfolio for my background and work.'}${skillsParagraph}`,
    '',
    `I am interested in this opportunity and its stated focus on: ${jobRequirements}. I would welcome the chance to discuss how my background may fit your team's needs.`,
    '',
    'Thank you for your consideration.',
    '',
    'Sincerely,',
    profile.name,
    ...(profile.contactEmail ? [profile.contactEmail] : [])
  ].join('\n');
};
