import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Settings, Shield, ClipboardList, LogOut, LayoutDashboard } from 'lucide-react';

export default function Sidebar() {
  const { access, logout, user } = useAuth();
  const navigate = useNavigate();

  // Verificamos si en la lista de accesos existe el Módulo ID específico
  const hasModule = (id) => access.some(m => m.moduleId === id);

  return (
    <div className="flex flex-col h-screen w-64 bg-slate-900 text-white shadow-xl transition-all duration-300">
      <div className="flex items-center justify-center h-20 border-b border-slate-700 bg-slate-800">
        <h1 className="text-xl font-bold tracking-wider">TaskManager</h1>
      </div>

      <div className="p-4 border-b border-slate-700">
        <p className="text-xs text-slate-400">Hola,</p>
        <p className="font-semibold truncate">{user?.fullName || 'Usuario'}</p>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
        <Link to="/dashboard" className="flex items-center px-4 py-3 text-slate-300 hover:bg-blue-600 hover:text-white rounded-lg transition-colors">
          <LayoutDashboard className="w-5 h-5 mr-3" />
          <span className="font-medium">Inicio</span>
        </Link>

        {/* --- MÓDULO USUARIOS (ID 1) --- */}
        {hasModule(1) && (
          <div className="pt-6">
            <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Administración</p>
            <Link to="/users" className="flex items-center px-4 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-blue-400 rounded-lg transition-colors">
              <Users className="w-5 h-5 mr-3" />
              Usuarios
            </Link>
            <Link to="/modules" className="flex items-center px-4 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-blue-400 rounded-lg transition-colors">
              <Settings className="w-5 h-5 mr-3" />
              Módulos
            </Link>
            <Link to="/roles" className="flex items-center px-4 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-blue-400 rounded-lg transition-colors">
              <Shield className="w-5 h-5 mr-3" />
              Roles
            </Link>
          </div>
        )}

        {/* --- MÓDULO TAREAS (ID 2) --- */}
        {hasModule(2) && (
          <div className="pt-6">
            <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Operativo</p>
            <Link to="/tasks" className="flex items-center px-4 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-green-400 rounded-lg transition-colors">
              <ClipboardList className="w-5 h-5 mr-3" />
              Mis Tareas
            </Link>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-slate-700 bg-slate-900">
        <button onClick={() => { logout(); navigate('/'); }} className="flex items-center w-full px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
}