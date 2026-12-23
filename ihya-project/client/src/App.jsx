import { Route, Routes } from 'react-router-dom';
import Sprites from './components/art/Sprites.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import RequireRole from './components/RequireRole.jsx';
import HomePage from './pages/home/HomePage.jsx';
import Welcome from './pages/auth/Welcome.jsx';
import SignIn from './pages/auth/SignIn.jsx';
import StudentHome from './pages/student/StudentHome.jsx';
import DropPage from './pages/student/DropPage.jsx';
import ChooseBin from './pages/student/ChooseBin.jsx';
import ImpactPage from './pages/student/ImpactPage.jsx';
import MyDrops from './pages/student/MyDrops.jsx';
import RewardsPage from './pages/student/RewardsPage.jsx';
import TrackPage from './pages/student/TrackPage.jsx';
import TrackSearch from './pages/student/TrackSearch.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import NotFound from './pages/NotFound.jsx';

const student = (page) => <RequireRole role="student">{page}</RequireRole>;

export default function App() {
  return (
    <>
      <Sprites />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/signin" element={<SignIn />} />

        <Route path="/app" element={student(<StudentHome />)} />
        <Route path="/app/impact" element={student(<ImpactPage />)} />
        <Route path="/app/drops" element={student(<MyDrops />)} />
        <Route path="/app/rewards" element={student(<RewardsPage />)} />
        <Route path="/drop" element={student(<ChooseBin />)} />
        <Route path="/drop/:binId" element={student(<DropPage />)} />

        {/* Public, no sign in */}
        <Route path="/track" element={<TrackSearch />} />
        <Route path="/track/:id" element={<TrackPage />} />

        {/* Built in the next steps */}
        <Route path="/collector/*" element={<RequireRole role="collector"><ComingSoon /></RequireRole>} />
        <Route path="/recycler/*" element={<RequireRole role="recycler"><ComingSoon /></RequireRole>} />
        <Route path="/admin/*" element={<RequireRole role="admin"><ComingSoon /></RequireRole>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
