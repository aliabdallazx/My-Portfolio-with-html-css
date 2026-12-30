export const buildPortfolioFallbackResponse = (message, portfolioContext) => {
  const query = String(message || '').toLowerCase();
  const services = portfolioContext.services || [];
  const websiteRequest = /\b(?:website|web site|web app|web application)\b/.test(query)
    && /\b(?:business|company|build|create|develop|make)\b/.test(query);

  if (websiteRequest) {
    const webService = services.find(({ name }) => /web development/i.test(name));
    if (webService) {
      return `Yes. Ali offers ${webService.name}: ${webService.description} Use the "Discuss a project with Ali" link below to share your requirements.`;
    }
  }

  if (/\b(?:services?|offer|offers|provide|provides)\b/.test(query)) {
    if (!services.length) return 'Ali has not listed any services yet. Use the contact link below to ask about your project.';
    const serviceList = services.map(({ name, description }) => `${name}: ${description}`).join(' ');
    return `Ali offers: ${serviceList} Use the "Discuss a project with Ali" link below to get in touch.`;
  }

  if (/\b(?:skills?|technologies|technology|tech stack)\b/.test(query)) {
    if (!Array.isArray(portfolioContext.skills)) return null;
    const skillsByCategory = portfolioContext.skills.reduce((categories, skill) => {
      const category = skill.category || 'Other';
      categories.set(category, [...(categories.get(category) || []), skill.name]);
      return categories;
    }, new Map());
    if (!skillsByCategory.size) return 'Ali has not listed technical skills yet. Please check the portfolio Skills section for updates.';
    const skillList = [...skillsByCategory]
      .map(([category, names]) => `${category}: ${names.join(', ')}`)
      .join('; ');
    return `Ali's listed technical skills are ${skillList}.`;
  }

  if (/\b(?:projects?|portfolio work)\b/.test(query)) {
    if (!Array.isArray(portfolioContext.projects)) return null;
    const projects = portfolioContext.projects.slice(0, 5);
    if (!projects.length) return "No projects are currently listed in Ali's portfolio.";
    const projectList = projects
      .map(({ title, description }) => `${title}: ${description}`)
      .join(' ');
    return `Projects listed in Ali's portfolio include: ${projectList}`;
  }

  if (/\bwho is ali\b|\btell me about ali\b/.test(query)) {
    const { name, title, location, summary } = portfolioContext.profile;
    return `${name} is a ${title} based in ${location} ${summary}`;
  }

  return null;
};
