const express = require('express');
const Career = require('../models/Career');
const User = require('../models/User');

const router = express.Router();

// Get all careers
router.get('/', async (req, res) => {
    try {
        const careers = await Career.find().sort({ createdAt: -1 });
        res.json(careers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get single career by ID
router.get('/:id', async (req, res) => {
    try {
        const career = await Career.findById(req.params.id);
        if (!career) return res.status(404).json({ message: 'Career not found' });
        res.json(career);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add a new career (Admin)
router.post('/', async (req, res) => {
    try {
        const career = await Career.create(req.body);
        res.status(201).json(career);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Quick seed endpoint (adds 3 sample careers with roadmaps)
router.post('/seed', async (req, res) => {
    try {
        const samples = [
            {
                title: 'Full Stack Web Developer',
                category: 'Software Engineering',
                description: 'Build end-to-end web applications using modern frontend and backend technologies.',
                avgSalary: '₹6 - 15 LPA',
                demandLevel: 'High',
                skills: ['HTML/CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
                roadmap: [
                    { title: 'Web Fundamentals', description: 'Learn HTML5, CSS3, Flexbox, Grid, and responsive design.', duration: '2 weeks', resources: ['MDN Web Docs', 'freeCodeCamp'] },
                    { title: 'JavaScript Mastery', description: 'ES6+, async/await, DOM manipulation, and Fetch API.', duration: '3 weeks', resources: ['JavaScript.info'] },
                    { title: 'React Frontend', description: 'Components, hooks, routing, and state management.', duration: '4 weeks', resources: ['React Official Docs'] },
                    { title: 'Node.js, Express & MongoDB', description: 'Build REST APIs, JWT auth, and connect MongoDB.', duration: '4 weeks', resources: ['Node.js Docs', 'MongoDB University'] }
                ]
            },
            {
                title: 'Data Analyst',
                category: 'Data & AI',
                description: 'Turn raw data into actionable business insights using SQL, Python, and visualization tools.',
                avgSalary: '₹5 - 11 LPA',
                demandLevel: 'High',
                skills: ['Excel', 'SQL', 'Python', 'Pandas', 'Power BI / Tableau'],
                roadmap: [
                    { title: 'Excel & Statistics', description: 'Pivot tables, formulas, probability, and descriptive stats.', duration: '2 weeks', resources: ['Khan Academy Statistics'] },
                    { title: 'SQL for Data', description: 'Joins, aggregations, window functions, and subqueries.', duration: '3 weeks', resources: ['SQLBolt', 'Mode SQL Tutorial'] },
                    { title: 'Python & Pandas', description: 'Data cleaning, transformation, and exploratory analysis.', duration: '4 weeks', resources: ['Kaggle Learn'] },
                    { title: 'Data Visualization', description: 'Build interactive dashboards in Power BI or Tableau.', duration: '3 weeks', resources: ['Microsoft Learn Power BI'] }
                ]
            },
            {
                title: 'UI/UX Designer',
                category: 'Design',
                description: 'Design intuitive, accessible, and visually appealing digital products and user flows.',
                avgSalary: '₹5 - 12 LPA',
                demandLevel: 'Medium',
                skills: ['Figma', 'Wireframing', 'User Research', 'Prototyping', 'Design Systems'],
                roadmap: [
                    { title: 'Design Principles', description: 'Color theory, typography, layout hierarchy, and spacing.', duration: '2 weeks', resources: ['Refactoring UI'] },
                    { title: 'Figma & Wireframing', description: 'Create low- and high-fidelity wireframes and components.', duration: '3 weeks', resources: ['Figma Learn'] },
                    { title: 'UX Research & Testing', description: 'User interviews, personas, journey maps, and usability tests.', duration: '3 weeks', resources: ['Nielsen Norman Group'] },
                    { title: 'Portfolio Projects', description: 'Publish 2–3 end-to-end case studies.', duration: '4 weeks', resources: ['Behance', 'Dribbble'] }
                ]
            }
        ];

        await Career.deleteMany({});
        const created = await Career.insertMany(samples);
        res.json({ message: 'Seeded 3 sample careers!', careers: created });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Toggle completed roadmap step for a user
router.post('/progress', async (req, res) => {
    try {
        const { userId, stepTitle } = req.body;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const idx = user.completedSteps.indexOf(stepTitle);
        if (idx > -1) {
            user.completedSteps.splice(idx, 1);
        } else {
            user.completedSteps.push(stepTitle);
        }
        await user.save();
        res.json({ completedSteps: user.completedSteps });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;