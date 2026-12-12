import { useState } from "react";
import {
  Button,
  Container,
  Form,
  Row,
  Col,
  Alert,
  ButtonGroup,
  Card,
  Spinner,
} from "react-bootstrap";
import ProbabilityTable from "../../components/shared/ProbabilityTable";
import SimulationTable from "./SimulationTable";
import PerformanceMeasures from "./PerformanceMeasures";

export default function MultiServer() {
  // Inputs States
  const [numCustomers, setNumCustomers] = useState("");

  // Interarrival States
  const [interMin, setInterMin] = useState("");
  const [interMax, setInterMax] = useState("");
  const [interDist, setInterDist] = useState("equal");
  const [interProbs, setInterProbs] = useState({});

  // Abel Service States (Server 1 - Priority)
  const [abelMin, setAbelMin] = useState("");
  const [abelMax, setAbelMax] = useState("");
  const [abelDist, setAbelDist] = useState("equal");
  const [abelProbs, setAbelProbs] = useState({});

  // Baker Service States (Server 2)
  const [bakerMin, setBakerMin] = useState("");
  const [bakerMax, setBakerMax] = useState("");
  const [bakerDist, setBakerDist] = useState("equal");
  const [bakerProbs, setBakerProbs] = useState({});

  // Outputs States
  const [errorMessage, setErrorMessage] = useState("");
  const [interTable, setInterTable] = useState([]);
  const [abelTable, setAbelTable] = useState([]);
  const [bakerTable, setBakerTable] = useState([]);
  const [simulationResults, setSimulationResults] = useState([]);
  const [performanceData, setPerformanceData] = useState(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSuccess, setSimulationSuccess] = useState(false);

  // Helper Function: Render Dynamic Inputs for "Different" Probabilities
  const renderDynamicInputs = (min, max, probsState, setProbsState) => {
    let inputs = [];
    let start = Number(min);
    let end = Number(max);

    if (start > end || min === "" || max === "") return null;

    for (let i = start; i <= end; i++) {
      inputs.push(
        <Form.Group key={i} as={Row} className="mb-2 align-items-center">
          <Form.Label column sm={4}>
            Value {i}:
          </Form.Label>
          <Col sm={8}>
            <Form.Control
              type="number"
              step="0.001"
              placeholder={`Probability for ${i}`}
              value={probsState[i] || ""}
              onChange={(e) =>
                setProbsState({ ...probsState, [i]: e.target.value })
              }
            />
          </Col>
        </Form.Group>,
      );
    }
    return inputs;
  };

  const formatRandomString = (num) => {
    if (num === 1000) return "000";
    return String(num).padStart(3, "0");
  };

  const handleSimulate = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSimulationSuccess(false);
    setIsSimulating(true);

    setTimeout(() => {
      // Convert inputs from strings to numbers
      let customersCount = Number(numCustomers);
      let iMin = Number(interMin);
      let iMax = Number(interMax);
      let aMin = Number(abelMin);
      let aMax = Number(abelMax);
      let bMin = Number(bakerMin);
      let bMax = Number(bakerMax);

      // 1. Validations and Clearing Inputs on Error
      if (customersCount <= 0) {
        setErrorMessage("Please enter a valid number of customers.");
        setNumCustomers("");
        setIsSimulating(false);
        return;
      }

      if (iMin > iMax) {
        setErrorMessage(
          "Interarrival minimum cannot be greater than maximum. Inputs cleared.",
        );
        setInterMin("");
        setInterMax("");
        setInterProbs({});
        setIsSimulating(false);
        return;
      }

      if (aMin > aMax) {
        setErrorMessage(
          "Abel service minimum cannot be greater than maximum. Inputs cleared.",
        );
        setAbelMin("");
        setAbelMax("");
        setAbelProbs({});
        setIsSimulating(false);
        return;
      }

      if (bMin > bMax) {
        setErrorMessage(
          "Baker service minimum cannot be greater than maximum. Inputs cleared.",
        );
        setBakerMin("");
        setBakerMax("");
        setBakerProbs({});
        setIsSimulating(false);
        return;
      }

      if (interDist === "different") {
        let sumInter = 0;
        for (let i = iMin; i <= iMax; i++) {
          sumInter += Number(interProbs[i] || 0);
        }
        if (Math.abs(sumInter - 1) > 0.001) {
          setErrorMessage(
            "Sum of Interarrival probabilities must be exactly 1. Inputs cleared.",
          );
          setInterMin("");
          setInterMax("");
          setInterProbs({});
          setIsSimulating(false);
          return;
        }
      }

      if (abelDist === "different") {
        let sumAbel = 0;
        for (let i = aMin; i <= aMax; i++) {
          sumAbel += Number(abelProbs[i] || 0);
        }
        if (Math.abs(sumAbel - 1) > 0.001) {
          setErrorMessage(
            "Sum of Abel Service probabilities must be exactly 1. Inputs cleared.",
          );
          setAbelMin("");
          setAbelMax("");
          setAbelProbs({});
          setIsSimulating(false);
          return;
        }
      }

      if (bakerDist === "different") {
        let sumBaker = 0;
        for (let i = bMin; i <= bMax; i++) {
          sumBaker += Number(bakerProbs[i] || 0);
        }
        if (Math.abs(sumBaker - 1) > 0.001) {
          setErrorMessage(
            "Sum of Baker Service probabilities must be exactly 1. Inputs cleared.",
          );
          setBakerMin("");
          setBakerMax("");
          setBakerProbs({});
          setIsSimulating(false);
          return;
        }
      }

      // 2. Build Probability Distribution Tables (Interarrival, Abel, and Baker)
      let generatedInterTable = [];
      let prevInterCumulative = 0;
      let interCount = iMax - iMin + 1;

      for (let i = iMin; i <= iMax; i++) {
        let prob =
          interDist === "equal" ? 1 / interCount : Number(interProbs[i] || 0);
        let cumulative = prevInterCumulative + prob;
        let rMin = Math.round(prevInterCumulative * 1000) + 1;
        let rMax = Math.min(1000, Math.round(cumulative * 1000));

        generatedInterTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin,
          rMax: rMax,
          randomMin: formatRandomString(rMin),
          randomMax: formatRandomString(rMax),
        });
        prevInterCumulative = cumulative;
      }

      let generatedAbelTable = [];
      let prevAbelCumulative = 0;
      let abelCount = aMax - aMin + 1;

      for (let i = aMin; i <= aMax; i++) {
        let prob =
          abelDist === "equal" ? 1 / abelCount : Number(abelProbs[i] || 0);
        let cumulative = prevAbelCumulative + prob;
        let rMin = Math.round(prevAbelCumulative * 1000) + 1;
        let rMax = Math.min(1000, Math.round(cumulative * 1000));

        generatedAbelTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin,
          rMax: rMax,
          randomMin: formatRandomString(rMin),
          randomMax: formatRandomString(rMax),
        });
        prevAbelCumulative = cumulative;
      }

      let generatedBakerTable = [];
      let prevBakerCumulative = 0;
      let bakerCount = bMax - bMin + 1;

      for (let i = bMin; i <= bMax; i++) {
        let prob =
          bakerDist === "equal" ? 1 / bakerCount : Number(bakerProbs[i] || 0);
        let cumulative = prevBakerCumulative + prob;
        let rMin = Math.round(prevBakerCumulative * 1000) + 1;
        let rMax = Math.min(1000, Math.round(cumulative * 1000));

        generatedBakerTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin,
          rMax: rMax,
          randomMin: formatRandomString(rMin),
          randomMax: formatRandomString(rMax),
        });
        prevBakerCumulative = cumulative;
      }

      setInterTable(generatedInterTable);
      setAbelTable(generatedAbelTable);
      setBakerTable(generatedBakerTable);

      // Helper function to find value from raw random digit
      const getValueFromRandom = (random, table) => {
        for (let i = 0; i < table.length; i++) {
          if (
            table[i].probability > 0 &&
            random >= table[i].rMin &&
            random <= table[i].rMax
          ) {
            return table[i].value;
          }
        }
        return table[table.length - 1].value;
      };

      // 3. Run Multi-Server Simulation Loop (Abel and Baker)
      let resultsArray = [];
      let previousArrivalTime = 0;
      let previousAbelEndTime = 0;
      let previousBakerEndTime = 0;

      let totalWaitTime = 0;
      let totalAbelServiceTime = 0;
      let totalBakerServiceTime = 0;
      let totalInterarrivalTime = 0;
      let customersWhoWaited = 0;
      let abelCustomersCount = 0;
      let bakerCustomersCount = 0;

      for (let customer = 1; customer <= customersCount; customer++) {
        let currentCustomer = {
          customerNumber: customer,
          iRandomDigit: null,
          interarrivalTime: 0,
          arrivalTime: 0,
          sRandomDigit: null,
          abelStartTime: "-",
          abelServiceTime: "-",
          abelEndTime: "-",
          bakerStartTime: "-",
          bakerServiceTime: "-",
          bakerEndTime: "-",
          timeInQueue: 0,
        };

        // Generate Interarrival Time for each customer
        let rawIRandom = Math.floor(Math.random() * 1000) + 1;
        currentCustomer.iRandomDigit = formatRandomString(rawIRandom);
        currentCustomer.interarrivalTime = getValueFromRandom(
          rawIRandom,
          generatedInterTable,
        );
        currentCustomer.arrivalTime =
          previousArrivalTime + currentCustomer.interarrivalTime;
        totalInterarrivalTime += currentCustomer.interarrivalTime;

        // Generate Service Random Digit
        let rawSRandom = Math.floor(Math.random() * 1000) + 1;
        currentCustomer.sRandomDigit = formatRandomString(rawSRandom);

        // Determine when each server can start serving this customer
        let abelAvailableTime = Math.max(
          currentCustomer.arrivalTime,
          previousAbelEndTime,
        );
        let bakerAvailableTime = Math.max(
          currentCustomer.arrivalTime,
          previousBakerEndTime,
        );

        // Priority to Abel if both are idle or become available at the same time
        if (abelAvailableTime <= bakerAvailableTime) {
          currentCustomer.abelStartTime = abelAvailableTime;
          currentCustomer.abelServiceTime = getValueFromRandom(
            rawSRandom,
            generatedAbelTable,
          );
          currentCustomer.abelEndTime =
            currentCustomer.abelStartTime + currentCustomer.abelServiceTime;

          currentCustomer.timeInQueue =
            currentCustomer.abelStartTime - currentCustomer.arrivalTime;

          totalAbelServiceTime += currentCustomer.abelServiceTime;
          abelCustomersCount++;
          previousAbelEndTime = currentCustomer.abelEndTime;
        } else {
          currentCustomer.bakerStartTime = bakerAvailableTime;
          currentCustomer.bakerServiceTime = getValueFromRandom(
            rawSRandom,
            generatedBakerTable,
          );
          currentCustomer.bakerEndTime =
            currentCustomer.bakerStartTime + currentCustomer.bakerServiceTime;

          currentCustomer.timeInQueue =
            currentCustomer.bakerStartTime - currentCustomer.arrivalTime;

          totalBakerServiceTime += currentCustomer.bakerServiceTime;
          bakerCustomersCount++;
          previousBakerEndTime = currentCustomer.bakerEndTime;
        }

        totalWaitTime += currentCustomer.timeInQueue;
        if (currentCustomer.timeInQueue > 0) {
          customersWhoWaited++;
        }

        resultsArray.push(currentCustomer);
        previousArrivalTime = currentCustomer.arrivalTime;
      }

      setSimulationResults(resultsArray);

      // 4. Calculate Performance Measures
      let totalSimulationTime = Math.max(
        previousAbelEndTime,
        previousBakerEndTime,
      );

      setPerformanceData({
        totalInterarrivalTime,
        totalAbelServiceTime,
        totalBakerServiceTime,
        totalWaitTime,
        abelUtilization:
          totalSimulationTime > 0
            ? ((totalAbelServiceTime / totalSimulationTime) * 100).toFixed(2)
            : 0,
        bakerUtilization:
          totalSimulationTime > 0
            ? ((totalBakerServiceTime / totalSimulationTime) * 100).toFixed(2)
            : 0,
        abelCustomersCount,
        abelCustomersPercentage: (
          (abelCustomersCount / customersCount) *
          100
        ).toFixed(2),
        bakerCustomersCount,
        bakerCustomersPercentage: (
          (bakerCustomersCount / customersCount) *
          100
        ).toFixed(2),
        abelAvgServiceTime:
          abelCustomersCount > 0
            ? (totalAbelServiceTime / abelCustomersCount).toFixed(2)
            : 0,
        bakerAvgServiceTime:
          bakerCustomersCount > 0
            ? (totalBakerServiceTime / bakerCustomersCount).toFixed(2)
            : 0,
        avgWaitTimeAll: (totalWaitTime / customersCount).toFixed(2),
        avgWaitTimeForWaiters:
          customersWhoWaited > 0
            ? (totalWaitTime / customersWhoWaited).toFixed(2)
            : 0,
        avgInterarrivalTime: (totalInterarrivalTime / customersCount).toFixed(2),
      });

      setIsSimulating(false);
      setSimulationSuccess(true);
    }, 500);
  };

  return (
    <Container className="py-5 position-relative">
      {/* Errors Alert */}
      {errorMessage && (
        <Alert
          variant="danger"
          onClose={() => setErrorMessage("")}
          dismissible
          style={{
            position: "fixed",
            top: "75px",
            left: "20px",
            zIndex: 1050,
            maxWidth: "350px",
            boxShadow: "0px 4px 10px rgba(0,0,0,0.1)",
          }}
        >
          {errorMessage}
        </Alert>
      )}

      <div className="text-center mb-4">
        <h1>Multi-Server Queue Simulation (Abel & Baker)</h1>
      </div>

      {isSimulating ? (
        <div className="text-center my-5 py-5">
          <Button variant="primary" disabled size="lg">
            <Spinner
              as="span"
              animation="border"
              size="sm"
              role="status"
              aria-hidden="true"
              className="me-2"
            />
            Calculating Simulation...
          </Button>
        </div>
      ) : (
        <div>
          <Form onSubmit={handleSimulate}>
            <Card className="mb-4 shadow-sm">
              <Card.Header className="bg-primary text-white">
                General Settings
              </Card.Header>
              <Card.Body>
                <Form.Group as={Row} className="align-items-center">
                  <Form.Label column sm={3}>
                    Number of Customers:
                  </Form.Label>
                  <Col sm={4}>
                    <Form.Control
                      type="number"
                      min="1"
                      required
                      value={numCustomers}
                      onChange={(e) => setNumCustomers(e.target.value)}
                    />
                  </Col>
                </Form.Group>
              </Card.Body>
            </Card>

            <Row>
              {/* Interarrival Settings */}
              <Col md={4}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Interarrival Time (IAT)</Card.Header>
                  <Card.Body>
                    <Row className="mb-3">
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Min"
                          required
                          value={interMin}
                          onChange={(e) => setInterMin(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Max"
                          required
                          value={interMax}
                          onChange={(e) => setInterMax(e.target.value)}
                        />
                      </Col>
                    </Row>
                    <Form.Group className="mb-3">
                      <Form.Label className="d-block">
                        Distribution Setup:
                      </Form.Label>
                      <ButtonGroup className="mb-2 w-100">
                        <Button
                          className="fw-bold"
                          variant={
                            interDist === "equal"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setInterDist("equal")}
                        >
                          Equal
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            interDist === "different"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setInterDist("different")}
                        >
                          Different
                        </Button>
                      </ButtonGroup>
                      {interDist === "equal" ? (
                        <Form.Text className="text-success d-block mt-2">
                          All possible values will have the same probability.
                        </Form.Text>
                      ) : (
                        <div className="mt-3 p-3 border rounded bg-light">
                          {renderDynamicInputs(
                            interMin,
                            interMax,
                            interProbs,
                            setInterProbs,
                          )}
                        </div>
                      )}
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Col>

              {/* Abel Service Settings */}
              <Col md={4}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Abel Service Time (Priority)</Card.Header>
                  <Card.Body>
                    <Row className="mb-3">
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Min"
                          required
                          value={abelMin}
                          onChange={(e) => setAbelMin(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Max"
                          required
                          value={abelMax}
                          onChange={(e) => setAbelMax(e.target.value)}
                        />
                      </Col>
                    </Row>
                    <Form.Group className="mb-3">
                      <Form.Label className="d-block">
                        Distribution Setup:
                      </Form.Label>
                      <ButtonGroup className="mb-2 w-100">
                        <Button
                          className="fw-bold"
                          variant={
                            abelDist === "equal"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setAbelDist("equal")}
                        >
                          Equal
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            abelDist === "different"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setAbelDist("different")}
                        >
                          Different
                        </Button>
                      </ButtonGroup>
                      {abelDist === "equal" ? (
                        <Form.Text className="text-success d-block mt-2">
                          All possible values will have the same probability.
                        </Form.Text>
                      ) : (
                        <div className="mt-3 p-3 border rounded bg-light">
                          {renderDynamicInputs(
                            abelMin,
                            abelMax,
                            abelProbs,
                            setAbelProbs,
                          )}
                        </div>
                      )}
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Col>

              {/* Baker Service Settings */}
              <Col md={4}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Baker Service Time</Card.Header>
                  <Card.Body>
                    <Row className="mb-3">
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Min"
                          required
                          value={bakerMin}
                          onChange={(e) => setBakerMin(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Max"
                          required
                          value={bakerMax}
                          onChange={(e) => setBakerMax(e.target.value)}
                        />
                      </Col>
                    </Row>
                    <Form.Group className="mb-3">
                      <Form.Label className="d-block">
                        Distribution Setup:
                      </Form.Label>
                      <ButtonGroup className="mb-2 w-100">
                        <Button
                          className="fw-bold"
                          variant={
                            bakerDist === "equal"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setBakerDist("equal")}
                        >
                          Equal
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            bakerDist === "different"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setBakerDist("different")}
                        >
                          Different
                        </Button>
                      </ButtonGroup>
                      {bakerDist === "equal" ? (
                        <Form.Text className="text-success d-block mt-2">
                          All possible values will have the same probability.
                        </Form.Text>
                      ) : (
                        <div className="mt-3 p-3 border rounded bg-light">
                          {renderDynamicInputs(
                            bakerMin,
                            bakerMax,
                            bakerProbs,
                            setBakerProbs,
                          )}
                        </div>
                      )}
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <div className="text-center mb-5">
              <Button
                type="submit"
                variant="success"
                size="lg"
                className="px-5 shadow fw-bold"
              >
                Run Simulation
              </Button>
            </div>
          </Form>
        </div>
      )}

      {/* Render Results Components only if simulation is not running and successful */}
      {!isSimulating && simulationSuccess && simulationResults.length > 0 && (
        <div className="mt-4">
          <Row>
            <Col md={4}>
              <ProbabilityTable
                title="Interarrival Time (IAT) Distribution"
                valueLabel="Value (Minutes)"
                data={interTable}
                decimals={3}
              />
            </Col>
            <Col md={4}>
              <ProbabilityTable
                title="Abel Service Time Distribution"
                valueLabel="Value (Minutes)"
                data={abelTable}
                decimals={3}
              />
            </Col>
            <Col md={4}>
              <ProbabilityTable
                title="Baker Service Time Distribution"
                valueLabel="Value (Minutes)"
                data={bakerTable}
                decimals={3}
              />
            </Col>
          </Row>

          <SimulationTable data={simulationResults} totals={performanceData} />

          <Row className="justify-content-center">
            <Col md={8}>
              <PerformanceMeasures data={performanceData} />
            </Col>
          </Row>
        </div>
      )}
    </Container>
  );
}