# SplitEasy – Trip Expenses Tracker

SplitEasy is a group expense management application developed as part of my internship project. It helps friends and groups manage shared expenses, track payments, and calculate individual balances.

## Week 2 – Save the Data

**Objective:** Connect the React frontend to an Express backend and MongoDB Atlas so that people and expenses remain saved even after refreshing the application.

## Technologies Used

- React.js
- Vite
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JavaScript
- CSS

## Features

- Add and manage group members.
- Prevent duplicate people.
- Delete group members and their associated expenses.
- Add new expenses.
- View recent expenses.
- Edit existing expenses.
- Delete expenses.
- Calculate total group expenses.
- Calculate equal shares and individual balances.
- Store people and expenses in MongoDB Atlas.
- Preserve data after page refresh.
- Validate expense descriptions, amounts, and selected people.

## Project Structure

```text
SplitEasy_Week1_Project/
├── server/
│   ├── models/
│   │   ├── Person.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── personRoutes.js
│   │   └── expenseRoutes.js
│   ├── .env
│   ├── server.js
│   └── package.json
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── README.md
```

## API Endpoints

### People API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/people` | Get all people |
| POST | `/api/people` | Add a person |
| DELETE | `/api/people/:id` | Delete a person |

### Expenses API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | Get all expenses |
| POST | `/api/expenses` | Add an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/happysinghrajput8910-hue/spliteasy-brahmanand.git
cd spliteasy-brahmanand
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Never upload your actual `.env` file to GitHub.

### 5. Start the backend

From the `server` folder:

```bash
npm run dev
```

### 6. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

## Week 2 Testing

- MongoDB Atlas connection verified.
- People CRUD operations tested.
- Expense CRUD operations tested.
- Duplicate person validation tested.
- Invalid expense amount validation tested.
- Unknown person validation tested.
- Data persistence after refreshing verified.
- React frontend and Express backend integration verified.

## Developer

**Brahmanand Singh**

GitHub: https://github.com/happysinghrajput8910-hue

## Project Status

Week 2 – Backend integration and MongoDB data persistence completed and tested.
