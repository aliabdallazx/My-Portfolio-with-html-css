const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const skillTabs = document.querySelectorAll('.skill-tab');
const skillPanels = document.querySelectorAll('.skill-panel');
const API_BASE = (() => {
    const fallback = 'http://localhost:5000/api';
    const configured = window.PORTFOLIO_API_URL || window.__API_BASE__ || '';
    if (configured) {
        return configured.replace(/\/$/, '');
    }

    const origin = window.location.origin;
    if (window.location.protocol === 'file:' || !origin || origin === 'null') return fallback;

    const localStaticPorts = [':3000', ':4173', ':5500', ':5501', ':8000', ':8080'];
    if (localStaticPorts.some((port) => origin.includes(port))) {
        return fallback;
    }

    return `${origin.replace(/\/$/, '')}/api`;
})();
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');
const portfolioSyncChannel = 'portfolio_dashboard_sync';
const year = document.getElementById('year');
const counters = document.querySelectorAll('.counter');
const heroText = document.getElementById('heroText');
const themeToggle = document.getElementById('themeToggle');
const langButtons = document.querySelectorAll('.lang-btn');
const heroWords = ['modern websites', 'scalable products', 'AI-powered solutions', 'smart digital experiences'];
const heroWordsAr = ['مواقع حديثة', 'منتجات قابلة للتوسع', 'حلول مدعومة بالذكاء الاصطناعي', 'تجارب رقمية ذكية'];
let currentLanguage = 'en';
let heroAnimationTimeoutId = null;

const visitorId = () => {
    let id = localStorage.getItem('portfolio_visitor_id');
    if (!id) {
        id = `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        localStorage.setItem('portfolio_visitor_id', id);
    }
    return id;
};

const trackVisitor = async (page = 'contact', projectId) => {
    const id = visitorId();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(`${API_BASE}/analytics/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Visitor-Id': id },
            body: JSON.stringify({ page, visitorId: id, ...(projectId ? { projectId } : {}) }),
            signal: controller.signal
        });
        if (!response.ok) throw new Error(`Analytics request failed (${response.status})`);
    } catch (error) {
        console.warn('Visitor tracking failed', error);
    } finally {
        window.clearTimeout(timeout);
    }
};

