import React from "react";
import { Table, Card } from "react-bootstrap";

export default function SimulationTable({ data, totals }) {
  if (!data || data.length === 0) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Simulation Table</Card.Header>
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
              <th rowSpan={2}>Customer Number</th>
              <th rowSpan={2}>IAT Random Digit</th>
              <th rowSpan={2}>Time Between Arrivals</th>
              <th rowSpan={2}>Clock Time of Arrivals</th>
              <th rowSpan={2}>Service Random Digit</th>
              <th colSpan={3}>Abel</th>
              <th colSpan={3}>Baker</th>
              <th rowSpan={2}>Time in Queue</th>
            </tr>
            <tr>
              <th>Service Time Start</th>
              <th>Service Time</th>
              <th>Service Time Ends</th>
              <th>Service Time Start</th>
              <th>Service Time</th>
              <th>Service Time Ends</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.customerNumber}>
                <td>{row.customerNumber}</td>
                <td>{row.iRandomDigit}</td>
                <td>{row.interarrivalTime}</td>
                <td>{row.arrivalTime}</td>
                <td>{row.sRandomDigit}</td>
                <td>{row.abelStartTime}</td>
                <td>{row.abelServiceTime}</td>
                <td>{row.abelEndTime}</td>
                <td>{row.bakerStartTime}</td>
                <td>{row.bakerServiceTime}</td>
                <td>{row.bakerEndTime}</td>
                <td>{row.timeInQueue}</td>
              </tr>
            ))}
            {totals && (
              <tr className="fw-bold table-secondary">
                <td>Total</td>
                <td>-</td>
                <td>{totals.totalInterarrivalTime}</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>{totals.totalAbelServiceTime}</td>
                <td>-</td>
                <td>-</td>
                <td>{totals.totalBakerServiceTime}</td>
                <td>-</td>
                <td>{totals.totalWaitTime}</td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}