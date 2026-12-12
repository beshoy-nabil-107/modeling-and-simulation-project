import React from "react";
import { Table, Card } from "react-bootstrap";

export default function SimulationTable({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Simulation Table</Card.Header>
      <Card.Body>
        <Table striped bordered hover responsive className="text-center">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Random Digit (Interarrival)</th>
              <th>Interarrival Time</th>
              <th>Arrival Time</th>
              <th>Random Digit (Service)</th>
              <th>Service Time</th>
              <th>Service Start Time</th>
              <th>Service End Time</th>
              <th>Waiting Time</th>
              <th>Time in System</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.customerNumber}>
                <td>{row.customerNumber}</td>
                <td>{row.customerNumber === 1 ? "-" : row.iRandomDigit}</td>
                <td>{row.customerNumber === 1 ? "-" : row.interarrivalTime}</td>
                <td>{row.arrivalTime}</td>
                <td>{row.sRandomDigit}</td>
                <td>{row.serviceTime}</td>
                <td>{row.serviceStartTime}</td>
                <td>{row.serviceEndTime}</td>
                <td>{row.timeInQueue}</td>
                <td>{row.timeInSystem}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}