const translations = {
    en: {
        nav_home: 'Home',
        nav_about: 'About',
        nav_services: 'Services',
        nav_skills: 'Skills',
        nav_experience: 'Experience',
        nav_projects: 'Projects',
        nav_contact: 'Contact',
        hero_eyebrow: 'Full-Stack Software Developer • Generative AI Enthusiast • Business Leader',
        hero_name: 'ALI ABDALLA ISMAIL ABDALLA',
        hero_prefix: 'I create',
        hero_text: 'I build modern, scalable digital experiences with thoughtful strategy, strong engineering, and AI-powered innovation. My work combines elegant design, reliable backend systems, and business-focused problem solving.',
        hero_projects: 'View Projects',
        hero_contact: 'Let’s Connect',
        hero_cv: 'Download CV',
        about_title: 'Professional Summary',
        about_p1: 'Motivated and results-driven Full-Stack Software Developer with strong knowledge of modern web development, backend systems, databases, and Generative AI. I am passionate about building scalable, user-friendly applications while applying solid problem-solving and analytical thinking.',
        about_p2: 'Combining technical expertise with business management and leadership insight, I bring both creativity and strategic thinking to every digital product I build.',
        contact_details_title: 'Contact Details',
        contact_location: 'Rwanda · Remote Opportunities',
        objective_title: 'Professional Objective',
        objective_text: 'Seeking opportunities as a Full-Stack Developer where I can contribute strong technical skills, business knowledge, and AI expertise while continuing to grow as a software engineer and create impactful digital products.',
        hero_stat_1: 'Core Expertise Areas',
        hero_stat_2: 'Growth Mindset',
        hero_stat_3: 'Hours of Focus Daily',
        tag_fullstack: 'Full-Stack Development',
        tag_ai: 'Generative AI',
        tag_leadership: 'Leadership',
        tag_strategy: 'Business Strategy',
        services_eyebrow: 'What I Offer',
        services_title: 'Professional Services Built for Modern Business Needs',
        services_desc: 'I combine technical execution with strategic insight to deliver solutions that are elegant, efficient, and built to last.',
        service_1_title: 'Custom Web Development',
        service_1_desc: 'Responsive websites and web applications tailored to business goals, performance, and long-term scalability.',
        service_2_title: 'API & Backend Systems',
        service_2_desc: 'Secure REST APIs, authentication, databases, and robust server-side architecture for reliable platforms.',
        service_3_title: 'AI Solution Integration',
        service_3_desc: 'Generative AI workflows, automation, prompt design, and intelligent features that elevate user experiences.',
        service_4_title: 'Business & Strategy Support',
        service_4_desc: 'Technical thinking aligned with leadership, planning, and project execution for smarter digital growth.',
        skills_eyebrow: 'Core Expertise',
        skills_title: 'Skills Organized by Professional Focus Area',
        skills_desc: 'Each skill category is presented as a dedicated section with modern styling and clear professional relevance.',
        skill_frontend_tab: 'Frontend',
        skill_backend_tab: 'Backend',
        skill_ai_tab: 'AI',
        skill_business_tab: 'Business',
        skill_office_tab: 'Office',
        skill_languages_tab: 'Languages',
        skill_frontend_title: 'Frontend Development',
        skill_frontend_desc: 'Crafting polished user interfaces with HTML5, CSS3, JavaScript, React, and Tailwind CSS for responsive and modern experiences.',
        skill_frontend_item: 'Responsive Design',
        skill_backend_title: 'Backend Development',
        skill_backend_desc: 'Building secure and scalable server-side logic with Node.js, Express, REST APIs, and authentication.',
        skill_ai_title: 'Artificial Intelligence',
        skill_ai_desc: 'Integrating Generative AI workflows into products with prompt engineering, automation, and intelligent features.',
        skill_ai_item_1: 'Generative AI',
        skill_ai_item_2: 'Prompt Engineering',
        skill_ai_item_3: 'AI Workflow Integration',
        skill_ai_item_4: 'AI-Assisted Development',
        skill_ai_item_5: 'Automation',
        skill_business_title: 'Business & Leadership',
        skill_business_desc: 'Combining technical execution with management insight, strategy, teamwork, and decision-making.',
        skill_business_item_1: 'Business Management',
        skill_business_item_2: 'Leadership',
        skill_business_item_3: 'Strategic Planning',
        skill_business_item_4: 'Project Management',
        skill_business_item_5: 'Team Collaboration',
        skill_business_item_6: 'Communication',
        skill_office_title: 'Microsoft Office',
        skill_office_desc: 'Professional productivity and documentation support through Microsoft Excel and Microsoft Word.',
        skill_office_item_1: 'Microsoft Excel',
        skill_office_item_2: 'Microsoft Word',
        skill_office_item_3: 'Data Organization',
        skill_office_item_4: 'Reporting',
        skill_languages_title: 'Languages',
        skill_languages_desc: 'Effective communication across languages for global collaboration and professional interaction.',
        skill_languages_item_1: 'Arabic — Native',
        skill_languages_item_2: 'English — Fluent',
        skill_languages_item_3: 'French — Intermediate',
        experience_badge: 'Growth Journey',
        experience_title: 'Learning by building, leading, and adapting',
        experience_text: 'Every milestone shaped a stronger foundation in technology, communication, and business impact.',
        experience_eyebrow: 'Experience & Growth',
        experience_h2: 'A Strong Foundation in Development, Leadership, and Continuous Learning',
        experience_intro: 'My journey combines technical depth, leadership growth, and practical problem-solving to create meaningful digital experiences.',
        timeline_2018_title: 'Academic Foundation',
        timeline_2018_small: 'School years and early growth',
        timeline_2022_title: 'Generative AI Exploration',
        timeline_2022_small: 'Practical learning and experimentation',
        timeline_2024_title: 'Full-Stack Development',
        timeline_2024_small: 'Building modern web experiences',
        timeline_2025_title: 'Leadership & Business Growth',
        timeline_2025_small: 'Turning ideas into impact',
        timeline_label: 'Current Highlight',
        timeline_default_title: 'Academic Foundation',
        timeline_default_text: 'Built a disciplined and analytical base through education, communication, and strong study habits that shaped my professional mindset.',
        timeline_tag_1: 'Communication',
        timeline_tag_2: 'Discipline',
        timeline_tag_3: 'Analytical Thinking',
        projects_eyebrow: 'Selected Work',
        projects_title: 'Projects That Blend Technology, Design, and Strategy',
        project_1_title: 'Prayer Timings App',
        project_1_desc: 'A modern React-based prayer timing application with a clean interface and practical user experience.',
        project_2_title: 'E-Commerce Website',
        project_2_desc: 'A polished ecommerce experience designed for product presentation, user interaction, and modern online shopping flow.',
        project_3_title: 'React Admin Dashboard',
        project_3_desc: 'A professional dashboard project featuring organized sections, modern UI patterns, and a strong administrative experience.',
        project_view_demo: 'View Demo',
        quote_text: '“I believe every digital product should be powerful, purposeful, and prepared for growth.”',
        contact_eyebrow: 'Let’s Build Something Meaningful',
        contact_h2: 'Open to opportunities in software development, AI integration, and digital product innovation.',
        contact_p: 'I am seeking opportunities as a Full-Stack Developer where I can contribute technical strength, business understanding, and AI expertise while continuing to grow as an engineer.',
        contact_email_btn: 'Email Me',
        contact_call_btn: 'Call Now',
        contact_form_title: 'Send a Message',
        contact_name: 'Name',
        contact_email: 'Email',
        contact_message: 'Message',
        contact_submit: 'Submit',
        footer_text: '© {year} Ali Abdalla Ismail Abdalla. Crafted with precision and purpose.'
    },
    ar: {
        nav_home: 'الرئيسية',
        nav_about: 'من أنا',
        nav_services: 'الخدمات',
        nav_skills: 'المهارات',
        nav_experience: 'الخبرة',
        nav_projects: 'المشاريع',
        nav_contact: 'التواصل',
        hero_eyebrow: 'مطور برمجيات full-stack • مهتم بالذكاء الاصطناعي التوليدي • قائد أعمال',
        hero_name: 'علي عبد الله إسماعيل عبد الله',
        hero_prefix: 'أقوم بإنشاء',
        hero_text: 'أبني تجارب رقمية حديثة وقابلة للتوسع باستخدام استراتيجية مدروسة وهندسة قوية وابتكار مدعوم بالذكاء الاصطناعي. يعمل عملي على الجمع بين التصميم الأنيق والأنظمة الخلفية الموثوقة وحل المشكلات الموجه نحو الأعمال.',
        hero_projects: 'عرض المشاريع',
        hero_contact: 'لنرتبط',
        hero_cv: 'تنزيل السيرة الذاتية',
        about_title: 'الملخص المهني',
        about_p1: 'مطور برمجيات full-stack متحمس وذو توجه عملي، لديه معرفة قوية بتطوير الويب الحديث وأنظمة backend وقواعد البيانات والذكاء الاصطناعي التوليدي. أنا شغوف ببناء تطبيقات قابلة للتوسع وسهلة الاستخدام مع تطبيق مهارات قوية في حل المشكلات والتحليل.',
        about_p2: 'من خلال الجمع بين الخبرة التقنية والفهم الإداري والقيادي، أحمل التفكير الإبداعي والاستراتيجي إلى كل منتج رقمي أتبناه.',
        contact_details_title: 'تفاصيل التواصل',
        contact_location: 'رواندا · فرص العمل عن بعد',
        objective_title: 'الهدف المهني',
        objective_text: 'أبحث عن فرص كمطور full-stack أساهم فيها بمهارات تقنية قوية ومعرفة أعمال وخبرة في الذكاء الاصطناعي مع متابعة نموي كمطور برمجيات وإنتاج منتجات رقمية مؤثرة.',
        hero_stat_1: 'مجالات الخبرة الأساسية',
        hero_stat_2: 'نمط النمو',
        hero_stat_3: 'ساعات التركيز يوميًا',
        tag_fullstack: 'تطوير Full-Stack',
        tag_ai: 'ذكاء اصطناعي مولّد',
        tag_leadership: 'القيادة',
        tag_strategy: 'استراتيجية الأعمال',
        services_eyebrow: 'ما الذي أقدمه',
        services_title: 'خدمات احترافية مصممة لتلبية احتياجات الأعمال الحديثة',
        services_desc: 'أجمع بين التنفيذ التقني والبصيرة الاستراتيجية لتقديم حلول أنيقة وفعالة ومصممة لتحقيق النجاح طويل المدى.',
        service_1_title: 'تطوير الويب المخصص',
        service_1_desc: 'مواقع ويب وتطبيقات واجهة مستخدم مصممة خصيصًا لتناسب أهداف العمل والأداء وقابلية التوسع.',
        service_2_title: 'نظم API والواجهة الخلفية',
        service_2_desc: 'واجهات API آمنة، نظام مصادقة، قواعد بيانات، وبنية خادم موثوقة لأنظمة قوية.',
        service_3_title: 'تكامل الذكاء الاصطناعي',
        service_3_desc: 'تدفقات ذكاء اصطناعي توليدي، أتمتة، وتصميم المطالبات وميزات ذكية تعزز التجربة.',
        service_4_title: 'الدعم الاستراتيجي للأعمال',
        service_4_desc: 'تفكير تقني متوافق مع القيادة والتخطيط والتنفيذ لتحقيق نمو رقمي أكثر ذكاءً.',
        skills_eyebrow: 'الخبرات الأساسية',
        skills_title: 'مهارات مرتبة حسب مجال الخبرة المهني',
        skills_desc: 'يتم عرض كل فئة مهارة كقسم مستقل بأسلوب حديث وواضح.',
        skill_frontend_tab: 'واجهة أمامية',
        skill_backend_tab: 'واجهة خلفية',
        skill_ai_tab: 'ذكاء اصطناعي',
        skill_business_tab: 'الأعمال',
        skill_office_tab: 'المكتب',
        skill_languages_tab: 'اللغات',
        skill_frontend_title: 'تطوير الواجهة الأمامية',
        skill_frontend_desc: 'تصميم واجهات مستخدم أنيقة باستخدام HTML5 وCSS3 وJavaScript وReact وTailwind CSS لتجارب حديثة ومتجاوبة.',
        skill_frontend_item: 'تصميم متجاوب',
        skill_backend_title: 'تطوير الواجهة الخلفية',
        skill_backend_desc: 'بناء منطق خادم آمن وقابل للتوسع باستخدام Node.js وExpress وREST APIs والمصادقة.',
        skill_ai_title: 'الذكاء الاصطناعي',
        skill_ai_desc: 'دمج تدفقات الذكاء الاصطناعي التوليدي في المنتجات باستخدام هندسة المطالبات والأتمتة والميزات الذكية.',
        skill_ai_item_1: 'ذكاء اصطناعي مولّد',
        skill_ai_item_2: 'هندسة المطالبات',
        skill_ai_item_3: 'تكامل سير العمل بالذكاء الاصطناعي',
        skill_ai_item_4: 'تطوير مدعوم بالذكاء الاصطناعي',
        skill_ai_item_5: 'الأتمتة',
        skill_business_title: 'الأعمال والقيادة',
        skill_business_desc: 'مزيج بين التنفيذ التقني والبصيرة الإدارية والاستراتيجية والعمل الجماعي وصنع القرار.',
        skill_business_item_1: 'إدارة الأعمال',
        skill_business_item_2: 'القيادة',
        skill_business_item_3: 'التخطيط الاستراتيجي',
        skill_business_item_4: 'إدارة المشاريع',
        skill_business_item_5: 'التعاون الجماعي',
        skill_business_item_6: 'التواصل',
        skill_office_title: 'مايكروسوفت أوفيس',
        skill_office_desc: 'إنتاجية احترافية ودعم توثيقي عبر Excel وWord.',
        skill_office_item_1: 'مايكروسوفت إكسل',
        skill_office_item_2: 'مايكروسوفت وورد',
        skill_office_item_3: 'تنظيم البيانات',
        skill_office_item_4: 'التقارير',
        skill_languages_title: 'اللغات',
        skill_languages_desc: 'تواصل فعال عبر اللغات للتعاون العالمي والتفاعل المهني.',
        skill_languages_item_1: 'العربية — أصلية',
        skill_languages_item_2: 'الإنجليزية — بطلاقة',
        skill_languages_item_3: 'الفرنسية — متوسطة',
        experience_badge: 'رحلة النمو',
        experience_title: 'التعلم من خلال البناء والقيادة والتكيف',
        experience_text: 'كل نقطة انطلاق شكّلت أساسًا أقوى في التكنولوجيا والتواصل وأثر الأعمال.',
        experience_eyebrow: 'التجربة والنمو',
        experience_h2: 'أساس قوي في التطوير والقيادة والتعلم المستمر',
        experience_intro: 'تجمع رحلتي بين العمق التقني ونمو القيادة وحل المشكلات العملية لإنشاء تجارب رقمية ذات معنى.',
        timeline_2018_title: 'الأساس الأكاديمي',
        timeline_2018_small: 'سنوات الدراسة والنمو المبكر',
        timeline_2022_title: 'استكشاف الذكاء الاصطناعي التوليدي',
        timeline_2022_small: 'تعلّم عملي وتجريب',
        timeline_2024_title: 'تطوير الواجهة الكامل',
        timeline_2024_small: 'بناء تجارب ويب حديثة',
        timeline_2025_title: 'القيادة ونمو الأعمال',
        timeline_2025_small: 'تحويل الأفكار إلى أثر',
        timeline_label: 'الإنجاز الحالي',
        timeline_default_title: 'الأساس الأكاديمي',
        timeline_default_text: 'بنيت قاعدة منضبطة وتحليلية من خلال التعليم والتواصل وعادات الدراسة القوية التي شكّلت فكرتي المهنية.',
        timeline_tag_1: 'التواصل',
        timeline_tag_2: 'الانضباط',
        timeline_tag_3: 'التفكير التحليلي',
        projects_eyebrow: 'أعمال مختارة',
        projects_title: 'مشاريع تجمع بين التكنولوجيا والتصميم والاستراتيجية',
        project_1_title: 'تطبيق مواقيت الصلاة',
        project_1_desc: 'تطبيق React حديث لمواقيت الصلاة بواجهة نظيفة وتجربة عملية.',
        project_2_title: 'موقع للتجارة الإلكترونية',
        project_2_desc: 'تجربة تجارة إلكترونية أنيقة مصممة لعرض المنتجات والتفاعل وتجربة شراء حديثة.',
        project_3_title: 'لوحة تحكم إدارية React',
        project_3_desc: 'مشروع لوحة تحكم احترافية تحتوي على أقسام منظمة وأنماط واجهة حديثة وتجربة إدارية قوية.',
        project_view_demo: 'عرض العرض التوضيحي',
        quote_text: '“أؤمن أن كل منتج رقمي يجب أن يكون قويًا وهادفًا ومستعدًا للنمو.”',
        contact_eyebrow: 'لنبني شيئًا ذا معنى',
        contact_h2: 'مفتوح أمام الفرص في تطوير البرمجيات وتكامل الذكاء الاصطناعي والابتكار الرقمي.',
        contact_p: 'أبحث عن فرص كمطور برمجيات full-stack أساهم فيها بقوة التقنية والفهم التجاري وخبرة الذكاء الاصطناعي مع متابعة التقدم في مجال البرمجيات.',
        contact_email_btn: 'راسلني',
        contact_call_btn: 'اتصل الآن',
        contact_form_title: 'أرسل رسالة',
        contact_name: 'الاسم',
        contact_email: 'البريد الإلكتروني',
        contact_message: 'الرسالة',
        contact_submit: 'إرسال',
        footer_text: '© {year} علي عبد الله إسماعيل عبد الله. مصمم بدقة وغاية.'
    }
};

