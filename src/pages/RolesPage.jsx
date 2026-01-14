import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, User as UserIcon, Layout, Plus, Trash2, Loader2, CheckCircle } from 'lucide-react';

export default function RolesPage() {
  const { token, access } = useAuth();
  
  // Estados para datos
  const [users, setUsers] = useState([]);
  const [userModules, setUserModules] = useState([]);
  const [assignedRoles, setAssignedRoles] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);

  // Estados para selección
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [loading, setLoading] = useState(false);

  // --- LÓGICA DE PERMISOS (Módulo Usuarios = ID 1) ---
  const hasPermission = (roleTitle) => {
    const moduleAccess = access.find(m => m.moduleId === 1);
    if (!moduleAccess) return false;
    return moduleAccess.roles.some(r => r.roleName.toLowerCase() === roleTitle.toLowerCase());
  };

  const canAssign = hasPermission("Crear");
  const canRemove = hasPermission("Eliminar");

  // 1. Carga inicial: Usuarios y Catálogo de Roles
  useEffect(() => {
    // Cargar Usuarios
    fetch(`${import.meta.env.VITE_API_URL}/Users`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setUsers(data.filter(u => u.status.id === 1)))
      .catch(err => console.error(err));

    // Catálogo de Roles según tu script SQL
    setAvailableRoles([
      { roleId: 1, title: 'Crear' },
      { roleId: 2, title: 'Editar' },
      { roleId: 3, title: 'Eliminar' },
      { roleId: 4, title: 'Ver' }
    ]);
  }, [token]);

  // 2. Cuando cambia el Usuario: Cargar sus Módulos Activos
  useEffect(() => {
    if (selectedUserId) {
      fetch(`${import.meta.env.VITE_API_URL}/UsersModules/${selectedUserId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setUserModules(data);
        setSelectedModuleId(''); // Reset módulo al cambiar usuario
        setAssignedRoles([]);
      });
    }
  }, [selectedUserId, token]);

  // 3. Cuando cambia el Módulo: Cargar Roles asignados
  const fetchRoles = async () => {
    if (!selectedUserId || !selectedModuleId) return;
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/UsersModulesRoles/${selectedUserId}/${selectedModuleId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setAssignedRoles(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [selectedModuleId]);

  // 4. Asignar Rol
  const handleAssignRole = async (roleId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/UsersModulesRoles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          targetUserId: parseInt(selectedUserId),
          moduleId: parseInt(selectedModuleId),
          roleId: roleId
        })
      });

      if (response.ok) fetchRoles();
      else {
        const error = await response.text();
        alert(error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. Eliminar Rol
  const handleRemoveRole = async (id) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/UsersModulesRoles/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) fetchRoles();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
        <Shield className="text-blue-600" size={32} />
        Gestión de Permisos y Roles
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* COLUMNA 1: SELECCIÓN */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">1. Usuario</label>
            <div className="relative">
              <select 
                className="w-full border border-slate-200 rounded-xl p-2.5 pl-9 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 text-sm"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {users.map(u => <option key={u.userId} value={u.userId}>{u.nameUser}</option>)}
              </select>
              <UserIcon className="absolute left-2.5 top-3 text-slate-400" size={16} />
            </div>
          </div>

          {selectedUserId && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">2. Módulo</label>
              <div className="relative">
                <select 
                  className="w-full border border-slate-200 rounded-xl p-2.5 pl-9 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 text-sm"
                  value={selectedModuleId}
                  onChange={(e) => setSelectedModuleId(e.target.value)}
                >
                  <option value="">Seleccionar...</option>
                  {userModules.map(m => <option key={m.moduleId} value={m.moduleId}>{m.moduleName}</option>)}
                </select>
                <Layout className="absolute left-2.5 top-3 text-slate-400" size={16} />
              </div>
            </div>
          )}
        </div>

        {/* COLUMNA 2: GESTIÓN DE ROLES */}
        <div className="lg:col-span-3">
          {!selectedModuleId ? (
            <div className="h-64 flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-slate-400">
              <Shield size={48} className="mb-2 opacity-20" />
              <p>Seleccione un usuario y módulo para gestionar roles</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in zoom-in-95 duration-300">
              
              {/* Roles Disponibles */}
              {canAssign && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2">
                    <Plus size={16} className="text-blue-500" />
                    Asignar Nuevo Rol
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {availableRoles.map(role => {
                      const isAlreadyAssigned = assignedRoles.some(ar => ar.roleId === role.roleId);
                      return (
                        <button
                          key={role.roleId}
                          onClick={() => handleAssignRole(role.roleId)}
                          disabled={isAlreadyAssigned}
                          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                            isAlreadyAssigned 
                            ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                            : 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-600 hover:text-white shadow-sm'
                          }`}
                        >
                          {role.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Roles Actuales */}
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="bg-slate-800 p-4">
                  <h3 className="text-white font-bold flex items-center gap-2 text-sm">
                    <CheckCircle size={18} className="text-emerald-400" />
                    Roles Asignados en este Módulo
                  </h3>
                </div>
                {loading ? (
                  <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-blue-500" size={32} /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase">
                        <tr>
                          <th className="p-4">Rol</th>
                          <th className="p-4">Asignado Por</th>
                          <th className="p-4">Fecha</th>
                          <th className="p-4 text-center">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {assignedRoles.length === 0 ? (
                          <tr><td colSpan="4" className="p-10 text-center text-slate-400 italic">No hay roles asignados para este módulo.</td></tr>
                        ) : assignedRoles.map(role => (
                          <tr key={role.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4">
                              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-xs font-bold uppercase">
                                {role.roleName}
                              </span>
                            </td>
                            <td className="p-4 text-sm text-slate-600">{role.assignedBy}</td>
                            <td className="p-4 text-sm text-slate-500">{new Date(role.assignedAt).toLocaleDateString()}</td>
                            <td className="p-4 text-center">
                              {canRemove && (
                                <button 
                                  onClick={() => handleRemoveRole(role.id)}
                                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Quitar Rol"
                                >
                                  <Trash2 size={18} />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}