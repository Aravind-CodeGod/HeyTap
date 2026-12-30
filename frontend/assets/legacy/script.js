// Concert seat booking — Flask API (same-origin)
const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SEATS_PER_ROW = 12;
let occupiedSeats = new Set();
let selectedSeats = [];

function initializeSeats() {
  ROWS.forEach(row => {
    const rowElement = document.querySelector(`.seat-row[data-row="${row}"]`);
    if (!rowElement) return;
    const seatsContainer = rowElement.querySelector('.seats');
    for (let i = 1; i <= SEATS_PER_ROW; i++) {
      const seatId = `${row}${i}`;
      const seatElement = document.createElement('div');
      seatElement.className = 'seat';
      seatElement.dataset.seat = seatId;
      seatElement.textContent = i;
      if (occupiedSeats.has(seatId)) seatElement.classList.add('occupied');
      seatElement.addEventListener('click', handleSeatClick);
      seatsContainer.appendChild(seatElement);
    }
  });
}

function handleSeatClick(event) {
  const seatElement = event.currentTarget;
  const seatId = seatElement.dataset.seat;
  if (seatElement.classList.contains('occupied')) return;
  if (seatElement.classList.toggle('selected')) selectedSeats.push(seatId);
  else selectedSeats = selectedSeats.filter(seat => seat !== seatId);
  updateSelectedSeatsDisplay();
}

function updateSelectedSeatsDisplay() {
  const input = document.getElementById('selectedSeats');
  const button = document.getElementById('submitBtn');
  if (!input || !button) return;
  selectedSeats.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  input.value = selectedSeats.join(', ');
  button.disabled = selectedSeats.length === 0;
}

async function fetchOccupiedSeats() {
  const response = await fetch('/concerts/tickets');
  if (!response.ok) throw new Error('Could not load existing bookings.');
  const tickets = await response.json();
  occupiedSeats.clear();
  tickets.forEach(ticket => {
    (ticket.selectedSeats || ticket.selected_seats || '').split(',').forEach(value => {
      const seat = value.trim().toUpperCase();
      if (seat) occupiedSeats.add(seat);
    });
  });
}

async function handleFormSubmit(event) {
  event.preventDefault();
  const button = document.getElementById('submitBtn');
  const payload = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    selectedSeats: selectedSeats.join(', ')
  };
  if (!selectedSeats.length) return;
  button.disabled = true;
  button.textContent = 'Booking...';
  try {
    const response = await fetch('/concerts/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Booking failed. Please try again.');
    alert(`${result.message || 'Booking successful!'}\n\nName: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone}\nSeats: ${selectedSeats.join(', ')}`);
    selectedSeats.forEach(seatId => {
      const seatElement = document.querySelector(`[data-seat="${seatId}"]`);
      if (seatElement) {
        seatElement.classList.remove('selected');
        seatElement.classList.add('occupied');
      }
      occupiedSeats.add(seatId);
    });
    document.getElementById('bookingForm').reset();
    selectedSeats = [];
    updateSelectedSeatsDisplay();
  } catch (error) {
    alert(error.message);
    // Refresh the map in case another customer booked one of these seats.
    try {
      await fetchOccupiedSeats();
      document.querySelectorAll('.seat').forEach(element => {
        const seatId = element.dataset.seat;
        element.classList.toggle('occupied', occupiedSeats.has(seatId));
        if (occupiedSeats.has(seatId)) element.classList.remove('selected');
      });
      selectedSeats = selectedSeats.filter(seat => !occupiedSeats.has(seat));
      updateSelectedSeatsDisplay();
    } catch (refreshError) {
      console.error(refreshError);
    }
  } finally {
    button.textContent = 'Book Seats';
    updateSelectedSeatsDisplay();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await fetchOccupiedSeats();
  } catch (error) {
    console.error(error);
    alert('Could not load saved bookings. Please make sure the Python server is running.');
  }
  initializeSeats();
  const form = document.getElementById('bookingForm');
  if (form) form.addEventListener('submit', handleFormSubmit);
});
