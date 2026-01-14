import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import UsersPage from './pages/UsersPage';
import ModulesPage from './pages/ModulesPage';
import RolesPage from './pages/RolesPage';
import TasksPage from './pages/TasksPage';

// Layout que protege las rutas internas
const ProtectedLayout = () => {
  const { token } = useAuth();

  if (!token) return <Navigate to="/" replace />;

  return (
    <div className="flex h-screen bg-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />

          {/* Rutas Protegidas */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<h2 className="text-2xl font-bold text-slate-700">Panel de Inicio</h2>} />

            {/* AQUÍ CONECTAMOS LA PÁGINA REAL */}
            <Route path="/users" element={<UsersPage />} />

            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/roles" element={<RolesPage />} />
            <Route path="/tasks" element={<TasksPage />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}