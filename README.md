# SUPPLIMART – MERN Stack Application

Supplimart is a full-stack local-store application for sports nutrition and fitness products. Its customer storefront supports product browsing and order placement, while a protected owner console supports inventory and store-operation workflows.

> The application interface also uses the name **SuppleDesk**.

## 1. Project Overview

**Project name:** Supplimart  
**Application type:** MERN stack storefront and store-management application

### Problem statement

A local store needs a simple way to display its available products online, receive pickup or local-delivery orders, and maintain inventory and business records. Supplimart provides a customer-facing catalogue and an owner-facing management console backed by a shared MongoDB database.

### Purpose and objectives

- Present active products and current stock availability to customers.
- Accept customer orders with pickup or local-delivery fulfilment.
- Provide the store owner with product, order, sales, and expense management tools.
- Keep the frontend and backend separate and connect them through a JSON REST API.
- Persist application records in MongoDB using Mongoose models.

## 2. Features and Functionality

### Customer-facing functionality

- Browse active sports-nutrition and fitness products.
- Search product names, brands, categories, and descriptions.
- Filter products by category and view featured products.
- View product prices, stock status, and product details.
- Add available products to a cart, adjust quantities, or remove items.
- Keep cart contents in browser local storage.
- Submit an order with customer name, phone number, and pickup or delivery selection.
- Provide a delivery address when local delivery is selected.
- View an order reference after a successful order submission.

### Owner functionality

- Sign in through the owner login page.
- Access protected dashboard, product, order, sales, and expense pages.
- View dashboard revenue, gross profit, net profit, pending orders, and low-stock inventory.
- Add and edit product details, pricing, and stock; remove products from the storefront through soft deletion.
- View customer orders and advance them through the supported states: Pending, Accepted, Preparing, Ready, Completed, or Rejected.
- Record walk-in sales and review recorded sales.
- Create, edit, and delete expense records.

Order placement reserves stock. Completing an online order records a sale, and rejecting an order restores its reserved stock. The storefront states that payment is cash at pickup or delivery; no online payment processing is implemented.

## 3. Technologies Used

| Technology | Purpose in this project |
|---|---|
| MongoDB | Stores owner accounts, products, orders, sales, and expenses as documents. |
| Express.js | Defines the backend HTTP API and middleware pipeline. |
| React.js | Builds the customer storefront and owner-console interfaces. |
| Node.js | Runs the Express backend and server-side JavaScript. |

### Additional libraries and tools

| Package/tool | Use |
|---|---|
| Mongoose | MongoDB connection, schemas, validation, and database operations. |
| Vite and `@vitejs/plugin-react` | Frontend development server and production build. |
| React Router DOM | Client-side storefront, login, and admin routes. |
| Axios | HTTP requests from the React application to the API. |
| `lucide-react` | Icons used in the interface. |
| `jsonwebtoken` | Issues and verifies owner authentication tokens. |
| `bcryptjs` | Hashes owner passwords. |
| `dotenv` | Loads server configuration from environment variables. |
| `cors` | Configures cross-origin API access for the frontend. |
| `helmet` | Sets HTTP security headers. |
| `express-rate-limit` | Applies a request limit to API traffic. |
| `nodemon` | Restarts the backend during development. |
| ESLint, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, and `@eslint/js` | Client linting and React-related lint rules. |

These are the technologies and packages declared in `client/package.json` and `server/package.json`.

## 4. Application Architecture

### Frontend architecture

The React application starts in `client/src/main.jsx`, wraps the app in `BrowserRouter`, and defines routes in `client/src/App.jsx`. `StoreContext` shares product, cart, and owner UI state. Layouts separate storefront pages from the owner console. `ProtectedRoute` restricts access to admin pages based on the client-side owner state.

The Axios client in `client/src/services/api.js` uses `VITE_API_URL` and attaches the owner JWT from browser local storage to requests. The backend remains responsible for protecting private API routes.

### Backend architecture

