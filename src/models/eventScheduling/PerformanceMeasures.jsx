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
                <strong>1. Total Simulation Time (TE)</strong>
              </td>
              <td>{data.totalTime} mins</td>
            </tr>
            <tr>
              <td>
                <strong>2. Total Server Busy Time (B)</strong>
              </td>
              <td>{data.busyTime} mins</td>
            </tr>
            <tr>
              <td>
                <strong>3. Server Utilization (B / TE)</strong>
              </td>
              <td>
                {data.serverUtilization} ({data.serverUtilizationPercent}%)
              </td>
            </tr>
            <tr>
              <td>
                <strong>4. Maximum Queue Length (MQ)</strong>
              </td>
              <td>{data.maxQueueLength} customers</td>
            </tr>
            <tr>
              <td>
                <strong>5. Total Time Spent in System (S)</strong>
              </td>
              <td>{data.totalTimeInSystem} mins</td>
            </tr>
            <tr>
              <td>
                <strong>6. Number of Departed Customers (ND)</strong>
              </td>
              <td>{data.departedCustomers} customers</td>
            </tr>
            <tr>
              <td>
                <strong>7. Average Response Time (S / ND)</strong>
              </td>
              <td>{data.avgResponseTime} mins</td>
            </tr>
            <tr>
              <td>
                <strong>
                  8. Customers Spending {data.timeCondition} {data.requiredTime}{" "}
                  mins (F)
                </strong>
              </td>
              <td>{data.customersMeetingCondition} customers</td>
            </tr>
            <tr>
              <td>
                <strong>
                  9. Observed Proportion Spending {data.timeCondition}{" "}
                  {data.requiredTime} mins (F / ND)
                </strong>
              </td>
              <td>
                {data.observedProportion} ({data.observedProportionPercent}%)
              </td>
            </tr>
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}