function setLanguage(lang) {
    currentLanguage = lang;
    document.documentElement.lang = lang;
    document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.style.textAlign = lang === 'ar' ? 'right' : 'left';
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const value = translations[lang]?.[key];
        if (value) {
            if (key === 'footer_text') {
                el.innerHTML = value.replace('{year}', document.getElementById('year')?.textContent || new Date().getFullYear());
            } else {
                el.textContent = value;
            }
        }
    });

    document.querySelectorAll('[data-i18n-list]').forEach(el => {
        const key = el.getAttribute('data-i18n-list');
        const value = translations[lang]?.[key];
        if (value) {
            el.textContent = value;
        }
    });
    document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
    localStorage.setItem('portfolio-lang', lang);
    if (heroText) {
        startHeroAnimation();
    }
}

function startHeroAnimation() {
    if (!heroText) return;

    if (heroAnimationTimeoutId) {
        window.clearTimeout(heroAnimationTimeoutId);
        heroAnimationTimeoutId = null;
    }

    const words = currentLanguage === 'ar' ? heroWordsAr : heroWords;
    let wordIndex = 0;
    let letterIndex = 0;
    let isDeleting = false;

    const scheduleNext = (delay) => {
        window.clearTimeout(heroAnimationTimeoutId);
        heroAnimationTimeoutId = window.setTimeout(typeLoop, delay);
    };

    function typeLoop() {
        const currentWord = words[wordIndex] || words[0];
        heroText.textContent = currentWord.slice(0, letterIndex);

        if (!isDeleting && letterIndex < currentWord.length) {
            letterIndex += 1;
            scheduleNext(currentLanguage === 'ar' ? 110 : 90);
        } else if (isDeleting && letterIndex > 0) {
            letterIndex -= 1;
            scheduleNext(currentLanguage === 'ar' ? 60 : 45);
        } else {
            isDeleting = !isDeleting;
            if (!isDeleting) {
                wordIndex = (wordIndex + 1) % words.length;
            }
            scheduleNext(1200);
        }
    }

    heroText.textContent = '';
    wordIndex = 0;
    letterIndex = 0;
    isDeleting = false;
    scheduleNext(180);
}

