import { useState } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import SingleServer from "./models/singleServer/SingleServer";
import MultiServer from "./models/multiServer/MultiServer";
import Inventory from "./models/inventory/Inventory";
import NewspaperSeller from "./models/newspaperSeller/NewspaperSeller";
import EventScheduling from "./models/eventScheduling/EventScheduling";

const MODELS = [
  {
    id: "single-server",
    navLabel: "Single-Server",
    title: "Single-Server Simulation",
  },
  {
    id: "multi-server",
    navLabel: "Multi-Server",
    title: "Multi-Server Simulation",
  },
  {
    id: "inventory",
    navLabel: "Inventory",
    title: "Inventory Simulation",
  },
  {
    id: "newspaper-seller",
    navLabel: "Newspaper Seller",
    title: "Newspaper Seller's Problem",
  },
  {
    id: "event-scheduling",
    navLabel: "Event Scheduling",
    title: "Event Scheduling Simulation",
  },
];

export default function App() {
  const [activeModel, setActiveModel] = useState("single-server");

  const currentModel = MODELS.find((model) => model.id === activeModel);

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Dynamic Navigation Bar */}
      <Navbar
        bg="dark"
        variant="dark"
        expand="lg"
        sticky="top"
        className="shadow-sm"
      >
        <Container>
          <Navbar.Brand className="fw-bold">{currentModel.title}</Navbar.Brand>
          <Navbar.Toggle aria-controls="simulation-navbar" />
          <Navbar.Collapse id="simulation-navbar">
            <Nav className="ms-auto">
              {MODELS.map((model) => (
                <Nav.Link
                  key={model.id}
                  active={activeModel === model.id}
                  onClick={() => setActiveModel(model.id)}
                  className={
                    activeModel === model.id ? "fw-bold text-white" : ""
                  }
                >
                  {model.navLabel}
                </Nav.Link>
              ))}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Active Simulation Model Content */}
      <main className="flex-grow-1">
        {activeModel === "single-server" && <SingleServer />}
        {activeModel === "multi-server" && <MultiServer />}
        {activeModel === "inventory" && <Inventory />}
        {activeModel === "newspaper-seller" && <NewspaperSeller />}
        {activeModel === "event-scheduling" && <EventScheduling />}
      </main>

      {/* Unified Project Footer */}
      <footer className="bg-light border-top py-3 mt-auto">
        <Container className="text-center text-muted small">
          <div className="fw-bold text-dark mb-1">
            Modeling and Simulation Project — Future University in Egypt
          </div>
          <div>Instructor: TA/Salma Essam Eldin</div>
          <div className="mt-1">
            Developed by: Beshoy Nabil (20240383)
          </div>
        </Container>
      </footer>
    </div>
  );
}