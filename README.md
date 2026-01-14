TaskManager Frontend - React + Vite
Este es el cliente web para el sistema de gestión de tareas, construido con una arquitectura moderna basada en componentes para una experiencia de usuario rápida y fluida.

🚀 Tecnologías Utilizadas
Framework: React con Vite para un desarrollo ultrarrápido.

Estilos: Tailwind CSS para un diseño responsivo y moderno.

Estado Global: React Context API (utilizado para el AuthContext).

Iconos/UI: Basado en componentes modulares como Sidebar.jsx y TasksPage.jsx.

📋 Requisitos Previos
Asegúrate de tener instalado:

Node.js (versión 18 o superior recomendada).

npm o yarn.

⚙️ Configuración e Instalación
1. Clonar el repositorio
Bash

git clone https://github.com/tu-usuario/taskmanager-frontend.git
cd taskmanager-frontend
2. Instalar dependencias
Bash

npm install
3. Configurar variables de entorno
Crea un archivo .env en la raíz del proyecto para conectar con tu API de .NET 10:

Fragmento de código

VITE_API_URL=http://localhost:5000/api
(Asegúrate de que la URL coincida con la IP donde está corriendo tu backend).

🛠️ Ejecución del Proyecto
Modo Desarrollo
Para iniciar el servidor local con recarga en caliente (HMR):

Bash

npm run dev
La aplicación estará disponible en: http://localhost:5173.

Construcción para Producción
Para generar los archivos optimizados para despliegue:

Bash

npm run build
📂 Estructura de Módulos
El proyecto está organizado por páginas y componentes clave:

Autenticación: Manejada a través de Login.jsx y protegida mediante el AuthContext.jsx.

Gestión de Tareas: Panel principal ubicado en TasksPage.jsx.

Administración:

UsersPage.jsx: Gestión de usuarios.

RolesPage.jsx: Control de roles de seguridad.

ModulesPage.jsx: Configuración de módulos del sistema.

🔗 Integración con el Backend
Este frontend está diseñado para consumir la API de TaskManager.Api (.NET 10). Recuerda que el backend debe tener configurado el CORS para permitir peticiones desde http://localhost:5173.