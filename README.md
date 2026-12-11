# Supplimart — Local Store and Inventory Management

Supplimart is a full-stack MERN application for a local sports-nutrition and fitness-products store. Customers can browse products and place pickup or local-delivery orders. An owner-facing console supports product and inventory management, order processing, walk-in sales, and expense tracking.

The application UI also uses the name **SuppleDesk**.

## Problem statement

A local store needs a way to present its products online, receive customer orders, and manage inventory and business records. This application brings those tasks into a storefront and a protected owner console backed by a shared MongoDB database.

## Features

### Customer storefront

- Browse active products and search or filter by category.
- View product prices and stock availability.
- Add products to a cart persisted in the browser.
- Submit orders with customer details and choose store pickup or local delivery.
- View an order reference after a successful order.

### Owner console

- Sign in to the protected owner area.
- View dashboard metrics, pending orders, and low-stock inventory.
- Add, edit, and soft-delete products.
- Review orders and update their status through the supported workflow.
- Record walk-in sales and track expenses.

Orders reserve stock when submitted. Completing an online order records a sale, and rejecting an order restores its reserved stock.

## MERN technology stack

- **MongoDB** — document database
- **Express.js** — backend HTTP API framework
- **React.js** — frontend user interface
- **Node.js** — backend JavaScript runtime

The project also uses Mongoose, Vite, React Router, Axios, JWT, bcryptjs, Helmet, CORS, and express-rate-limit.

## Architecture

```text
Browser
  React pages and layouts
  StoreContext for shared product, cart, and owner UI state
  Axios API client
       |
       | JSON HTTP requests; Bearer token for protected requests
       v
Node.js and Express API
  Routes -> authentication middleware -> controllers
       |
       | Mongoose
       v
MongoDB
  Users, Products, Orders, Sales, Expenses
```

The frontend and backend are separate applications. The frontend calls the backend using `VITE_API_URL`; if it is not configured, the client defaults to `http://localhost:5000/api`. The server uses `CLIENT_URL` to configure the allowed frontend origin and defaults to `http://localhost:5173`.

## Project structure

```text
supplimart-mern/
├── .gitignore
├── client/
│   ├── public/                 Static icons and assets
│   ├── src/
│   │   ├── assets/             Images and static assets
│   │   ├── components/         Protected route component
│   │   ├── context/            Shared storefront and owner UI state
│   │   ├── data/               Sample product data
│   │   ├── layouts/            Storefront and admin layouts
│   │   ├── pages/
│   │   │   ├── admin/          Login, dashboard, products, orders, sales, expenses
│   │   │   └── storefront/     Home and cart
│   │   ├── services/           Axios API client
│   │   ├── App.jsx             Application routes
│   │   └── main.jsx            React entry point
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── config/                 MongoDB connection
    ├── controllers/            API request and business logic
    ├── middleware/             Authentication and error handling
    ├── models/                 Mongoose schemas
    ├── routes/                 Express route definitions
    ├── scripts/                Owner seeding script
    ├── server.js               Express application entry point
    └── package.json
```

## MongoDB integration

The server connects to MongoDB through Mongoose using the `MONGO_URI` environment variable. The database connection is established before the HTTP server begins listening.

The project defines these Mongoose models:

| Model | Purpose |
|---|---|
| `User` | Owner account, role, and hashed password |
| `Product` | Product details, prices, stock, and active status |
| `Order` | Customer details, item and price snapshots, fulfilment, and status |
| `Sale` | Walk-in or completed online sale records and totals |
| `Expense` | Store expense records |

Order and sale items retain product and price information as snapshots. Stock is reserved using conditional database updates. Whether the deployed MongoDB topology supports multi-document transactions has not been verified; do not assume transaction support based only on this application code.

## Requirements

- Node.js and npm
- A MongoDB instance accessible to the server
- Git, if cloning the repository

The package manifests do not specify a Node.js version. Use a currently supported Node.js release compatible with the installed dependencies.

## Installation and setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/ARYAN1710-BIT/supplimart-mern.git
cd supplimart-mern

npm ci --prefix server
npm ci --prefix client
```

Create local environment files named `server/.env` and `client/.env`, and configure them with your own values. The `server/.env.example` file is currently empty, so use the variable names and placeholder format below as a guide.

### Server environment variables

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/supplimart
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173

OWNER_NAME=Store Owner
OWNER_EMAIL=owner@example.com
OWNER_PASSWORD=replace-with-a-strong-password
```

`OWNER_NAME`, `OWNER_EMAIL`, and `OWNER_PASSWORD` are used by the owner seeding script. The application hashes the owner password before saving it.

### Client environment variable

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Variables prefixed with `VITE_` are available to browser code and may be included in the frontend build. Do not put database credentials, JWT signing secrets, or other private values in the client environment.

Keep real `.env` files and credentials private. The root `.gitignore` excludes environment files, dependencies, and common build output.

