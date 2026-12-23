import { Route, Routes } from 'react-router-dom';
import Sprites from './components/art/Sprites.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import HomePage from './pages/home/HomePage.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import NotFound from './pages/NotFound.jsx';

// Screens for sign in, students, collectors, recyclers and admin come in the next steps.
export default function App() {
  return (
    <>
      <Sprites />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/welcome" element={<ComingSoon />} />
        <Route path="/signin" element={<ComingSoon />} />
        <Route path="/app/*" element={<ComingSoon />} />
        <Route path="/drop/:binId" element={<ComingSoon />} />
        <Route path="/track/:id" element={<ComingSoon />} />
        <Route path="/collector/*" element={<ComingSoon />} />
        <Route path="/recycler/*" element={<ComingSoon />} />
        <Route path="/admin/*" element={<ComingSoon />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
