import { Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import WatchlistDrawer from './components/WatchlistDrawer';
import { Empty } from './components/States';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import AuthPage from './pages/AuthPage';

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movie/:imdbID" element={<MovieDetails />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route
            path="*"
            element={
              <Empty title="This page doesn’t exist" text="The link may be broken or the page may have moved.">
                <Link to="/" className="btn">Back to browse</Link>
              </Empty>
            }
          />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">CineList. Movie data provided by OMDb.</div>
      </footer>
      <WatchlistDrawer />
    </>
  );
}
