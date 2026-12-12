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
                <strong>1. Average Waiting Time</strong>
              </td>
              <td>{data.avgWaitTime} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>2. Average Service Time</strong>
              </td>
              <td>{data.avgServiceTime} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>3. Probability of Waiting</strong>
              </td>
              <td>{data.probOfWaiting}</td>
            </tr>
            <tr>
              <td>
                <strong>4. Probability of Server Idle Time</strong>
              </td>
              <td>{data.probOfIdleTime}</td>
            </tr>
            <tr>
              <td>
                <strong>5. Average Time Between Arrivals</strong>
              </td>
              <td>{data.avgTimeBetweenArrivals} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>
                  6. Average Waiting Time for Customers Who Wait
                </strong>
              </td>
              <td>{data.avgWaitTimeForWaiters} minutes</td>
            </tr>
            <tr>
              <td>
                <strong>7. Average Time Spent in the System</strong>
              </td>
              <td>{data.avgTimeInSystem} minutes</td>
            </tr>
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}