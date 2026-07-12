<div align="center">

# 🚚 TransitOps
### Smart Transport Operations Platform

![Odoo](https://img.shields.io/badge/Odoo-18-714B67?style=for-the-badge&logo=odoo&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4DB33D?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens)

*A centralized transport management platform for fleet operations, dispatching, maintenance, fuel tracking and analytics.*

</div>

---

# 📖 About

TransitOps is a **Smart Transport Operations Platform** developed as part of the **Odoo Hackathon**.

The application helps logistics companies digitize their complete transport workflow by replacing manual spreadsheets with a centralized system.

It manages

- 🚛 Vehicles
- 👨‍✈️ Drivers
- 📦 Trips
- 🔧 Maintenance
- ⛽ Fuel Logs
- 💰 Expenses
- 📈 Analytics

---

# ✨ Features

## 🔐 Authentication

- JWT Authentication
- Secure Login
- Role Based Access Control (RBAC)

---

## 📊 Dashboard

Real-time KPIs

- Active Vehicles
- Available Vehicles
- Active Trips
- Pending Trips
- Drivers On Duty
- Fleet Utilization
- Maintenance Count

---

## 🚛 Vehicle Registry

- Add Vehicle
- Edit Vehicle
- Delete Vehicle
- Vehicle Status Tracking
- Vehicle Capacity
- Vehicle Odometer
- Acquisition Cost

Vehicle Status

- Available
- On Trip
- In Shop
- Retired

---

## 👨‍✈️ Driver Management

- Driver Profile
- License Details
- Contact Information
- Safety Score
- License Expiry
- Driver Status

Driver Status

- Available
- On Trip
- Off Duty
- Suspended

---

## 📦 Trip Management

- Create Trips
- Dispatch Trips
- Cancel Trips
- Complete Trips

Trip Lifecycle

```mermaid
stateDiagram-v2

[*] --> Draft

Draft --> Dispatched

Dispatched --> Completed

Dispatched --> Cancelled

Completed --> [*]

Cancelled --> [*]
```

---

## 🔧 Maintenance

- Create Maintenance Logs
- Close Maintenance
- Automatic Vehicle Status Updates

---

## ⛽ Fuel & Expense

Track

- Fuel Logs
- Maintenance Cost
- Toll Charges
- Operational Expenses

---

## 📈 Reports

Generate

- Fuel Efficiency
- Fleet Utilization
- Vehicle ROI
- Operational Cost
- CSV Export

---

# 🏛 System Architecture

```mermaid
flowchart LR

A[Frontend]
B[Backend API]

A --> B

B --> C[Authentication]

B --> D[Vehicle Module]

B --> E[Driver Module]

B --> F[Trip Module]

B --> G[Maintenance Module]

B --> H[Fuel & Expense Module]

C --> I[(MongoDB)]

D --> I

E --> I

F --> I

G --> I

H --> I
```

---

# 🚚 Business Workflow

```mermaid
flowchart TD

A[Register Vehicle]

B[Register Driver]

C[Create Trip]

D{Vehicle Available?}

E{Driver Available?}

F{Capacity Valid?}

G[Dispatch Trip]

H[Vehicle Status → On Trip]

I[Driver Status → On Trip]

J[Complete Trip]

K[Fuel Entry]

L[Expense Entry]

M[Generate Reports]

A --> C

B --> C

C --> D

D -->|Yes| E

D -->|No| C

E -->|Yes| F

E -->|No| C

F -->|Yes| G

F -->|No| C

G --> H

H --> I

I --> J

J --> K

K --> L

L --> M
```

---

# 🔐 Authentication Workflow

```mermaid
sequenceDiagram

participant User

participant Frontend

participant Backend

participant Database

User->>Frontend: Login

Frontend->>Backend: POST /login

Backend->>Database: Validate User

Database-->>Backend: User Found

Backend-->>Frontend: JWT Token

Frontend-->>User: Login Successful
```

---

# 🚛 Trip Dispatch Workflow

```mermaid
flowchart TD

A[Create Trip]

B[Select Vehicle]

C{Vehicle Available?}

D[Reject]

E[Select Driver]

F{Driver Available?}

G[Reject]

H{License Valid?}

I[Reject]

J{Capacity Valid?}

K[Reject]

L[Dispatch]

M[Vehicle Status = On Trip]

N[Driver Status = On Trip]

O[Trip Active]

A --> B

B --> C

C -->|No| D

C -->|Yes| E

E --> F

F -->|No| G

F -->|Yes| H

H -->|No| I

H -->|Yes| J

J -->|No| K

J -->|Yes| L

L --> M

M --> N

N --> O
```

---

# 🚗 Vehicle Lifecycle

```mermaid
stateDiagram-v2

[*] --> Available

Available --> OnTrip : Dispatch

OnTrip --> Available : Complete Trip

Available --> InShop : Maintenance

InShop --> Available : Close Maintenance

Available --> Retired
```

---

# 📂 Folder Structure

```
TransitOps/

│

├── backend/

│ ├── config/

│ ├── controllers/

│ ├── middleware/

│ ├── models/

│ ├── routes/

│ ├── services/

│ └── utils/

│

├── frontend/

│ ├── src/

│ ├── components/

│ ├── pages/

│ ├── hooks/

│ ├── services/

│ └── assets/

│

├── docs/

│

└── README.md
```

---

# 🛠 Tech Stack

## Frontend

- React.js
- JavaScript
- HTML5
- CSS3

## Backend

- Node.js
- Express.js
- JWT Authentication

## Database

- MongoDB

## Tools

- Git
- GitHub
- Postman
- VS Code

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/shubhra-0108/odoo-project.git

cd odoo-project
```

---

## Backend

```bash
cd backend

npm install

npm run dev
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# 🔑 Environment Variables

Create a `.env`

```env
PORT=5000

MONGO_URI=your_database_url

JWT_SECRET=your_secret

JWT_EXPIRE=7d
```

---

# 📌 Business Rules

- Vehicle Registration Number must be unique.
- Cargo cannot exceed vehicle capacity.
- Suspended drivers cannot be assigned.
- Expired licenses cannot dispatch trips.
- Vehicles in maintenance cannot be assigned.
- Retired vehicles cannot be dispatched.
- One vehicle can only have one active trip.
- One driver can only have one active trip.
- Completing trips automatically restores availability.
- Maintenance automatically updates vehicle status.

---

# 📅 Project Roadmap

- [x] Authentication
- [x] Vehicle Registry
- [x] Driver Registry
- [x] Trip Management
- [x] Maintenance
- [x] Fuel Tracking
- [x] Expense Management
- [x] Dashboard
- [ ] Analytics Charts
- [ ] PDF Export
- [ ] Email Notifications
- [ ] Vehicle Documents
- [ ] Docker Deployment
- [ ] CI/CD Pipeline

---

# 🤝 Contributing

1. Fork Repository

2. Create Feature Branch

```bash
git checkout -b feature/feature-name
```

3. Commit Changes

```bash
git commit -m "Added new feature"
```

4. Push Branch

```bash
git push origin feature/feature-name
```

5. Open Pull Request

---

# 👥 Contributors

<a href="https://github.com/shubhra-0108/odoo-project/graphs/contributors">
<img src="https://contrib.rocks/image?repo=shubhra-0108/odoo-project"/>
</a>

---

# 📄 License

This project is licensed under the MIT License.

---

<div align="center">

### ⭐ Star this repository if you found it useful!

Made with ❤️ by Team TransitOps

</div>