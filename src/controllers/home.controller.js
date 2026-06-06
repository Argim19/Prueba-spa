import ReservationCard from "@components/ReservationCard";
import { getSession } from "@/utils";

import { http } from "../api/http.js";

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
    try {
      const allReservations = await http.get("/reservations");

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
    } catch (error) {
      console.error("Error al renderizar:", error);
    }
  };

  await renderReservations();

  container?.addEventListener("click", async (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;

    const action = button.getAttribute("data-action");
    const reservationId = button.getAttribute("data-id");

    try {
      const reservation = await http.get(`/reservations/${reservationId}`);
      const movieFunction = await http.get(
        `/functions/${reservation.functionId}`,
      );

      if (action === "approve") {
        await http.patch(`/reservations/${reservationId}`, {
          status: "confirmed",
        });
      } else if (action === "reject" || action === "cancel") {
        await http.patch(`/reservations/${reservationId}`, {
          status: "canceled",
        });

        const nuevosCupos =
          movieFunction.availableSeats + reservation.ticketsCount;
        await http.patch(`/functions/${reservation.functionId}`, {
          availableSeats: nuevosCupos,
        });
      } else if (action === "delete") {
        if (confirm("¿Eliminar de forma permanente?")) {
          await http.delete(`/reservations/${reservationId}`);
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

    try {
      const movieFunction = await http.get(`/functions/${selectedFunctionId}`);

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
        await http.patch(`/reservations/${editingReservationId}`, {
          functionId: selectedFunctionId,
          movieTitle: movieFunction.movieTitle,
          roomName: movieFunction.roomName,
          date: movieFunction.date,
          time: movieFunction.time,
          ticketsCount: requestedTickets,
        });

        const balanceCupos = cuposDisponibles - requestedTickets;
        await http.patch(`/functions/${selectedFunctionId}`, {
          availableSeats: balanceCupos,
        });
      } else {
        await http.post("/reservations", {
          userId: user.id,
          functionId: selectedFunctionId,
          movieTitle: movieFunction.movieTitle,
          roomName: movieFunction.roomName,
          date: movieFunction.date,
          time: movieFunction.time,
          ticketsCount: requestedTickets,
          status: "pending",
        });

        const balanceCupos = movieFunction.availableSeats - requestedTickets;
        await http.patch(`/functions/${selectedFunctionId}`, {
          availableSeats: balanceCupos,
        });
      }

      editingReservationId = null;
      form.reset();
      modal?.classList.add("hidden");
      await renderReservations();
    } catch (error) {
      console.error(error);
    }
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
      await http.post("/functions", {
        movieTitle,
        roomName,
        date,
        time,
        totalCapacity,
        availableSeats: totalCapacity,
        status: "active",
      });

      adminForm.reset();
      modal?.classList.add("hidden");

      await renderReservations();
    } catch (error) {
      console.error(error);
    }
  });
};
