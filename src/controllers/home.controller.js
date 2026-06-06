import ReservationCard from "@components/ReservationCard";
import { getSession } from "@/utils";

const API_RESERVATIONS = "http://localhost:3000/reservations";
const API_FUNCTIONS = "http://localhost:3000/functions";

export const homeController = async () => {
  const container = document.querySelector("#reservationsContainer");
  const user = getSession();

  let editingReservationId = null;
  let oldTicketsCount = 0;

  const newReservationBtn = document.querySelector("#newReservationBtn");
  const modal = document.querySelector("#reservationModal");
  const modalTitle = modal?.querySelector("h2");
  const closeModal = document.querySelector("#closeReservationModal");
  const form = document.querySelector("#reservationForm");

  const renderReservations = async () => {
    const res = await fetch(API_RESERVATIONS);
    const allReservations = await res.json();

    const filtered =
      user.role === "admin"
        ? allReservations
        : allReservations.filter(
            (r) => r.userId?.toString() === user.id?.toString(),
          );

    if (container) {
      container.innerHTML = filtered?.length
        ? filtered.map((r) => ReservationCard(r)).join("")
        : `<p class="text-slate-500 text-center py-4">No tienes reservas creadas.</p>`;
    }
  };

  await renderReservations();

  container?.addEventListener("click", async (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;

    const action = button.getAttribute("data-action");
    const reservationId = button.getAttribute("data-id");

    const resTarget = await fetch(`${API_RESERVATIONS}/${reservationId}`);
    const reservation = await resTarget.json();

    const resFunc = await fetch(`${API_FUNCTIONS}/${reservation.functionId}`);
    const movieFunction = await resFunc.json();

    try {
      if (action === "approve") {
        await fetch(`${API_RESERVATIONS}/${reservationId}`, {
          method: "PATCH",
          body: JSON.stringify({ status: "confirmed" }),
          headers: { "Content-Type": "application/json" },
        });
      } else if (action === "reject" || action === "cancel") {
        await fetch(`${API_RESERVATIONS}/${reservationId}`, {
          method: "PATCH",
          body: JSON.stringify({ status: "canceled" }),
          headers: { "Content-Type": "application/json" },
        });

        const nuevosCupos =
          movieFunction.availableSeats + reservation.ticketsCount;
        await fetch(`${API_FUNCTIONS}/${reservation.functionId}`, {
          method: "PATCH",
          body: JSON.stringify({ availableSeats: nuevosCupos }),
          headers: { "Content-Type": "application/json" },
        });
      } else if (action === "delete") {
        if (confirm("¿Eliminar de forma permanente?")) {
          await fetch(`${API_RESERVATIONS}/${reservationId}`, {
            method: "DELETE",
          });
        } else return;
      } else if (action === "edit") {
        editingReservationId = reservationId;
        oldTicketsCount = reservation.ticketsCount;

        form.functionId.value = reservation.functionId;
        form.ticketsCount.value = reservation.ticketsCount;

        if (modalTitle) modalTitle.innerText = "Modificar Mis Entradas";
        modal?.classList.remove("hidden");
        return;
      }

      await renderReservations();
    } catch (err) {
      console.error(err);
    }
  });

  newReservationBtn?.addEventListener("click", () => {
    editingReservationId = null;

    const userForm = document.querySelector("#reservationForm");
    const adminForm = document.querySelector("#adminFunctionForm");

    userForm?.reset();
    adminForm?.reset();

    if (user.role === "admin") {
      if (modalTitle) modalTitle.innerText = "Crear Nueva Función";
      adminForm?.classList.remove("hidden");
      userForm?.classList.add("hidden");
    } else {
      if (modalTitle) modalTitle.innerText = "Reservar Entradas";
      userForm?.classList.remove("hidden");
      adminForm?.classList.add("hidden");
    }

    modal?.classList.remove("hidden");
  });

  closeModal?.addEventListener("click", () => {
    modal?.classList.add("hidden");
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const selectedFunctionId = form.functionId.value;
    const requestedTickets = parseInt(form.ticketsCount.value);

    const resFunc = await fetch(`${API_FUNCTIONS}/${selectedFunctionId}`);
    const movieFunction = await resFunc.json();

    if (movieFunction.status === "canceled") {
      alert("la funcion ha sido cancelada");
      return;
    }

    let cuposDisponibles = movieFunction.availableSeats;
    if (editingReservationId) {
      cuposDisponibles += oldTicketsCount;
    }

    if (requestedTickets > cuposDisponibles) {
      alert(`No hay suficientes asientos`);
      return;
    }

    if (editingReservationId) {
      await fetch(`${API_RESERVATIONS}/${editingReservationId}`, {
        method: "PATCH",
        body: JSON.stringify({
          functionId: selectedFunctionId,
          movieTitle: movieFunction.movieTitle,
          roomName: movieFunction.roomName,
          date: movieFunction.date,
          time: movieFunction.time,
          ticketsCount: requestedTickets,
        }),
        headers: { "Content-Type": "application/json" },
      });

      const balanceCupos = cuposDisponibles - requestedTickets;
      await fetch(`${API_FUNCTIONS}/${selectedFunctionId}`, {
        method: "PATCH",
        body: JSON.stringify({ availableSeats: balanceCupos }),
        headers: { "Content-Type": "application/json" },
      });
    } else {
      await fetch(API_RESERVATIONS, {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
          functionId: selectedFunctionId,
          movieTitle: movieFunction.movieTitle,
          roomName: movieFunction.roomName,
          date: movieFunction.date,
          time: movieFunction.time,
          ticketsCount: requestedTickets,
          status: "pending",
        }),
        headers: { "Content-Type": "application/json" },
      });

      const balanceCupos = movieFunction.availableSeats - requestedTickets;
      await fetch(`${API_FUNCTIONS}/${selectedFunctionId}`, {
        method: "PATCH",
        body: JSON.stringify({ availableSeats: balanceCupos }),
        headers: { "Content-Type": "application/json" },
      });
    }

    editingReservationId = null;
    form.reset();
    modal?.classList.add("hidden");
    await renderReservations();
  });

  const adminForm = document.querySelector("#adminFunctionForm");

  adminForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const movieTitle = adminForm.movieTitle.value.trim();
    const roomName = adminForm.roomName.value.trim();
    const date = adminForm.date.value;
    const time = adminForm.time.value;
    const totalCapacity = parseInt(adminForm.totalCapacity.value);

    try {
      await fetch(API_FUNCTIONS, {
        method: "POST",
        body: JSON.stringify({
          movieTitle,
          roomName,
          date,
          time,
          totalCapacity,
          availableSeats: totalCapacity,
          status: "active",
        }),
        headers: { "Content-Type": "application/json" },
      });

      adminForm.reset();
      modal?.classList.add("hidden");

      await renderReservations();
    } catch (error) {
      console.error(error);
    }
  });
};
