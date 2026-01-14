import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, ShieldCheck, User as UserIcon, Loader2 } from 'lucide-react';

export default function ModulesPage() {
  const { token, access } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [assignedModules, setAssignedModules] = useState([]);
  const [allModules, setAllModules] = useState([]); // Catálogo total de módulos
  const [loading, setLoading] = useState(false);

  // --- LÓGICA DE PERMISOS (Módulo Usuarios = ID 1) ---
  const hasPermission = (roleTitle) => {
    const moduleAccess = access.find(m => m.moduleId === 1);
    if (!moduleAccess) return false;
    return moduleAccess.roles.some(r => r.roleName.toLowerCase() === roleTitle.toLowerCase());
  };

  const canAssign = hasPermission("Crear");
  const canRemove = hasPermission("Eliminar");

  // 1. Cargar lista de usuarios para el selector
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/Users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUsers(data.filter(u => u.status.id === 1))) // Solo usuarios activos
      .catch(err => console.error(err));

    // Cargar catálogo de módulos disponibles 
    // Si no carga el endpoint correctamente se tendran por si acaso
    setAllModules([
      { moduleId: 1, titleModule: 'Usuarios' },
      { moduleId: 2, titleModule: 'Tareas' }
    ]);
  }, [token]);

  // 2. Cargar módulos asignados cuando cambie el usuario seleccionado
  const fetchUserModules = async (userId) => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/UsersModules/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAssignedModules(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedUserId) fetchUserModules(selectedUserId);
    else setAssignedModules([]);
  }, [selectedUserId]);

  // 3. Asignar Módulo (POST)
  const handleAssign = async (moduleId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/UsersModules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ targetUserId: parseInt(selectedUserId), moduleId })
      });

      if (response.ok) {
        fetchUserModules(selectedUserId);
      } else {
        const error = await response.text();
        alert(error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Anular Módulo (DELETE)
  const handleRemove = async (id) => {
    if (!confirm("¿Desea quitar el acceso a este módulo?")) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/UsersModules/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) fetchUserModules(selectedUserId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
        <ShieldCheck className="text-indigo-600" size={32} />
        Control de Acceso a Módulos
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* LADO IZQUIERDO: SELECCIÓN DE USUARIO */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 h-fit">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-4 tracking-wider">
            1. Seleccionar Usuario
          </label>
          <div className="relative">
            <select
              className="w-full appearance-none border border-slate-200 rounded-xl p-3 pl-10 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 transition-all"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">Seleccione un usuario...</option>
              {users.map(u => (
                <option key={u.userId} value={u.userId}>{u.nameUser} ({u.firstNames})</option>
              ))}
            </select>
            <UserIcon className="absolute left-3 top-3.5 text-slate-400" size={18} />
          </div>
        </div>

        {/* LADO DERECHO: GESTIÓN DE MÓDULOS */}
        <div className="md:col-span-2 space-y-6">
          {!selectedUserId ? (
            <div className="bg-indigo-50 border border-indigo-100 p-10 rounded-2xl text-center">
              <p className="text-indigo-600 font-medium italic">Seleccione un usuario para gestionar sus permisos.</p>
            </div>
          ) : (
            <>
              {/* Módulos Disponibles para asignar */}
              {canAssign && (
                <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Módulos Disponibles</h3>
                  <div className="flex flex-wrap gap-3">
                    {allModules.map(m => {
                      const isAssigned = assignedModules.some(am => am.moduleId === m.moduleId);
                      return (
                        <button
                          key={m.moduleId}
                          onClick={() => handleAssign(m.moduleId)}
                          disabled={isAssigned}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                            isAssigned 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                            : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white'
                          }`}
                        >
                          <Plus size={16} />
                          {m.titleModule}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Lista de Módulos Activos */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200">
                <div className="bg-slate-50 p-4 border-b border-slate-200">
                  <h3 className="font-bold text-slate-700">Módulos con Acceso Activo</h3>
                </div>
                {loading ? (
                  <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
                ) : (
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-xs font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="p-4">Nombre del Módulo</th>
                        <th className="p-4">Asignado El</th>
                        <th className="p-4 text-center">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assignedModules.length === 0 ? (
                        <tr><td colSpan="3" className="p-8 text-center text-slate-400 italic">No tiene módulos asignados.</td></tr>
                      ) : assignedModules.map(am => (
                        <tr key={am.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-medium text-slate-700">{am.moduleName}</td>
                          <td className="p-4 text-slate-500 text-sm">{new Date(am.assignedAt).toLocaleDateString()}</td>
                          <td className="p-4 text-center">
                            {canRemove && (
                              <button 
                                onClick={() => handleRemove(am.id)}
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Anular acceso"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}