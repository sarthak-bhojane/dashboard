const express = require("express");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const app = express();
const port = 3000;

const SECRET_KEY = "mysecretkey";
const users = [{ username: "john", password: "1234" }];

// Dashboard data including chart data
const dashboardData = {
  menu: [
    {
      section: "Dashboards",
      items: ["Analytics", "CRM", "eCommerce", "Logistics", "Academy"],
    },
    { section: "Layouts", items: ["Front Pages"] },
    {
      section: "Apps & Pages",
      items: [
        "Email",
        "Chat",
        "Calendar",
        "Kanban",
        "Account Settings",
        "Authentications",
        "Misc",
      ],
    },
    {
      section: "Components",
      items: ["Cards", "User Interface", "Extended UI", "Boxicons"],
    },
    {
      section: "Forms & Tables",
      items: [
        "Form Elements",
        "Form Layouts",
        "Form Validation",
        "Tables",
        "Datatables",
        "Misc",
      ],
    },
    { section: "Support", items: ["Documentation"] },
  ],
  stats: {
    profit: 12628,
    sales: 4679,
    revenueGrowth: 62,
    revenue2024: 32500,
    revenue2023: 41200,
    payments: 2456,
  },
  charts: {
    revenue: [41200, 32500],
    sales: [3000, 4679],
    profit: [10000, 12628],
    companyGrowth: [55, 62],
    transactions: [1200, 1300, 1250, 1400, 1350, 1500, 1600], // dummy weekly transactions
  },
};

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.get("/", (req, res) => {
  const token = req.query.token;
  if (!token) return res.redirect("/login");

  try {
    jwt.verify(token, SECRET_KEY);
    const stats = dashboardData.stats;
    const charts = dashboardData.charts;

    const menuHtml = dashboardData.menu
      .map(
        (section) => `
      <div class="menu-section">
        <h3 class="menu-header">${section.section}</h3>
        <ul class="submenu">
          ${section.items
            .map(
              (item) => `<li onclick="alert('Clicked: ${item}')">${item}</li>`
            )
            .join("")}
        </ul>
      </div>
    `
      )
      .join("");

    res.send(`
      <html>
      <head>
        <title>Sneat Dashboard</title>
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>
          body { font-family: Arial; display: flex; margin: 0; background: #f8f9fa; }
          .sidebar { width: 250px; background: #343a40; color: #fff; padding: 20px; height: 100vh; overflow-y: auto; }
          .sidebar h2 { color: #007bff; }
          .menu-header { cursor: pointer; padding: 10px 0; color: #adb5bd; }
          .submenu { list-style: none; padding-left: 10px; display: none; }
          .submenu li { padding: 8px; border-radius: 4px; cursor: pointer; }
          .submenu li:hover { background: #495057; }
          .main { flex-grow: 1; padding: 30px; }
          h1 { color: #007bff; }
          .stats { display: flex; gap: 20px; flex-wrap: wrap; margin-top: 20px; }
          .stat-box { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 1px 5px rgba(0,0,0,0.1); min-width: 150px; flex: 1; }
          .chart-container { margin-top: 30px; background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 1px 5px rgba(0,0,0,0.1); }
          h2 { margin-top: 40px; }
        </style>
      </head>
      <body>
        <div class="sidebar">
          <h2>Sneat</h2>
          ${menuHtml}
          <a href="/logout" style="color:#fff; display:block; margin-top:20px;">Logout</a>
        </div>
        <div class="main">
        
            <div class="chart-container">
            <h1>Congratulations John! 🎉</h1>
            <p>You have done 72% more sales today.<br>
Check your new badge in your profile.<p>
<button> View Badge </button>
            </div>



          <div class="stats" >


            <div class="stat-box">
            <img src="data:image/png;base64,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" alt="text" width="40px" height="40px">
            <br> <br> <br>
            <strong>Profit:</strong> $${stats.profit}
            </div>

            <div class="stat-box">
             <img src="data:image/png;base64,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" alt="text" width="40px" height="40px">
            <br> <br> <br>
            <strong>Sales:</strong>
             $${stats.sales}
             </div>


            <div class="stat-box">
              <img src="data:image/png;base64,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" alt="text" width="40px" height="40px">
            <br> <br> <br>
            <strong>Revenue Growth:</strong> ${
              stats.revenueGrowth
            }%</div>

            <div class="stat-box">
              <img src="data:image/png;base64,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" alt="text" width="40px" height="40px">
            <br> <br> <br>
            <strong>Payments:</strong> $${
              stats.payments
            }</div>
          </div>

          <div class="chart-container">
            <h2>Revenue Chart</h2>
            <canvas id="revenueChart"></canvas>
          </div>

          <div class="chart-container">
            <h2>Sales Chart</h2>
            <canvas id="salesChart"></canvas>
          </div>

          <div class="chart-container">
            <h2>Profit Chart</h2>
            <canvas id="profitChart"></canvas>
          </div>

          <div class="chart-container">
            <h2>Company Growth</h2>
            <canvas id="growthChart"></canvas>
          </div>

          <div class="chart-container">
            <h2>Transactions (Weekly)</h2>
            <canvas id="transactionsChart"></canvas>
          </div>

          <script>
            // Sidebar toggle
            document.querySelectorAll('.menu-header').forEach(header => {
              header.addEventListener('click', () => {
                const submenu = header.nextElementSibling;
                submenu.style.display = submenu.style.display === 'block' ? 'none' : 'block';
              });
            });

            const revenueCtx = document.getElementById('revenueChart').getContext('2d');
            new Chart(revenueCtx, {
              type: 'bar',
              data: {
                labels: ['2023', '2024'],
                datasets: [{ label: 'Revenue', data: [${charts.revenue[0]}, ${
      charts.revenue[1]
    }], backgroundColor: ['#007bff','#28a745'] }]
              }
            });

            const salesCtx = document.getElementById('salesChart').getContext('2d');
            new Chart(salesCtx, {
              type: 'line',
              data: {
                labels: ['2023', '2024'],
                datasets: [{ label: 'Sales', data: [${charts.sales[0]}, ${
      charts.sales[1]
    }], borderColor: '#ff6384', backgroundColor: 'rgba(255,99,132,0.2)', fill: true }]
              }
            });

            const profitCtx = document.getElementById('profitChart').getContext('2d');
            new Chart(profitCtx, {
              type: 'line',
              data: {
                labels: ['2023', '2024'],
                datasets: [{ label: 'Profit', data: [${charts.profit[0]}, ${
      charts.profit[1]
    }], borderColor: '#36a2eb', backgroundColor: 'rgba(54,162,235,0.2)', fill: true }]
              }
            });

            const growthCtx = document.getElementById('growthChart').getContext('2d');
            new Chart(growthCtx, {
              type: 'doughnut',
              data: {
                labels: ['2023', '2024'],
                datasets: [{ data: [${charts.companyGrowth[0]}, ${
      charts.companyGrowth[1]
    }], backgroundColor: ['#ffc107', '#28a745'] }]
              }
            });

            const transactionsCtx = document.getElementById('transactionsChart').getContext('2d');
            new Chart(transactionsCtx, {
              type: 'line',
              data: {
                labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
                datasets: [{ label: 'Transactions', data: [${charts.transactions.join(
                  ","
                )}], borderColor: '#6610f2', backgroundColor: 'rgba(102,16,242,0.2)', fill: true }]
              }
            });
          </script>
        </div>
      </body>
      </html>
    `);
  } catch {
    res.redirect("/login");
  }
});

