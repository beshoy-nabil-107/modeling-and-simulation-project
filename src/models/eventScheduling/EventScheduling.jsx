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
import DepartureTimeTable from "./DepartureTimeTable";
import SimulationTable from "./SimulationTable";
import PerformanceMeasures from "./PerformanceMeasures";

export default function EventScheduling() {
  // Inputs States
  const [numCustomers, setNumCustomers] = useState("");
  const [stoppingTime, setStoppingTime] = useState("");
  const [requiredTime, setRequiredTime] = useState("");
  const [timeCondition, setTimeCondition] = useState(">=");

  const [iatMin, setIatMin] = useState("");
  const [iatMax, setIatMax] = useState("");
  const [iatDist, setIatDist] = useState("equal");
  const [iatProbs, setIatProbs] = useState({});

  const [stMin, setStMin] = useState("");
  const [stMax, setStMax] = useState("");
  const [stDist, setStDist] = useState("equal");
  const [stProbs, setStProbs] = useState({});

  // Outputs States
  const [errorMessage, setErrorMessage] = useState("");
  const [iatTable, setIatTable] = useState([]);
  const [stTable, setStTable] = useState([]);
  const [departureTable, setDepartureTable] = useState([]);
  const [simulationResults, setSimulationResults] = useState([]);
  const [performanceData, setPerformanceData] = useState(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSuccess, setSimulationSuccess] = useState(false);

  // Render Dynamic Inputs for "Different" Probabilities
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
              min="0"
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

  // Format random digit to 2-digit string
  const formatRandomString = (num) => {
    if (num === 100) return "00";

    return String(num).padStart(2, "0");
  };

///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
  const handleSimulate = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSimulationSuccess(false);
    setIsSimulating(true);

    setTimeout(() => {
      let customersCount = Number(numCustomers);
      let hasStoppingTime = stoppingTime !== "";
      let te = hasStoppingTime ? Number(stoppingTime) : null;
      let reqTime = Number(requiredTime);

      let iMin = Number(iatMin);
      let iMax = Number(iatMax);
      let sMin = Number(stMin);
      let sMax = Number(stMax);

      // 1. Validations
      if (customersCount <= 0) {
        setErrorMessage("Please enter a valid number of customers.");
        setNumCustomers("");
        setIsSimulating(false);
        return;
      }

      if (hasStoppingTime && te <= 0) {
        setErrorMessage("Stopping time (TE) must be greater than 0.");
        setStoppingTime("");
        setIsSimulating(false);
        return;
      }

      if (requiredTime === "" || reqTime < 0) {
        setErrorMessage("Required time in system cannot be negative.");
        setRequiredTime("");
        setIsSimulating(false);
        return;
      }

      if (iatMin === "" || iatMax === "" || iMin < 0 || iMin > iMax) {
        setErrorMessage(
          "Interarrival time minimum cannot be negative or greater than maximum. Inputs cleared.",
        );
        setIatMin("");
        setIatMax("");
        setIatProbs({});
        setIsSimulating(false);
        return;
      }

      if (stMin === "" || stMax === "" || sMin < 0 || sMin > sMax) {
        setErrorMessage(
          "Service time minimum cannot be negative or greater than maximum. Inputs cleared.",
        );
        setStMin("");
        setStMax("");
        setStProbs({});
        setIsSimulating(false);
        return;
      }

      if (iatDist === "different") {
        let sumIat = 0;
        for (let i = iMin; i <= iMax; i++) {
          let probVal = Number(iatProbs[i] || 0);
          if (probVal < 0) {
            setErrorMessage(
              "Interarrival time probabilities cannot be negative. Inputs cleared.",
            );
            setIatMin("");
            setIatMax("");
            setIatProbs({});
            setIsSimulating(false);
            return;
          }
          sumIat += probVal;
        }

        // Check if the sum of probabilities == 1
        if (Math.abs(sumIat - 1) > 0.001) {
          setErrorMessage(
            "Sum of Interarrival Time probabilities must be exactly 1. Inputs cleared.",
          );
          setIatMin("");
          setIatMax("");
          setIatProbs({});
          setIsSimulating(false);
          return;
        }
      }

      if (stDist === "different") {
        let sumSt = 0;
        for (let i = sMin; i <= sMax; i++) {
          let probVal = Number(stProbs[i] || 0);
          if (probVal < 0) {
            setErrorMessage(
              "Service time probabilities cannot be negative. Inputs cleared.",
            );
            setStMin("");
            setStMax("");
            setStProbs({});
            setIsSimulating(false);
            return;
          }
          sumSt += probVal;
        }

        // Check if the sum of probabilities == 1
        if (Math.abs(sumSt - 1) > 0.001) {
          setErrorMessage(
            "Sum of Service Time probabilities must be exactly 1. Inputs cleared.",
          );
          setStMin("");
          setStMax("");
          setStProbs({});
          setIsSimulating(false);
          return;
        }
      }

///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
      // 2. Build Probability Distribution Tables
      let generatedIatTable = [];
      let prevIatCumulative = 0;
      let iatCount = iMax - iMin + 1;

      for (let i = iMin; i <= iMax; i++) {
        let prob =
          iatDist === "equal" ? 1 / iatCount : Number(iatProbs[i] || 0);
        let cumulative = prevIatCumulative + prob;

        // Calculate random digit ranges for interarrival time
        let rMin = Math.round(prevIatCumulative * 100) + 1;
        let rMax = Math.min(100, Math.round(cumulative * 100));

        generatedIatTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin, // raw integer for logic
          rMax: rMax,
          randomMin: formatRandomString(rMin), // string for UI Display
          randomMax: formatRandomString(rMax),
        });
        prevIatCumulative = cumulative;
      }

      let generatedStTable = [];
      let prevStCumulative = 0;
      let stCount = sMax - sMin + 1;

      for (let i = sMin; i <= sMax; i++) {
        let prob = stDist === "equal" ? 1 / stCount : Number(stProbs[i] || 0);
        let cumulative = prevStCumulative + prob;

        // Calculate random digit ranges for service time
        let rMin = Math.round(prevStCumulative * 100) + 1;
        let rMax = Math.min(100, Math.round(cumulative * 100));

        generatedStTable.push({
          value: i,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin, // raw integer for logic
          rMax: rMax,
          randomMin: formatRandomString(rMin), // string for UI Display
          randomMax: formatRandomString(rMax),
        });
        prevStCumulative = cumulative;
      }

      setIatTable(generatedIatTable);
      setStTable(generatedStTable);

///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////

      // Find value from random digit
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

      // Helper to sort Future Event List by event time
      const sortFel = (list) => {
        const typeOrder = { D: 0, A: 1, E: 2 };
        list.sort((a, b) => {
          if (a.time !== b.time) return a.time - b.time;
          return typeOrder[a.type] - typeOrder[b.type];
        });
      };

      // Helper to format Checkout Line for UI display
      const formatCheckoutLine = (line) => {
        if (line.length === 0) return "-";
        return line.map((c) => `(c${c.id},${c.at})`).join("-");
      };

      // Helper to format Future Event List for UI display
      const formatFel = (list) => {
        if (list.length === 0) return "-";
        return list
          .map((ev) =>
            ev.type === "E"
              ? `(E,${ev.time})`
              : `(${ev.type}${ev.customer},${ev.time})`,
          )
          .join(", ");
      };

      // 3. Run Simulation Loop
      // Step 1: Compute Arrival and Departure Times for all customers
      let customers = [];
      let prevAt = 0;
      let prevDt = 0;

      for (let i = 1; i <= customersCount; i++) {
        let iatRandomDigit = "-";
        let iat = "-";
        let at = 0;
        let sst = 0;

        if (i > 1) {
          let rawIatRandom = Math.floor(Math.random() * 100) + 1;
          iatRandomDigit = formatRandomString(rawIatRandom);
          iat = getValueFromRandom(rawIatRandom, generatedIatTable);
          at = prevAt + iat;
          sst = Math.max(prevDt, at);
        }

        let rawStRandom = Math.floor(Math.random() * 100) + 1;
        let stRandomDigit = formatRandomString(rawStRandom);
        let st = getValueFromRandom(rawStRandom, generatedStTable);
        let dt = sst + st;

        customers.push({
          no: i,
          iatRandomDigit: iatRandomDigit,
          iat: iat,
          at: at,
          sst: sst,
          stRandomDigit: stRandomDigit,
          st: st,
          dt: dt,
        });

        prevAt = at;
        prevDt = dt;
      }

      setDepartureTable(customers);

      // Step 2: Event-Scheduling / Time-Advance Algorithm
      let resultsArray = [];
      let clock = 0;
      let lq = 0;
      let ls = 1;
      let checkoutLine = [{ id: 1, at: customers[0].at }];
      let fel = [];

      // Cumulative Statistics
      let s = 0; // Total time spent by customers
      let nd = 0; // Number of customers who departed
      let f = 0; // Number of customers who spent required time
      let b = 0; // Total server busy time
      let mq = 0; // Maximum queue length

      // Initialization Step at Clock = 0
      fel.push({ type: "D", customer: 1, time: customers[0].dt });
      if (customersCount > 1) {
        fel.push({ type: "A", customer: 2, time: customers[1].at });
      }
      if (hasStoppingTime) {
        fel.push({ type: "E", customer: null, time: te });
      }
      sortFel(fel);

      resultsArray.push({
        clock: clock,
        event: "A1",
        lq: lq,
        ls: ls,
        checkoutLine: formatCheckoutLine(checkoutLine),
        fel: formatFel(fel),
        s: s,
        n: nd,
        f: f,
        b: b,
        mq: mq,
      });

      let prevClock = 0;
      let prevLs = ls;

      // Process events in chronological order until no customer events remain or stopping time is reached
      while (fel.some((ev) => ev.type !== "E")) {
        let nextTime = fel[0].time;
        clock = nextTime;

        // Update total server busy time if server was busy during [prevClock, clock]
        if (prevLs === 1) {
          b += clock - prevClock;
        }

        // Extract all events scheduled at current clock
        let currentEvents = fel.filter((ev) => ev.time === clock);
        fel = fel.filter((ev) => ev.time !== clock);

        let hasStoppingEvent = currentEvents.some((ev) => ev.type === "E");
        let departures = currentEvents.filter((ev) => ev.type === "D");
        let arrivals = currentEvents.filter((ev) => ev.type === "A");

        // Stop immediately if only the stopping event occurs at this clock
        if (
          hasStoppingEvent &&
          departures.length === 0 &&
          arrivals.length === 0
        ) {
          resultsArray.push({
            clock: clock,
            event: "E",
            lq: lq,
            ls: ls,
            checkoutLine: formatCheckoutLine(checkoutLine),
            fel: "-",
            s: s,
            n: nd,
            f: f,
            b: b,
            mq: mq,
          });
          break;
        }

        // Handle Departure Events first (in case Arrival and Departure occur at the same clock)
        for (let i = 0; i < departures.length; i++) {
          let departingCustomer = checkoutLine.shift();

          if (departingCustomer) {
            let timeInSystem = clock - departingCustomer.at;
            s += timeInSystem;
            nd++;

            // Check required time condition for F
            if (
              (timeCondition === ">=" && timeInSystem >= reqTime) ||
              (timeCondition === ">" && timeInSystem > reqTime)
            ) {
              f++;
            }
          }

          if (lq > 0) {
            lq--;
            let nextInService = checkoutLine[0];
            if (nextInService) {
              fel.push({
                type: "D",
                customer: nextInService.id,
                time: customers[nextInService.id - 1].dt,
              });
            }
          } else {
            ls = 0;
          }
        }

        // Handle Arrival Events
        for (let i = 0; i < arrivals.length; i++) {
          let arrEvent = arrivals[i];
          checkoutLine.push({ id: arrEvent.customer, at: clock });

          if (ls === 1) {
            lq++;
          } else {
            ls = 1;
            fel.push({
              type: "D",
              customer: arrEvent.customer,
              time: customers[arrEvent.customer - 1].dt,
            });
          }

          // Schedule next customer arrival if more customers exist
          if (arrEvent.customer < customersCount) {
            let nextCustomer = customers[arrEvent.customer];
            fel.push({
              type: "A",
              customer: nextCustomer.no,
              time: nextCustomer.at,
            });
          }
        }

        // Update Maximum Queue Length
        mq = Math.max(lq, mq);
        sortFel(fel);

        // Build event label (e.g., A5/D3 if simultaneous)
        let eventLabels = [
          ...arrivals.map((ev) => `A${ev.customer}`),
          ...departures.map((ev) => `D${ev.customer}`),
        ];
        if (hasStoppingEvent) {
          eventLabels.push("E");
        }

        resultsArray.push({
          clock: clock,
          event: eventLabels.join("/"),
          lq: lq,
          ls: ls,
          checkoutLine: formatCheckoutLine(checkoutLine),
          fel: hasStoppingEvent ? "-" : formatFel(fel),
          s: s,
          n: nd,
          f: f,
          b: b,
          mq: mq,
        });

        prevClock = clock;
        prevLs = ls;

        if (hasStoppingEvent) {
          break;
        }
      }

      setSimulationResults(resultsArray);

      // 4. Calculate Performance Measures
      let totalTime = hasStoppingTime ? te : clock;
      let serverUtilization = totalTime > 0 ? b / totalTime : 0;
      let avgResponseTime = nd > 0 ? s / nd : 0;
      let observedProportion = nd > 0 ? f / nd : 0;

      setPerformanceData({
        totalTime: totalTime,
        busyTime: b,
        // server utilization = total server busy time (B) / total time (TE)
        serverUtilization: serverUtilization.toFixed(2),
        serverUtilizationPercent: (serverUtilization * 100).toFixed(2),
        maxQueueLength: mq,
        totalTimeInSystem: s,
        departedCustomers: nd,
        // average response time = S / ND
        avgResponseTime: avgResponseTime.toFixed(2),
        requiredTime: reqTime,
        timeCondition: timeCondition,
        customersMeetingCondition: f,
        // observed proportion = F / ND
        observedProportion: observedProportion.toFixed(2),
        observedProportionPercent: (observedProportion * 100).toFixed(2),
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
        <h1>Event Scheduling Simulation</h1>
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
                <Row className="mb-3">
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Number of Customers:</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        required
                        value={numCustomers}
                        onChange={(e) => setNumCustomers(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Stopping Time (TE) - Optional:</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        placeholder="e.g. 60 (leave empty if none)"
                        value={stoppingTime}
                        onChange={(e) => setStoppingTime(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Required Time in System (mins):</Form.Label>
                      <Form.Control
                        type="number"
                        min="0"
                        required
                        placeholder="e.g. 5"
                        value={requiredTime}
                        onChange={(e) => setRequiredTime(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-block">
                        Condition for F (Time in System):
                      </Form.Label>
                      <ButtonGroup className="w-100">
                        <Button
                          className="fw-bold"
                          variant={
                            timeCondition === ">="
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setTimeCondition(">=")}
                        >
                          Greater Than or Equal (&gt;=)
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            timeCondition === ">"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setTimeCondition(">")}
                        >
                          Strictly Greater Than (&gt;)
                        </Button>
                      </ButtonGroup>
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Row>
              {/* Interarrival Time Settings */}
              <Col md={6}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Interarrival Time (IAT)</Card.Header>
                  <Card.Body>
                    <Row className="mb-3">
                      <Col>
                        <Form.Control
                          type="number"
                          min="0"
                          placeholder="Min"
                          required
                          value={iatMin}
                          onChange={(e) => setIatMin(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          min="0"
                          placeholder="Max"
                          required
                          value={iatMax}
                          onChange={(e) => setIatMax(e.target.value)}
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
                            iatDist === "equal" ? "primary" : "outline-primary"
                          }
                          onClick={() => setIatDist("equal")}
                        >
                          Equal Probabilities
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            iatDist === "different"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setIatDist("different")}
                        >
                          Different Probabilities
                        </Button>
                      </ButtonGroup>
                      {iatDist === "equal" ? (
                        <Form.Text className="text-success d-block mt-2">
                          All possible values will have the same probability.
                        </Form.Text>
                      ) : (
                        <div className="mt-3 p-3 border rounded bg-light">
                          {renderDynamicInputs(
                            iatMin,
                            iatMax,
                            iatProbs,
                            setIatProbs,
                          )}
                        </div>
                      )}
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Col>

              {/* Service Time Settings */}
              <Col md={6}>
                <Card className="mb-4 shadow-sm">
                  <Card.Header>Service Time (ST)</Card.Header>
                  <Card.Body>
                    <Row className="mb-3">
                      <Col>
                        <Form.Control
                          type="number"
                          min="0"
                          placeholder="Min"
                          required
                          value={stMin}
                          onChange={(e) => setStMin(e.target.value)}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          min="0"
                          placeholder="Max"
                          required
                          value={stMax}
                          onChange={(e) => setStMax(e.target.value)}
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
                            stDist === "equal" ? "primary" : "outline-primary"
                          }
                          onClick={() => setStDist("equal")}
                        >
                          Equal Probabilities
                        </Button>
                        <Button
                          className="fw-bold"
                          variant={
                            stDist === "different"
                              ? "primary"
                              : "outline-primary"
                          }
                          onClick={() => setStDist("different")}
                        >
                          Different Probabilities
                        </Button>
                      </ButtonGroup>
                      {stDist === "equal" ? (
                        <Form.Text className="text-success d-block mt-2">
                          All possible values will have the same probability.
                        </Form.Text>
                      ) : (
                        <div className="mt-3 p-3 border rounded bg-light">
                          {renderDynamicInputs(
                            stMin,
                            stMax,
                            stProbs,
                            setStProbs,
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
                title="Interarrival Time Probability Distribution"
                valueLabel="Interarrival Time (IAT)"
                data={iatTable}
              />
            </Col>
            <Col md={6}>
              <ProbabilityTable
                title="Service Time Probability Distribution"
                valueLabel="Service Time (ST)"
                data={stTable}
              />
            </Col>
          </Row>

          <DepartureTimeTable data={departureTable} />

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