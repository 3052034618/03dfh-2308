import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import Overview from '@/pages/Overview';
import Funnel from '@/pages/Funnel';
import Doctors from '@/pages/Doctors';
import Customers from '@/pages/Customers';
import Risks from '@/pages/Risks';
import Reports from '@/pages/Reports';
import StoreDetail from '@/pages/StoreDetail';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <div className="ml-64">
          <Header />
          <main className="p-8">
            <Routes>
              <Route path="/" element={<Navigate to="/overview" replace />} />
              <Route path="/overview" element={<Overview />} />
              <Route path="/store/:storeId" element={<StoreDetail />} />
              <Route path="/funnel" element={<Funnel />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/risks" element={<Risks />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/store/:storeId" element={<StoreDetail />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
