/* ============================================================
   ResuMatch – Intelligent Resume Screening Tool
   app.js – Core Application Logic & Matching Engine
   ============================================================ */

'use strict';

/* ── Technology Taxonomy ── */
const TECH_TAXONOMY = {
    languages: {
        label: 'Programming Languages',
        terms: ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'golang', 'rust', 'ruby', 'php',
            'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'bash', 'shell', 'powershell', 'dart', 'elixir',
            'haskell', 'clojure', 'groovy', 'lua', 'objective-c', 'vb.net', 'cobol', 'fortran', 'assembly'],
        weight: 1.2
    },
    frontend: {
        label: 'Frontend Frameworks',
        terms: ['react', 'reactjs', 'react.js', 'vue', 'vuejs', 'vue.js', 'angular', 'angularjs', 'svelte',
            'next.js', 'nextjs', 'nuxt', 'gatsby', 'remix', 'astro', 'ember', 'backbone', 'jquery', 'bootstrap',
            'tailwind', 'tailwindcss', 'material-ui', 'mui', 'chakra', 'ant design', 'antd', 'styled-components',
            'css modules', 'sass', 'scss', 'less', 'webpack', 'vite', 'parcel', 'rollup', 'babel', 'storybook'],
        weight: 1.1
    },
    backend: {
        label: 'Backend Frameworks',
        terms: ['node.js', 'nodejs', 'express', 'expressjs', 'django', 'flask', 'fastapi', 'spring', 'spring boot',
            'laravel', 'rails', 'ruby on rails', 'asp.net', '.net', 'nestjs', 'koa', 'hapi', 'gin', 'fiber',
            'echo', 'actix', 'rocket', 'phoenix', 'sinatra', 'strapi', 'graphql', 'rest', 'restful', 'grpc', 'soap'],
        weight: 1.1
    },
    databases: {
        label: 'Databases',
        terms: ['postgresql', 'postgres', 'mysql', 'sqlite', 'mariadb', 'oracle', 'sql server', 'mssql',
            'mongodb', 'mongoose', 'redis', 'elasticsearch', 'cassandra', 'dynamodb', 'firebase', 'firestore',
            'supabase', 'neo4j', 'influxdb', 'cockroachdb', 'planetscale', 'neon', 'prisma', 'sequelize',
            'typeorm', 'knex', 'mongoose', 'sqlalchemy', 'hibernate'],
        weight: 1.0
    },
    cloud: {
        label: 'Cloud & DevOps',
        terms: ['aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'heroku', 'vercel', 'netlify',
            'digitalocean', 'linode', 'cloudflare', 'docker', 'kubernetes', 'k8s', 'terraform', 'ansible',
            'jenkins', 'github actions', 'gitlab ci', 'circleci', 'travis ci', 'helm', 'istio', 'prometheus',
            'grafana', 'datadog', 'new relic', 'splunk', 'elk stack', 'nginx', 'apache', 'linux', 'ubuntu'],
        weight: 1.0
    },
    mobile: {
        label: 'Mobile Development',
        terms: ['react native', 'flutter', 'android', 'ios', 'xcode', 'android studio', 'expo', 'ionic',
            'cordova', 'xamarin', 'swift ui', 'jetpack compose', 'kotlin multiplatform'],
        weight: 1.0
    },
    data: {
        label: 'Data & ML',
        terms: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'sklearn',
            'pandas', 'numpy', 'scipy', 'matplotlib', 'seaborn', 'plotly', 'jupyter', 'spark', 'hadoop', 'kafka',
            'airflow', 'dbt', 'snowflake', 'bigquery', 'redshift', 'tableau', 'power bi', 'looker', 'mlflow',
            'hugging face', 'transformers', 'bert', 'gpt', 'llm', 'nlp', 'computer vision', 'opencv', 'yolo'],
        weight: 1.0
    },
    tools: {
        label: 'Tools & Practices',
        terms: ['git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'slack', 'agile', 'scrum', 'kanban',
            'tdd', 'bdd', 'ci/cd', 'devops', 'microservices', 'monorepo', 'serverless', 'event-driven',
            'domain-driven', 'solid', 'design patterns', 'code review', 'pair programming', 'oauth', 'jwt',
            'rest api', 'graphql', 'websocket', 'grpc', 'rabbitmq', 'celery', 'redis queue', 'bull'],
        weight: 0.9
    }
};

/* ── Role Keywords ── */
const ROLE_KEYWORDS = {
    'software engineer': ['software engineer', 'software developer', 'swe', 'sde', 'programmer', 'coder'],
    'frontend developer': ['frontend', 'front-end', 'front end', 'ui developer', 'web developer', 'react developer', 'angular developer', 'vue developer'],
    'backend developer': ['backend', 'back-end', 'back end', 'server-side', 'api developer', 'node developer', 'python developer'],
    'fullstack developer': ['fullstack', 'full-stack', 'full stack', 'full-stack developer'],
    'data scientist': ['data scientist', 'data science', 'ml engineer', 'machine learning engineer', 'ai engineer', 'data analyst'],
    'devops engineer': ['devops', 'sre', 'site reliability', 'platform engineer', 'infrastructure engineer', 'cloud engineer'],
    'mobile developer': ['mobile developer', 'ios developer', 'android developer', 'react native', 'flutter developer'],
    'product manager': ['product manager', 'pm', 'product owner', 'po', 'product lead'],
    'designer': ['ui designer', 'ux designer', 'product designer', 'graphic designer', 'visual designer'],
    'qa engineer': ['qa engineer', 'quality assurance', 'test engineer', 'sdet', 'automation engineer'],
    'security engineer': ['security engineer', 'cybersecurity', 'infosec', 'penetration tester', 'security analyst'],
    'data engineer': ['data engineer', 'etl developer', 'pipeline engineer', 'analytics engineer'],
    'architect': ['architect', 'solution architect', 'enterprise architect', 'technical lead', 'tech lead'],
    'manager': ['engineering manager', 'team lead', 'tech lead', 'cto', 'vp engineering'],
};

/* ── Experience Patterns ── */
const EXP_PATTERNS = [
    /(\d+)\+?\s*(?:to\s*\d+)?\s*years?\s*(?:of\s+)?(?:professional\s+)?(?:work\s+)?experience/gi,
    /(\d+)\+?\s*(?:to\s*\d+)?\s*yrs?\s*(?:of\s+)?experience/gi,
    /experience\s*(?:of\s*)?(\d+)\+?\s*years?/gi,
    /minimum\s+(?:of\s+)?(\d+)\s*(?:\+)?\s*years?/gi,
    /at\s+least\s+(\d+)\s*(?:\+)?\s*years?/gi,
];

const SENIORITY_LEVELS = {
    intern: { min: 0, max: 1, label: 'Intern / Entry-Level', weight: 0 },
    junior: { min: 0, max: 2, label: 'Junior (0–2 yrs)', weight: 1 },
    mid: { min: 2, max: 5, label: 'Mid-Level (2–5 yrs)', weight: 2 },
    senior: { min: 5, max: 8, label: 'Senior (5–8 yrs)', weight: 3 },
    lead: { min: 8, max: 12, label: 'Lead / Staff (8+ yrs)', weight: 4 },
    principal: { min: 12, max: 99, label: 'Principal / Director', weight: 5 },
};


/* ── Utility Functions ── */
function normalizeText(text) {
    return text.toLowerCase()
        .replace(/[^\w\s.+#]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function tokenize(text) {
    const normalized = normalizeText(text);
    const tokens = new Set();
    // Single words
    normalized.split(/\s+/).forEach(w => { if (w.length > 1) tokens.add(w); });
    // Bigrams
    const words = normalized.split(/\s+/);
    for (let i = 0; i < words.length - 1; i++) {
        tokens.add(`${words[i]} ${words[i + 1]}`);
    }
    // Trigrams
    for (let i = 0; i < words.length - 2; i++) {
        tokens.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
    return tokens;
}

function extractYears(text) {
    const matches = [];
    for (const pattern of EXP_PATTERNS) {
        pattern.lastIndex = 0;
        let match;
        while ((match = pattern.exec(text)) !== null) {
            const years = parseInt(match[1], 10);
            if (!isNaN(years) && years >= 0 && years <= 50) {
                matches.push(years);
            }
        }
    }
    return matches;
}

function detectSeniority(text) {
    const lower = text.toLowerCase();
    if (/\b(intern|internship|entry.?level|graduate|fresher)\b/.test(lower)) return 'intern';
    if (/\b(junior|jr\.?|associate|entry)\b/.test(lower)) return 'junior';
    if (/\b(senior|sr\.?|lead|staff|principal|architect|director|manager|head of)\b/.test(lower)) {
        if (/\b(principal|director|head of|vp|vice president)\b/.test(lower)) return 'principal';
        if (/\b(lead|staff|architect)\b/.test(lower)) return 'lead';
        return 'senior';
    }
    if (/\b(mid.?level|intermediate)\b/.test(lower)) return 'mid';
    return null;
}

function extractTechnologies(text) {
    const tokens = tokenize(text);
    const found = {};
    for (const [category, data] of Object.entries(TECH_TAXONOMY)) {
        found[category] = [];
        for (const term of data.terms) {
            if (tokens.has(term) || text.toLowerCase().includes(term)) {
                found[category].push(term);
            }
        }
    }
    return found;
}

function extractKeywords(text) {
    const stopWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from',
        'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
        'will', 'would', 'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'must',
        'this', 'that', 'these', 'those', 'it', 'its', 'we', 'our', 'you', 'your', 'they', 'their',
        'i', 'my', 'me', 'he', 'she', 'him', 'her', 'us', 'them', 'who', 'which', 'what', 'when', 'where',
        'how', 'why', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
        'than', 'then', 'so', 'yet', 'both', 'either', 'neither', 'not', 'only', 'own', 'same',
        'too', 'very', 'just', 'also', 'well', 'as', 'if', 'while', 'although', 'because', 'since',
        'during', 'before', 'after', 'above', 'below', 'between', 'through', 'throughout',
        'including', 'such as', 'e.g', 'i.e', 'etc', 'per', 'via', 'vs', 'ie', 'eg',
        'work', 'working', 'experience', 'years', 'year', 'strong', 'good', 'excellent', 'ability',
        'knowledge', 'understanding', 'familiarity', 'proficiency', 'skills', 'skill', 'team',
        'company', 'role', 'position', 'job', 'candidate', 'looking', 'seeking', 'join', 'help',
        'build', 'create', 'develop', 'design', 'implement', 'maintain', 'support', 'ensure',
        'provide', 'manage', 'lead', 'drive', 'collaborate', 'communicate', 'participate',
        'responsible', 'responsibilities', 'requirements', 'required', 'preferred', 'nice',
        'must', 'minimum', 'least', 'plus', 'including', 'using', 'use', 'used', 'uses',
        'new', 'existing', 'large', 'small', 'high', 'low', 'fast', 'slow', 'complex', 'simple',
        'multiple', 'various', 'different', 'similar', 'related', 'relevant', 'appropriate',
        'professional', 'technical', 'business', 'product', 'service', 'system', 'application',
        'platform', 'solution', 'environment', 'process', 'project', 'program', 'team', 'group'
    ]);

    const words = normalizeText(text).split(/\s+/);
    const freq = {};
    words.forEach(w => {
        if (w.length > 3 && !stopWords.has(w) && !/^\d+$/.test(w)) {
            freq[w] = (freq[w] || 0) + 1;
        }
    });
    return Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 40)
        .map(([word]) => word);
}

