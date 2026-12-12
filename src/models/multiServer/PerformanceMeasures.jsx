import React from "react";
import { Table, Card } from "react-bootstrap";

export default function PerformanceMeasures({ data }) {
  if (!data) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">Performance Measures</Card.Header>
      <Card.Body>
        <Table bordered hover responsive>
          <tbody>
            <tr>
              <td>
                <strong>1. Abel Utilization</strong>
              </td>
              <td>{data.abelUtilization}%</td>
            </tr>
            <tr>
              <td>
                <strong>2. Baker Utilization</strong>
              </td>
              <td>{data.bakerUtilization}%</td>
            </tr>
            <tr>
              <td>
                <strong>3. Customers Served by Abel</strong>
              </td>
              <td>
                {data.abelCustomersCount} ({data.abelCustomersPercentage}%)
              </td>
            </tr>
            <tr>
              <td>
                <strong>4. Customers Served by Baker</strong>
              </td>
              <td>
                {data.bakerCustomersCount} ({data.bakerCustomersPercentage}%)
              </td>
            </tr>
            <tr>
              <td>
                <strong>5. Abel Average Service Time</strong>
              </td>
              <td>{data.abelAvgServiceTime} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>6. Baker Average Service Time</strong>
              </td>
              <td>{data.bakerAvgServiceTime} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>7. Average Waiting Time for All Customers</strong>
              </td>
              <td>{data.avgWaitTimeAll} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>8. Average Waiting Time for Customers Who Wait</strong>
              </td>
              <td>{data.avgWaitTimeForWaiters} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>9. Average Interarrival Time</strong>
              </td>
              <td>{data.avgInterarrivalTime} minutes</td>
            </tr>
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}