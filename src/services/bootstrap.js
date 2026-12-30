import User from '../models/User.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';

export const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Ali Abdalla';
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured before starting the dashboard.');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    existing.password = password;
    existing.name = name;
    existing.role = 'admin';
    await existing.save();
    console.log('Admin account ready');
    return;
  }

  await User.create({ name, email, password, role: 'admin' });
  console.log('Admin account created');
};

export const seedPortfolioContent = async () => {
  if (await Project.countDocuments() === 0) {
    await Project.insertMany([
      {
        title: 'Prayer Timings App',
        description: 'A modern React-based prayer timing application with a clean interface and practical user experience.',
        technologies: ['React'],
        liveDemoLink: 'https://prayers-timings-react-bay.vercel.app/',
        status: 'active',
        featured: true
      },
      {
        title: 'E-Commerce Website',
        description: 'A polished ecommerce experience designed for product presentation, user interaction, and modern online shopping flow.',
        technologies: [],
        liveDemoLink: 'https://ecommerce-website-xqci.vercel.app/',
        status: 'active',
        featured: true
      },
      {
        title: 'React Admin Dashboard',
        description: 'A professional dashboard project featuring organized sections, modern UI patterns, and a strong administrative experience.',
        technologies: ['React'],
        liveDemoLink: 'https://react-admin-dashboard-tau-flax.vercel.app/',
        status: 'active',
        featured: true
      }
    ]);
  }

  if (await Skill.countDocuments() === 0) {
    await Skill.insertMany([
      ...['HTML5', 'CSS3', 'JavaScript ES6+', 'React', 'Tailwind CSS', 'Responsive design'].map((name) => ({ name, category: 'frontend' })),
      ...['Node.js', 'Express.js', 'REST APIs', 'JWT', 'API integration', 'Database design'].map((name) => ({ name, category: 'backend' })),
      ...['Generative AI', 'Prompt engineering', 'Workflow integration', 'AI-assisted development', 'Automation'].map((name) => ({ name, category: 'AI' })),
      ...['Business management', 'Leadership', 'Strategic planning', 'Project management', 'Teamwork', 'Communication'].map((name) => ({ name, category: 'business' })),
      ...['Excel', 'Word', 'Data organization', 'Reporting'].map((name) => ({ name, category: 'tools' }))
    ]);
  }
};