function setTheme(theme) {
    document.body.classList.toggle('light', theme === 'light');
    localStorage.setItem('portfolio-theme', theme);
    const icon = themeToggle?.querySelector('i');
    if (icon) {
        icon.className = theme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
const savedLang = localStorage.getItem('portfolio-lang') || 'en';

setTheme(savedTheme);
setLanguage(savedLang);

if (year) {
    year.textContent = new Date().getFullYear();
}
trackVisitor('landing');

startHeroAnimation();

themeToggle?.addEventListener('click', () => {
    const nextTheme = document.body.classList.contains('light') ? 'dark' : 'light';
    setTheme(nextTheme);
});

langButtons.forEach(button => {
    button.addEventListener('click', () => {
        setLanguage(button.dataset.lang);
    });
});

if (menuToggle && navMenu) {
    const setMenuOpen = (isOpen) => {
        navMenu.classList.toggle('active', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = isOpen ? 'fas fa-xmark' : 'fas fa-bars';
    };

    menuToggle.addEventListener('click', () => {
        setMenuOpen(!navMenu.classList.contains('active'));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navMenu.classList.contains('active')) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    document.addEventListener('click', (event) => {
        if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
            setMenuOpen(false);
        }
    });
}

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu?.classList.remove('active');
        menuToggle?.setAttribute('aria-expanded', 'false');
        menuToggle?.setAttribute('aria-label', 'Open navigation');
        const icon = menuToggle?.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
    });
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 1160 && navMenu) {
        navMenu.classList.remove('active');
        if (menuToggle) {
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Open navigation');
            const icon = menuToggle.querySelector('i');
            if (icon) icon.className = 'fas fa-bars';
        }
    }
});

skillTabs.forEach(button => {
    button.addEventListener('click', () => {
        const target = button.dataset.target;

        skillTabs.forEach(tab => tab.classList.remove('active'));
        button.classList.add('active');

        skillPanels.forEach(panel => {
            panel.classList.toggle('active', panel.id === target);
        });
    });
});

const revealItems = document.querySelectorAll('.reveal');
const experienceItems = document.querySelectorAll('.timeline-item');
const detailTitle = document.getElementById('detailTitle');
const detailText = document.getElementById('detailText');
const detailTags = document.getElementById('detailTags');
const timelineDetail = document.getElementById('timelineDetail');

function updateExperienceCard(activeItem) {
    if (!activeItem || !detailTitle || !detailText || !detailTags || !timelineDetail) return;

    experienceItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');

    detailTitle.textContent = activeItem.dataset.title || 'Experience';
    detailText.textContent = activeItem.dataset.description || '';
    detailTags.innerHTML = (activeItem.dataset.tags || '')
        .split(',')
        .map(tag => `<span>${tag.trim()}</span>`)
        .join('');

    timelineDetail.classList.remove('is-changing');
    void timelineDetail.offsetWidth;
    timelineDetail.classList.add('is-changing');
}

experienceItems.forEach(item => {
    item.addEventListener('click', () => updateExperienceCard(item));
});

if (experienceItems.length) {
    updateExperienceCard(experienceItems[0]);
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target.classList.contains('hero-content') || entry.target.classList.contains('hero-visual')) {
                animateCounters();
            }
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.16 });

revealItems.forEach(item => observer.observe(item));

function animateCounters() {
    counters.forEach(counter => {
        const target = Number(counter.dataset.target || 0);
        const duration = 1200;
        const startTime = performance.now();

        const step = (time) => {
            const progress = Math.min((time - startTime) / duration, 1);
            const value = Math.floor(progress * target);
            counter.textContent = value + (target === 100 ? '%' : '+');
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                counter.textContent = target + (target === 100 ? '%' : '+');
            }
        };

        requestAnimationFrame(step);
    });
}

const sections = document.querySelectorAll('main section[id]');
const updateActiveLink = () => {
    const scrollPos = window.scrollY + 120;
    const activeSection = [...sections].find(section => {
        const top = section.offsetTop;
        return scrollPos >= top && scrollPos < top + section.offsetHeight;
    });

    navLinks.forEach(item => item.classList.remove('active'));
    if (activeSection) {
        document.querySelector(`.nav-link[href="#${activeSection.id}"]`)?.classList.add('active');
    } else if (sections.length && scrollPos < sections[0].offsetTop) {
        document.querySelector('.nav-link[href="#home"]')?.classList.add('active');
    }
};
window.addEventListener('scroll', updateActiveLink);
updateActiveLink();

const notifyDashboardSync = (type = 'message:new') => {
    try {
        if ('BroadcastChannel' in window) {
            const channel = new BroadcastChannel(portfolioSyncChannel);
            channel.postMessage({ type, source: 'portfolio' });
            channel.close();
        }
        localStorage.setItem('portfolio_dashboard_sync', JSON.stringify({ type, timestamp: Date.now() }));
    } catch (error) {
        console.warn('Dashboard sync notification failed', error);
    }
};