/* ── Section Detection ── */
function detectSections(text) {
    const lower = text.toLowerCase();
    return {
        hasSkills: /\b(skills|technologies|tech stack|competencies|proficiencies)\b/.test(lower),
        hasExperience: /\b(experience|employment|work history|professional background|positions held)\b/.test(lower),
        hasEducation: /\b(education|degree|university|college|bachelor|master|phd|diploma|certification)\b/.test(lower),
        hasSummary: /\b(summary|objective|profile|about me|overview)\b/.test(lower),
        hasProjects: /\b(projects|portfolio|open.?source|github|contributions)\b/.test(lower),
        hasCerts: /\b(certif|certified|aws certified|google certified|microsoft certified|pmp|cpa|cfa)\b/.test(lower),
        hasAchievements: /\b(achievement|award|honor|recognition|publication|patent)\b/.test(lower),
    };
}

/* ── Soft Skills Extraction ── */
const SOFT_SKILLS = [
    'leadership', 'communication', 'teamwork', 'problem.?solving', 'analytical',
    'critical thinking', 'collaboration', 'mentoring', 'mentorship', 'presentation',
    'stakeholder', 'cross.?functional', 'agile mindset', 'ownership', 'initiative',
    'adaptability', 'time management', 'project management', 'strategic', 'innovation'
];
function extractSoftSkills(text) {
    const lower = text.toLowerCase();
    return SOFT_SKILLS.filter(s => new RegExp(s).test(lower));
}

/* ── Core Matching Engine ── */
function analyzeMatch(resumeText, jdText) {
    const resumeTokens = tokenize(resumeText);
    const jdTokens = tokenize(jdText);

    // ── 1. Technology Stack Analysis ──
    const resumeTech = extractTechnologies(resumeText);
    const jdTech = extractTechnologies(jdText);

    let techMatched = [], techMissing = [], techBonus = [];
    let techWeightedScore = 0, techMaxScore = 0;

    for (const [category, data] of Object.entries(TECH_TAXONOMY)) {
        const required = jdTech[category];
        const candidate = resumeTech[category];
        const w = data.weight;

        required.forEach(tech => {
            techMaxScore += w;
            if (candidate.includes(tech)) {
                techMatched.push({ tech, category, weight: w });
                techWeightedScore += w;
            } else {
                techMissing.push({ tech, category, weight: w });
            }
        });

        candidate.forEach(tech => {
            if (!required.includes(tech)) techBonus.push({ tech, category });
        });
    }

    const techScore = techMaxScore > 0
        ? Math.round((techWeightedScore / techMaxScore) * 100)
        : 50;

    // ── 2. Experience Analysis ──
    const resumeYears = extractYears(resumeText);
    const jdYears = extractYears(jdText);

    const resumeMaxYears = resumeYears.length > 0 ? Math.max(...resumeYears) : 0;
    const jdMinYears = jdYears.length > 0 ? Math.min(...jdYears) : 0;
    const jdMaxYears = jdYears.length > 0 ? Math.max(...jdYears) : 0;

    const resumeSeniority = detectSeniority(resumeText);
    const jdSeniority = detectSeniority(jdText);

    let expScore = 70, expStatus = 'partial', expDetail = '';

    if (jdMinYears > 0) {
        if (resumeMaxYears >= jdMinYears) {
            expScore = resumeMaxYears >= jdMinYears + 2 ? 100 : 85;
            expStatus = 'met';
            expDetail = `Candidate has ${resumeMaxYears} years; role requires ${jdMinYears}+`;
        } else if (resumeMaxYears >= jdMinYears - 1) {
            expScore = 65;
            expStatus = 'partial';
            expDetail = `Candidate has ${resumeMaxYears} years; role requires ${jdMinYears}+ (close match)`;
        } else {
            expScore = Math.max(20, Math.round((resumeMaxYears / jdMinYears) * 60));
            expStatus = 'unmet';
            expDetail = `Candidate has ${resumeMaxYears} years; role requires ${jdMinYears}+ (gap of ${jdMinYears - resumeMaxYears} years)`;
        }
    } else if (resumeSeniority && jdSeniority) {
        const levels = Object.keys(SENIORITY_LEVELS);
        const rIdx = levels.indexOf(resumeSeniority);
        const jIdx = levels.indexOf(jdSeniority);
        const diff = rIdx - jIdx;
        if (diff >= 0) {
            expScore = diff === 0 ? 90 : 100;
            expStatus = 'met';
            expDetail = `Seniority level matches: ${SENIORITY_LEVELS[resumeSeniority]?.label}`;
        } else if (diff === -1) {
            expScore = 65;
            expStatus = 'partial';
            expDetail = `Slightly below required seniority`;
        } else {
            expScore = 40;
            expStatus = 'unmet';
            expDetail = `Seniority gap: candidate is ${SENIORITY_LEVELS[resumeSeniority]?.label}, role needs ${SENIORITY_LEVELS[jdSeniority]?.label}`;
        }
    }

    // ── 3. Role Alignment ──
    let roleScore = 50, roleMatches = [], jdRoles = [], resumeRoles = [];

    for (const [role, variants] of Object.entries(ROLE_KEYWORDS)) {
        const inJD = variants.some(v => jdText.toLowerCase().includes(v));
        const inResume = variants.some(v => resumeText.toLowerCase().includes(v));
        if (inJD) jdRoles.push(role);
        if (inResume) resumeRoles.push(role);
        if (inJD && inResume) roleMatches.push(role);
    }

    if (jdRoles.length > 0) {
        roleScore = Math.round((roleMatches.length / jdRoles.length) * 100);
        roleScore = Math.min(100, Math.max(20, roleScore));
        if (roleMatches.length > 0 && roleScore < 60) roleScore = 60;
    } else {
        const jdTitle = (jdText.match(/^.{0,200}/s) || [''])[0];
        const resumeTitle = (resumeText.match(/^.{0,200}/s) || [''])[0];
        const jdTitleTokens = new Set(normalizeText(jdTitle).split(/\s+/));
        const resumeTitleTokens = normalizeText(resumeTitle).split(/\s+/);
        const overlap = resumeTitleTokens.filter(t => jdTitleTokens.has(t) && t.length > 3).length;
        roleScore = Math.min(100, 40 + overlap * 15);
    }

    // ── 4. Keyword Match ──
    const jdKeywords = extractKeywords(jdText);
    const resumeWords = new Set(normalizeText(resumeText).split(/\s+/));

    let keywordFound = 0;
    const keywordDetails = jdKeywords.map(kw => {
        const found = resumeWords.has(kw) || resumeText.toLowerCase().includes(kw);
        if (found) keywordFound++;
        return { keyword: kw, found };
    });

    const keywordScore = jdKeywords.length > 0
        ? Math.round((keywordFound / jdKeywords.length) * 100)
        : 50;

    // ── 5. Section Structure Score (NEW) ──
    const resumeSections = detectSections(resumeText);
    const jdSections = detectSections(jdText);
    let sectionBonus = 0;
    if (resumeSections.hasSkills) sectionBonus += 5;
    if (resumeSections.hasExperience) sectionBonus += 5;
    if (resumeSections.hasEducation) sectionBonus += 3;
    if (resumeSections.hasSummary) sectionBonus += 2;
    if (resumeSections.hasProjects) sectionBonus += 3;
    if (resumeSections.hasCerts) sectionBonus += 4;
    if (resumeSections.hasAchievements) sectionBonus += 3;
    sectionBonus = Math.min(sectionBonus, 15); // cap at 15 pts

    // ── 6. Soft Skills Score (NEW) ──
    const jdSoftSkills = extractSoftSkills(jdText);
    const resumeSoftSkills = extractSoftSkills(resumeText);
    const softMatched = jdSoftSkills.filter(s => resumeSoftSkills.includes(s));
    const softScore = jdSoftSkills.length > 0
        ? Math.round((softMatched.length / jdSoftSkills.length) * 100)
        : 70;

    // ── 7. Education Bonus (NEW) ──
    let educationBonus = 0;
    const jdNeedsDegree = /\b(bachelor|master|phd|degree|b\.?s\.?|m\.?s\.?|b\.?e\.?|m\.?e\.?)\b/i.test(jdText);
    if (jdNeedsDegree && resumeSections.hasEducation) educationBonus = 5;

    // ── 8. Overall Score — Smarter Weighted Formula ──
    // Weights: tech 30%, exp 20%, role 20%, keyword 15%, soft 10%, section 5%
    const weights = { tech: 0.30, exp: 0.20, role: 0.20, keyword: 0.15, soft: 0.10, section: 0.05 };
    let overallScore = Math.round(
        techScore * weights.tech +
        expScore * weights.exp +
        roleScore * weights.role +
        keywordScore * weights.keyword +
        softScore * weights.soft +
        sectionBonus * weights.section * 20  // scale 0-15 → 0-100 range contribution
    );
    overallScore = Math.min(100, overallScore + educationBonus);

    // ── 9. Verdict ──
    let verdict, verdictClass, verdictDesc;
    if (overallScore >= 80) {
        verdict = '🎯 Excellent Match'; verdictClass = 'verdict-excellent';
        verdictDesc = 'This candidate is a strong fit for the role. Highly recommended for interview.';
    } else if (overallScore >= 65) {
        verdict = '✅ Good Match'; verdictClass = 'verdict-good';
        verdictDesc = 'This candidate meets most requirements. Recommended for further evaluation.';
    } else if (overallScore >= 45) {
        verdict = '⚠️ Partial Match'; verdictClass = 'verdict-fair';
        verdictDesc = 'Candidate meets some requirements but has notable gaps. Consider with caution.';
    } else {
        verdict = '❌ Poor Match'; verdictClass = 'verdict-poor';
        verdictDesc = 'Significant gaps between candidate profile and job requirements.';
    }

    // ── 10. Recommendations ──
    const recommendations = generateRecommendations({
        techMissing, techMatched, expStatus, expDetail,
        roleMatches, jdRoles, keywordScore, overallScore,
        resumeMaxYears, jdMinYears, resumeSeniority, jdSeniority,
        softMatched, jdSoftSkills, resumeSections
    });

    // ── 11. Executive Summary ──
    const summary = generateSummary({
        overallScore, techScore, expScore, roleScore, keywordScore,
        techMatched, techMissing, techBonus, expDetail,
        roleMatches, jdRoles, verdict, resumeMaxYears, jdMinYears,
        softScore, sectionBonus
    });

    return {
        overallScore,
        scores: {
            tech: { score: techScore, label: 'Tech Stack Match', desc: `${techMatched.length} of ${techMatched.length + techMissing.length} required technologies matched` },
            exp: { score: expScore, label: 'Experience Level', desc: expDetail || 'Experience level assessed' },
            role: { score: roleScore, label: 'Role Alignment', desc: roleMatches.length > 0 ? `Matched roles: ${roleMatches.slice(0, 2).join(', ')}` : 'Role alignment assessed from context' },
            keyword: { score: keywordScore, label: 'Keyword Match', desc: `${keywordFound} of ${jdKeywords.length} key terms found in resume` },
        },
        skills: {
            matched: techMatched.map(t => t.tech),
            missing: techMissing.map(t => t.tech),
            bonus: techBonus.map(t => t.tech),
        },
        softSkills: { matched: softMatched, missing: jdSoftSkills.filter(s => !softMatched.includes(s)) },
        sections: resumeSections,
        experience: {
            resumeYears: resumeMaxYears, jdMinYears, jdMaxYears,
            resumeSeniority, jdSeniority, status: expStatus, detail: expDetail,
        },
        keywords: keywordDetails,
        recommendations, summary, verdict, verdictClass, verdictDesc,
        // raw texts for diff
        _resumeText: resumeText,
        _jdText: jdText,
    };
}

