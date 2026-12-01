const seed = [
  { company: "Deloitte", role: "Associate Analyst", location: "Bengaluru", status: "Interview", date: "2026-11-27" },
  { company: "American Express", role: "Business Analyst – Data Analytics", location: "Gurugram", status: "Screening", date: "2026-11-24" },
  { company: "Enigma Health Solutions", role: "Data Analyst", location: "Hyderabad", status: "Applied", date: "2026-11-21" },
  { company: "IBM", role: "Associate System Engineer", location: "India", status: "Applied", date: "2026-11-18" },
  { company: "Cognizant", role: "Programmer Analyst", location: "Hyderabad", status: "Rejected", date: "2026-11-12" }
];

let data = JSON.parse(localStorage.getItem("careerpulse") || "null") || seed;
const $ = (selector) => document.querySelector(selector);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function save() {
  localStorage.setItem("careerpulse", JSON.stringify(data));
}

function pct(value, total) {
  return total ? Math.round((value / total) * 100) : 0;
}

function health(total, responses, interviews, offers) {
  if (!total) return ["—", "Add your first application"];
  const score = Math.min(
    100,
    Math.round(
      (responses / total) * 45 +
      (interviews / total) * 40 +
      (offers / total) * 15
    )
  );

  return [
    score >= 70 ? "Strong" : score >= 40 ? "Healthy" : "Building",
    score + "% pipeline momentum"
  ];
}

function render() {
  const total = data.length;
  const responses = data.filter((item) =>
    ["Screening", "Interview", "Offer"].includes(item.status)
  ).length;
  const interviews = data.filter((item) =>
    ["Interview", "Offer"].includes(item.status)
  ).length;
  const offers = data.filter((item) => item.status === "Offer").length;

  $("#total").textContent = total;
  $("#response").textContent = pct(responses, total) + "%";
  $("#interview").textContent = pct(interviews, total) + "%";
  $("#offers").textContent = offers;

  const [healthLabel, healthText] = health(total, responses, interviews, offers);
  $("#health").textContent = healthLabel;
  $("#healthText").textContent = healthText;

  const statuses = ["Applied", "Screening", "Interview", "Offer", "Rejected"];
  const counts = statuses.map((status) =>
    data.filter((item) => item.status === status).length
  );
  const max = Math.max(...counts, 1);

  $("#bars").innerHTML = statuses.map((status, index) => `
    <div class="bar-item">
      <b>${counts[index]}</b>
      <div class="bar" style="height:${Math.max(8, (counts[index] / max) * 145)}px"></div>
      <span>${status}</span>
    </div>
  `).join("");

  const queue = data
    .filter((item) => ["Interview", "Screening"].includes(item.status))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  $("#priority").innerHTML = queue.length
    ? queue.map((item) => `
      <div class="priority">
        <b><span class="dot"></span>${esc(item.company)} — ${esc(item.role)}</b>
        <p>${esc(item.status === "Interview" ? "Prepare interview" : "Follow up with recruiter")}</p>
      </div>
    `).join("")
    : `
      <div class="priority">
        <b>✓ No urgent follow-ups</b>
        <p>Your pipeline is clear. Add applications to keep momentum.</p>
      </div>
    `;

  renderTable();
}

function renderTable() {
  const query = $("#search").value.toLowerCase();

  const rows = data
    .filter((item) =>
      (item.company + " " + item.role + " " + item.location)
        .toLowerCase()
        .includes(query)
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  $("#table").innerHTML = rows.length
    ? rows.map((item) => `
      <tr>
        <td>${esc(item.company)}</td>
        <td>${esc(item.role)}</td>
        <td>${esc(item.location)}</td>
        <td><span class="pill ${item.status.toLowerCase()}">${esc(item.status)}</span></td>
        <td>${esc(item.date)}</td>
        <td><button class="delete" onclick="removeApp(${data.indexOf(item)})">Remove</button></td>
      </tr>
    `).join("")
    : `
      <tr>
        <td colspan="6" style="text-align:center;color:var(--muted);padding:28px">
          No applications match your search.
        </td>
      </tr>
    `;
}

function removeApp(index) {
  if (confirm("Remove this application?")) {
    data.splice(index, 1);
    save();
    render();
  }
}

$("#addBtn").onclick = () => {
  $("#form").querySelector('input[name="date"]').value =
    new Date().toISOString().slice(0, 10);
  $("#modal").classList.remove("hidden");
};

$("#close").onclick = () => $("#modal").classList.add("hidden");

$("#modal").onclick = (event) => {
  if (event.target.id === "modal") {
    $("#modal").classList.add("hidden");
  }
};

$("#form").onsubmit = (event) => {
  event.preventDefault();

  const formData = new FormData(event.target);
  data.unshift(Object.fromEntries(formData));

  save();
  render();
  event.target.reset();
  $("#modal").classList.add("hidden");
};

$("#search").oninput = renderTable;

$("#exportBtn").onclick = () => {
  const csv = [
    "Company,Role,Location,Status,Applied",
    ...data.map((item) =>
      [item.company, item.role, item.location, item.status, item.date]
        .map((value) => '"' + String(value).replaceAll('"', '""') + '"')
        .join(",")
    )
  ].join("\n");

  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" })
  );

  const link = document.createElement("a");
  link.href = url;
  link.download = "careerpulse-applications.csv";
  link.click();
  URL.revokeObjectURL(url);
};

if (localStorage.getItem("careerpulse-theme") === "dark") {
  document.body.classList.add("dark");
}

function updateThemeButton() {
  $("#themeBtn").textContent = document.body.classList.contains("dark")
    ? "☀ Light mode"
    : "☾ Dark mode";
}

$("#themeBtn").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "careerpulse-theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
  updateThemeButton();
};

updateThemeButton();
render();