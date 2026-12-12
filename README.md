# Modeling and Simulation Application

**[Live Demo](https://modeling-and-simulation-project.vercel.app)**

## Overview

This project is a unified, GUI-based web application developed for the **Modeling and Simulation** course at the Faculty of Computers and Information Technology, Future University in Egypt. The application provides an interactive interface that allows users to select, configure, and execute five core discrete-event and Monte Carlo simulation models.

Each simulation model operates independently with its own configurable parameters, probability distributions, random-digit mapping, step-by-step simulation table, and performance measures.

## Supported Simulation Models

### 1. Single-Server Queue Simulation
Simulates a single-channel queueing system on a customer-by-customer basis using 3-digit random number assignments (`001 - 000`).
* **Inputs:** Number of customers, Interarrival Time distribution, and Service Time distribution.
* **Outputs:** Interarrival and Service probability distribution tables, complete customer simulation table, and 7 performance measures (average waiting time, average service time, probability of waiting, probability of server idle time, average time between arrivals, average waiting time for customers who wait, and average time spent in the system).

### 2. Multi-Server Queue Simulation (Abel & Baker)
Simulates a two-server queueing system with priority assigned to Abel when both servers are available simultaneously, using 3-digit random number assignments (`001 - 000`).
* **Inputs:** Number of customers, Interarrival Time distribution, Abel Service Time distribution, and Baker Service Time distribution.
* **Outputs:** Three probability distribution tables, a multi-server simulation table with totals, and 9 performance measures covering utilization, customer distribution, average service times, and waiting times.

### 3. Inventory Simulation
Simulates a periodic-review inventory system with backordering allowed, probabilistic daily demand, and probabilistic lead times using 2-digit random number assignments (`01 - 00`).
* **Inputs:** Number of cycles, review period (days), initial inventory, minimum inventory level, order quantity, Daily Demand distribution, and Lead Time distribution.
* **Outputs:** Daily Demand and Lead-Time probability distribution tables, day-by-day inventory simulation table tracking shortages and pending orders, and summary statistics (total days, total and average ending inventory, and shortage condition days and percentage).

### 4. Newspaper Seller's Problem
Simulates daily newspaper purchasing and sales decisions in bundles of 10 with probabilistic newsday types and conditional demand distributions using 2-digit random number assignments (`01 - 00`).
* **Inputs:** Number of simulation days, daily purchase quantity (multiples of 10), purchase price, selling price, salvage value, lost profit per newspaper, Newsday Type distribution (Good, Fair, and Poor), and Newspaper Demand distributions for each newsday type.
* **Outputs:** Newsday Type probability distribution table, consolidated Newspaper Demand probability distribution table (Good, Fair, and Poor), daily financial simulation table with totals, and 7 financial performance statistics (total revenue, total cost, total lost profit, total salvage value, total profit, and average daily profit).

### 5. Event Scheduling Simulation
Implements the Event-Scheduling / Time-Advance Algorithm for a single-channel checkout system using a Future Event List (FEL) and 2-digit random number assignments (`01 - 00`).
* **Inputs:** Number of customers, optional stopping time (`TE`), required time threshold in the system with selectable condition (`>=` or `>`), Interarrival Time distribution, and Service Time distribution.
* **Outputs:** Interarrival and Service probability distribution tables, Step 1 Departure Time table (`AT`, `SST`, `DT`), Step 2 Event Scheduling simulation table tracking `Clock`, `Event` (including simultaneous events), `LQ(t)`, `LS(t)`, `Checkout Line`, `FEL`, and cumulative statistics (`S`, `N`, `F`, `B`, `MQ`), and 9 summary performance measures.

## Key Features

* **Unified Navigation Interface:** A responsive navigation bar that switches dynamically between all five simulation models while updating the active title and isolating model state.
* **Flexible Probability Configuration:** Supports selecting either **Equal Probabilities** or **Different Probabilities** independently for every distribution across all models.
* **Strict Input Validation:** Validates non-negative values, bundle-of-10 constraints, and ensures custom probability distributions sum to exactly `1.0` (with floating-point tolerance), automatically resetting invalid fields and displaying dismissible error alerts.
* **Modular Component Architecture:** Uses a shared, reusable `ProbabilityTable` component across all models alongside model-specific simulation tables and statistics views.

## Project Structure

```text
src/
├── main.jsx
├── App.jsx
├── components/
│   └── shared/
│       └── ProbabilityTable.jsx
└── models/
    ├── singleServer/
    │   ├── SingleServer.jsx
    │   ├── SimulationTable.jsx
    │   └── PerformanceMeasures.jsx
    ├── multiServer/
    │   ├── MultiServer.jsx
    │   ├── SimulationTable.jsx
    │   └── PerformanceMeasures.jsx
    ├── inventory/
    │   ├── Inventory.jsx
    │   ├── SimulationTable.jsx
    │   └── PerformanceMeasures.jsx
    ├── newspaperSeller/
    │   ├── NewspaperSeller.jsx
    │   ├── DemandProbabilityTable.jsx
    │   ├── SimulationTable.jsx
    │   └── PerformanceMeasures.jsx
    └── eventScheduling/
        ├── EventScheduling.jsx
        ├── DepartureTimeTable.jsx
        ├── SimulationTable.jsx
        └── PerformanceMeasures.jsx

```
## Academic Information

* **Institution:** Future University in Egypt (FUE) — Faculty of Computers and Information Technology
* **Course:** Modeling and Simulation
* **Instructor:** TA/Salma Essam Eldin
* **Developed By:** Beshoy Nabil (`20240383`)