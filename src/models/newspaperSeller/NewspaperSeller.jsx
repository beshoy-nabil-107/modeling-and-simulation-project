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
import DemandProbabilityTable from "./DemandProbabilityTable";
import SimulationTable from "./SimulationTable";
import PerformanceMeasures from "./PerformanceMeasures";

const NEWSDAY_TYPES = ["Good", "Fair", "Poor"];

export default function NewspaperSeller() {
  // Inputs States
  const [numDays, setNumDays] = useState("");
  const [purchaseQty, setPurchaseQty] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [salvageValue, setSalvageValue] = useState("");
  const [lostProfit, setLostProfit] = useState("");

  const [newsdayDist, setNewsdayDist] = useState("equal");
  const [newsdayProbs, setNewsdayProbs] = useState({});

  const [demandMin, setDemandMin] = useState("");
  const [demandMax, setDemandMax] = useState("");

  const [goodDist, setGoodDist] = useState("equal");
  const [goodProbs, setGoodProbs] = useState({});

  const [fairDist, setFairDist] = useState("equal");
  const [fairProbs, setFairProbs] = useState({});

  const [poorDist, setPoorDist] = useState("equal");
  const [poorProbs, setPoorProbs] = useState({});

  // Outputs States
  const [errorMessage, setErrorMessage] = useState("");
  const [newsdayTable, setNewsdayTable] = useState([]);
  const [goodDemandTable, setGoodDemandTable] = useState([]);
  const [fairDemandTable, setFairDemandTable] = useState([]);
  const [poorDemandTable, setPoorDemandTable] = useState([]);
  const [simulationResults, setSimulationResults] = useState([]);
  const [performanceData, setPerformanceData] = useState(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSuccess, setSimulationSuccess] = useState(false);

  // Render Dynamic Inputs for "Different" Newsday Type Probabilities
  const renderNewsdayInputs = () => {
    return NEWSDAY_TYPES.map((type) => (
      <Form.Group key={type} as={Row} className="mb-2 align-items-center">
        <Form.Label column sm={4}>
          {type}:
        </Form.Label>
        <Col sm={8}>
          <Form.Control
            type="number"
            step="0.001"
            min="0"
            placeholder={`Probability for ${type}`}
            value={newsdayProbs[type] || ""}
            onChange={(e) =>
              // Update the specific probability for newsday type in the state
              setNewsdayProbs({ ...newsdayProbs, [type]: e.target.value })
            }
          />
        </Col>
      </Form.Group>
    ));
  };

  // Render Dynamic Inputs for "Different" Demand Probabilities (in bundles of 10)
  const renderDynamicInputs = (min, max, probsState, setProbsState) => {
    let inputs = [];
    let start = Number(min);
    let end = Number(max);

    if (
      start > end ||
      min === "" ||
      max === "" ||
      start % 10 !== 0 ||
      end % 10 !== 0
    ) {
      return null;
    }

    for (let i = start; i <= end; i += 10) {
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
      let daysCount = Number(numDays);
      let qty = Number(purchaseQty);
      let pPrice = Number(purchasePrice);
      let sPrice = Number(sellingPrice);
      let salvVal = Number(salvageValue);
      let lProfit = Number(lostProfit);

      let dMin = Number(demandMin);
      let dMax = Number(demandMax);

      // 1. Validations
      if (daysCount <= 0) {
        setErrorMessage("Please enter a valid number of simulation days.");
        setNumDays("");
        setIsSimulating(false);
        return;
      }

      if (qty <= 0 || qty % 10 !== 0) {
        setErrorMessage(
          "Daily purchase quantity must be a positive multiple of 10 (bundles of 10).",
        );
        setPurchaseQty("");
        setIsSimulating(false);
        return;
      }

      if (purchasePrice === "" || pPrice < 0) {
        setErrorMessage("Purchase price cannot be negative.");
        setPurchasePrice("");
        setIsSimulating(false);
        return;
      }

      if (sellingPrice === "" || sPrice < 0) {
        setErrorMessage("Selling price cannot be negative.");
        setSellingPrice("");
        setIsSimulating(false);
        return;
      }

      if (salvageValue === "" || salvVal < 0) {
        setErrorMessage("Salvage value cannot be negative.");
        setSalvageValue("");
        setIsSimulating(false);
        return;
      }

      if (lostProfit === "" || lProfit < 0) {
        setErrorMessage("Lost profit cannot be negative.");
        setLostProfit("");
        setIsSimulating(false);
        return;
      }

      if (
        demandMin === "" ||
        demandMax === "" ||
        dMin < 0 ||
        dMin > dMax ||
        dMin % 10 !== 0 ||
        dMax % 10 !== 0
      ) {
        setErrorMessage(
          "Demand minimum and maximum must be non-negative multiples of 10, with minimum <= maximum. Inputs cleared.",
        );
        setDemandMin("");
        setDemandMax("");
        setGoodProbs({});
        setFairProbs({});
        setPoorProbs({});
        setIsSimulating(false);
        return;
      }

      if (newsdayDist === "different") {
        let sumNewsday = 0;
        for (let i = 0; i < NEWSDAY_TYPES.length; i++) {
          let probVal = Number(newsdayProbs[NEWSDAY_TYPES[i]] || 0);
          if (probVal < 0) {
            setErrorMessage(
              "Newsday type probabilities cannot be negative. Inputs cleared.",
            );
            setNewsdayProbs({});
            setIsSimulating(false);
            return;
          }
          sumNewsday += probVal;
        }

        // Check if the sum of probabilities == 1
        if (Math.abs(sumNewsday - 1) > 0.001) {
          setErrorMessage(
            "Sum of Newsday Type probabilities must be exactly 1. Inputs cleared.",
          );
          setNewsdayProbs({});
          setIsSimulating(false);
          return;
        }
      }

      // Validate demand probabilities for Good, Fair, and Poor
      const validateDemandProbs = (dist, probs, setProbs, label) => {
        if (dist === "different") {
          let sum = 0;
          for (let i = dMin; i <= dMax; i += 10) {
            let probVal = Number(probs[i] || 0);
            if (probVal < 0) {
              setErrorMessage(
                `${label} demand probabilities cannot be negative. Inputs cleared.`,
              );
              setProbs({});
              setIsSimulating(false);
              return false;
            }
            sum += probVal;
          }

          // Check if the sum of probabilities == 1
          if (Math.abs(sum - 1) > 0.001) {
            setErrorMessage(
              `Sum of ${label} demand probabilities must be exactly 1. Inputs cleared.`,
            );
            setProbs({});
            setIsSimulating(false);
            return false;
          }
        }
        return true;
      };

      if (!validateDemandProbs(goodDist, goodProbs, setGoodProbs, "Good")) {
        return;
      }
      if (!validateDemandProbs(fairDist, fairProbs, setFairProbs, "Fair")) {
        return;
      }
      if (!validateDemandProbs(poorDist, poorProbs, setPoorProbs, "Poor")) {
        return;
      }

///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////
      // 2. Build Probability Distribution Tables
      let generatedNewsdayTable = [];
      let prevNewsdayCumulative = 0;
      let newsdayCount = NEWSDAY_TYPES.length;

      for (let i = 0; i < newsdayCount; i++) {
        let type = NEWSDAY_TYPES[i];
        let prob =
          newsdayDist === "equal"
            ? 1 / newsdayCount
            : Number(newsdayProbs[type] || 0);
        let cumulative = prevNewsdayCumulative + prob;

        // Calculate random digit ranges for newsday type
        let rMin = Math.round(prevNewsdayCumulative * 100) + 1;
        let rMax = Math.min(100, Math.round(cumulative * 100));

        generatedNewsdayTable.push({
          value: type,
          probability: prob,
          cumulative: cumulative,
          rMin: rMin, // raw integer for logic
          rMax: rMax,
          randomMin: formatRandomString(rMin), // string for UI Display
          randomMax: formatRandomString(rMax),
        });
        prevNewsdayCumulative = cumulative;
      }

      // Build demand probability table for a specific newsday type
      const buildDemandTable = (dist, probs) => {
        let table = [];
        let prevCumulative = 0;
        let demandCount = (dMax - dMin) / 10 + 1;

        for (let i = dMin; i <= dMax; i += 10) {
          let prob = dist === "equal" ? 1 / demandCount : Number(probs[i] || 0);
          let cumulative = prevCumulative + prob;

          // Calculate random digit ranges for newspaper demand
          let rMin = Math.round(prevCumulative * 100) + 1;
          let rMax = Math.min(100, Math.round(cumulative * 100));

          table.push({
            value: i,
            probability: prob,
            cumulative: cumulative,
            rMin: rMin, // raw integer for logic
            rMax: rMax,
            randomMin: formatRandomString(rMin), // string for UI Display
            randomMax: formatRandomString(rMax),
          });
          prevCumulative = cumulative;
        }
        return table;
      };

      let generatedGoodTable = buildDemandTable(goodDist, goodProbs);
      let generatedFairTable = buildDemandTable(fairDist, fairProbs);
      let generatedPoorTable = buildDemandTable(poorDist, poorProbs);

      setNewsdayTable(generatedNewsdayTable);
      setGoodDemandTable(generatedGoodTable);
      setFairDemandTable(generatedFairTable);
      setPoorDemandTable(generatedPoorTable);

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

      // 3. Run Simulation Loop
      let resultsArray = [];
      let dailyCost = qty * pPrice;

      let totalRevenue = 0;
      let totalCost = 0;
      let totalLostProfit = 0;
      let totalSalvage = 0;
      let totalProfit = 0;

      for (let day = 1; day <= daysCount; day++) {
        // Generate random digit for type of newsday
        let rawNewsdayRandom = Math.floor(Math.random() * 100) + 1;
        let newsdayRandomDigit = formatRandomString(rawNewsdayRandom);
        let newsdayType = getValueFromRandom(
          rawNewsdayRandom,
          generatedNewsdayTable,
        );

        // Select the matching demand distribution table
        let activeDemandTable = generatedGoodTable;
        if (newsdayType === "Fair") {
          activeDemandTable = generatedFairTable;
        } else if (newsdayType === "Poor") {
          activeDemandTable = generatedPoorTable;
        }

        // Generate random digit for daily demand
        let rawDemandRandom = Math.floor(Math.random() * 100) + 1;
        let demandRandomDigit = formatRandomString(rawDemandRandom);
        let demand = getValueFromRandom(rawDemandRandom, activeDemandTable);

        // Calculate daily revenue, lost profit, salvage value, and daily profit
        let papersSold = Math.min(demand, qty);
        let revenue = papersSold * sPrice;

        let excessDemand = Math.max(0, demand - qty);
        let dailyLostProfit = excessDemand * lProfit;

        let unsoldPapers = Math.max(0, qty - demand);
        let dailySalvage = unsoldPapers * salvVal;

        // profit = revenue - cost - lost profit + salvage
        let dailyProfit = revenue - dailyCost - dailyLostProfit + dailySalvage;

        totalRevenue += revenue;
        totalCost += dailyCost;
        totalLostProfit += dailyLostProfit;
        totalSalvage += dailySalvage;
        totalProfit += dailyProfit;

        resultsArray.push({
          day: day,
          newsdayRandomDigit: newsdayRandomDigit,
          newsdayType: newsdayType,
          demandRandomDigit: demandRandomDigit,
          demand: demand,
          revenue: revenue,
          lostProfit: dailyLostProfit,
          salvage: dailySalvage,
          dailyProfit: dailyProfit,
        });
      }

      setSimulationResults(resultsArray);

      // 4. Calculate Performance Measures
      setPerformanceData({
        totalDays: daysCount,
        totalRevenue: totalRevenue.toFixed(2),
        totalCost: totalCost.toFixed(2),
        totalLostProfit: totalLostProfit.toFixed(2),
        totalSalvage: totalSalvage.toFixed(2),
        totalProfit: totalProfit.toFixed(2),
        // avg daily profit = total profit / total days
        avgDailyProfit: (totalProfit / daysCount).toFixed(2),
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
        <h1>Newspaper Seller's Simulation</h1>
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
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Number of Simulation Days:</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        required
                        value={numDays}
                        onChange={(e) => setNumDays(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>
                        Daily Purchase Quantity (Bundles of 10):
                      </Form.Label>
                      <Form.Control
                        type="number"
                        min="10"
                        step="10"
                        required
                        value={purchaseQty}
                        onChange={(e) => setPurchaseQty(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Purchase Price ($):</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={purchasePrice}
                        onChange={(e) => setPurchasePrice(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Selling Price ($):</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={sellingPrice}
                        onChange={(e) => setSellingPrice(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Salvage Value ($):</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={salvageValue}
                        onChange={(e) => setSalvageValue(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Lost Profit per Paper ($):</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={lostProfit}
                        onChange={(e) => setLostProfit(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Newsday Type Distribution Settings */}
            <Card className="mb-4 shadow-sm">
              <Card.Header>
                Newsday Type Distribution (Good, Fair, Poor)
              </Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label className="d-block">
                    Distribution Setup:
                  </Form.Label>
                  <ButtonGroup className="mb-2 w-100">
                    <Button
                      className="fw-bold"
                      variant={
                        newsdayDist === "equal" ? "primary" : "outline-primary"
                      }
                      onClick={() => setNewsdayDist("equal")}
                    >
                      Equal Probabilities
                    </Button>
                    <Button
                      className="fw-bold"
                      variant={
                        newsdayDist === "different"
                          ? "primary"
                          : "outline-primary"
                      }
                      onClick={() => setNewsdayDist("different")}
                    >
                      Different Probabilities
                    </Button>
                  </ButtonGroup>
                  {newsdayDist === "equal" ? (
                    <Form.Text className="text-success d-block mt-2">
                      All newsday types will have the same probability.
                    </Form.Text>
                  ) : (
                    <div className="mt-3 p-3 border rounded bg-light">
                      {renderNewsdayInputs()}
                    </div>
                  )}
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Newspaper Demand Settings */}
            <Card className="mb-4 shadow-sm">
              <Card.Header>Newspaper Demand Range (Bundles of 10)</Card.Header>
              <Card.Body>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Control
                      type="number"
                      min="0"
                      step="10"
                      placeholder="Min Demand (40)"
                      required
                      value={demandMin}
                      onChange={(e) => setDemandMin(e.target.value)}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Control
                      type="number"
                      min="0"
                      step="10"
                      placeholder="Max Demand (100)"
                      required
                      value={demandMax}
                      onChange={(e) => setDemandMax(e.target.value)}
                    />
                  </Col>
                </Row>

                <Row>
                  {/* Good Day Demand */}
                  <Col md={4}>
                    <Card className="mb-3 shadow-sm">
                      <Card.Header>Good Day Demand</Card.Header>
                      <Card.Body>
                        <Form.Group className="mb-2">
                          <Form.Label className="d-block">
                            Distribution Setup:
                          </Form.Label>
                          <ButtonGroup className="mb-2 w-100">
                            <Button
                              size="sm"
                              className="fw-bold"
                              variant={
                                goodDist === "equal"
                                  ? "primary"
                                  : "outline-primary"
                              }
                              onClick={() => setGoodDist("equal")}
                            >
                              Equal
                            </Button>
                            <Button
                              size="sm"
                              className="fw-bold"
                              variant={
                                goodDist === "different"
                                  ? "primary"
                                  : "outline-primary"
                              }
                              onClick={() => setGoodDist("different")}
                            >
                              Different
                            </Button>
                          </ButtonGroup>
                          {goodDist === "equal" ? (
                            <Form.Text className="text-success d-block mt-2">
                              All possible values will have the same
                              probability.
                            </Form.Text>
                          ) : (
                            <div className="mt-3 p-3 border rounded bg-light">
                              {renderDynamicInputs(
                                demandMin,
                                demandMax,
                                goodProbs,
                                setGoodProbs,
                              )}
                            </div>
                          )}
                        </Form.Group>
                      </Card.Body>
                    </Card>
                  </Col>

                  {/* Fair Day Demand */}
                  <Col md={4}>
                    <Card className="mb-3 shadow-sm">
                      <Card.Header>Fair Day Demand</Card.Header>
                      <Card.Body>
                        <Form.Group className="mb-2">
                          <Form.Label className="d-block">
                            Distribution Setup:
                          </Form.Label>
                          <ButtonGroup className="mb-2 w-100">
                            <Button
                              size="sm"
                              className="fw-bold"
                              variant={
                                fairDist === "equal"
                                  ? "primary"
                                  : "outline-primary"
                              }
                              onClick={() => setFairDist("equal")}
                            >
                              Equal
                            </Button>
                            <Button
                              size="sm"
                              className="fw-bold"
                              variant={
                                fairDist === "different"
                                  ? "primary"
                                  : "outline-primary"
                              }
                              onClick={() => setFairDist("different")}
                            >
                              Different
                            </Button>
                          </ButtonGroup>
                          {fairDist === "equal" ? (
                            <Form.Text className="text-success d-block mt-2">
                              All possible values will have the same
                              probability.
                            </Form.Text>
                          ) : (
                            <div className="mt-3 p-3 border rounded bg-light">
                              {renderDynamicInputs(
                                demandMin,
                                demandMax,
                                fairProbs,
                                setFairProbs,
                              )}
                            </div>
                          )}
                        </Form.Group>
                      </Card.Body>
                    </Card>
                  </Col>

                  {/* Poor Day Demand */}
                  <Col md={4}>
                    <Card className="mb-3 shadow-sm">
                      <Card.Header>Poor Day Demand</Card.Header>
                      <Card.Body>
                        <Form.Group className="mb-2">
                          <Form.Label className="d-block">
                            Distribution Setup:
                          </Form.Label>
                          <ButtonGroup className="mb-2 w-100">
                            <Button
                              size="sm"
                              className="fw-bold"
                              variant={
                                poorDist === "equal"
                                  ? "primary"
                                  : "outline-primary"
                              }
                              onClick={() => setPoorDist("equal")}
                            >
                              Equal
                            </Button>
                            <Button
                              size="sm"
                              className="fw-bold"
                              variant={
                                poorDist === "different"
                                  ? "primary"
                                  : "outline-primary"
                              }
                              onClick={() => setPoorDist("different")}
                            >
                              Different
                            </Button>
                          </ButtonGroup>
                          {poorDist === "equal" ? (
                            <Form.Text className="text-success d-block mt-2">
                              All possible values will have the same
                              probability.
                            </Form.Text>
                          ) : (
                            <div className="mt-3 p-3 border rounded bg-light">
                              {renderDynamicInputs(
                                demandMin,
                                demandMax,
                                poorProbs,
                                setPoorProbs,
                              )}
                            </div>
                          )}
                        </Form.Group>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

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
          <Row className="justify-content-center">
            <Col md={8}>
              <ProbabilityTable
                title="Newsday Type Probability Distribution"
                valueLabel="Type of Newsday"
                data={newsdayTable}
              />
            </Col>
          </Row>

          <DemandProbabilityTable
            goodData={goodDemandTable}
            fairData={fairDemandTable}
            poorData={poorDemandTable}
          />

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