import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, beforeEach, afterEach, test, expect } from "vitest";
import AdminTickets from "./AdminTickets";
import * as ticketApi from "../api/ticketApi";
import * as adminApi from "../api/adminApi";

// -----------------------
// Mock API modules
// -----------------------
vi.mock("../api/ticketApi");
vi.mock("../api/adminApi");

// -----------------------
// Mock components that use context
// -----------------------
vi.mock("../components/ui/Spinner", () => ({
  default: () => <div>Loading</div>
}));

vi.mock("../components/ui/PageHeader", () => ({
  default: ({ title, subtitle }) => <div>{title} - {subtitle}</div>
}));

vi.mock("../components/ui/TicketTable", () => ({
  default: ({ tickets, actions }) => (
    <table>
      <tbody>
        {tickets.map((t) => (
          <tr key={t.id}>
            <td>{t.title}</td>
            <td>{t.status}</td>
            <td>{actions(t)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}));

vi.mock("../components/ui/Modal", () => ({
  default: () => <div />
}));

vi.mock("../components/ui/FormField", () => ({
  Select: () => <select />,
  Btn: ({ children, onClick }) => <button onClick={onClick}>{children}</button>
}));

vi.mock("../components/ui/Toast", () => ({
  useToast: () => vi.fn()
}));

// -----------------------
// Tests
// -----------------------
describe("AdminTickets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ticketApi.default = { getAll: vi.fn() };
    adminApi.default = { getEngineers: vi.fn() };
  });

  test("renders ticket rows from API", async () => {
    ticketApi.default.getAll.mockResolvedValue([
      { id: 1, title: "Ticket 1", status: "open" },
      { id: 2, title: "Ticket 2", status: "resolved" },
    ]);
    adminApi.default.getEngineers.mockResolvedValue([]);

    render(<AdminTickets />);

    await waitFor(() => {
      expect(screen.getByText(/Ticket 1/i)).toBeInTheDocument();
      expect(screen.getByText(/Ticket 2/i)).toBeInTheDocument();
    });
  });

  test("shows empty state when no tickets", async () => {
    ticketApi.default.getAll.mockResolvedValue([]);
    adminApi.default.getEngineers.mockResolvedValue([]);

    render(<AdminTickets />);

    await waitFor(() => {
      expect(screen.getByText(/0 total tickets/i)).toBeInTheDocument();
    });
  });

  test("filters tickets by status when clicking buttons", async () => {
    ticketApi.default.getAll.mockResolvedValue([
      { id: 1, title: "Ticket 1", status: "open" },
      { id: 2, title: "Ticket 2", status: "resolved" },
    ]);
    adminApi.default.getEngineers.mockResolvedValue([]);

    render(<AdminTickets />);

    await waitFor(() => {
      expect(screen.getByText(/Ticket 1/i)).toBeInTheDocument();
    });

    const resolvedButton = screen.getByRole("button", { name: /resolved/i });
    await userEvent.click(resolvedButton);

    await waitFor(() => {
      expect(screen.queryByText(/Ticket 1/i)).not.toBeInTheDocument();
      expect(screen.getByText(/Ticket 2/i)).toBeInTheDocument();
    });
  });
});