import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, Edit, Trash2, X, Save, History, 
  CheckCircle2, Clock, ChevronLeft, ChevronRight, AlertCircle, CheckCircle 
} from 'lucide-react';

export default function TasksPage() {
  const { token, access } = useAuth();
  
  // Estados de datos
  const [tasks, setTasks] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estados de paginación y filtros
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState(null); // null = todas, true = completadas, false = ingresadas

  // Modales
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  
  const [title, setTitle] = useState('');

  // --- LÓGICA DE PERMISOS (Módulo Tareas = ID 2) ---
  const hasPermission = (roleTitle) => {
    const moduleAccess = access.find(m => m.moduleId === 2);
    if (!moduleAccess) return false;
    return moduleAccess.roles.some(r => r.roleName.toLowerCase() === roleTitle.toLowerCase());
  };

  const canCreate = hasPermission("Crear");
  const canEdit   = hasPermission("Editar");
  const canDelete = hasPermission("Eliminar");

  // --- CARGAR TAREAS CON FILTROS Y PAGINACIÓN ---
  const fetchTasks = async () => {
    setLoading(true);
    try {
      let url = `${import.meta.env.VITE_API_URL}/Tasks/ObtenerTareas?pagina=${page}&cantidad=5`;
      if (filter !== null) url += `&completadas=${filter}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTasks(data.data);
        setTotal(data.total);
      }
    } catch (error) {
      console.error("Error al cargar tareas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, [page, filter]);

  // --- ACCIÓN: GUARDAR (CREAR O EDITAR) ---
  const handleSave = async (e) => {
    e.preventDefault();
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing 
      ? `${import.meta.env.VITE_API_URL}/Tasks/ModificarTarea/${currentTask.taskId}`
      : `${import.meta.env.VITE_API_URL}/Tasks/CrearTarea`;

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ title })
    });

    if (response.ok) {
      setIsFormOpen(false);
      fetchTasks();
    } else {
      const err = await response.text();
      alert(err);
    }
  };

  // --- ACCIÓN: COMPLETAR TAREA ---
  const handleComplete = async (id) => {
    if (!confirm("¿Marcar esta tarea como completada?")) return;
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/Tasks/CompletarTarea/${id}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchTasks();
      } else {
        const err = await response.text();
        alert(err);
      }
    } catch (error) {
      console.error("Error al completar:", error);
    }
  };

  // --- ACCIÓN: ANULAR TAREA ---
  const handleAnular = async (id) => {
    if (!confirm("¿Desea anular esta tarea?")) return;
    await fetch(`${import.meta.env.VITE_API_URL}/Tasks/EliminarTarea/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchTasks();
  };

  // --- ACCIÓN: VER HISTORIAL ---
  const viewHistory = async (id) => {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/Tasks/HistorialTarea/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      const data = await response.json();
      setHistory(data);
      setIsHistoryOpen(true);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* CABECERA */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Mis Tareas</h1>
          <p className="text-slate-500">Gestión de actividades y auditoría de estados.</p>
        </div>

        {canCreate && (
          <button 
            onClick={() => { setIsEditing(false); setTitle(''); setIsFormOpen(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            <Plus size={20} /> Nueva Tarea
          </button>
        )}
      </div>

      {/* FILTROS (TABS) */}
      <div className="flex gap-2 mb-6 bg-slate-200/50 p-1.5 rounded-2xl w-fit">
        <button onClick={() => { setFilter(null); setPage(1); }} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filter === null ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Todas</button>
        <button onClick={() => { setFilter(false); setPage(1); }} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filter === false ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Pendientes</button>
        <button onClick={() => { setFilter(true); setPage(1); }} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filter === true ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Completadas</button>
      </div>

      {/* LISTADO DE TAREAS */}
      <div className="grid gap-4">
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>
        ) : tasks.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl border-2 border-dashed border-slate-200 text-center">
            <AlertCircle className="mx-auto text-slate-300 mb-2" size={48} />
            <p className="text-slate-500 font-medium">No se encontraron tareas.</p>
          </div>
        ) : tasks.map(t => (
          <div key={t.taskId} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl ${t.statusTaskId === 3 ? 'bg-emerald-50 text-emerald-600' : t.statusTaskId === 2 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                {t.statusTaskId === 3 ? <CheckCircle2 size={24} /> : t.statusTaskId === 2 ? <AlertCircle size={24} /> : <Clock size={24} />}
              </div>
              <div>
                <h3 className={`font-bold text-lg ${t.statusTaskId === 3 ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{t.title}</h3>
                <div className="flex gap-3 text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                   <span className={`px-2 py-0.5 rounded-md ${t.statusTaskId === 3 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{t.estadoDescripcion}</span>
                   <span>ID: #{t.taskId}</span>
                   <span>•</span>
                   <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* ACCIONES CORREGIDAS: Solo aparecen si el estado es 1 (Creada) */}
            <div className="flex gap-1">
              {/* Botón Completar: SOLO si estado es 1 */}
              {canEdit && t.statusTaskId === 1 && (
                <button 
                  onClick={() => handleComplete(t.taskId)} 
                  className="p-2.5 text-emerald-500 hover:bg-emerald-50 rounded-xl transition-colors" 
                  title="Marcar como Completada"
                >
                  <CheckCircle size={20} />
                </button>
              )}

              {/* Botón Historial: SIEMPRE disponible para ver la línea de tiempo */}
              <button 
                onClick={() => viewHistory(t.taskId)} 
                className="p-2.5 text-slate-400 hover:bg-slate-100 rounded-xl transition-colors" 
                title="Ver Historial"
              >
                <History size={20} />
              </button>

              {/* Botón Editar: SOLO si estado es 1 */}
              {canEdit && t.statusTaskId === 1 && (
                <button 
                  onClick={() => { setIsEditing(true); setCurrentTask(t); setTitle(t.title); setIsFormOpen(true); }} 
                  className="p-2.5 text-blue-500 hover:bg-blue-50 rounded-xl transition-colors" 
                  title="Editar Tarea"
                >
                  <Edit size={20} />
                </button>
              )}

              {/* Botón Eliminar: SOLO si estado es 1 */}
              {/* Antes t.statusTaskId !== 2 permitía borrar completadas (3) */}
              {canDelete && t.statusTaskId === 1 && (
                <button 
                  onClick={() => handleAnular(t.taskId)} 
                  className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors" 
                  title="Anular Tarea"
                >
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* PAGINACIÓN */}
      <div className="flex items-center justify-center gap-4 mt-8">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-white shadow-sm transition-all"><ChevronLeft size={20}/></button>
        <span className="text-sm font-bold text-slate-600 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-100">Página {page}</span>
        <button disabled={tasks.length < 5} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-white shadow-sm transition-all"><ChevronRight size={20}/></button>
      </div>

      {/* MODAL FORMULARIO */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">{isEditing ? 'Editar' : 'Nueva'} Tarea</h2>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-rose-500"><X /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Título de la Tarea</label>
              <input autoFocus type="text" required className="w-full border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: Revisar reportes" />
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                <Save size={20}/> Guardar Cambios
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HISTORIAL */}
      {isHistoryOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl max-h-[80vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                <History className="text-indigo-600" /> Historial de Auditoría
              </h2>
              <button onClick={() => setIsHistoryOpen(false)} className="text-slate-400 hover:text-rose-500"><X /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              {history.map((h, idx) => (
                <div key={idx} className="relative pl-8 border-l-2 border-slate-100 last:border-0 pb-2">
                  <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-4 border-white shadow-sm ${
                    h.statusTaskId === 3 ? 'bg-emerald-500' : h.statusTaskId === 2 ? 'bg-rose-500' : 'bg-amber-500'
                  }`}></div>
                  <p className="text-sm font-bold text-slate-800">{h.nombreEstado}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{new Date(h.createdAt).toLocaleString()}</p>
                  <p className="text-xs font-semibold text-indigo-600 mt-1 bg-indigo-50 w-fit px-2 py-0.5 rounded">Usuario: {h.userLogin}</p>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 border-t flex justify-end">
              <button onClick={() => setIsHistoryOpen(false)} className="px-6 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}