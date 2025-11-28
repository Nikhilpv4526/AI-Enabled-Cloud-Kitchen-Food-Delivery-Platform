# CloudKitchen Frontend

Vite + React + TypeScript application delivering a full cloud kitchen experience with dedicated dashboards for customers, kitchen partners, and administrators. This README highlights the current structure so contributors can navigate the codebase confidently.

## 🚦 Project Status (2025/11)

**This frontend is now fully integrated with a real backend.**
- Backed by a Node.js + Express + Prisma + Socket.io REST API using MongoDB (see `/backend`)
- Frontend automatically talks to `/api` endpoints via `src/services/api.ts`
- **Live authentication** (signup/login), kitchen management, order placement, real-time notifications, and admin dashboards—all now live via persistent backend (no longer pure-mock-only)
- Configure your actual API endpoint in `.env` (`VITE_API_URL`) and make sure backend is running on `http://localhost:3000` for local development.
- See `/backend/BACKEND_GUIDE.md` for backend capabilities and environment setup.

## 🌐 Tech Stack

- [Vite 7](https://vite.dev/) + SWC React plugin for fast builds/dev server
- [React 19](https://react.dev/) with hooks-based composition
- [TypeScript 5.9](https://www.typescriptlang.org/) in strict mode
- [React Router](https://reactrouter.com/) for multi-role navigation
- [ShadCN UI](https://ui.shadcn.com/), Tailwind styles, Sonner toasts, Lucide icons

## 🚀 Getting Started

```bash
npm install        # install dependencies
npm run dev        # start dev server at http://localhost:5173
npm run build      # type-check and build production bundle
npm run preview    # serve the production build locally
npm run lint       # run ESLint (flat config)
```

**Requirements:** Node.js 18+, npm 10+, and a modern browser (Chrome/Edge/Safari).

---

### Backend: Real API Integration
To run the cloud kitchen as a *fullstack* working solution:
1. Start your backend API in `/backend`:
   ```bash
   cd backend
   npm install
   npx prisma generate
   npm run dev
   ```
2. Make sure you set `VITE_API_URL=http://localhost:3000/api` in your frontend `.env` for local linking.
3. All core flows (auth, orders, kitchen, admin, real-time) hit actual endpoints. See `/src/services/api.ts` for the request logic and `/backend/BACKEND_GUIDE.md` for all available backend endpoints.

---

## 🧭 Project Structure

```
frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── admin/
│   │   ├── AdminApp.tsx
│   │   ├── components/
│   │   │   └── AdminLayout.tsx
│   │   ├── pages/
│   │   │   ├── AdminAnalytics.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminKitchens.tsx
│   │   │   ├── AdminLoginPage.tsx
│   │   │   ├── AdminOrders.tsx
│   │   │   └── AdminSettings.tsx
│   │   └── routes.ts
│   ├── App.css
│   ├── App.tsx
│   ├── assets/
│   │   └── react.svg
│   ├── Attributions.md
│   ├── components/
│   │   ├── DishCard.tsx
│   │   ├── figma/
│   │   │   └── ImageWithFallback.tsx
│   │   ├── Header.tsx
│   │   ├── KitchenCard.tsx
│   │   ├── layouts/
│   │   │   └── RootLayout.tsx
│   │   ├── LoadingSkeleton.tsx
│   │   ├── NotificationCenter.tsx
│   │   ├── OrderTimeline.tsx
│   │   ├── SearchBar.tsx
│   │   └── ui/
│   │       ├── accordion.tsx
│   │       ├── alert-dialog.tsx
│   │       ├── alert.tsx
│   │       ├── aspect-ratio.tsx
│   │       ├── avatar.tsx
│   │       ├── badge.tsx
│   │       ├── breadcrumb.tsx
│   │       ├── button.tsx
│   │       ├── calendar.tsx
│   │       ├── card.tsx
│   │       ├── carousel.tsx
│   │       ├── chart.tsx
│   │       ├── checkbox.tsx
│   │       ├── collapsible.tsx
│   │       ├── command.tsx
│   │       ├── context-menu.tsx
│   │       ├── dialog.tsx
│   │       ├── drawer.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── form.tsx
│   │       ├── hover-card.tsx
│   │       ├── input-otp.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── menubar.tsx
│   │       ├── navigation-menu.tsx
│   │       ├── pagination.tsx
│   │       ├── popover.tsx
│   │       ├── progress.tsx
│   │       ├── radio-group.tsx
│   │       ├── resizable.tsx
│   │       ├── scroll-area.tsx
│   │       ├── select.tsx
│   │       ├── separator.tsx
│   │       ├── sheet.tsx
│   │       ├── sidebar.tsx
│   │       ├── skeleton.tsx
│   │       ├── slider.tsx
│   │       ├── sonner.tsx
│   │       ├── switch.tsx
│   │       ├── table.tsx
│   │       ├── tabs.tsx
│   │       ├── textarea.tsx
│   │       ├── toast.tsx
│   │       ├── toggle-group.tsx
│   │       ├── toggle.tsx
│   │       ├── tooltip.tsx
│   │       ├── use-mobile.ts
│   │       └── utils.ts
│   ├── context/
│   │   └── AppContext.tsx
│   ├── guidelines/
│   │   └── Guidelines.md
│   ├── hooks/
│   │   └── useWebSocket.ts
│   ├── main.tsx
│   ├── pages/
│   │   ├── AdminDashboardPage.tsx
│   │   ├── AdminLoginPage.tsx
│   │   ├── CartPage.tsx
│   │   ├── DishDetailPage.tsx
│   │   ├── EnhancedKitchenDashboard.tsx
│   │   ├── HomePage.tsx
│   │   ├── KitchenDashboardPage.tsx
│   │   ├── KitchenMenuPage.tsx
│   │   ├── KitchenSignupPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   ├── OrderHistoryPage.tsx
│   │   ├── OrderStatusPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── SignupPage.tsx
│   ├── README.md
│   ├── services/
│   │   └── api.ts
│   ├── styles/
│   │   └── globals.css
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── mockData.ts
│       └── routes.ts
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
```

---

> See `/src/README.md` for a deep-dive on all feature flows, route lists, and role capabilities. Update both this file and `/src/README.md` when adding new major features.

---

## 🧱 Architecture Notes

1. **Routing**
   - `src/utils/routes.ts` defines customer/kitchen routes.
   - `src/admin/routes.ts` encapsulates admin routes + lazy pages.

2. **State Management**
   - `AppProvider` (from `context/AppContext.tsx`) exposes authentication state, cart info, and helpers consumed across pages and standalone components.

3. **UI Layer**
   - The `/components/ui` directory mirrors ShadCN conventions, allowing consistent theming.
   - Higher-level composites (`Header`, `OrderTimeline`, `KitchenCard`, etc.) curtail duplication across pages.

4. **Styling**
   - Tailwind classes augmented by `styles/globals.css` define typography, colors, and layout primitives. Component-specific tweaks live next to their `.tsx` files when necessary.

## 📡 Dashboards & Entry Points

| Role          | Entry Route          | Notes |
|---------------|----------------------|-------|
| Customer      | `/login` → `/`       | Browse kitchens, manage cart, track orders |
| Kitchen Partner | `/kitchen/signup` / `/kitchen` | Multi-step onboarding, live kitchen dashboard |
| Admin         | `/admin/login` → `/admin` | Uses `src/admin` bundle with analytics, orders, settings |

Use the credentials in `src/README.md` (mock auth) to explore each dashboard locally.

## 📦 Deployment

1. `npm run build`
2. Deploy the generated `dist/` directory to any static host (Vercel, Netlify, Cloudflare Pages, S3, etc.).

## 🤝 Contributing

1. Fork & create feature branches (`feat/...`, `fix/...`).
2. Keep PRs scoped; ensure `npm run lint` and `npm run build` succeed.
3. Update both this README and `src/README.md` when introducing or reorganizing modules.

Happy shipping! 🚚�
