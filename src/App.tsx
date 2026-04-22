import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './views/Home';
import { ConcertDetail } from './views/ConcertDetail';
import { ConcertForm } from './views/ConcertForm';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/add" element={<ConcertForm />} />
          <Route path="/edit/:id" element={<ConcertForm />} />
          <Route path="/concert/:id" element={<ConcertDetail />} />
        </Routes>
      </Layout>
    </Router>
  );
}
