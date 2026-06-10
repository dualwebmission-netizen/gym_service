import { createClient }
from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabase = createClient(
  'https://woixrzybriyyeneblrmd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvaXhyenlicml5eWVuZWJscm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MTE0NDgsImV4cCI6MjA5NjM4NzQ0OH0.xutnm4rl_Sqc8-BbB5uLH2-uO3QHdsdFfclD_ZSbGgs'
);

const { data: { session } } = await supabase.auth.getSession();

if (!session) {
  window.location.href = "login.html";
}

async function loadBookings() {

  const { data, error } = await supabase
    .from('bookings')
    .select('*');

  console.log("DATA =", data);
  console.log("ERROR =", error);

  if (error) {
    alert("Data load failed");
    return;
  }

  document.getElementById('totalCount').textContent = data.length;

  const pending = data.filter(
    item => item.status === 'pending'
  ).length;

  const confirmed = data.filter(
    item => item.status === 'confirmed'
  ).length;

  document.getElementById('pendingCount').textContent = pending;
  document.getElementById('confirmedCount').textContent = confirmed;

  const table = document.getElementById('bookingTable');

  table.innerHTML = '';

  data.forEach((booking) => {

    table.innerHTML += `
      <tr>
        <td>${booking.first_name}</td>
        <td>${booking.email}</td>
        <td>${booking.phone}</td>
        <td>${booking.program || ''}</td>

        <td>
          <span class="status ${booking.status}">
            ${booking.status}
          </span>
        </td>

        <td>
          <div class="action-buttons">

            <button onclick="confirmBooking('${booking.id}')">
              Confirm
            </button>

            <button onclick="deleteBooking('${booking.id}')">
              Delete
            </button>

          </div>
        </td>
      </tr>
    `;

  });
}

loadBookings();

window.confirmBooking = async function(id) {

  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'confirmed' })
    .eq('id', id)
    .select();

  console.log("UPDATE DATA =", data);
  console.log("UPDATE ERROR =", error);

  if (error) {
    alert('Update Failed');
    return;
  }

  alert('Booking Confirmed');
  loadBookings();
};

window.deleteBooking = async function(id) {

  const confirmDelete = confirm("Delete this booking?");

  if (!confirmDelete) {
    return;
  }

  const { data, error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', id)
    .select();

  console.log("DELETE DATA =", data);
  console.log("DELETE ERROR =", error);

  if (error) {
    alert("Delete Failed");
    return;
  }

  alert("Booking Deleted");
  loadBookings();
};

document.getElementById('logoutBtn')
.addEventListener('click', async () => {

  await supabase.auth.signOut();

  window.location.href = "login.html";

});