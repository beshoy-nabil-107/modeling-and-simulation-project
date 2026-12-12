import React from "react";
import { Table, Card } from "react-bootstrap";

export default function PerformanceMeasures({ data }) {
  if (!data) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Simulation Statistics</Card.Header>
      <Card.Body>
        <Table bordered hover responsive>
          <tbody>
            <tr>
              <td>
                <strong>1. Total Simulation Days</strong>
              </td>
              <td>{data.totalDays} days</td>
            </tr>
            <tr>
              <td>
                <strong>2. Total Revenue from Sales</strong>
              </td>
              <td>${data.totalRevenue}</td>
            </tr>
            <tr>
              <td>
                <strong>3. Total Cost of Newspapers</strong>
              </td>
              <td>${data.totalCost}</td>
            </tr>
            <tr>
              <td>
                <strong>4. Total Lost Profit from Excess Demand</strong>
              </td>
              <td>${data.totalLostProfit}</td>
            </tr>
            <tr>
              <td>
                <strong>5. Total Salvage from Sale of Scrap</strong>
              </td>
              <td>${data.totalSalvage}</td>
            </tr>
            <tr>
              <td>
                <strong>6. Total Profit</strong>
              </td>
              <td>${data.totalProfit}</td>
            </tr>
            <tr>
              <td>
                <strong>7. Average Daily Profit</strong>
              </td>
              <td>${data.avgDailyProfit}</td>
            </tr>
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}