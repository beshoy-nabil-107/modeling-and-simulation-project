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

export default function SingleServer() {
  // Inputs States
  const [numCustomers, setNumCustomers] = useState("");

  const [interMin, setInterMin] = useState("");
  const [interMax, setInterMax] = useState("");
  const [interDist, setInterDist] = useState("equal");
  const [interProbs, setInterProbs] = useState({});

  const [serviceMin, setServiceMin] = useState("");
  const [serviceMax, setServiceMax] = useState("");
  const [serviceDist, setServiceDist] = useState("equal");
  const [serviceProbs, setServiceProbs] = useState({});

  // Outputs States
  const [errorMessage, setErrorMessage] = useState("");
  const [interTable, setInterTable] = useState([]);
  const [servTable, setServTable] = useState([]);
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
                // Update the specific probability for value i in the state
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
    // Ensures 1 becomes "001", 10 becomes "010"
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
      let sMin = Number(serviceMin);
      let sMax = Number(serviceMax);

      // 1. Validations and Clearing Inputs on Error
      if (customersCount <= 0) {
        setErrorMessage("Please enter a valid number of customers.");
        setNumCustomers("");
        setIsSimulating(false);
        return;
      }

      // Validate that min is not greater than max for both interarrival and service times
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

      if (sMin > sMax) {
        setErrorMessage(
          "Service minimum cannot be greater than maximum. Inputs cleared.",
        );
        setServiceMin("");
        setServiceMax("");
        setServiceProbs({});
        setIsSimulating(false);
        return;
      }

      if (interDist === "different") {
        let sumInter = 0;
        for (let i = iMin; i <= iMax; i++) {
          sumInter += Number(interProbs[i] || 0);
        }

        // Check if the sum of probabilities == 1 for interarrival & service times
        if (Math.abs(sumInter - 1) > 0.001) {
          // floating point approximation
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

      if (serviceDist === "different") {
        let sumServ = 0;
        for (let i = sMin; i <= sMax; i++) {
          sumServ += Number(serviceProbs[i] || 0);
        }
        if (Math.abs(sumServ - 1) > 0.001) {
          setErrorMessage(
            "Sum of Service probabilities must be exactly 1. Inputs cleared.",
          );
          setServiceMin("");
          setServiceMax("");
          setServiceProbs({});
          setIsSimulating(false);
          return;
        }
      }

      // 2. Build Probability Distribution Tables for Interarrival and Service Times
      let generatedInterTable = [];
      let prevInterCumulative = 0;
      let interCount = iMax - iMin + 1;

      for (let i = iMin; i <= iMax; i++) {
        let prob =
          interDist === "equal" ? 1 / interCount : Number(interProbs[i] || 0);
        let cumulative = prevInterCumulative + prob;

        // Calculate raw random digit ranges for Interarrival time
        let rMin = Math.round(prevInterCumulative * 1000) + 1;
        let rMax = Math.min(1000, Math.round(cumulative * 1000));

        generatedInterTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin, // raw integer for logic
          rMax: rMax, // raw integer for logic
          randomMin: formatRandomString(rMin), // string for UI Display
          randomMax: formatRandomString(rMax), // string for UI Display
        });
        prevInterCumulative = cumulative;
      }

      let generatedServTable = [];
      let prevServCumulative = 0;
      let servCount = sMax - sMin + 1;

      for (let i = sMin; i <= sMax; i++) {
        let prob =
          serviceDist === "equal"
            ? 1 / servCount
            : Number(serviceProbs[i] || 0);
        let cumulative = prevServCumulative + prob;

        // Calculate raw random digit ranges for service time
        let rMin = Math.round(prevServCumulative * 1000) + 1;
        let rMax = Math.min(1000, Math.round(cumulative * 1000));

        generatedServTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin, // raw integer for logic
          rMax: rMax, // raw integer for logic
          randomMin: formatRandomString(rMin), // string for UI Display
          randomMax: formatRandomString(rMax), // string for UI Display
        });
        prevServCumulative = cumulative;
      }

      setInterTable(generatedInterTable);
      setServTable(generatedServTable);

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

      // 3. Run Simulation Loop
      let resultsArray = [];
      let previousArrivalTime = 0;
      let previousServiceEndTime = 0;

      let totalWaitTime = 0;
      let totalServiceTime = 0;
      let totalTimeInSystem = 0;
      let totalInterarrivalTime = 0;
      let totalIdleTime = 0;
      let customersWhoWaited = 0;

      for (let customer = 1; customer <= customersCount; customer++) {
        let currentCustomer = {
          customerNumber: customer,
          iRandomDigit: null,
          interarrivalTime: 0,
          arrivalTime: 0,
          sRandomDigit: null,
          serviceTime: 0,
          serviceStartTime: 0,
          serviceEndTime: 0,
          timeInQueue: 0,
          timeInSystem: 0,
          idleTime: 0,
        };

        if (customer === 1) {
          currentCustomer.arrivalTime = 0;
        } else {
          // Generate 1 to 1000
          let rawIRandom = Math.floor(Math.random() * 1000) + 1;
          // Format to 3-digit string for display
          currentCustomer.iRandomDigit = formatRandomString(rawIRandom);

          currentCustomer.interarrivalTime = getValueFromRandom(
            rawIRandom,
            generatedInterTable,
          );
          currentCustomer.arrivalTime =
            previousArrivalTime + currentCustomer.interarrivalTime;
          totalInterarrivalTime += currentCustomer.interarrivalTime;
        }

        // Generate 1 to 1000
        let rawSRandom = Math.floor(Math.random() * 1000) + 1;
        currentCustomer.sRandomDigit = formatRandomString(rawSRandom);

        currentCustomer.serviceTime = getValueFromRandom(
          rawSRandom,
          generatedServTable,
        );
        totalServiceTime += currentCustomer.serviceTime;

        // Prev service end VS current arrival time to determine service start time
        if (currentCustomer.arrivalTime > previousServiceEndTime) {
          currentCustomer.serviceStartTime = currentCustomer.arrivalTime;
          if (customer > 1) {
            currentCustomer.idleTime =
              currentCustomer.arrivalTime - previousServiceEndTime;
            totalIdleTime += currentCustomer.idleTime;
          }
        } else {
          currentCustomer.serviceStartTime = previousServiceEndTime;
        }
        // Service end time
        currentCustomer.serviceEndTime =
          currentCustomer.serviceStartTime + currentCustomer.serviceTime;

        // Calculate waiting time and time in system
        currentCustomer.timeInQueue =
          currentCustomer.serviceStartTime - currentCustomer.arrivalTime;
        totalWaitTime += currentCustomer.timeInQueue;

        // Count customers who waited
        if (currentCustomer.timeInQueue > 0) {
          customersWhoWaited++;
        }

        // Time in system = service end time - arrival time
        currentCustomer.timeInSystem =
          currentCustomer.serviceEndTime - currentCustomer.arrivalTime;
        totalTimeInSystem += currentCustomer.timeInSystem;

        resultsArray.push(currentCustomer);

        previousArrivalTime = currentCustomer.arrivalTime;
        previousServiceEndTime = currentCustomer.serviceEndTime;
      }

      setSimulationResults(resultsArray);

      // 4. Calculate Performance Measures
      let runTime = previousServiceEndTime;
      setPerformanceData({
        // avg waiting time = total waiting time / total customers
        avgWaitTime: (totalWaitTime / customersCount).toFixed(2),
        // avg service time = total service time / total customers
        avgServiceTime: (totalServiceTime / customersCount).toFixed(2),
        // probability of waiting = customers who waited / total customers
        probOfWaiting: (customersWhoWaited / customersCount).toFixed(2),
        // probability of server idle time = total idle time / total run time
        probOfIdleTime: runTime > 0 ? (totalIdleTime / runTime).toFixed(2) : 0,
        // average time between arrivals = total interarrival time / (total customers - 1)
        avgTimeBetweenArrivals:
          customersCount > 1
            ? (totalInterarrivalTime / (customersCount - 1)).toFixed(2)
            : 0,
        // average waiting time for customers who waited = total waiting time / customers who waited
        avgWaitTimeForWaiters:
          customersWhoWaited > 0
            ? (totalWaitTime / customersWhoWaited).toFixed(2)
            : 0,
        // average time spent in the system = total time in system / total customers
        avgTimeInSystem: (totalTimeInSystem / customersCount).toFixed(2),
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
        <h1>Single Server Queue Simulation</h1>
      </div>

      {isSimulating ? (
        <div className="text-center my-5 py-5">
          {/* Loading spinner */}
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
              <Col md={6}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Interarrival Time</Card.Header>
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
                          Equal Probabilities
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
                          Different Probabilities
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

              {/* Service Settings */}
              <Col md={6}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Service Time</Card.Header>
                  <Card.Body>
                    <Row className="mb-3">
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Min"
                          required
                          value={serviceMin}
                          onChange={(e) => setServiceMin(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Max"
                          required
                          value={serviceMax}
                          onChange={(e) => setServiceMax(e.target.value)}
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
                            serviceDist === "equal"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setServiceDist("equal")}
                        >
                          Equal Probabilities
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            serviceDist === "different"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setServiceDist("different")}
                        >
                          Different Probabilities
                        </Button>
                      </ButtonGroup>
                      {serviceDist === "equal" ? (
                        <Form.Text className="text-success d-block mt-2">
                          All possible values will have the same probability.
                        </Form.Text>
                      ) : (
                        <div className="mt-3 p-3 border rounded bg-light">
                          {renderDynamicInputs(
                            serviceMin,
                            serviceMax,
                            serviceProbs,
                            setServiceProbs,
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
            <Col md={6}>
              <ProbabilityTable
                title="Interarrival Time Distribution"
                valueLabel="Value (Minutes)"
                data={interTable}
                decimals={3}
              />
            </Col>
            <Col md={6}>
              <ProbabilityTable
                title="Service Time Distribution"
                valueLabel="Value (Minutes)"
                data={servTable}
                decimals={3}
              />
            </Col>
          </Row>

          <SimulationTable data={simulationResults} />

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