function generateRecommendations({ techMissing, techMatched, expStatus, expDetail,
    roleMatches, jdRoles, keywordScore, overallScore, resumeMaxYears, jdMinYears,
    resumeSeniority, jdSeniority, softMatched, jdSoftSkills, resumeSections }) {
    const recs = [];

    // Critical missing tech
    const criticalMissing = techMissing.filter(t => t.weight >= 1.1).slice(0, 3);
    if (criticalMissing.length > 0) {
        recs.push({
            priority: 'high',
            title: 'Acquire Core Technology Skills',
            desc: `The candidate is missing key technologies: ${criticalMissing.map(t => t.tech).join(', ')}. These are likely critical for day-to-day work in this role. Consider training, side projects, or certifications to bridge these gaps.`,
        });
    }

    // Experience gap
    if (expStatus === 'unmet' && jdMinYears > 0) {
        recs.push({
            priority: 'high',
            title: 'Address Experience Gap',
            desc: `The role requires ${jdMinYears}+ years of experience but the candidate shows ${resumeMaxYears} years. Consider highlighting project complexity, leadership, or impact to compensate for fewer years.`,
        });
    }

    // Role mismatch
    if (jdRoles.length > 0 && roleMatches.length === 0) {
        recs.push({
            priority: 'high',
            title: 'Align Resume to Role Title',
            desc: `The resume doesn't clearly reflect the target role (${jdRoles.join(', ')}). Tailor the professional summary and job titles to better match the position's language and expectations.`,
        });
    }

    // Soft skills gap (NEW)
    const missingSoft = (jdSoftSkills || []).filter(s => !(softMatched || []).includes(s)).slice(0, 4);
    if (missingSoft.length > 0) {
        recs.push({
            priority: 'medium',
            title: 'Highlight Soft Skills',
            desc: `The job description emphasizes: ${missingSoft.join(', ')}. Weave these into your summary and bullet points with concrete examples (e.g., "Led cross-functional team of 8", "Mentored 3 junior engineers").`,
        });
    }

    // Missing resume sections (NEW)
    if (resumeSections && !resumeSections.hasProjects) {
        recs.push({
            priority: 'medium',
            title: 'Add a Projects Section',
            desc: 'A dedicated Projects section showcasing relevant work (with GitHub links, outcomes, and tech used) significantly strengthens a resume and demonstrates hands-on experience.',
        });
    }
    if (resumeSections && !resumeSections.hasCerts) {
        recs.push({
            priority: 'low',
            title: 'Consider Relevant Certifications',
            desc: 'Certifications (cloud, security, agile, etc.) validate expertise and differentiate candidates. Even one relevant certification can meaningfully improve ATS scoring and recruiter attention.',
        });
    }

    // Keyword optimization
    if (keywordScore < 60) {
        recs.push({
            priority: 'medium',
            title: 'Optimize Resume Keywords',
            desc: `Only ${keywordScore}% of the job description's key terms appear in the resume. Incorporate more relevant keywords from the job posting to improve ATS compatibility and recruiter visibility.`,
        });
    }

    // Secondary tech
    const secondaryMissing = techMissing.filter(t => t.weight < 1.1).slice(0, 4);
    if (secondaryMissing.length > 0) {
        recs.push({
            priority: 'medium',
            title: 'Expand Supporting Technology Knowledge',
            desc: `Consider gaining familiarity with: ${secondaryMissing.map(t => t.tech).join(', ')}. These are mentioned in the job description and would strengthen the application.`,
        });
    }

    // Quantify achievements
    if (overallScore >= 60) {
        recs.push({
            priority: 'medium',
            title: 'Quantify Achievements',
            desc: 'Strengthen the resume by adding measurable outcomes to each role (e.g., "reduced load time by 40%", "managed team of 8 engineers", "served 1M+ users"). Metrics demonstrate real impact.',
        });
    }

    // Strong match advice
    if (overallScore >= 80) {
        recs.push({
            priority: 'low',
            title: 'Prepare for Technical Deep-Dive',
            desc: 'This is a strong match! Focus interview preparation on system design, architecture decisions, and behavioral questions. Be ready to discuss specific projects in depth.',
        });
    }

    return recs.slice(0, 7);
}