app.get("/login", (req, res) => {
  res.send(`
    <html>
    <head>
      <title>Login | Sneat Dashboard</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(to right, #0e2136ff, #15328fff); display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
        .login-container { background: #fff; padding: 40px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); width: 350px; text-align: center; }
        .login-container h1 { margin-bottom: 20px; color: #007bff; font-size: 2em; }
        .login-container input { width: 100%; padding: 12px 15px; margin: 10px 0; border: 1px solid #ddd; border-radius: 6px; font-size: 1em; }
        .login-container button { width: 100%; padding: 12px; background-color: #007bff; color: #fff; border: none; border-radius: 6px; font-size: 1em; cursor: pointer; transition: background 0.3s; }
        .login-container button:hover { background-color: #6d9dcfff; }
        .login-container p { margin-top: 15px; font-size: 0.9em; color: #555; }
        @media (max-width: 400px) { .login-container { width: 90%; padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="login-container">
        <h1>Login</h1>
        <form method="POST" action="/login">
          <input name="username" type="text" placeholder="Username" required />
          <input name="password" type="password" placeholder="Password" required />
          <button type="submit">Sign In</button>
        </form>
        <p>Use <strong>john / 1234</strong> to login</p>
      </div>
    </body>
    </html>
  `);
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return res.send("Invalid credentials");
  const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
  res.redirect("/?token=" + token);
});

app.get("/logout", (req, res) => res.redirect("/login"));

app.listen(port, () =>
  console.log(`Server running at http://localhost:${port}`)
);