## Run the applications

Start the backend in one terminal:

```bash
npm --prefix server run dev
```

The server uses port `5000` by default and attempts to connect to MongoDB before accepting requests.

Create the initial owner account after configuring the server environment:

```bash
npm --prefix server run seed:owner
```

Start the frontend in another terminal:

```bash
npm --prefix client run dev
```

Open the local address printed by Vite, normally `http://localhost:5173`.

Build the frontend for production with:

```bash
npm --prefix client run build
```

Vite writes the generated frontend files to `client/dist/`.

## Testing and checks

The client provides lint and build commands:

```bash
npm --prefix client run lint
npm --prefix client run build
```

The server package currently has no test script, and no backend test files were present in the reviewed source tree. Use a separate, non-production database for any manual or future automated API testing.

Suggested manual workflows:

1. Browse, search, and filter storefront products.
2. Add an in-stock item to the cart and submit a pickup order.
3. Submit a delivery order with an address.
4. Sign in as owner and update a product and its stock.
5. Advance an order through its supported statuses.
6. Record a walk-in sale and an expense.
7. Compare dashboard metrics and low-stock products with known test data.

At the latest recorded client lint run, ESLint reported 8 errors across the frontend. The production build completed successfully in that run. These results describe that run only; rerun the commands to check the current checkout.

## Screenshots

Add screenshots of the actual application and replace these placeholders with their paths.

| Screen | Screenshot |
|---|---|
| Storefront | `<!-- Add screenshot path, e.g. docs/screenshots/storefront.png -->` |
| Cart and checkout | `<!-- Add screenshot path, e.g. docs/screenshots/cart.png -->` |
| Owner dashboard | `<!-- Add screenshot path, e.g. docs/screenshots/dashboard.png -->` |
| Product and order management | `<!-- Add screenshot path, e.g. docs/screenshots/admin-management.png -->` |

## AI Development Experience – CodeZero

The activities below distinguish completed code changes from investigation and recommendations.

### 1. Application architecture review — completed investigation

- **Task:** Understand the existing MERN application before making changes.
- **CodeZero assisted with:** Inspecting the client and server source, mapping React pages and routes, Express endpoints, Mongoose models, authentication flow, and configuration.
- **What I independently verified:** I provided the local project path and GitHub repository and reviewed CodeZero's findings. I did not independently verify the deployed services.
- **Outcome:** I received a source-based architecture and risk review. This was an investigation; it did not change application files.

### 2. Dashboard reporting correction — implemented locally

- **Task:** Fix the dashboard date filter and low-stock information mapping.
- **CodeZero assisted with:** Comparing the dashboard request and response handling with the backend summary endpoint, then updating `client/src/pages/admin/Dashboard.jsx`. The client used `startDate`/`endDate` while the server expected `from`/`to`, and the low-stock fields were read from the wrong response locations.
- **What I independently verified:** I reviewed CodeZero's completion report. The history does not record a separate browser test by me.
- **Outcome:** The dashboard now sends the API's date parameter names and reads the low-stock list and count from the server response. The change is in the local worktree and was not reported as committed.

### 3. Order and inventory reliability — investigation and recommendation

- **Task:** Assess order, inventory, and sale consistency for the standalone MongoDB deployment.
- **CodeZero assisted with:** Reviewing the order and sales controllers, product/order/sale schemas, and MongoDB connection code. The source uses conditional per-product stock decrements and best-effort compensation; the sale schema has a unique index for online sales linked to an order.
- **What I independently verified:** I supplied the information that the deployed MongoDB service is standalone. CodeZero did not connect to or inspect the live database.
- **Outcome:** CodeZero identified failure windows between separate writes and recommended a durable, idempotent recovery workflow without assuming transactions. This remains a recommendation, not an implemented improvement. Implementation was paused because no separate `TEST_MONGO_URI` was configured for database tests.

### 4. Frontend build and lint verification — checks run

- **Task:** Check the frontend after the dashboard correction.
- **CodeZero assisted with:** Running the client build and lint commands.
- **What I independently verified:** I reviewed the command results reported by CodeZero; I did not rerun them independently.
- **Outcome:** The production build passed, transforming 2,291 modules. ESLint reported 8 errors across the frontend. These results describe that run only; rerun the commands to check the current checkout.

## Known limitations

- No backend automated test suite or test script was present in the reviewed project.
- The latest recorded frontend lint run reported 8 ESLint errors; rerun lint to see the current result.
- Multi-document transaction support in the deployed MongoDB environment has not been confirmed.
- The repository does not document its hosting provider or deployment-specific configuration.
- The storefront documents cash payment at pickup or delivery; no online payment integration was found in the reviewed implementation.
- Screenshots are placeholders and must be replaced with images of the actual application.
- The CodeZero activity entries are intentionally blank prompts and should only be completed with genuine examples.