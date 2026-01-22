import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { patternsAPI, problemsAPI } from './services/api';
import Home from './pages/Home';
import Explorer from './pages/Explorer';
import Problem from './pages/Problem';
import './index.css';

function App() {
  const { setPatterns, setProblems, theme } = useStore();

  useEffect(() => {
    // Load initial data
    const loadData = async () => {
      try {
        const [patterns, problems] = await Promise.all([
          patternsAPI.getAll(),
          problemsAPI.getAll(),
        ]);

        setPatterns(patterns);
        setProblems(problems);
      } catch (error) {
        console.error('Failed to load initial data:', error);
      }
    };

    loadData();
  }, [setPatterns, setProblems]);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <Router>
      <div className="min-h-screen bg-dark-bg">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explorer />} />
          <Route path="/problem/:id" element={<Problem />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
