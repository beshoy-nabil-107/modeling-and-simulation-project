import React from "react";
import { Table, Card } from "react-bootstrap";

export default function DepartureTimeTable({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Step 1: Compute Departure Time</Card.Header>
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
              <th>NO.</th>
              <th>Random Digit (IAT)</th>
              <th>IAT</th>
              <th>AT</th>
              <th>SST</th>
              <th>Random Digit (ST)</th>
              <th>ST</th>
              <th>DT</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.no}>
                <td>{row.no}</td>
                <td>{row.iatRandomDigit}</td>
                <td>{row.iat}</td>
                <td>{row.at}</td>
                <td>{row.sst}</td>
                <td>{row.stRandomDigit}</td>
                <td>{row.st}</td>
                <td>{row.dt}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}