`server/server.js` configures Express, Helmet, CORS, JSON parsing, rate limiting, health routes, and API route groups. Routes connect requests to controllers. Protected routes use JWT authentication middleware. Controllers implement application workflows using Mongoose models, while the shared error middleware handles unmatched routes and errors.

### REST API communication

The frontend sends JSON HTTP requests to the Express API. The default API base is `http://localhost:5000/api`; set `VITE_API_URL` to override it.

| API group | Example routes | Purpose/access |
|---|---|---|
| Health | `GET /api/health` | Basic API health response; public. |
| Authentication | `POST /api/auth/login`, `GET /api/auth/me` | Owner login and current-owner endpoint; `/me` is protected. |
| Products | `GET /api/products`, `GET /api/products/:id` | Public active-product listing and detail. |
| Product management | `POST /api/products`, `POST /api/products/bulk`, `PUT /api/products/:id`, `DELETE /api/products/:id` | Owner-only product management. |
| Orders | `POST /api/orders` | Public customer order submission. |
| Order management | `GET /api/orders`, `PATCH /api/orders/:id/status` | Owner-only order listing and status changes. |
| Sales | `GET /api/sales`, `POST /api/sales` | Owner-only sales listing and walk-in sale recording. |
| Expenses | `GET /api/expenses`, `POST /api/expenses`, `PUT /api/expenses/:id`, `DELETE /api/expenses/:id` | Owner-only expense management. |
| Dashboard | `GET /api/dashboard/summary` | Owner-only business summary. |

### MongoDB integration

The server connects through Mongoose using `MONGO_URI`. The connection is established before the HTTP listener starts.

| Model | Stored information |
|---|---|
| `User` | Owner name, email, password hash, and role. |
| `Product` | Name, brand, category, prices, stock, image/details, and active status. |
| `Order` | Customer and fulfilment details, product/price snapshots, total, status, and inventory flags. |
| `Sale` | Walk-in or online sale, item snapshots, revenue, cost, and gross profit. |
| `Expense` | Expense title, category, amount, date, and notes. |

Order and sale items retain product and price snapshots. Stock decrements use a conditional update that requires sufficient stock. The deployed MongoDB service has been described as standalone; this README does not assume multi-document transaction support.

### Architecture diagram

```mermaid
flowchart LR
    U[Customer or owner browser]
    UI[React UI<br/>React Router and StoreContext]
    AX[Axios API client]
    MW[Express middleware<br/>Helmet, CORS, JSON, rate limit]
    RT[Express API routes]
    AU[JWT authentication<br/>for owner routes]
    CT[Controllers]
    MG[Mongoose models]
    DB[(MongoDB)]

    U --> UI
    UI --> AX
    AX -->|JSON HTTP; Bearer token on protected calls| MW
    MW --> RT
    RT --> AU
    AU --> CT
    RT --> CT
    CT --> MG
    MG --> DB
```

### Project folder structure

```text
supplimart-mern/
├── .gitignore
├── README.md
├── screenshots/
│   ├── web1.png
│   ├── web2.png
│   ├── web3.png
│   └── web4.png
├── client/
│   ├── public/                 Static icons and assets
│   ├── src/
│   │   ├── assets/             Images and static assets
│   │   ├── components/         ProtectedRoute
│   │   ├── context/            Shared store and cart state
│   │   ├── data/               Sample product data
│   │   ├── layouts/            Store and admin layouts
│   │   ├── pages/
│   │   │   ├── admin/          Login, dashboard, products, orders, sales, expenses
│   │   │   └── storefront/     Home and cart
│   │   ├── services/           Axios API client
│   │   ├── App.jsx             Routes and provider
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx            React entry point
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
└── server/
    ├── config/
    │   └── db.js               MongoDB connection
    ├── controllers/            API and business logic
    ├── middleware/             JWT authentication and error handling
    ├── models/                 User, Product, Order, Sale, Expense
    ├── routes/                 Auth, dashboard, expense, order, product, sales
    ├── scripts/
    │   └── seedOwner.js        Initial owner seeding
    ├── server.js               Express entry point
    ├── package.json
    ├── package-lock.json
    └── .env.example
```

