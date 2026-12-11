# EventHub – Landing page (React + Tailwind)

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit + page tests
```
Set `VITE_API_URL=http://localhost:4000` to use your real backend; without it the app uses mock data.

## Architecture: one-way data flow

```
LandingPage (pages/)            composes sections, wires events to handlers
   │  reads state / calls actions
useEvents (hooks/)              React state: loading, error, filters, derived lists
   │  calls
eventService (services/)        business rules: DTO → model, sort, filter, counts (pure, unit-tested)
   │  calls
eventsApi (api/)                raw data access (fetch via httpClient, or mock data) → backend DTOs
```
Props flow **down** (page → section → card); user actions flow **up** through callbacks (`onSearch`, `onCategory`, `onBook`).

```
src/
  api/          httpClient.js, eventsApi.js, mockData.js
  services/     eventService.js (+ test)
  hooks/        useEvents.js, useToast.js
  pages/        LandingPage.jsx (+ test)
  components/   layout/ (Navbar, Footer) · landing/ (Hero, CategoryGrid, EventsSection, EventCard, HowItWorks, Features, CtaBanner, Section) · common/ (Button, Icon, Brand, Toast)
  constants/    categories.js        utils/ format.js
```
Rules: components never call `api/` directly; services never import React; the api layer never formats data.