function generateSummary({ overallScore, techScore, expScore, roleScore, keywordScore,
    techMatched, techMissing, techBonus, expDetail, roleMatches, jdRoles, verdict,
    resumeMaxYears, jdMinYears, softScore, sectionBonus }) {

    const strengthParts = [];
    const gapParts = [];

    if (techScore >= 70) strengthParts.push(`strong technology alignment (${techScore}%)`);
    if (expScore >= 80) strengthParts.push(`sufficient experience (${expDetail || expScore + '%'})`);
    if (roleScore >= 70) strengthParts.push(`clear role alignment`);
    if (keywordScore >= 70) strengthParts.push(`good keyword coverage`);
    if (softScore >= 70) strengthParts.push(`strong soft skills alignment`);
    if (techBonus.length > 3) strengthParts.push(`additional bonus skills (${techBonus.slice(0, 3).join(', ')})`);

    if (techScore < 50) gapParts.push(`technology stack gaps (${techMissing.slice(0, 3).map(t => t.tech).join(', ')})`);
    if (expScore < 60) gapParts.push(`experience shortfall`);
    if (roleScore < 50) gapParts.push(`role alignment concerns`);
    if (keywordScore < 50) gapParts.push(`limited keyword match`);
    if (softScore < 50) gapParts.push(`soft skills gap`);

    let summary = `Overall Match Score: ${overallScore}% — ${verdict.replace(/[🎯✅⚠️❌]\s*/, '')}. `;

    if (strengthParts.length > 0) summary += `Key strengths include ${strengthParts.join(', ')}. `;
    if (gapParts.length > 0) summary += `Notable gaps: ${gapParts.join(', ')}. `;

    summary += `Technology: ${techScore}% | Experience: ${expScore}% | Role: ${roleScore}% | Keywords: ${keywordScore}% | Soft Skills: ${softScore}%. `;

    if (overallScore >= 80) summary += 'This candidate demonstrates a compelling profile for the role and is recommended for immediate interview consideration.';
    else if (overallScore >= 65) summary += 'This candidate shows solid potential and warrants further evaluation through a screening interview.';
    else if (overallScore >= 45) summary += 'The candidate meets partial requirements. A preliminary conversation may help assess cultural fit and growth potential.';
    else summary += 'The candidate profile does not closely align with the role requirements at this time. Consider for future opportunities or alternative positions.';

    return summary;
}

/* ── UI Controller ── */
class ResuMatchApp {
    constructor() {
        this.theme = localStorage.getItem('resuMatchTheme') || 'dark';
        this.analysisResult = null;
        this.init();
    }

    init() {
        this.applyTheme();
        this.bindEvents();
        this.initCounters();
        this.initDragDrop();
    }

    /* ── Theme ── */
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        const moonIcon = document.getElementById('moonIcon');
        const sunIcon = document.getElementById('sunIcon');
        if (this.theme === 'light') {
            moonIcon.style.display = 'none';
            sunIcon.style.display = 'block';
        } else {
            moonIcon.style.display = 'block';
            sunIcon.style.display = 'none';
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('resuMatchTheme', this.theme);
        this.applyTheme();
    }

    /* ── Event Binding ── */
    bindEvents() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Camera buttons
        document.getElementById('cameraResume').addEventListener('click', () => {
            window.cameraCtrl.open('resumeText', 'Candidate Resume');
        });
        document.getElementById('cameraJD').addEventListener('click', () => {
            window.cameraCtrl.open('jobText', 'Job Description');
        });

        // Clear buttons — also dismiss any PDF preview
        document.getElementById('clearResume').addEventListener('click', () => {
            document.getElementById('resumeText').value = '';
            this.updateCounter('resumeText', 'resumeCharCount', 'resumeWordCount');
            this._closePdfPreview('resume');
        });

        document.getElementById('clearJD').addEventListener('click', () => {
            document.getElementById('jobText').value = '';
            this.updateCounter('jobText', 'jdCharCount', 'jdWordCount');
            this._closePdfPreview('jd');
        });

        // PDF remove buttons
        document.getElementById('resumePdfClose').addEventListener('click', () => this._closePdfPreview('resume'));
        document.getElementById('jdPdfClose').addEventListener('click', () => this._closePdfPreview('jd'));

        // Analyze
        document.getElementById('analyzeBtn').addEventListener('click', () => this.runAnalysis());

        // Results actions
        document.getElementById('copyReportBtn').addEventListener('click', () => this.copyReport());
        document.getElementById('downloadReportBtn').addEventListener('click', () => this.downloadReport());
        document.getElementById('exportPdfBtn').addEventListener('click', () => this.exportPdf());
        document.getElementById('newAnalysisBtn').addEventListener('click', () => this.resetAnalysis());

        // History
        document.getElementById('clearHistoryBtn').addEventListener('click', () => this.clearHistory());

