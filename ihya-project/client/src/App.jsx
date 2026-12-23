import { Route, Routes } from 'react-router-dom';
import Sprites from './components/art/Sprites.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import RequireRole from './components/RequireRole.jsx';
import StudentToasts from './components/app/StudentToasts.jsx';
import useSession from './hooks/useSession.js';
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
import CollectorPickups from './pages/team/CollectorPickups.jsx';
import CollectorWeigh from './pages/team/CollectorWeigh.jsx';
import RecyclerBags from './pages/team/RecyclerBags.jsx';
import RecyclerCheck from './pages/team/RecyclerCheck.jsx';
import AdminPage from './pages/admin/AdminPage.jsx';
import PrintQr from './pages/admin/PrintQr.jsx';
import NotFound from './pages/NotFound.jsx';

const only = (role, page) => <RequireRole role={role}>{page}</RequireRole>;

export default function App() {
  const user = useSession();
  return (
    <>
      <Sprites />
      <ScrollToTop />
      {/* Live updates for a signed-in student, on every page */}
      {user?.role === 'student' && <StudentToasts key={user.id} />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/signin" element={<SignIn />} />

        <Route path="/app" element={only('student', <StudentHome />)} />
        <Route path="/app/impact" element={only('student', <ImpactPage />)} />
        <Route path="/app/drops" element={only('student', <MyDrops />)} />
        <Route path="/app/rewards" element={only('student', <RewardsPage />)} />
        <Route path="/drop" element={only('student', <ChooseBin />)} />
        <Route path="/drop/:binId" element={only('student', <DropPage />)} />

        <Route path="/collector" element={only('collector', <CollectorPickups />)} />
        <Route path="/collector/bin/:binId" element={only('collector', <CollectorWeigh />)} />

        <Route path="/recycler" element={only('recycler', <RecyclerBags />)} />
        <Route path="/recycler/bag/:batchId" element={only('recycler', <RecyclerCheck />)} />

        {/* Public, no sign in */}
        <Route path="/track" element={<TrackSearch />} />
        <Route path="/track/:id" element={<TrackPage />} />

        <Route path="/admin" element={only('admin', <AdminPage />)} />
        <Route path="/admin/qr/:binId" element={only('admin', <PrintQr />)} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