## 5. Setup and Installation

### Prerequisites

- Node.js and npm. The package manifests do not pin a Node.js version.
- A MongoDB instance reachable by the backend.
- Git to clone the repository.

### Clone and install dependencies

```bash
git clone https://github.com/ARYAN1710-BIT/supplimart-mern.git
cd supplimart-mern

npm ci --prefix server
npm ci --prefix client
```

### Configure environment variables

Create `server/.env` and `client/.env` locally. The checked-in `server/.env.example` is currently empty. The values below are placeholders; replace them with local configuration. Do not commit `.env` files or put private values in the client environment.

**`server/.env`**

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/supplimart
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
OWNER_NAME=Store Owner
OWNER_EMAIL=owner@example.com
OWNER_PASSWORD=replace-with-a-strong-password
```

`MONGO_URI` must point to a database the server is allowed to use. `OWNER_NAME`, `OWNER_EMAIL`, and `OWNER_PASSWORD` are read by the owner seed script. The application hashes the owner password before storing it.

**`client/.env`**

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Vite makes `VITE_` variables available to browser code, so never place database credentials or JWT secrets in `client/.env`. The root `.gitignore` excludes `.env` files, dependencies, and common build output.

### MongoDB connection

Start or provision a MongoDB instance and set `MONGO_URI` to its connection string in `server/.env`. The backend connects before listening for requests. The connection string is a secret when it contains credentials; keep it private and use a separate database for development and testing.

## 6. Running the Application

Run the backend and frontend in separate terminals from the project root.

**Terminal 1 — backend development server**

```bash
npm --prefix server run dev
```

The `dev` script runs `nodemon server.js`. The backend defaults to port `5000`; `PORT` can override it.

Create an owner account once the server environment and MongoDB connection are configured:

```bash
npm --prefix server run seed:owner
```

**Terminal 2 — frontend development server**

```bash
npm --prefix client run dev
```

Open the local address printed by Vite, normally **http://localhost:5173**. The client calls the backend at **http://localhost:5000/api** by default.

Other scripts present in the manifests:

| Command | Purpose |
|---|---|
| `npm --prefix server start` | Start the backend with `node server.js`. |
| `npm --prefix client run build` | Create the production frontend build in `client/dist/`. |
| `npm --prefix client run preview` | Preview the built frontend locally. |
| `npm --prefix client run lint` | Run ESLint on the client. |

## 7. Application Screenshots

The following image files are present in the root `screenshots/` directory:

### Storefront hero

![Supplimart storefront hero and navigation](screenshots/web1.png)

The storefront landing section shows the store branding, navigation, hero message, and a featured product.

### Store categories

![Supplimart category cards](screenshots/web2.png)

The storefront category section displays category cards below the service/trust strip.

### Featured products

![Supplimart featured products](screenshots/web3.png)

The featured-products section shows product cards with categories, names, and product images.

### Store benefits

![Supplimart store benefits](screenshots/web4.png)

The storefront “SuppleDesk difference” section presents store benefits and fulfilment information.

## 8. AI Development Experience – Code0

Code0 was used as a development assistant to inspect the existing project, trace frontend/API behavior, investigate reported issues, run the available client checks, and prepare documentation. Findings were grounded in the local source and package manifests rather than inferred only from repository indexing.

Code0 also investigated order and inventory failure cases and recommended a standalone-compatible, idempotent recovery design. That design has **not** been implemented. No claim is made here that the order/inventory reliability improvements are complete.

## 9. Specific Code0 Development Activities

### 1. Application architecture review — completed investigation

- **Development task:** Understand the existing MERN application before making changes.
- **How Code0 assisted:** Inspected client and server source, mapping React routes/pages, Express endpoints, Mongoose models, authentication flow, and configuration.
- **What I independently verified:** I provided the local project path and GitHub repository and reviewed Code0's findings. I did not independently verify the deployed services.
- **Actual outcome:** I received a source-based architecture and risk review. This was an investigation; it did not change application files.

### 2. Dashboard reporting correction — implemented locally

- **Development task:** Fix the dashboard date filter and low-stock information mapping.
- **How Code0 assisted:** Compared the dashboard request and response handling with the backend summary endpoint, then updated `client/src/pages/admin/Dashboard.jsx`. The client used `startDate`/`endDate` while the server expected `from`/`to`, and the low-stock fields were read from the wrong response locations.
- **What I independently verified:** I reviewed Code0's completion report. The history does not record a separate browser test by me.
- **Actual outcome:** The dashboard now sends the API's date parameter names and reads the low-stock list and count from the server response. This change is in the local worktree and was not reported as committed.

### 3. Order and inventory reliability — investigation and recommendation

- **Development task:** Assess order, inventory, and sale consistency for the standalone MongoDB deployment.
- **How Code0 assisted:** Reviewed the order and sales controllers, product/order/sale schemas, and MongoDB connection code. The source uses conditional per-product stock decrements and best-effort compensation; the sale schema has a unique index for online sales linked to an order.
- **What I independently verified:** I supplied the information that the deployed MongoDB service is standalone. Code0 did not connect to or inspect the live database.
- **Actual outcome:** Code0 identified failure windows between separate writes and recommended a durable, idempotent recovery workflow without assuming transactions. This remains a recommendation, not an implemented improvement. Implementation was paused because no separate `TEST_MONGO_URI` was configured for database tests.

### 4. Frontend build and lint verification — checks run

- **Development task:** Check the frontend after the dashboard correction.
- **How Code0 assisted:** Ran the client build and lint commands.
- **What I independently verified:** I reviewed the command results reported by Code0; I did not rerun them independently.
- **Actual outcome:** The production build passed, transforming 2,291 modules. ESLint reported 8 errors across the frontend. These results describe that run only; rerun the commands to check the current checkout.

## 10. Testing and Verification

### Automated checks available

The client defines these checks:

```bash
npm --prefix client run lint
npm --prefix client run build
```

The server package currently has no test script, and no backend test files were present during the source review.

### Recorded results

| Check | Recorded result |
|---|---|
| Client production build | Passed in the recorded dashboard task run; Vite transformed 2,291 modules. |
| Client ESLint | Failed in that run with 8 errors across `StoreContext.jsx`, `Dashboard.jsx`, `Expenses.jsx`, `Orders.jsx`, `Sales.jsx`, and `Home.jsx`. |
| Backend automated tests | No backend test files or test script were found; no backend test result is claimed. |
| Manual end-to-end testing | No completed manual end-to-end test run is recorded in the development history. |

Suggested manual verification in a non-production environment includes browsing/searching products, adjusting the cart, submitting pickup and delivery orders, signing in as owner, updating products, advancing an order, recording a walk-in sale, and editing expenses. These are suggested checks, not tests claimed as completed.

## 11. Known Limitations

- The backend has no automated test suite or test script in the reviewed project.
- The latest recorded frontend lint run reported 8 errors; rerun lint to establish the current result.
- The deployed MongoDB service was described as standalone. The order and sale workflows span multiple database writes and do not have multi-document transaction guarantees; current compensation paths are best-effort.
- Idempotency and durable recovery for interrupted order and sale operations were recommended but are not implemented.
- No production hosting-provider configuration is documented in the repository reviewed.
- The storefront supports cash payment at pickup or delivery; no online payment integration was found.
- The server `.env.example` file is empty and must be populated with safe placeholder documentation or local configuration before onboarding another developer.
- The `/api/health` response currently reports the database as connected without checking MongoDB's live connection state.

## 12. Conclusion

Supplimart demonstrates a MERN implementation that combines a customer storefront with owner tools for inventory, orders, sales, and expenses. This README describes the inspected source, provides local setup guidance, and reports verification results and remaining limitations without presenting recommendations as completed work.
