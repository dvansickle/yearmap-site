const planner = document.querySelector('#planner');
const trips = document.querySelector('#trips');

function updateRequests() {
  const [memorial, independence, labor, thanksgiving, friday] =
    Array.from(planner.querySelectorAll('input'), input => input.checked);
  const requests = [
    [memorial ? 'June 1–4' : 'May 31 – June 4', memorial ? 4 : 5],
    [independence ? 'July 6' : 'July 5–6', independence ? 1 : 2],
    [labor ? 'Sept 7–10' : 'Sept 6–10', labor ? 4 : 5],
    [thanksgiving ? (friday ? 'None' : 'Nov 26') : (friday ? 'Nov 25' : 'Nov 25–26'),
      Number(!thanksgiving) + Number(!friday)]
  ];
  let total = 0;
  requests.forEach(([dates, days], index) => {
    const cells = trips.rows[index].cells;
    cells[1].textContent = dates;
    cells[2].textContent = days;
    total += days;
  });
  document.querySelector('#cost').textContent = total + ' PTO days';
}

planner.hidden = false;
planner.addEventListener('change', updateRequests);
window.addEventListener('pageshow', updateRequests);
updateRequests();