if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        formMessage.replaceChildren();
        const formData = new FormData(contactForm);
        const name = formData.get('name')?.toString().trim();
        const email = formData.get('email')?.toString().trim();
        const message = formData.get('message')?.toString().trim();

        if (!name || !email || !message) {
            formMessage.textContent = 'Please complete all fields before sending.';
            formMessage.style.color = '#fb7185';
            return;
        }

        try {
            const submitButton = contactForm.querySelector('button[type="submit"]');
            if (submitButton) submitButton.disabled = true;

            const response = await fetch(`${API_BASE}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, message })
            });

            const contentType = response.headers.get('content-type') || '';
            const result = contentType.includes('application/json')
                ? await response.json()
                : {};

            if (!response.ok) {
                throw new Error(result.message || response.statusText || 'Unable to send message right now.');
            }
            if (!contentType.includes('application/json')) {
                throw new Error('The message service returned an unexpected response.');
            }

            formMessage.textContent = result.emailSent
                ? `Thank you, ${name}. Your message was received and email notification was sent.`
                : `Thank you, ${name}. Your message is saved in the dashboard; email notifications are not configured.`;
            formMessage.style.color = '#14b8a6';
            contactForm.reset();
            notifyDashboardSync();
            trackVisitor('contact');
        } catch (error) {
            console.warn('Contact form submission failed; offering an email draft.', error);
            formMessage.append(document.createTextNode('The message could not be sent through the website. '));
            const emailLink = document.createElement('a');
            const subject = encodeURIComponent(`Portfolio message from ${name}`);
            const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
            emailLink.href = `mailto:aliabdalla09zx@gmail.com?subject=${subject}&body=${body}`;
            emailLink.textContent = 'Open a prefilled email draft';
            formMessage.append(emailLink, document.createTextNode(' and send it from your email app.'));
            formMessage.style.color = 'var(--accent-dark)';
        } finally {
            const submitButton = contactForm.querySelector('button[type="submit"]');
            if (submitButton) submitButton.disabled = false;
        }
    });
}

const readerShell = document.getElementById('bookContent');
const coverPage = document.getElementById('cover');
const readingProgress = document.getElementById('readingProgress');
const readingTrack = document.querySelector('.reading-track');
const pageProgress = document.getElementById('pageProgress');
const pageIndicator = document.getElementById('pageIndicator');
const portfolioSyncStatus = document.getElementById('portfolioSyncStatus');
const previousPage = document.getElementById('previousPage');
const nextPage = document.getElementById('nextPage');
const startReading = document.getElementById('startReading');
const singlePageMode = window.matchMedia('(max-width: 700px)');
let readerPages = [...document.querySelectorAll('.reader-page')];
const originalProjectPages = [...document.querySelectorAll('.project-page')];
const originalProjectIds = originalProjectPages.map((page) => page.id);
let additionalProjectPages = [];
let currentPageIndex = 0;

function setPortfolioSyncStatus(message, connected = false) {
    if (!portfolioSyncStatus) return;
    portfolioSyncStatus.textContent = message;
    portfolioSyncStatus.classList.toggle('is-connected', connected);
    portfolioSyncStatus.classList.toggle('is-offline', !connected);
}

function safeWebUrl(value, allowRelative = false) {
    if (!value || typeof value !== 'string') return '';
    try {
        const url = new URL(value, document.baseURI);
        if (!['http:', 'https:'].includes(url.protocol)) return '';
        if (!allowRelative && url.origin === window.location.origin && !/^https?:\/\//i.test(value)) return '';
        return url.href;
    } catch {
        return '';
    }
}

function createProjectFact(facts, label, value) {
    const text = Array.isArray(value) ? value.filter(Boolean).join(' · ') : String(value || '').trim();
    if (!text) return;
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = text;
    row.append(term, description);
    facts.append(row);
}

function renderProjectPage(page, project, index) {
    const title = String(project.title || 'Untitled project').trim();
    const projectId = String(project._id || '');
    page.hidden = false;
    page.className = 'reader-page project-page';
    page.id = index < originalProjectIds.length
        ? originalProjectIds[index]
        : `project-managed-${projectId.replace(/[^a-zA-Z0-9_-]/g, '') || index}`;
    page.dataset.projectId = projectId;
    page.innerHTML = '';

    const content = document.createElement('div');
    content.className = 'page-content';
    const chapter = document.createElement('p');
    chapter.className = 'chapter-label';
    chapter.textContent = `CHAPTER 04 — PROJECT ${String(index + 1).padStart(2, '0')}`;
    const heading = document.createElement('h2');
    heading.className = 'page-heading';
    heading.id = `project-heading-${index + 1}`;
    heading.textContent = title;
    page.setAttribute('aria-labelledby', heading.id);

    const preview = document.createElement('img');
    preview.className = 'project-preview';
    preview.loading = 'lazy';
    const imageSource = Array.isArray(project.images) ? project.images[0] : project.image;
    preview.src = safeWebUrl(imageSource, true) || 'dashboard-preview.svg';
    preview.alt = imageSource ? `Preview image for ${title}` : `Illustrative preview for ${title}, not a product screenshot`;

    const summary = document.createElement('p');
    summary.className = 'project-summary';
    summary.textContent = String(project.description || '').trim();

    const facts = document.createElement('dl');
    facts.className = 'project-facts';
    createProjectFact(facts, 'TECHNOLOGY', project.technologies);
    createProjectFact(facts, 'PROBLEM', project.problem);
    createProjectFact(facts, 'MY ROLE', project.role);
    createProjectFact(facts, 'KEY FEATURES', project.features);

    const actions = document.createElement('div');
    actions.className = 'project-actions';
    const links = [
        [project.liveDemoLink, 'Live demo'],
        [project.githubLink, 'GitHub repository']
    ].filter(([href]) => safeWebUrl(href));
    if (links.length) {
        links.forEach(([href, label]) => {
            const link = document.createElement('a');
            link.className = 'text-link';
            link.href = safeWebUrl(href);
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = label;
            actions.append(link);
        });
    } else {
        const unavailable = document.createElement('span');
        unavailable.textContent = 'Project links not provided';
        actions.append(unavailable);
    }

    const pageNumber = document.createElement('span');
    pageNumber.className = 'printed-page-number';
    content.append(chapter, heading, preview, summary, facts, actions);
    page.append(content, pageNumber);
}

function renderManagedProjects(projects) {
    const activeProjects = projects.filter((project) => project.status !== 'inactive');
    const projectContentsLabel = document.querySelector('.contents-list a[href="#project-prayer"] small');
    if (projectContentsLabel) {
        projectContentsLabel.textContent = `${activeProjects.length} published project${activeProjects.length === 1 ? '' : 's'}`;
    }
    const requiredExtras = Math.max(0, activeProjects.length - originalProjectPages.length);
    while (additionalProjectPages.length < requiredExtras) {
        const page = document.createElement('article');
        page.className = 'reader-page project-page';
        const educationPage = document.getElementById('education');
        educationPage?.parentNode?.insertBefore(page, educationPage);
        additionalProjectPages.push(page);
    }

    const projectPages = [...originalProjectPages, ...additionalProjectPages];
    projectPages.forEach((page, index) => {
        const project = activeProjects[index];
        if (!project) {
            page.hidden = true;
            page.classList.remove('is-visible');
            page.removeAttribute('data-project-id');
            return;
        }
        renderProjectPage(page, project, index);
    });

    if (!activeProjects.length) {
        const page = originalProjectPages[0];
        page.hidden = false;
        page.className = 'reader-page project-page';
        page.removeAttribute('data-project-id');
        page.innerHTML = '<div class="page-content"><p class="chapter-label">CHAPTER 04 — FEATURED PROJECTS</p><h2 class="page-heading">Projects</h2><p class="project-summary">No projects are currently published.</p></div><span class="printed-page-number"></span>';
    }

    refreshReaderPages();
}

function renderManagedSkills(skills) {
    const groups = [...document.querySelectorAll('.skill-mini[data-skill-category]')];
    const normalizedSkills = skills.filter((skill) => String(skill.name || '').trim());
    groups.forEach((group) => {
        const category = group.dataset.skillCategory.toLowerCase();
        const chips = group.querySelector('.skill-chips');
        const matches = normalizedSkills.filter((skill) => String(skill.category || '').toLowerCase() === category);
        group.hidden = matches.length === 0;
        if (!chips) return;
        chips.replaceChildren(...matches.map((skill) => {
            const chip = document.createElement('span');
            chip.textContent = skill.name;
            return chip;
        }));
    });

    document.querySelectorAll('.skill-groups').forEach((container) => {
        container.querySelector('.skill-empty')?.remove();
        if ([...container.querySelectorAll('.skill-mini')].some((group) => !group.hidden)) return;
        const message = document.createElement('p');
        message.className = 'skill-empty';
        message.textContent = normalizedSkills.length
            ? 'No skills are published in this section.'
            : 'No skills are currently published.';
        container.append(message);
    });
}

function updateBookPageTargets() {
    document.querySelectorAll('[data-book-page]').forEach((link) => {
        const targetId = link.getAttribute('href')?.slice(1);
        const index = readerPages.findIndex((page) => page.id === targetId);
        if (index >= 0) link.dataset.bookPage = String(index);
    });
}

function refreshReaderPages() {
    const currentPageId = readerPages[currentPageIndex]?.id;
    readerPages = [...document.querySelectorAll('.reader-page:not([hidden])')];
    readerPages.forEach((page, index) => {
        const number = page.querySelector('.printed-page-number');
        if (number) number.textContent = String(index + 1).padStart(2, '0');
    });
    const preservedIndex = readerPages.findIndex((page) => page.id === currentPageId);
    currentPageIndex = preservedIndex >= 0 ? preservedIndex : Math.min(currentPageIndex, readerPages.length - 1);
    updateBookPageTargets();
    updateReader();
}

async function fetchPublicCollection(path) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(`${API_BASE}${path}`, {
            headers: { Accept: 'application/json' },
            signal: controller.signal
        });
        if (!response.ok) throw new Error(`Dashboard content request failed (${response.status})`);
        const result = await response.json();
        if (!Array.isArray(result.data)) throw new Error(`Dashboard returned invalid ${path} data`);
        return result.data;
    } finally {
        window.clearTimeout(timeout);
    }
}

async function syncManagedContent() {
    setPortfolioSyncStatus('Syncing dashboard content…');
    try {
        const [projects, skills] = await Promise.all([
            fetchPublicCollection('/projects'),
            fetchPublicCollection('/skills')
        ]);
        renderManagedProjects(projects);
        renderManagedSkills(skills);
        setPortfolioSyncStatus('Synced with dashboard', true);
    } catch (error) {
        setPortfolioSyncStatus('Dashboard offline · built-in content shown');
        console.warn('Portfolio content sync failed', error);
    }
}

let contentSyncTimer;
function scheduleManagedContentSync() {
    window.clearTimeout(contentSyncTimer);
    contentSyncTimer = window.setTimeout(syncManagedContent, 120);
}

function wrapAboutHeading() {
    const heading = document.getElementById('about-heading');
    if (!heading || heading.dataset.animated === 'true') return;
    const text = heading.textContent || '';
    heading.replaceChildren(...Array.from(text).map((character, index) => {
        const letter = document.createElement('span');
        letter.className = 'about-letter';
        letter.setAttribute('aria-hidden', 'true');
        letter.style.setProperty('--letter-index', String(index));
        letter.textContent = character === ' ' ? '\u00a0' : character;
        return letter;
    }));
    heading.dataset.animated = 'true';
}

const aboutAnimatedText = document.getElementById('aboutAnimatedText');
const aboutFocusPhrases = [
    'Full-Stack Software Developer',
    'Generative AI Enthusiast',
    'Business Leadership',
    'Engineering Mindset'
];
let aboutPhraseIndex = 0;
let aboutCharacterIndex = 0;
let aboutIsDeleting = false;
let aboutAnimationTimer = null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function startAboutTextAnimation() {
    if (!aboutAnimatedText || aboutAnimationTimer !== null) return;
    if (prefersReducedMotion.matches) {
        aboutAnimatedText.textContent = aboutFocusPhrases[0];
        return;
    }

    const typeNextCharacter = () => {
        const phrase = aboutFocusPhrases[aboutPhraseIndex];
        aboutAnimatedText.textContent = phrase.slice(0, aboutCharacterIndex);
        let delay = aboutIsDeleting ? 35 : 58;

        if (!aboutIsDeleting && aboutCharacterIndex === phrase.length) {
            aboutIsDeleting = true;
            delay = 1500;
        } else if (aboutIsDeleting && aboutCharacterIndex === 0) {
            aboutIsDeleting = false;
            aboutPhraseIndex = (aboutPhraseIndex + 1) % aboutFocusPhrases.length;
            delay = 300;
        } else {
            aboutCharacterIndex += aboutIsDeleting ? -1 : 1;
        }

        aboutAnimationTimer = window.setTimeout(() => {
            aboutAnimationTimer = null;
            typeNextCharacter();
        }, delay);
    };

    typeNextCharacter();
}

function stopAboutTextAnimation() {
    if (aboutAnimationTimer === null) return;
    window.clearTimeout(aboutAnimationTimer);
    aboutAnimationTimer = null;
}

function currentSpreadStart() {
    return singlePageMode.matches ? currentPageIndex : Math.floor(currentPageIndex / 2) * 2;
}

function updateReader() {
    if (!readerPages.length) return;
    const compact = singlePageMode.matches;
    const firstVisiblePage = currentSpreadStart();
    const visiblePageCount = compact ? 1 : 2;

    readerPages.forEach((page, index) => {
        const isVisible = index >= firstVisiblePage && index < firstVisiblePage + visiblePageCount;
        page.classList.toggle('is-visible', isVisible);
        page.setAttribute('aria-hidden', String(!isVisible));
        page.inert = !isVisible;
    });
    if (document.getElementById('about')?.classList.contains('is-visible')) {
        startAboutTextAnimation();
    } else {
        stopAboutTextAnimation();
    }

    if (pageIndicator) {
        const first = String(firstVisiblePage + 1).padStart(2, '0');
        const last = String(Math.min(firstVisiblePage + visiblePageCount, readerPages.length)).padStart(2, '0');
        pageIndicator.textContent = compact
            ? `Page ${first} / ${readerPages.length}`
            : `Pages ${first}–${last} / ${readerPages.length}`;
    }

    const progress = readerPages.length > 1
        ? firstVisiblePage / (readerPages.length - 1)
        : 1;
    const percentage = Math.round(progress * 100);
    if (readingProgress) readingProgress.style.width = `${percentage}%`;
    if (pageProgress) pageProgress.style.width = `${percentage}%`;
    readingTrack?.setAttribute('aria-valuenow', String(percentage));
    if (previousPage) previousPage.disabled = firstVisiblePage === 0;
    if (nextPage) nextPage.disabled = firstVisiblePage + visiblePageCount >= readerPages.length;

    document.querySelectorAll('[data-book-page]').forEach(link => {
        const targetPage = Number(link.dataset.bookPage);
        const isCurrent = targetPage >= firstVisiblePage && targetPage < firstVisiblePage + visiblePageCount;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
}

function showPage(index, animate = true) {
    if (!readerPages.length) return;
    currentPageIndex = Math.max(0, Math.min(index, readerPages.length - 1));
    if (animate) {
        readerShell?.classList.remove('is-turning');
        void readerShell?.offsetWidth;
        readerShell?.classList.add('is-turning');
        window.setTimeout(() => readerShell?.classList.remove('is-turning'), 280);
    }
    updateReader();
    readerPages
        .slice(currentSpreadStart(), currentSpreadStart() + (singlePageMode.matches ? 1 : 2))
        .filter((page) => page.classList.contains('project-page') && page.dataset.projectId)
        .forEach((page) => trackVisitor('project', page.dataset.projectId));
}

function openBook(index = 0) {
    if (coverPage) coverPage.hidden = true;
    if (readerShell) {
        readerShell.hidden = false;
        readerShell.focus({ preventScroll: true });
    }
    showPage(index, false);
}

function returnToCover() {
    stopAboutTextAnimation();
    if (readerShell) readerShell.hidden = true;
    if (coverPage) coverPage.hidden = false;
    readerPages.forEach((page) => {
        page.classList.remove('is-visible');
        page.setAttribute('aria-hidden', 'true');
        page.inert = true;
    });
    document.querySelectorAll('[data-book-page]').forEach(link => {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
    });
}

function closeChapterMenu() {
    navMenu?.classList.remove('active');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open chapter menu');
    const icon = menuToggle?.querySelector('i');
    if (icon) icon.className = 'fas fa-bars';
}

startReading?.addEventListener('click', () => openBook(0));
document.getElementById('backToCover')?.addEventListener('click', returnToCover);
document.getElementById('openContents')?.addEventListener('click', () => openBook(1));
previousPage?.addEventListener('click', () => showPage(currentSpreadStart() - (singlePageMode.matches ? 1 : 2)));
nextPage?.addEventListener('click', () => showPage(currentSpreadStart() + (singlePageMode.matches ? 1 : 2)));
document.getElementById('skipToBook')?.addEventListener('click', event => {
    event.preventDefault();
    openBook(0);
});

document.querySelectorAll('[data-book-page]').forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        openBook(Number(link.dataset.bookPage));
        closeChapterMenu();
    });
});

document.querySelectorAll('[data-book-cover]').forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        returnToCover();
        closeChapterMenu();
    });
});

singlePageMode.addEventListener('change', updateReader);

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        if (navMenu?.classList.contains('active')) closeChapterMenu();
        else if (readerShell && !readerShell.hidden) returnToCover();
        return;
    }
    if (readerShell?.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'BUTTON'].includes(event.target.tagName)) return;
    if (event.key === 'ArrowRight') {
        event.preventDefault();
        nextPage?.click();
    } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        previousPage?.click();
    }
});

if ('BroadcastChannel' in window) {
    const contentChannel = new BroadcastChannel(portfolioSyncChannel);
    contentChannel.onmessage = (event) => {
        if (['projects:updated', 'skills:updated'].includes(event.data?.type)) {
            scheduleManagedContentSync();
        }
    };
    window.addEventListener('beforeunload', () => contentChannel.close(), { once: true });
}

window.addEventListener('storage', (event) => {
    if (event.key !== 'portfolio_dashboard_sync' || !event.newValue) return;
    try {
        const message = JSON.parse(event.newValue);
        if (['projects:updated', 'skills:updated'].includes(message.type)) {
            scheduleManagedContentSync();
        }
    } catch (error) {
        console.warn('Dashboard sync payload invalid', error);
    }
});

window.addEventListener('focus', scheduleManagedContentSync);

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        scheduleManagedContentSync();
        updateReader();
    } else {
        stopAboutTextAnimation();
    }
});

let touchStartX = 0;
const bookStage = document.querySelector('.book-stage');
bookStage?.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0]?.clientX || 0;
}, { passive: true });
bookStage?.addEventListener('touchend', event => {
    const touchEndX = event.changedTouches[0]?.clientX || 0;
    const distance = touchEndX - touchStartX;
    if (Math.abs(distance) < 55) return;
    if (distance < 0) nextPage?.click();
    else previousPage?.click();
}, { passive: true });

wrapAboutHeading();
refreshReaderPages();
syncManagedContent();

const assistantPanel = document.getElementById('assistantPanel');
const assistantToggle = document.getElementById('assistantToggle');
const assistantClose = document.getElementById('assistantClose');
const assistantClear = document.getElementById('assistantClear');
const assistantMessages = document.getElementById('assistantMessages');
const assistantSuggestions = document.getElementById('assistantSuggestions');
const assistantForm = document.getElementById('assistantForm');
const assistantInput = document.getElementById('assistantInput');
const assistantSend = document.getElementById('assistantSend');
const assistantHistoryKey = 'portfolio_assistant_history';
const assistantWelcome = "Hi! I'm Ali's AI assistant. How can I help you today?";
let assistantHistory = [];
let assistantIsSending = false;
let assistantCloseTimer;

function saveAssistantHistory() {
    try {
        sessionStorage.setItem(assistantHistoryKey, JSON.stringify(assistantHistory.slice(-60)));
    } catch (error) {
        console.warn('Assistant session history could not be saved', error);
    }
}

function loadAssistantHistory() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(assistantHistoryKey) || '[]');
        if (!Array.isArray(saved)) throw new Error('Assistant history must be an array');
        return saved
            .filter((message) => ['user', 'assistant'].includes(message?.role)
                && typeof message.content === 'string'
                && message.content.length <= 4000)
            .slice(-60);
    } catch (error) {
        console.warn('Assistant session history could not be restored', error);
        try {
            sessionStorage.removeItem(assistantHistoryKey);
        } catch (storageError) {
            console.warn('Invalid assistant history could not be cleared', storageError);
        }
        return [];
    }
}

function assistantTime() {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function openContactFromAssistant(event) {
    event.preventDefault();
    closeAssistantPanel();
    const contactPageIndex = readerPages.findIndex((page) => page.id === 'contact');
    openBook(contactPageIndex >= 0 ? contactPageIndex : 0);
}

function appendAssistantText(container, text) {
    const pattern = /https?:\/\/[^\s<>"'`]+|\/#contact|#contact/g;
    let cursor = 0;
    for (const match of text.matchAll(pattern)) {
        const start = match.index;
        const rawLink = match[0];
        const punctuation = rawLink.match(/[.,!?;:]+$/)?.[0] || '';
        const value = punctuation ? rawLink.slice(0, -punctuation.length) : rawLink;
        if (start > cursor) container.append(document.createTextNode(text.slice(cursor, start)));

        const link = document.createElement('a');
        if (value === '#contact' || value === '/#contact') {
            link.href = '#contact';
            link.textContent = 'Contact Ali';
            link.addEventListener('click', openContactFromAssistant);
        } else {
            try {
                const url = new URL(value);
                if (!['http:', 'https:'].includes(url.protocol)) {
                    container.append(document.createTextNode(value));
                    cursor = start + rawLink.length;
                    continue;
                }
                link.href = url.href;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.textContent = value;
            } catch {
                container.append(document.createTextNode(value));
                cursor = start + rawLink.length;
                continue;
            }
        }
        container.append(link, document.createTextNode(punctuation));
        cursor = start + rawLink.length;
    }
    if (cursor < text.length) container.append(document.createTextNode(text.slice(cursor)));
}

