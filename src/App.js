import React from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  useLocation,
  Link,
} from 'react-router';

// Pages
import HomePage from './pages/HomePage';
import SearchResultsPage from './pages/SearchResultsPage';
import ContactPage from './pages/ContactPage';
import PrivacyPage from './pages/PrivacyPage';
import AddVideoPage from './pages/AddVideoPage';
import RoutePage from './pages/RoutePage';
import AccountPage from './pages/AccountPage';

// Components
import SearchBar from './components/SearchBar';
import { AuthProvider } from './context/AuthContext';

// CSS
import './App.css';

function App() {
  const location = useLocation();

  // Hide the entire sticky header on home, contact, & privacy
  const hideHeader = ['/', '/contact', '/privacy'].includes(location.pathname);

  return (
    <div className="App">
      <Link to="/account" className="accountLink">Account</Link>

      {/* Header is completely hidden on Home */}
      {!hideHeader && (
        <header className="app-header">
          <h1 
            onClick={() => window.location = '/'} 
            style={{ cursor: 'pointer', margin: 0 }}
          >
            SolicitedSpray
          </h1>
          <SearchBar />
        </header>
      )}

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/route/:id" element={<RoutePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/add-video" element={<AddVideoPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function Root() {
  return (
    <AuthProvider>
      <Router>
        <App />
      </Router>
    </AuthProvider>
  );
}
