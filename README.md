# Northstar Commerce Admin

A Next.js App Router dashboard for managing products, categories, warehouses, orders, users, payments, and ledger entries through the Express API. Payments and ledger entries have separate list pages. Entity pages, collection tables, and forms are Server Components. Search and pagination use URL query parameters; mutations use Server Actions. A small confirmation control is client-side, while the application shell and dashboard refresh controls remain interactive Client Components.

## Getting started

Requirements: Node.js 20.9+ and npm (required by Next.js 16).

```bash
npm install
cp .env.example .env.local
npm run dev
```

The dashboard opens at `http://localhost:3000`. Set `API_BASE_URL` (or `NEXT_PUBLIC_API_BASE_URL`) in `.env.local` to override the default `http://localhost:5000`. Users sign in at `/login` with their contact or email and password. The login Server Action sends them to `POST /api/login`, uses the returned token string to fetch `GET /api/users/user`, and stores the token and user details in HTTP-only cookies (with the `Secure` flag in production). Dashboard API requests send the saved token as a bearer token; dashboard routes redirect to sign-in when the token cookie is absent.

## API integration

App Router pages fetch their initial collection data on the server. Entity tables and forms are Server Components; native GET forms drive search/pagination, and Server Actions handle CRUD mutations. Client Components are limited to the refresh and delete-confirmation controls. Responses use the `{ data, message, statusCode }` envelope from the Express service. List pages render only records returned by the API; there are no sample records or success-shaped local fallbacks.

| Resource | Read | Create | Update | Delete |
| --- | --- | --- | --- | --- |
| Orders | `GET /api/orders/user/:userId` | `POST /api/orders` | `PUT /api/orders/:id` | Not registered |
| Products | `GET /api/products` | `POST /api/products` | `PUT /api/products/:id` | Not registered |
| Categories | `GET /api/categories` | `POST /api/categories` | `PUT /api/categories/:id` | `DELETE /api/categories/:id` |
| Subcategories | `GET /api/subCategories` | `POST /api/subCategories` | `PUT /api/subCategories/:id` | `DELETE /api/subCategories/:id` |
| Warehouses | `GET /api/warehouses` | `POST /api/warehouses` | `PUT /api/warehouses/:id` | Not registered |
| Users | `GET /api/users` (admin only) | `POST /api/users` | No `PUT /api/users/:id` | `DELETE /api/users/:id` (soft-deactivate) |

Forms use fields from the backend entities: product name, description, type, color, and subcategory; category name; subcategory name and parent `categoryId`; warehouse capacity, contact, and status with nested Location and Address data; and user role, email, and contact. The Categories page displays subcategories under their parent category and supports creating, editing, and deleting them. Subcategory and role choices are fetched from the API and require a valid bearer token. Product updates submit `subCategoryId` because the current `ProductPersistor.update` writes directly to the product model.

Orders can be created as drafts and are submitted to the orders API before returning to the order list. Source and destination locations are optional. Eligible sales and purchase orders can record payment from the order form; the order is updated to Paid and the order list is refreshed.

The supplied backend has route limitations that are surfaced as API errors rather than hidden with mock data: the location router is not mounted in `index.ts`; product and warehouse deletion and user profile editing are not registered. The current `createUser` business method also does not resolve after creating a user, so the frontend eventually reports a request timeout until that handler returns. Protected user, warehouse, role, location, and subcategory routes require a valid bearer token.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
