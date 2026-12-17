import { useState, useEffect } from 'react';
import './App.css';

const API = 'http://localhost:5000/api';

function App() {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [authError, setAuthError] = useState('');

    const [careers, setCareers] = useState([]);
    const [selectedCareer, setSelectedCareer] = useState(null);
    const [completedSteps, setCompletedSteps] = useState(
        JSON.parse(localStorage.getItem('user'))?.completedSteps || []
    );

    // Fetch careers from backend
    useEffect(() => {
        fetch(`${API}/careers`)
            .then((res) => res.json())
            .then((data) => setCareers(data))
            .catch((err) => console.error('Failed to load careers:', err));
    }, []);

    // Handle Login / Register
    const handleAuth = async (e) => {
        e.preventDefault();
        setAuthError('');
        const endpoint = isLogin ? '/auth/login' : '/auth/register';
        try {
            const res = await fetch(`${API}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();
            if (!res.ok) return setAuthError(data.message || 'Authentication failed');

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            setUser(data.user);
            setCompletedSteps(data.user.completedSteps || []);
        } catch {
            setAuthError('Cannot connect to server. Make sure backend is running.');
        }
    };

    // Handle Logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setSelectedCareer(null);
        setCompletedSteps([]);
    };

    // Toggle roadmap step completion
    const toggleStep = async (stepTitle) => {
        try {
            const res = await fetch(`${API}/careers/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, stepTitle })
            });
            const data = await res.json();
            if (res.ok) {
                setCompletedSteps(data.completedSteps);
                const updatedUser = { ...user, completedSteps: data.completedSteps };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
            }
        } catch (err) {
            console.error('Error updating progress:', err);
        }
    };

    // ---------- 1. LOGIN / REGISTER VIEW ----------
    if (!user) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <h1>Smart Career Platform</h1>
                    <p className="subtitle">
                        {isLogin ? 'Login to explore careers & track your roadmap' : 'Create your free student account'}
                    </p>

                    {authError && <div className="error-msg">{authError}</div>}

                    <form onSubmit={handleAuth}>
                        {!isLogin && (
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        )}
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                        />
                        <button type="submit" className="btn-primary">
                            {isLogin ? 'Login' : 'Register'}
                        </button>
                    </form>

                    <p className="toggle-text">
                        {isLogin ? "Don't have an account? " : 'Already have an account? '}
                        <span onClick={() => { setIsLogin(!isLogin); setAuthError(''); }}>
                            {isLogin ? 'Register' : 'Login'}
                        </span>
                    </p>
                </div>
            </div>
        );
    }

    // ---------- 2. ROADMAP VIEW ----------
    if (selectedCareer) {
        const total = selectedCareer.roadmap.length;
        const done = selectedCareer.roadmap.filter((s) => completedSteps.includes(s.title)).length;
        const percent = total > 0 ? Math.round((done / total) * 100) : 0;

        return (
            <div className="app-container">
                <header className="navbar">
                    <h2>Smart Career Platform</h2>
                    <div className="nav-right">
                        <span>Hi, {user.name}</span>
                        <button className="btn-outline" onClick={handleLogout}>Logout</button>
                    </div>
                </header>

                <button className="btn-back" onClick={() => setSelectedCareer(null)}>
                    ← Back to Careers
                </button>

                <div className="roadmap-header">
                    <div>
                        <span className="badge">{selectedCareer.category}</span>
                        <h1>{selectedCareer.title}</h1>
                        <p>{selectedCareer.description}</p>
                    </div>
                    <div className="progress-box">
                        <strong>Progress: {percent}%</strong>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${percent}%` }} />
                        </div>
                        <small>{done} of {total} steps completed</small>
                    </div>
                </div>

                <div className="skills-row">
                    {selectedCareer.skills.map((skill) => (
                        <span key={skill} className="skill-tag">{skill}</span>
                    ))}
                </div>

                <h3>Interactive Skill Roadmap</h3>
                <div className="steps-list">
                    {selectedCareer.roadmap.map((step, index) => {
                        const isDone = completedSteps.includes(step.title);
                        return (
                            <div key={step._id || step.title} className={`step-card ${isDone ? 'completed' : ''}`}>
                                <label className="step-check">
                                    <input
                                        type="checkbox"
                                        checked={isDone}
                                        onChange={() => toggleStep(step.title)}
                                    />
                                    <div>
                                        <h4>Step {index + 1}: {step.title} <span className="duration">({step.duration})</span></h4>
                                        <p>{step.description}</p>
                                        {step.resources?.length > 0 && (
                                            <small className="resources">Resources: {step.resources.join(', ')}</small>
                                        )}
                                    </div>
                                </label>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    // ---------- 3. CAREER EXPLORER VIEW ----------
    return (
        <div className="app-container">
            <header className="navbar">
                <h2>Smart Career Platform</h2>
                <div className="nav-right">
                    <span>Hi, {user.name}</span>
                    <button className="btn-outline" onClick={handleLogout}>Logout</button>
                </div>
            </header>

            <div className="hero">
                <h1>Explore Career Paths</h1>
                <p>Pick a career below to view required skills and track your step-by-step learning roadmap.</p>
            </div>

            <div className="career-grid">
                {careers.map((career) => (
                    <div key={career._id} className="career-card">
                        <span className="badge">{career.category}</span>
                        <h3>{career.title}</h3>
                        <p>{career.description}</p>
                        <div className="meta">
                            <span>💰 {career.avgSalary}</span>
                            <span>📈 {career.demandLevel} Demand</span>
                        </div>
                        <button className="btn-primary" onClick={() => setSelectedCareer(career)}>
                            View Roadmap →
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default App;