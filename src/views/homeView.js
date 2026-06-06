import Sidebar from "@components/Sidebar";
import { isAdmin } from "../utils";

export default function homeView() {
  const userIsAdmin = isAdmin();
  const buttonText = userIsAdmin ? "Nueva Funcion" : "Nueva Reserva";
  return `
    <div class="flex h-screen bg-gray-100">
     
      ${Sidebar()}

    
      <main class="flex-1 p-8 overflow-y-auto">
        <div class="flex justify-between items-center mb-6">
          <h1 class="text-3xl font-bold text-slate-800"> Funciones y Reservas</h1>
          <button 
            id="newReservationBtn" 
            class="bg-blue-950  text-white font-medium px-4 py-2 rounded-lg transition shadow cursor-pointer"
          >
            ${buttonText}
          </button>
        </div>

        
        <div id="reservationsContainer" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         
        </div>
      </main>
    </div>

   
    <div id="reservationModal" class="fixed inset-0 bg-black/50 flex items-center justify-center hidden z-50 ">
      <div class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <div class="flex justify-between items-center mb-4 border-b pb-2">
          <h2 class="text-xl font-bold text-slate-800">Reservar Entradas</h2>
          <button id="closeReservationModal" class="text-gray-400 hover:text-gray-600 text-2xl font-semibold cursor-pointer">X</button>
        </div>

        <form id="reservationForm" class="space-y-4">
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Selecciona la Función:</label>
            <select name="functionId" required class="w-full border border-gray-300 rounded-lg p-2 outline-none">
              <option value="1">Avatar 2 - Sala A (2026-01-15 08:00)</option>
              <option value="2">Superman - Sala B (2026-01-15 10:00)</option>
              <option value="SStu_HvU9kY">Batman - Sala A (2026-06-10 17:20)</option>
            </select>
          </div>

          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Cantidad de Entradas:</label>
            <input 
              type="number" 
              name="ticketsCount" 
              min="1" 
              max="10" 
              required 
              placeholder="Ej: 2"
              class="w-full border border-gray-300 rounded-lg p-2 outline-none"
            />
          </div>

         
          <button 
            type="submit" 
            class="w-full bg-blue-950 hover:bg-blue-800 text-white font-medium py-2 rounded-lg "
          >
            Guardar Reserva
          </button>
        </form>
        <form id="adminFunctionForm" class="${!userIsAdmin ? "hidden" : "space-y-4"}">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Título de la Película:</label>
            <input type="text" name="movieTitle" required  class="w-full border border-gray-300 rounded-lg p-2 outline-none"/>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Sala:</label>
            <input type="text" name="roomName" required  class="w-full border border-gray-300 rounded-lg p-2 outline-none"/>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Fecha:</label>
              <input type="date" name="date" required class="w-full border border-gray-300 rounded-lg p-2 outline-none"/>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Hora:</label>
              <input type="time" name="time" required class="w-full border border-gray-300 rounded-lg p-2 outline-none"/>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Capacidad Total:</label>
            <input type="number" name="totalCapacity" min="10" required  class="w-full border border-gray-300 rounded-lg p-2 outline-none"/>
          </div>
          <button type="submit" id="submitAdminBtn" class="w-full bg-blue-950  text-white font-medium py-2 rounded-lg">Guardar Función</button>
        </form>
      </div>
    </div>
  `;
}
