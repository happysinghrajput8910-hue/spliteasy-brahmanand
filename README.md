# SplitEasy — Week 1

A responsive React + Vite frontend for tracking shared group expenses. Data is stored in the browser using `localStorage`; no backend is required for Week 1.

## Features
- Create a group of 2–6 people
- Add expenses with a description, amount and payer
- View and delete expenses
- Automatically calculate total spend and equal share per person
- View each person's paid amount and balance (paid minus equal share)
- Save group and expense data in the browser
- Responsive layout for laptop and mobile

## Run locally
1. Install Node.js (LTS).
2. Extract this project folder.
3. Open a terminal in the project folder and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL shown by Vite (usually `http://localhost:5173`).

## Build check
```bash
npm run build
```

## Test the required example
The app starts with:
- Aman paid ₹900 for Dinner
- Riya paid ₹300 for Snacks
- Karan paid ₹0

Expected:
- Total = ₹1,200
- Equal share = ₹400
- Aman balance = +₹500 (gets back)
- Riya balance = -₹100 (owes)
- Karan balance = -₹400 (owes)

Delete the sample expenses and add your own to try the app.

## Deploy to Vercel
1. Push this project to a **public GitHub repository**.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the GitHub repository.
4. Keep the defaults: Framework preset **Vite**, Build command `npm run build`, Output directory `dist`.
5. Select **Deploy** and copy the live URL.

Netlify alternative: import the public GitHub repository, use `npm run build` as the build command and `dist` as the publish directory.

## Week 1 submission checklist
- [ ] Live Vercel or Netlify URL
- [ ] Public GitHub repository URL
- [ ] 30-second screen recording showing group, expense form, expense list, totals and balances
- [ ] Submit both links through the Week 1 submission form linked in the internship email

The app implements the Week 1 required scope. The optional per-expense participant selection stretch goal is not included yet.
