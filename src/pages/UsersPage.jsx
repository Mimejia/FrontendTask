import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';

export default function UsersPage() {
  const { token, access } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estados del Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  // Formulario ajustado a tus DTOs del Backend
  const [formData, setFormData] = useState({
    nameUser: '',
    firstNames: '',
    lastNames: '',
    password: ''
  });

  // --- LÓGICA DE PERMISOS BASADA EN TU BASE DE DATOS ---
  // Módulo 1 = 'Usuarios' | Roles: 'Crear', 'Editar', 'Eliminar', 'Ver'
  const hasPermission = (roleTitle) => {
    const moduleAccess = access.find(m => m.moduleId === 1);
    if (!moduleAccess) return false;
    // Comparamos ignorando mayúsculas/minúsculas por seguridad
    return moduleAccess.roles.some(r => r.roleName.toLowerCase() === roleTitle.toLowerCase());
  };

  const canCreate = hasPermission("Crear");
  const canEdit   = hasPermission("Editar");
  const canDelete = hasPermission("Eliminar");

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/Users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Error al obtener usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreate = () => {
    setFormData({ nameUser: '', firstNames: '', lastNames: '', password: '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setFormData({
      nameUser: user.nameUser,
      firstNames: user.firstNames,
      lastNames: user.lastNames,
      password: '' // Opcional al editar
    });
    setCurrentId(user.userId);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isEditing 
      ? `${import.meta.env.VITE_API_URL}/Users/${currentId}`
      : `${import.meta.env.VITE_API_URL}/Users`;
    
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setIsModalOpen(false);
        fetchUsers();
      } else {
        const errorData = await response.text();
        alert("Error: " + errorData);
      }
    } catch (error) {
      alert("Error de conexión con el servidor");
    }
  };

  const handleAnular = async (id) => {
    if (!confirm("¿Desea anular (inactivar) este usuario?")) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/Users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) fetchUsers();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Usuarios del Sistema</h1>
        
        {/* BOTÓN CREAR GLOBAL */}
        {canCreate && (
          <button 
            onClick={handleOpenCreate}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg transition-all active:scale-95"
          >
            <Plus size={20} />
            Nuevo Registro
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-slate-600">Login</th>
              <th className="p-4 font-semibold text-slate-600">Nombre</th>
              <th className="p-4 font-semibold text-slate-600">Estado</th>
              <th className="p-4 font-semibold text-center text-slate-600">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan="4" className="p-10 text-center text-slate-400">Cargando datos...</td></tr>
            ) : users.map((u) => (
              <tr key={u.userId} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-4 font-medium text-indigo-600">{u.nameUser}</td>
                <td className="p-4 text-slate-600">{u.firstNames} {u.lastNames}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    u.status.id === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {u.status.name}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    {/* Solo botones si NO es estado Inactivo (2) */}
                    {u.status.id === 1 ? (
                      <>
                        {canEdit && (
                          <button onClick={() => handleOpenEdit(u)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit size={18} />
                          </button>
                        )}
                        {canDelete && (
                          <button onClick={() => handleAnular(u.userId)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                            <Trash2 size={18} />
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-300 text-xs italic">Bloqueado</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL AJUSTADO */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">{isEditing ? 'Actualizar' : 'Crear'} Usuario</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre de Usuario (Login)</label>
                <input type="text" required maxLength={20} className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={formData.nameUser} onChange={(e) => setFormData({...formData, nameUser: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombres</label>
                  <input type="text" required className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.firstNames} onChange={(e) => setFormData({...formData, firstNames: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Apellidos</label>
                  <input type="text" required className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.lastNames} onChange={(e) => setFormData({...formData, lastNames: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contraseña {isEditing && "(Opcional)"}</label>
                <input type="password" required={!isEditing} className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl mt-4 flex items-center justify-center gap-2 transition-all">
                <Save size={20} />
                Confirmar Registro
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}