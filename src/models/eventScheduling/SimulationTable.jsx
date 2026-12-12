import React from "react";
import { Table, Card } from "react-bootstrap";

export default function SimulationTable({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Step 2: Event Scheduling Simulation Table</Card.Header>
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
              <th>Clock</th>
              <th>Event</th>
              <th>LQ(t)</th>
              <th>LS(t)</th>
              <th>Checkout Line</th>
              <th>Future Event List (FEL)</th>
              <th>S</th>
              <th>N</th>
              <th>F</th>
              <th>B</th>
              <th>MQ</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index}>
                <td>{row.clock}</td>
                <td>{row.event}</td>
                <td>{row.lq}</td>
                <td>{row.ls}</td>
                <td>{row.checkoutLine}</td>
                <td>{row.fel}</td>
                <td>{row.s}</td>
                <td>{row.n}</td>
                <td>{row.f}</td>
                <td>{row.b}</td>
                <td>{row.mq}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}