function addAssistantMessage(role, text, options = {}) {
    const message = document.createElement('article');
    message.className = `assistant-message ${role === 'user' ? 'assistant-message-user' : 'assistant-message-bot'}`;
    const bubble = document.createElement('div');
    bubble.className = 'assistant-bubble';
    const paragraph = document.createElement('p');
    if (options.typing) {
        bubble.setAttribute('role', 'status');
        bubble.setAttribute('aria-label', "Ali's assistant is typing");
        const indicator = document.createElement('span');
        indicator.className = 'assistant-typing';
        for (let index = 0; index < 3; index += 1) {
            indicator.append(document.createElement('span'));
        }
        bubble.append(indicator);
        message.dataset.typing = 'true';
    } else if (role === 'assistant') {
        appendAssistantText(paragraph, text);
    } else {
        paragraph.textContent = text;
    }
    if (!options.typing) bubble.append(paragraph);
    const time = document.createElement('time');
    time.className = 'assistant-time';
    time.textContent = assistantTime();
    time.dateTime = new Date().toISOString();
    message.append(bubble, time);
    assistantMessages.append(message);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
    return { message, bubble, paragraph };
}

function renderAssistantHistory() {
    assistantMessages.replaceChildren();
    addAssistantMessage('assistant', assistantWelcome);
    assistantHistory.forEach(({ role, content }) => addAssistantMessage(role, content));
    assistantSuggestions.hidden = assistantHistory.length > 0;
}