        // Toggle history collapse
        const toggleBtn = document.getElementById('toggleHistoryBtn');
        const toggleIcon = document.getElementById('toggleHistoryIcon');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const list = document.getElementById('historyList');
                const trend = document.getElementById('historyTrendWrap');
                const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
                if (isExpanded) {
                    list.style.display = 'none';
                    if (trend) trend.style.display = 'none';
                    toggleBtn.setAttribute('aria-expanded', 'false');
                    toggleBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg> Expand`;
                } else {
                    list.style.display = '';
                    if (trend) trend.style.display = '';
                    toggleBtn.setAttribute('aria-expanded', 'true');
                    toggleBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg> Collapse`;
                }
            });
        }

        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.switchTab(btn.dataset.tab);
                }
            });
        });

        // Paste debounce — hint to analyze after pasting
        let pasteTimer = null;
        ['resumeText', 'jobText'].forEach(id => {
            document.getElementById(id).addEventListener('paste', () => {
                clearTimeout(pasteTimer);
                pasteTimer = setTimeout(() => {
                    const r = document.getElementById('resumeText').value.trim();
                    const j = document.getElementById('jobText').value.trim();
                    if (r.length > 100 && j.length > 100) {
                        this.showToast('Both fields filled — press Ctrl+Enter to analyze!', 'info');
                    }
                }, 800);
            });
        });

        // Keyboard shortcut: Ctrl+Enter to analyze
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.runAnalysis();
            }
        });

        // Render history on load
        this.renderHistory();
    }

    /* ── Character Counters ── */
    initCounters() {
        const pairs = [
            ['resumeText', 'resumeCharCount', 'resumeWordCount'],
            ['jobText', 'jdCharCount', 'jdWordCount'],
        ];
        pairs.forEach(([textId, charId, wordId]) => {
            document.getElementById(textId).addEventListener('input', () => {
                this.updateCounter(textId, charId, wordId);
            });
        });
    }

    updateCounter(textId, charId, wordId) {
        const text = document.getElementById(textId).value;
        const chars = text.length;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const charEl = document.getElementById(charId);
        charEl.textContent = `${chars.toLocaleString()} characters`;
        // Warn if very long
        if (chars > 8000) {
            charEl.style.color = 'var(--red)';
            charEl.title = 'Very long text may reduce matching accuracy';
        } else if (chars > 5000) {
            charEl.style.color = '#f59e0b';
            charEl.title = 'Long text — consider trimming for best results';
        } else {
            charEl.style.color = '';
            charEl.title = '';
        }
        document.getElementById(wordId).textContent = `${words.toLocaleString()} words`;
    }

    /* ── Drag & Drop ── */
    initDragDrop() {
        const zones = [
            { zone: 'resumeUploadZone', file: 'resumeFile', text: 'resumeText', charId: 'resumeCharCount', wordId: 'resumeWordCount' },
            { zone: 'jdUploadZone', file: 'jdFile', text: 'jobText', charId: 'jdCharCount', wordId: 'jdWordCount' },
        ];

        zones.forEach(({ zone, file, text, charId, wordId }) => {
            const zoneEl = document.getElementById(zone);
            const fileEl = document.getElementById(file);

            // Click to upload
            zoneEl.addEventListener('click', (e) => {
                if (e.target !== fileEl) fileEl.click();
            });

            // Keyboard
            zoneEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileEl.click();
                }
            });

            // File input change
            fileEl.addEventListener('change', (e) => {
                const f = e.target.files[0];
                if (f) this.readFile(f, text, charId, wordId);
            });

            // Drag events
            ['dragenter', 'dragover'].forEach(evt => {
                zoneEl.addEventListener(evt, (e) => {
                    e.preventDefault();
                    zoneEl.classList.add('drag-over');
                });
            });

            ['dragleave', 'dragend'].forEach(evt => {
                zoneEl.addEventListener(evt, () => zoneEl.classList.remove('drag-over'));
            });

            zoneEl.addEventListener('drop', (e) => {
                e.preventDefault();
                zoneEl.classList.remove('drag-over');
                const f = e.dataTransfer.files[0];
                if (f) this.readFile(f, text, charId, wordId);
            });
        });
    }

    /* ── PDF Preview helpers ── */
    _showPdfPreview(which, file) {
        const wrap = document.getElementById(which === 'resume' ? 'resumePdfWrap' : 'jdPdfWrap');
        const frame = document.getElementById(which === 'resume' ? 'resumePdfFrame' : 'jdPdfFrame');
        const name = document.getElementById(which === 'resume' ? 'resumePdfName' : 'jdPdfName');

        if (frame._blobUrl) URL.revokeObjectURL(frame._blobUrl);

        const url = URL.createObjectURL(file);
        frame._blobUrl = url;
        frame.src = url;
        name.textContent = `📄 ${file.name}`;
        wrap.hidden = false;
    }

    _closePdfPreview(which) {
        const wrap = document.getElementById(which === 'resume' ? 'resumePdfWrap' : 'jdPdfWrap');
        const frame = document.getElementById(which === 'resume' ? 'resumePdfFrame' : 'jdPdfFrame');
        if (frame._blobUrl) { URL.revokeObjectURL(frame._blobUrl); frame._blobUrl = null; }
        frame.src = '';
        wrap.hidden = true;
    }

    /* ── Extract real text from PDF using PDF.js ── */
    async _extractPdfText(file) {
        if (typeof pdfjsLib === 'undefined') {
            throw new Error('PDF.js not loaded');
        }
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        let fullText = '';
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();
            const pageText = content.items
                .map(item => item.str)
                .join(' ')
                .replace(/\s{2,}/g, '\n');
            fullText += pageText + '\n\n';
        }
        return fullText.trim();
    }

    /* ── Extract text from DOCX (ZIP → XML → plain text) ── */
    async _extractDocxText(file) {
        if (typeof JSZip === 'undefined') {
            throw new Error('JSZip not loaded');
        }
        const arrayBuffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);

        // word/document.xml holds the main body text
        const docXml = zip.file('word/document.xml');
        if (!docXml) throw new Error('Not a valid DOCX file (missing word/document.xml)');

        const xmlText = await docXml.async('string');

        // Convert XML to readable text:
        // 1. Replace paragraph/break tags with newlines
        // 2. Strip all remaining XML tags
        // 3. Decode XML entities
        let text = xmlText
            .replace(/<w:br[^>]*\/>/gi, '\n')
            .replace(/<\/w:p>/gi, '\n')
            .replace(/<\/w:tr>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
            .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
            .replace(/[ \t]+/g, ' ')          // collapse spaces
            .replace(/\n{3,}/g, '\n\n')        // max 2 consecutive newlines
            .trim();

        return text;
    }

    readFile(file, textId, charId, wordId) {
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const isTxt = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
        const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            || file.name.toLowerCase().endsWith('.docx');
        const isDoc = file.type === 'application/msword' || file.name.toLowerCase().endsWith('.doc');

        if (!isPdf && !isTxt && !isDocx && !isDoc) {
            this.showToast('Unsupported file type. Please use TXT, PDF, DOC, or DOCX.', 'error');
            return;
        }

        // ── PDF: show visually in iframe + extract real text via PDF.js ──
        if (isPdf) {
            const which = textId === 'resumeText' ? 'resume' : 'jd';
            this._showPdfPreview(which, file);
            this.showToast(`PDF "${file.name}" loaded`, 'success');

            this._extractPdfText(file).then(text => {
                document.getElementById(textId).value = text;
                this.updateCounter(textId, charId, wordId);
            }).catch(err => {
                console.warn('PDF text extraction failed:', err);
                document.getElementById(textId).value = '';
                this.updateCounter(textId, charId, wordId);
            });
            return;
        }

        // ── DOCX: unzip and extract XML text via JSZip ──
        if (isDocx) {
            this.showToast(`Reading "${file.name}"…`, 'info');
            this._extractDocxText(file).then(text => {
                if (text.length > 50) {
                    document.getElementById(textId).value = text;
                    this.updateCounter(textId, charId, wordId);
                    this.showToast(`DOCX "${file.name}" loaded (${text.split(/\s+/).length} words)`, 'success');
                } else {
                    this.showToast('DOCX appears empty. Please paste the content directly.', 'error');
                }
            }).catch(err => {
                console.warn('DOCX extraction failed:', err);
                this.showToast('Could not read this DOCX file. Please paste the content directly.', 'error');
            });
            return;
        }

        // ── TXT / legacy DOC: read as plain text ──
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            if (isTxt) {
                document.getElementById(textId).value = content;
                this.updateCounter(textId, charId, wordId);
                this.showToast(`File "${file.name}" loaded`, 'success');
            } else {
                // Legacy .doc (binary Word 97-2003) — best-effort ASCII extraction
                const text = content
                    .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();
                if (text.length > 50) {
                    document.getElementById(textId).value = text;
                    this.updateCounter(textId, charId, wordId);
                    this.showToast(`File "${file.name}" loaded (legacy DOC — quality may vary)`, 'success');
                } else {
                    this.showToast('Could not read this DOC file. Please save as DOCX or paste the content directly.', 'error');
                }
            }
        };
        reader.onerror = () => this.showToast('Error reading file', 'error');
        reader.readAsText(file);
    }


    /* ── Analysis ── */
    async runAnalysis() {
        const resumeText = document.getElementById('resumeText').value.trim();
        const jobText = document.getElementById('jobText').value.trim();

        if (!resumeText) {
            this.showToast('Please enter or upload a resume', 'error');
            document.getElementById('resumeText').focus();
            return;
        }
        if (!jobText) {
            this.showToast('Please enter or upload a job description', 'error');
            document.getElementById('jobText').focus();
            return;
        }
        if (resumeText.length < 50) {
            this.showToast('Resume content seems too short. Please add more details.', 'error');
            return;
        }
        if (jobText.length < 30) {
            this.showToast('Job description seems too short. Please add more details.', 'error');
            return;
        }

        // Show loading overlay
        this.showLoading();

        // Safety net: always hide loading after 8 seconds no matter what
        const safetyTimer = setTimeout(() => this.hideLoading(), 8000);

        try {
            // Animate steps, then run analysis
            await this.simulateSteps();
            this.analysisResult = analyzeMatch(resumeText, jobText);
            clearTimeout(safetyTimer);
            this.hideLoading();
            this.renderResults(this.analysisResult);
        } catch (err) {
            clearTimeout(safetyTimer);
            this.hideLoading();
            this.showToast('Analysis failed: ' + (err.message || 'Unknown error'), 'error');
            console.error('Analysis error:', err);
        }
    }

    simulateSteps() {
        return new Promise(resolve => {
            const steps = ['step1', 'step2', 'step3', 'step4', 'step5'];
            let i = 0;
            const interval = setInterval(() => {
                // Mark previous step as done
                if (i > 0) {
                    const prevEl = document.getElementById(steps[i - 1]);
                    if (prevEl) {
                        prevEl.classList.remove('active');
                        prevEl.classList.add('done');
                    }
                }
                // Activate current step
                if (i < steps.length) {
                    const currEl = document.getElementById(steps[i]);
                    if (currEl) currEl.classList.add('active');
                    i++;
                } else {
                    // All steps done — stop and resolve
                    clearInterval(interval);
                    resolve();
                }
            }, 450);
        });
    }

    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        overlay.hidden = false;
        // Reset steps
        document.querySelectorAll('.loading-step').forEach(s => {
            s.classList.remove('active', 'done');
        });
        document.getElementById('analyzeBtn').disabled = true;
    }

    hideLoading() {
        document.getElementById('loadingOverlay').hidden = true;
        document.getElementById('analyzeBtn').disabled = false;
    }

    /* ── Render Results ── */
    renderResults(result) {
        const section = document.getElementById('resultsSection');
        section.hidden = false;
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Animate score gauge
        this.animateScore(result.overallScore);

        // Verdict
        const verdictBadge = document.getElementById('verdictBadge');
        verdictBadge.className = `verdict-badge ${result.verdictClass}`;
        verdictBadge.textContent = result.verdict;
        document.getElementById('verdictText').textContent = result.verdictDesc;

        // Sub scores
        this.renderSubScore('roleScoreValue', 'roleScoreBar', 'roleScoreDesc', result.scores.role);
        this.renderSubScore('techScoreValue', 'techScoreBar', 'techScoreDesc', result.scores.tech);
        this.renderSubScore('expScoreValue', 'expScoreBar', 'expScoreDesc', result.scores.exp);
        this.renderSubScore('keywordScoreValue', 'keywordScoreBar', 'keywordScoreDesc', result.scores.keyword);

        // Skills tab
        this.renderSkills(result.skills);

        // Experience tab
        this.renderExperience(result.experience);

        // Keywords tab
        this.renderKeywords(result.keywords);

        // Recommendations tab
        this.renderRecommendations(result.recommendations);

        // Word Diff tab
        this.renderWordDiff(result);

        // Summary
        document.getElementById('summaryText').textContent = result.summary;

        // Score tooltip
        this.updateScoreTooltip(result);

        // Switch to first tab
        this.switchTab('skills');

        // Save to history
        this.saveToHistory(result);

        // Confetti on excellent match
        if (result.overallScore >= 80) {
            setTimeout(() => this.launchConfetti(), 800);
        }
    }

    animateScore(targetScore) {
        const scoreEl = document.getElementById('scoreNumber');
        const arc = document.getElementById('scoreArc');
        const circumference = 502;
        let current = 0;
        const duration = 1500;
        const start = performance.now();

        const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            current = Math.round(eased * targetScore);
            scoreEl.textContent = current;
            const offset = circumference - (current / 100) * circumference;
            arc.style.strokeDashoffset = offset;
            // Color arc by score
            const color = current >= 80 ? '#10b981' : current >= 65 ? '#06b6d4' : current >= 45 ? '#f59e0b' : '#ef4444';
            arc.style.stroke = color;
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }

    updateScoreTooltip(result) {
        const scoreCenter = document.querySelector('.score-center');
        if (!scoreCenter) return;
        scoreCenter.title = `Tech: ${result.scores.tech.score}% | Exp: ${result.scores.exp.score}% | Role: ${result.scores.role.score}% | Keywords: ${result.scores.keyword.score}%`;
    }

    /* ── Word Diff Renderer ── */
    renderWordDiff(result) {
        const jdKeywordSet = new Set(result.keywords.map(k => k.keyword.toLowerCase()));
        const matchedSet = new Set(result.keywords.filter(k => k.found).map(k => k.keyword.toLowerCase()));

        const highlight = (text, isJD) => {
            const words = text.split(/\b/);
            return words.map(word => {
                const w = word.toLowerCase().trim();
                if (!w || w.length < 3) return document.createTextNode(word);
                const span = document.createElement('span');
                span.textContent = word;
                if (isJD && jdKeywordSet.has(w)) {
                    span.className = matchedSet.has(w) ? 'diff-word-match' : 'diff-word-miss';
                    span.title = matchedSet.has(w) ? '✓ Found in resume' : '✗ Missing from resume';
                } else if (!isJD && matchedSet.has(w)) {
                    span.className = 'diff-word-match';
                    span.title = '✓ Keyword match';
                }
                return span;
            });
        };

        const resumeEl = document.getElementById('diffResume');
        const jdEl = document.getElementById('diffJD');
        resumeEl.innerHTML = '';
        jdEl.innerHTML = '';

        const resumeSnippet = (result._resumeText || '').slice(0, 2000);
        const jdSnippet = (result._jdText || '').slice(0, 2000);

        highlight(resumeSnippet, false).forEach(n => resumeEl.appendChild(n));
        highlight(jdSnippet, true).forEach(n => jdEl.appendChild(n));
    }

    renderSubScore(valueId, barId, descId, scoreData) {
        document.getElementById(valueId).textContent = `${scoreData.score}%`;
        document.getElementById(descId).textContent = scoreData.desc;
        // Animate bar after a small delay
        setTimeout(() => {
            document.getElementById(barId).style.width = `${scoreData.score}%`;
        }, 300);
    }

    renderSkills(skills) {
        this.renderSkillList('matchedSkillsList', skills.matched, 'skill-tag-matched', '✓');
        this.renderSkillList('missingSkillsList', skills.missing, 'skill-tag-missing', '✗');
        this.renderSkillList('bonusSkillsList', skills.bonus, 'skill-tag-bonus', '★');
    }

    renderSkillList(containerId, items, cssClass, icon) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        if (items.length === 0) {
            container.innerHTML = `<p style="color:var(--text-muted);font-size:0.8rem;font-style:italic;">None identified</p>`;
            return;
        }
        items.forEach((skill, i) => {
            const tag = document.createElement('span');
            tag.className = `skill-tag ${cssClass}`;
            tag.style.animationDelay = `${i * 50}ms`;
            tag.textContent = `${icon} ${skill}`;
            container.appendChild(tag);
        });
    }

    renderExperience(exp) {
        const container = document.getElementById('experienceAnalysis');
        container.innerHTML = '';

        const items = [
            {
                icon: '📅',
                bg: 'rgba(124,58,237,0.1)',
                label: 'Candidate Experience',
                value: exp.resumeYears > 0 ? `${exp.resumeYears}+ Years` : 'Not specified',
                detail: exp.resumeSeniority ? `Level: ${SENIORITY_LEVELS[exp.resumeSeniority]?.label || exp.resumeSeniority}` : 'Seniority inferred from context',
                status: null,
            },
            {
                icon: '🎯',
                bg: 'rgba(6,182,212,0.1)',
                label: 'Required Experience',
                value: exp.jdMinYears > 0 ? `${exp.jdMinYears}+ Years` : 'Not specified',
                detail: exp.jdSeniority ? `Level: ${SENIORITY_LEVELS[exp.jdSeniority]?.label || exp.jdSeniority}` : 'Inferred from job description',
                status: null,
            },
            {
                icon: '📊',
                bg: 'rgba(16,185,129,0.1)',
                label: 'Experience Assessment',
                value: exp.status === 'met' ? 'Requirements Met' : exp.status === 'partial' ? 'Partially Met' : 'Requirements Not Met',
                detail: exp.detail || 'Based on extracted experience data',
                status: exp.status,
            },
        ];

        items.forEach((item, i) => {
            const el = document.createElement('div');
            el.className = 'exp-item';
            el.style.animationDelay = `${i * 100}ms`;

            const statusClass = item.status
                ? `exp-status exp-status-${item.status === 'met' ? 'met' : item.status === 'partial' ? 'partial' : 'unmet'}`
                : '';
            const statusHtml = item.status
                ? `<span class="${statusClass}">${item.status === 'met' ? '✓ Met' : item.status === 'partial' ? '~ Partial' : '✗ Not Met'}</span>`
                : '';

            el.innerHTML = `
        <div class="exp-icon" style="background:${item.bg}">${item.icon}</div>
        <div class="exp-info">
          <div class="exp-label">${item.label}</div>
          <div class="exp-value">${item.value}</div>
          <div class="exp-detail">${item.detail}</div>
        </div>
        ${statusHtml}
      `;
            container.appendChild(el);
        });
    }

    renderKeywords(keywords) {
        const container = document.getElementById('keywordsAnalysis');
        container.innerHTML = '';

        const found = keywords.filter(k => k.found);
        const missing = keywords.filter(k => !k.found);

        const sections = [
            { title: '✓ Keywords Found in Resume', items: found, chipClass: 'keyword-found', count: found.length },
            { title: '✗ Keywords Missing from Resume', items: missing, chipClass: 'keyword-missing', count: missing.length },
        ];

        sections.forEach(sec => {
            const div = document.createElement('div');
            div.innerHTML = `
        <div class="keywords-section-title">
          ${sec.title}
          <span style="margin-left:auto;padding:2px 8px;background:var(--bg-input);border-radius:var(--radius-full);font-size:0.72rem;color:var(--text-muted);">${sec.count}</span>
        </div>
        <div class="keywords-cloud" id="kw-${sec.chipClass}"></div>
      `;
            container.appendChild(div);

            const cloud = div.querySelector(`#kw-${sec.chipClass}`);
            if (sec.items.length === 0) {
                cloud.innerHTML = `<span style="color:var(--text-muted);font-size:0.8rem;font-style:italic;">None</span>`;
            } else {
                sec.items.forEach((k, i) => {
                    const chip = document.createElement('span');
                    chip.className = `keyword-chip ${sec.chipClass}`;
                    chip.style.animationDelay = `${i * 30}ms`;
                    chip.textContent = k.keyword;
                    cloud.appendChild(chip);
                });
            }
        });
    }

    renderRecommendations(recs) {
        const container = document.getElementById('recommendationsList');
        container.innerHTML = '';

        if (recs.length === 0) {
            container.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:var(--space-8);">No specific recommendations at this time.</p>`;
            return;
        }

        recs.forEach((rec, i) => {
            const el = document.createElement('div');
            el.className = 'recommendation-item';
            el.style.animationDelay = `${i * 80}ms`;
            el.innerHTML = `
        <div class="rec-priority rec-priority-${rec.priority}"></div>
        <div class="rec-content">
          <div class="rec-title">${rec.title}</div>
          <div class="rec-desc">${rec.desc}</div>
        </div>
        <span class="rec-badge rec-badge-${rec.priority}">${rec.priority}</span>
      `;
            container.appendChild(el);
        });
    }

    /* ── Tabs ── */
    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            const isActive = btn.dataset.tab === tabName;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', isActive);
        });
        document.querySelectorAll('.tab-panel').forEach(panel => {
            const isActive = panel.id === `tab-${tabName}`;
            panel.hidden = !isActive;
            panel.classList.toggle('active', isActive);
        });
    }

    /* ── Actions ── */
    async copyReport() {
        if (!this.analysisResult) return;
        const text = this.buildReportText(this.analysisResult);
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Report copied to clipboard!', 'success');
        } catch {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            this.showToast('Report copied to clipboard!', 'success');
        }
    }

    downloadReport() {
        if (!this.analysisResult) return;
        const text = this.buildReportText(this.analysisResult);
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ResuMatch_Report_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showToast('Report downloaded!', 'success');
    }

    buildReportText(result) {
        const line = '─'.repeat(60);
        const r = result;
        return `
ResuMatch – Intelligent Resume Screening Report
Generated: ${new Date().toLocaleString()}
${line}

OVERALL MATCH SCORE: ${r.overallScore}%
${r.verdict}

${line}
SCORE BREAKDOWN
${line}
Role Alignment:    ${r.scores.role.score}%    – ${r.scores.role.desc}
Tech Stack Match:  ${r.scores.tech.score}%    – ${r.scores.tech.desc}
Experience Level:  ${r.scores.exp.score}%     – ${r.scores.exp.desc}
Keyword Match:     ${r.scores.keyword.score}% – ${r.scores.keyword.desc}

${line}
SKILLS ANALYSIS
${line}
Matched Skills (${r.skills.matched.length}):
${r.skills.matched.join(', ') || 'None'}

Missing Skills (${r.skills.missing.length}):
${r.skills.missing.join(', ') || 'None'}

Bonus Skills (${r.skills.bonus.length}):
${r.skills.bonus.join(', ') || 'None'}

${line}
EXPERIENCE ANALYSIS
${line}
Candidate Experience: ${r.experience.resumeYears > 0 ? r.experience.resumeYears + '+ years' : 'Not specified'}
Required Experience:  ${r.experience.jdMinYears > 0 ? r.experience.jdMinYears + '+ years' : 'Not specified'}
Assessment: ${r.experience.detail || 'N/A'}

${line}
RECOMMENDATIONS
${line}
${r.recommendations.map((rec, i) => `${i + 1}. [${rec.priority.toUpperCase()}] ${rec.title}\n   ${rec.desc}`).join('\n\n')}

${line}
EXECUTIVE SUMMARY
${line}
${r.summary}

${line}
ResuMatch – Intelligent Resume Screening Tool
Analysis performed locally. No data sent to external servers.
`.trim();
    }

    resetAnalysis() {
        document.getElementById('resultsSection').hidden = true;
        this.analysisResult = null;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        this.renderHistory();
    }

    /* ── History System ── */
    saveToHistory(result) {
        const HISTORY_KEY = 'resuMatchHistory';
        const MAX_HISTORY = 10;
        let history = [];
        try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { }

        const entry = {
            id: Date.now(),
            date: new Date().toLocaleString(),
            score: result.overallScore,
            verdict: result.verdict,
            verdictClass: result.verdictClass,
            tech: result.scores.tech.score,
            exp: result.scores.exp.score,
            role: result.scores.role.score,
            keyword: result.scores.keyword.score,
            matched: result.skills.matched.slice(0, 5),
            missing: result.skills.missing.slice(0, 5),
            summary: result.summary.slice(0, 200),
        };

        history.unshift(entry);
        if (history.length > MAX_HISTORY) history = history.slice(0, MAX_HISTORY);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch { }
        this.renderHistory();
    }

    renderHistory() {
        const HISTORY_KEY = 'resuMatchHistory';
        let history = [];
        try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { }

        const list = document.getElementById('historyList');
        const empty = document.getElementById('historyEmpty');
        const section = document.getElementById('historySection');
        const countEl = document.getElementById('historyCount');

        if (countEl) countEl.textContent = history.length > 0 ? `${history.length} saved` : '';

        if (history.length === 0) {
            if (empty) empty.style.display = '';
            if (list) list.querySelectorAll('.history-card').forEach(c => c.remove());
            // Draw empty trend
            this._drawTrendChart([]);
            return;
        }

        if (empty) empty.style.display = 'none';
        list.querySelectorAll('.history-card').forEach(c => c.remove());

        // Draw trend chart
        this._drawTrendChart(history.slice().reverse());

        // Verdict color map
        const verdictColors = {
            'verdict-excellent': 'var(--green)',
            'verdict-good': 'var(--cyan)',
            'verdict-fair': '#f59e0b',
            'verdict-poor': 'var(--red)',
        };

        history.forEach((entry, i) => {
            const card = document.createElement('div');
            card.className = 'history-card';
            card.style.animationDelay = `${i * 50}ms`;
            card.dataset.id = entry.id;

            const scoreColor = entry.score >= 80 ? 'var(--green)'
                : entry.score >= 65 ? 'var(--cyan)'
                    : entry.score >= 45 ? '#f59e0b'
                        : 'var(--red)';

            const verdictColor = verdictColors[entry.verdictClass] || 'var(--purple-light)';

            const matchedHtml = entry.matched && entry.matched.length
                ? `<div class="history-skills"><span class="hist-skill-label">Matched:</span> ${entry.matched.map(s => `<span class="hist-skill-tag">${s}</span>`).join('')}</div>`
                : '';
            const missingHtml = entry.missing && entry.missing.length
                ? `<div class="history-skills"><span class="hist-skill-label" style="color:var(--red)">Missing:</span> ${entry.missing.map(s => `<span class="hist-skill-tag" style="background:rgba(239,68,68,0.12);color:#fca5a5;border-color:rgba(239,68,68,0.2)">${s}</span>`).join('')}</div>`
                : '';

            card.innerHTML = `
                <div class="history-score" style="color:${scoreColor};border-color:${scoreColor}">
                    ${entry.score}<span style="font-size:0.55em;font-weight:600">%</span>
                </div>
                <div class="history-info">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <div class="history-verdict" style="color:${verdictColor}">${entry.verdict}</div>
                        <div style="display:flex;gap:6px;">
                            <button class="hist-btn hist-load-btn" data-id="${entry.id}" title="View this analysis">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                                View
                            </button>
                            <button class="hist-btn hist-del-btn" data-id="${entry.id}" title="Delete this entry">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
                            </button>
                        </div>
                    </div>
                    <div class="history-date">🕐 ${entry.date}</div>
                    <div class="history-breakdown">
                        <span title="Tech Stack">⚙️ Tech ${entry.tech}%</span>
                        <span title="Experience">📅 Exp ${entry.exp}%</span>
                        <span title="Role Alignment">🎯 Role ${entry.role}%</span>
                        <span title="Keywords">🔑 KW ${entry.keyword}%</span>
                    </div>
                    ${matchedHtml}
                    ${missingHtml}
                    ${entry.summary ? `<div class="history-summary">${entry.summary}…</div>` : ''}
                </div>
            `;

            // Wire Load button
            card.querySelector('.hist-load-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.loadHistoryEntry(entry);
            });

            // Wire Delete button
            card.querySelector('.hist-del-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteHistoryEntry(entry.id);
            });

            list.appendChild(card);
        });
    }

    loadHistoryEntry(entry) {
        // Build a minimal result object from the stored entry to re-render results
        const result = {
            overallScore: entry.score,
            verdict: entry.verdict,
            verdictClass: entry.verdictClass,
            verdictDesc: entry.verdictDesc || '',
            scores: {
                tech: { score: entry.tech, label: 'Tech Stack Match', desc: entry.techDesc || `Tech score: ${entry.tech}%` },
                exp: { score: entry.exp, label: 'Experience Level', desc: entry.expDesc || `Experience score: ${entry.exp}%` },
                role: { score: entry.role, label: 'Role Alignment', desc: entry.roleDesc || `Role score: ${entry.role}%` },
                keyword: { score: entry.keyword, label: 'Keyword Match', desc: entry.keywordDesc || `Keyword score: ${entry.keyword}%` },
            },
            skills: { matched: entry.matched || [], missing: entry.missing || [], bonus: entry.bonus || [] },
            softSkills: { matched: [], missing: [] },
            sections: {},
            experience: { resumeYears: 0, jdMinYears: 0, jdMaxYears: 0, resumeSeniority: null, jdSeniority: null, status: 'partial', detail: entry.expDesc || '' },
            keywords: (entry.keywords || []).map(k => ({ keyword: k, found: true })),
            recommendations: entry.recommendations || [],
            summary: entry.summary || '',
            _resumeText: '',
            _jdText: '',
        };

        this.analysisResult = result;
        this.renderResults(result);
        this.showToast(`Loaded analysis from ${entry.date}`, 'info');
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    deleteHistoryEntry(id) {
        const HISTORY_KEY = 'resuMatchHistory';
        let history = [];
        try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { }
        history = history.filter(e => e.id !== id);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch { }
        this.renderHistory();
        this.showToast('Entry removed', 'info');
    }

    _drawTrendChart(entries) {
        const canvas = document.getElementById('historyTrendChart');
        if (!canvas || entries.length === 0) {
            if (canvas) { const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); }
            return;
        }
        const ctx = canvas.getContext('2d');
        const W = canvas.offsetWidth || 400;
        const H = 60;
        canvas.width = W;
        canvas.height = H;
        ctx.clearRect(0, 0, W, H);

        const scores = entries.map(e => e.score);
        const pad = 16;
        const xStep = scores.length > 1 ? (W - pad * 2) / (scores.length - 1) : 0;

        // Gradient fill
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, 'rgba(124,58,237,0.35)');
        grad.addColorStop(1, 'rgba(124,58,237,0)');

        ctx.beginPath();
        scores.forEach((s, i) => {
            const x = pad + i * xStep;
            const y = H - pad - ((s / 100) * (H - pad * 2));
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        // Close fill
        ctx.lineTo(pad + (scores.length - 1) * xStep, H);
        ctx.lineTo(pad, H);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Line
        ctx.beginPath();
        scores.forEach((s, i) => {
            const x = pad + i * xStep;
            const y = H - pad - ((s / 100) * (H - pad * 2));
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = '#7c3aed';
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Dots
        scores.forEach((s, i) => {
            const x = pad + i * xStep;
            const y = H - pad - ((s / 100) * (H - pad * 2));
            const color = s >= 80 ? '#10b981' : s >= 65 ? '#06b6d4' : s >= 45 ? '#f59e0b' : '#ef4444';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#0a0f1e';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    }

    clearHistory() {
        try { localStorage.removeItem('resuMatchHistory'); } catch { }
        this.renderHistory();
        this.showToast('History cleared', 'info');
    }

    /* ── Confetti ── */
    launchConfetti() {
        const canvas = document.getElementById('confettiCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const colors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
        const particles = Array.from({ length: 120 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * -canvas.height,
            r: Math.random() * 6 + 3,
            d: Math.random() * 120 + 60,
            color: colors[Math.floor(Math.random() * colors.length)],
            tilt: Math.random() * 10 - 10,
            tiltAngle: 0,
            tiltSpeed: Math.random() * 0.1 + 0.05,
        }));

        let frame = 0;
        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.tiltAngle += p.tiltSpeed;
                p.y += (Math.cos(frame / 10 + p.d) + 2);
                p.x += Math.sin(frame / 10);
                p.tilt = Math.sin(p.tiltAngle) * 15;
                ctx.beginPath();
                ctx.lineWidth = p.r;
                ctx.strokeStyle = p.color;
                ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
                ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
                ctx.stroke();
            });
            frame++;
            if (frame < 180) requestAnimationFrame(draw);
            else ctx.clearRect(0, 0, canvas.width, canvas.height);
        };
        requestAnimationFrame(draw);
    }

    /* ── Export PDF ── */
    exportPdf() {
        if (!this.analysisResult) return;
        const r = this.analysisResult;
        const win = window.open('', '_blank');
        win.document.write(`
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>ResuMatch Report – ${new Date().toLocaleDateString()}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 40px auto; color: #1e1e2e; line-height: 1.6; }
  h1 { color: #7c3aed; border-bottom: 3px solid #7c3aed; padding-bottom: 8px; }
  h2 { color: #06b6d4; margin-top: 28px; }
  .score-big { font-size: 4rem; font-weight: 900; color: ${r.overallScore >= 80 ? '#10b981' : r.overallScore >= 65 ? '#06b6d4' : r.overallScore >= 45 ? '#f59e0b' : '#ef4444'}; }
  .verdict { display: inline-block; padding: 6px 16px; border-radius: 999px; background: #f3f0ff; color: #7c3aed; font-weight: 700; margin-bottom: 16px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; }
  .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; }
  .card h3 { margin: 0 0 8px; font-size: 0.9rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; }
  .card .val { font-size: 1.8rem; font-weight: 800; color: #1e1e2e; }
  .tag { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 0.8rem; margin: 2px; }
  .tag-match { background: #d1fae5; color: #065f46; }
  .tag-miss  { background: #fee2e2; color: #991b1b; }
  .rec { border-left: 4px solid #7c3aed; padding: 10px 14px; margin: 10px 0; background: #faf5ff; border-radius: 0 8px 8px 0; }
  .rec.high { border-color: #ef4444; background: #fff5f5; }
  .rec.medium { border-color: #f59e0b; background: #fffbeb; }
  .rec.low { border-color: #10b981; background: #f0fdf4; }
  .rec h4 { margin: 0 0 4px; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 0.8rem; }
  @media print { body { margin: 20px; } }
</style>
</head>
<body>
<h1>ResuMatch – Analysis Report</h1>
<p style="color:#6b7280">Generated: ${new Date().toLocaleString()}</p>
<div class="score-big">${r.overallScore}%</div>
<div class="verdict">${r.verdict}</div>
<p>${r.verdictDesc}</p>
<h2>Score Breakdown</h2>
<div class="grid">
  <div class="card"><h3>Tech Stack</h3><div class="val">${r.scores.tech.score}%</div><p>${r.scores.tech.desc}</p></div>
  <div class="card"><h3>Experience</h3><div class="val">${r.scores.exp.score}%</div><p>${r.scores.exp.desc}</p></div>
  <div class="card"><h3>Role Alignment</h3><div class="val">${r.scores.role.score}%</div><p>${r.scores.role.desc}</p></div>
  <div class="card"><h3>Keywords</h3><div class="val">${r.scores.keyword.score}%</div><p>${r.scores.keyword.desc}</p></div>
</div>
<h2>Skills</h2>
<p><strong>Matched:</strong> ${r.skills.matched.map(s => `<span class="tag tag-match">${s}</span>`).join('') || 'None'}</p>
<p><strong>Missing:</strong> ${r.skills.missing.map(s => `<span class="tag tag-miss">${s}</span>`).join('') || 'None'}</p>
<h2>Recommendations</h2>
${r.recommendations.map(rec => `<div class="rec ${rec.priority}"><h4>${rec.title} <small style="font-weight:400;color:#6b7280">[${rec.priority}]</small></h4><p>${rec.desc}</p></div>`).join('')}
<h2>Executive Summary</h2>
<p>${r.summary}</p>
<div class="footer">ResuMatch – Analysis performed locally. No data sent to external servers.</div>
</body></html>`);
        win.document.close();
        setTimeout(() => win.print(), 500);
        this.showToast('PDF export opened — use Print → Save as PDF', 'info');
    }

    /* ── Toast Notifications ── */
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const icons = {
            success: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--green)"><polyline points="20 6 9 17 4 12"/></svg>`,
            error: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--red)"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
            info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--cyan)"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
        };

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span>${message}</span>
    `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-exit');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3500);
    }
}

/* ── Bootstrap ── */
document.addEventListener('DOMContentLoaded', () => {
    window.resuMatch = new ResuMatchApp();
    window.cameraCtrl = new CameraController();

    // Keyboard shortcut hint
    const analyzeBtn = document.getElementById('analyzeBtn');
    analyzeBtn.title = 'Analyze Match (Ctrl+Enter)';
});

/* ────────────────────────────────────────────────────────────────────────────────
   Camera Controller
   Handles: open/close modal, camera stream, capture, OCR via Tesseract.js
──────────────────────────────────────────────────────────────────────────────── */
class CameraController {
    constructor() {
        this.stream = null;   // MediaStream
        this.targetTextId = null;   // 'resumeText' | 'jobText'
        this.facingMode = 'environment'; // prefer rear camera
        this.ocrText = '';     // last OCR result
        this.worker = null;   // Tesseract worker

        this._bindUI();
    }

    /* ─ Wire up all modal buttons ─ */
    _bindUI() {
        const close = () => this.close();
        document.getElementById('cameraClose').addEventListener('click', close);
        document.getElementById('cameraCloseAlt').addEventListener('click', close);
        document.getElementById('cameraBackdrop').addEventListener('click', close);

        document.getElementById('cameraSwitchBtn').addEventListener('click', () => this._switchCamera());
        document.getElementById('cameraCaptureBtn').addEventListener('click', () => this._capture());
        document.getElementById('cameraRetakeBtn').addEventListener('click', () => this._retake());
        document.getElementById('cameraUseTextBtn').addEventListener('click', () => this._useText());

        // Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !document.getElementById('cameraModal').hidden) this.close();
        });
    }

    /* ─ Open modal and start stream ─ */
    async open(targetTextId, label) {
        this.targetTextId = targetTextId;
        this.ocrText = '';

        // Update subtitle
        document.getElementById('cameraModalSubtitle').textContent =
            `Capturing: ${label}`;

        // Show modal, reset to live view
        document.getElementById('cameraModal').hidden = false;
        this._showLiveView();
        document.body.style.overflow = 'hidden';

        await this._startStream();
    }

    /* ─ Close modal and stop stream ─ */
    close() {
        document.getElementById('cameraModal').hidden = true;
        document.body.style.overflow = '';
        this._stopStream();
        this._resetOCR();
    }

    /* ─ Start camera stream ─ */
    async _startStream() {
        this._stopStream();
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: this.facingMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                },
                audio: false,
            });
            const video = document.getElementById('cameraVideo');
            video.srcObject = this.stream;
            document.getElementById('cameraHint').textContent = 'Align document within the frame';
        } catch (err) {
            this.close();
            const msg = err.name === 'NotAllowedError'
                ? 'Camera permission denied. Please allow camera access and try again.'
                : 'Could not access camera: ' + err.message;
            window.resuMatch.showToast(msg, 'error');
        }
    }

    /* ─ Stop stream tracks ─ */
    _stopStream() {
        if (this.stream) {
            this.stream.getTracks().forEach(t => t.stop());
            this.stream = null;
        }
        const video = document.getElementById('cameraVideo');
        video.srcObject = null;
    }

    /* ─ Switch front/rear camera ─ */
    async _switchCamera() {
        this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
        await this._startStream();
    }

    /* ─ Capture frame to canvas ─ */
    _capture() {
        const video = document.getElementById('cameraVideo');
        const canvas = document.getElementById('cameraCanvas');

        // Match canvas to video dimensions
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Switch to captured view
        this._stopStream();
        this._showCapturedView();

        // Run OCR
        this._runOCR(canvas);
    }

    /* ─ Retake: go back to live view ─ */
    async _retake() {
        this._resetOCR();
        this._showLiveView();
        await this._startStream();
    }

    /* ─ Use extracted text ─ */
    _useText() {
        if (!this.ocrText) return;

        const textarea = document.getElementById(this.targetTextId);
        textarea.value = this.ocrText;

        // Update counters
        if (this.targetTextId === 'resumeText') {
            window.resuMatch.updateCounter('resumeText', 'resumeCharCount', 'resumeWordCount');
        } else {
            window.resuMatch.updateCounter('jobText', 'jdCharCount', 'jdWordCount');
        }

        window.resuMatch.showToast('Text extracted and inserted successfully!', 'success');
        this.close();
    }

    /* ─ Run Tesseract OCR on canvas (silent — no status bar in UI) ─ */
    async _runOCR(canvas) {
        const useBtn = document.getElementById('cameraUseTextBtn');
        useBtn.disabled = true;
        useBtn.textContent = 'Processing...';

        try {
            if (typeof Tesseract === 'undefined') {
                throw new Error('OCR library not loaded.');
            }

            const result = await Tesseract.recognize(canvas, 'eng');
            this.ocrText = result.data.text.trim();

            if (this.ocrText.length < 10) {
                window.resuMatch.showToast('Low confidence — try better lighting or a clearer image', 'error');
                useBtn.textContent = 'Use This Text';
            } else {
                useBtn.disabled = false;
                useBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Use This Text`;
            }
        } catch (err) {
            window.resuMatch.showToast('OCR failed: ' + err.message, 'error');
            useBtn.textContent = 'Use This Text';
            console.error('OCR error:', err);
        }
    }

    /* ─ UI state helpers ─ */
    _showLiveView() {
        document.getElementById('cameraPreviewWrap').hidden = false;
        document.getElementById('cameraCapturedWrap').hidden = true;
        document.getElementById('cameraLiveControls').hidden = false;
        document.getElementById('cameraCaptureControls').hidden = true;
    }

    _showCapturedView() {
        document.getElementById('cameraPreviewWrap').hidden = true;
        document.getElementById('cameraCapturedWrap').hidden = false;
        document.getElementById('cameraLiveControls').hidden = true;
        document.getElementById('cameraCaptureControls').hidden = false;
    }

    _resetOCR() {
        this.ocrText = '';
        const useBtn = document.getElementById('cameraUseTextBtn');
        useBtn.disabled = true;
        useBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
            Use This Text`;
    }
}
