import React from "react";
import { Table, Card } from "react-bootstrap";

export default function SimulationTable({ data, totals }) {
  if (!data || data.length === 0) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Daily Simulation Table</Card.Header>
      <Card.Body>
        <Table
          striped
          bordered
          hover
          responsive
          className="text-center align-middle"
        >
          <thead>
            <tr>
              <th>Day</th>
              <th>Random Digit for Type of Newsday</th>
              <th>Type of Newsday</th>
              <th>Random Digit for Demand</th>
              <th>Demand</th>
              <th>Revenue from Sales</th>
              <th>Lost Profit from Excess Demand</th>
              <th>Salvage from Sale of Scrap</th>
              <th>Daily Profit</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.day}>
                <td>{row.day}</td>
                <td>{row.newsdayRandomDigit}</td>
                <td>{row.newsdayType}</td>
                <td>{row.demandRandomDigit}</td>
                <td>{row.demand}</td>
                <td>${row.revenue.toFixed(2)}</td>
                <td>
                  {row.lostProfit > 0 ? `$${row.lostProfit.toFixed(2)}` : "-"}
                </td>
                <td>{row.salvage > 0 ? `$${row.salvage.toFixed(2)}` : "-"}</td>
                <td>${row.dailyProfit.toFixed(2)}</td>
              </tr>
            ))}
            {totals && (
              <tr className="fw-bold table-secondary">
                <td>Total</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>${totals.totalRevenue}</td>
                <td>${totals.totalLostProfit}</td>
                <td>${totals.totalSalvage}</td>
                <td>${totals.totalProfit}</td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}