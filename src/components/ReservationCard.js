import { getSession, isAdmin } from "@/utils";

export default function ReservationCard(reservation) {
  const { id, movieTitle, roomName, date, time, ticketsCount, status } =
    reservation;
  const userIsAdmin = isAdmin();

  let actionButtons = "";

  if (userIsAdmin) {
    actionButtons = `
      <div class="mt-3 flex gap-2 border-t pt-2">
        ${
          status === "pending"
            ? `
          <button data-action="approve" data-id="${id}" class="bg-blue-950 text-white text-xs px-2 py-1 rounded cursor-pointer">Confirmar</button>
          <button data-action="reject" data-id="${id}" class="bg-blue-950 text-white text-xs px-2 py-1 rounded cursor-pointer">Cancelar Reserva</button>
        `
            : ""
        }
        <button data-action="delete" data-id="${id}" class="bg-blue-950 text-white text-xs px-2 py-1 rounded ml-auto cursor-pointer">Eliminar</button>
      </div>
    `;
  } else {
    if (status === "pending" || status === "confirmed") {
      actionButtons = `
        <div class="mt-3 flex gap-2 border-t pt-2">
          <button data-action="edit" data-id="${id}" class="bg-blue-950 text-white text-xs px-2 py-1 rounded cursor-pointer">Editar</button>
          <button data-action="cancel" data-id="${id}" class="bg-gray-500 text-white text-xs px-2 py-1 rounded cursor-pointer">Cancelar</button>
        </div>
      `;
    }
  }

  return `
    <article class="bg-white p-4 rounded-lg shadow border">
      <h3 class="font-bold text-lg">
        ${movieTitle}
      </h3>

      <div class="mt-2 text-sm">
        <p><strong>Sala:</strong> ${roomName}</p>
        <p><strong>Fecha:</strong> ${date}</p>
        <p><strong>Horario:</strong> ${time}</p>
        <p><strong>Entradas:</strong> ${ticketsCount} asientos</p>
        <p>
          <strong>Estado:</strong> 
          <span class="font-semibold uppercase text-xs">${status}</span>
        </p>
      </div>

      ${actionButtons}
    </article>
  `;
}