function openAssistantPanel() {
    window.clearTimeout(assistantCloseTimer);
    assistantPanel.hidden = false;
    assistantToggle.setAttribute('aria-expanded', 'true');
    assistantToggle.setAttribute('aria-label', "Close Ali's AI assistant");
    window.requestAnimationFrame(() => assistantPanel.classList.add('is-open'));
    window.setTimeout(() => assistantInput.focus(), 80);
}

function closeAssistantPanel() {
    if (assistantPanel.hidden) return;
    assistantPanel.classList.remove('is-open');
    assistantToggle.setAttribute('aria-expanded', 'false');
    assistantToggle.setAttribute('aria-label', "Open chat with Ali's AI assistant");
    assistantCloseTimer = window.setTimeout(() => {
        if (!assistantPanel.classList.contains('is-open')) assistantPanel.hidden = true;
    }, 180);
    assistantToggle.focus();
}

async function streamAssistantReply(messages, onText) {
    const response = await fetch(`${API_BASE}/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ messages })
    });

    if (!response.ok) {
        let result = {};
        try {
            result = await response.json();
        } catch (error) {
            console.warn('Assistant error response was not JSON', error);
        }
        const validationMessage = result.errors?.[0]?.msg;
        const unavailableMessage = [404, 405].includes(response.status)
            ? "Live AI isn't connected to this website yet. Portfolio questions may still work; please contact Ali for other help."
            : 'The assistant could not answer. Please try again.';
        const requestError = new Error(result.message || validationMessage || unavailableMessage);
        requestError.status = response.status;
        throw requestError;
    }
    if (!response.body) throw new Error('Streaming is unavailable in this browser. Please try again.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let answer = '';
    let streamEnded = false;
    const processEvent = (event) => {
        const data = event.split(/\r?\n/)
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim())
            .join('\n');
        if (!data) return;
        let payload;
        try {
            payload = JSON.parse(data);
        } catch {
            throw new Error('The assistant sent an unreadable response. Please try again.');
        }
        if (payload.type === 'error') throw new Error(payload.message || 'The assistant stream was interrupted.');
        if (payload.type === 'delta' && typeof payload.text === 'string') {
            answer += payload.text;
            onText(answer);
        }
        if (payload.type === 'done') streamEnded = true;
    };

    while (!streamEnded) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';
        events.forEach(processEvent);
        if (done) {
            if (buffer.trim()) processEvent(buffer);
            break;
        }
    }
    if (!answer.trim()) throw new Error('The assistant returned an empty response. Please try again.');
    return answer.trim();
}

async function buildLocalPortfolioFallback(message) {
    const [{ portfolioKnowledge }, { buildPortfolioFallbackResponse }] = await Promise.all([
        import('./src/data/portfolioKnowledge.js'),
        import('./src/data/assistantFallback.js')
    ]);
    const staticAnswer = buildPortfolioFallbackResponse(message, portfolioKnowledge);
    if (staticAnswer) return staticAnswer;

    const query = message.toLowerCase();
    const needsProjects = /\b(?:projects?|portfolio work)\b/.test(query);
    const needsSkills = /\b(?:skills?|technologies|technology|tech stack)\b/.test(query);
    if (!needsProjects && !needsSkills) return null;

    const [projects, skills] = await Promise.all([
        needsProjects ? fetchPublicCollection('/projects') : Promise.resolve(undefined),
        needsSkills ? fetchPublicCollection('/skills') : Promise.resolve(undefined)
    ]);
    return buildPortfolioFallbackResponse(message, {
        ...portfolioKnowledge,
        ...(projects ? { projects } : {}),
        ...(skills ? { skills } : {})
    });
}

function completeAssistantReply(reply, userText, answer) {
    if (reply.message.dataset.typing === 'true') {
        reply.message.dataset.typing = 'false';
        reply.bubble.removeAttribute('role');
        reply.bubble.removeAttribute('aria-label');
        reply.bubble.replaceChildren(reply.paragraph);
    }
    reply.paragraph.replaceChildren();
    appendAssistantText(reply.paragraph, answer);
    assistantHistory = [...assistantHistory, { role: 'user', content: userText }, { role: 'assistant', content: answer }].slice(-60);
    saveAssistantHistory();
}

async function sendAssistantMessage(value) {
    const text = String(value || '').trim();
    if (!text || assistantIsSending || text.length > 2000) return;
    assistantIsSending = true;
    assistantSend.disabled = true;
    assistantSuggestions.hidden = true;
    addAssistantMessage('user', text);
    assistantInput.value = '';
    assistantInput.style.height = 'auto';
    const reply = addAssistantMessage('assistant', '', { typing: true });
    let hasStreamedText = false;

    try {
        let localAnswer = null;
        try {
            localAnswer = await buildLocalPortfolioFallback(text);
        } catch (error) {
            console.warn('Local portfolio answer could not be built', error);
        }
        if (localAnswer) {
            completeAssistantReply(reply, text, localAnswer);
            return;
        }

        const messages = [...assistantHistory.slice(-11), { role: 'user', content: text }];
        const answer = await streamAssistantReply(messages, (content) => {
            if (!hasStreamedText) {
                hasStreamedText = true;
                reply.message.dataset.typing = 'false';
                reply.bubble.removeAttribute('role');
                reply.bubble.removeAttribute('aria-label');
                reply.bubble.replaceChildren(reply.paragraph);
            }
            reply.paragraph.textContent = content;
            assistantMessages.scrollTop = assistantMessages.scrollHeight;
        });
        completeAssistantReply(reply, text, answer);
    } catch (error) {
        reply.message.remove();
        addAssistantMessage('assistant', error instanceof TypeError
            ? 'The AI service is unreachable right now. Please try again later.'
            : error.status === 503
                ? "General AI replies are unavailable right now. I can still answer questions about Ali's portfolio. Please contact Ali for other help."
            : error.message || 'The assistant is temporarily unavailable. Please try again.');
    } finally {
        assistantIsSending = false;
        assistantSend.disabled = false;
        assistantInput.focus();
    }
}

assistantHistory = loadAssistantHistory();
renderAssistantHistory();
assistantToggle.addEventListener('click', () => {
    if (assistantPanel.hidden) openAssistantPanel();
    else closeAssistantPanel();
});
assistantClose.addEventListener('click', closeAssistantPanel);
assistantClear.addEventListener('click', () => {
    assistantHistory = [];
    saveAssistantHistory();
    renderAssistantHistory();
    assistantInput.focus();
});
assistantForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendAssistantMessage(assistantInput.value);
});
assistantInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        assistantForm.requestSubmit();
    }
});
assistantInput.addEventListener('input', () => {
    assistantInput.style.height = 'auto';
    assistantInput.style.height = `${Math.min(assistantInput.scrollHeight, 90)}px`;
});
assistantSuggestions.addEventListener('click', (event) => {
    const suggestion = event.target.closest('button');
    if (suggestion) sendAssistantMessage(suggestion.textContent);
});
document.querySelector('.assistant-contact')?.addEventListener('click', closeAssistantPanel);
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !assistantPanel.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeAssistantPanel();
    }
}, true);
