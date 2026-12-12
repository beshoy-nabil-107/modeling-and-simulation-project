import React from "react";
import { Table, Card } from "react-bootstrap";

export default function DemandProbabilityTable({
  goodData,
  fairData,
  poorData,
}) {
  if (!goodData || goodData.length === 0) return null;

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5">
        Newspaper Demand Probability Distribution
      </Card.Header>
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
              <th rowSpan={2}>Demand</th>
              <th colSpan={3}>Probability Distribution</th>
              <th colSpan={3}>Cumulative Probability Distribution</th>
              <th colSpan={3}>Random-Digit Assignment</th>
            </tr>
            <tr>
              <th>Good</th>
              <th>Fair</th>
              <th>Poor</th>
              <th>Good</th>
              <th>Fair</th>
              <th>Poor</th>
              <th>Good</th>
              <th>Fair</th>
              <th>Poor</th>
            </tr>
          </thead>
          <tbody>
            {goodData.map((row, index) => {
              const fairRow = fairData[index];
              const poorRow = poorData[index];

              return (
                <tr key={row.value}>
                  <td>{row.value}</td>
                  <td>{Number(row.probability).toFixed(2)}</td>
                  <td>{Number(fairRow.probability).toFixed(2)}</td>
                  <td>{Number(poorRow.probability).toFixed(2)}</td>
                  <td>{Number(row.cumulative).toFixed(2)}</td>
                  <td>{Number(fairRow.cumulative).toFixed(2)}</td>
                  <td>{Number(poorRow.cumulative).toFixed(2)}</td>
                  <td>
                    {row.probability > 0
                      ? `${row.randomMin} - ${row.randomMax}`
                      : "-"}
                  </td>
                  <td>
                    {fairRow.probability > 0
                      ? `${fairRow.randomMin} - ${fairRow.randomMax}`
                      : "-"}
                  </td>
                  <td>
                    {poorRow.probability > 0
                      ? `${poorRow.randomMin} - ${poorRow.randomMax}`
                      : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}