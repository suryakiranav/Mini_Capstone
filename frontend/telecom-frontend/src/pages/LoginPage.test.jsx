import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, beforeEach, test, expect, vi } from "vitest";
import { BrowserRouter } from "react-router-dom";
import LoginPage from "./LoginPage";
import * as authApi from "../api/authApi";

// -----------------------
// Mock modules
// -----------------------
vi.mock("../api/authApi");
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

// -----------------------
// Mock AuthContext
// -----------------------
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    login: vi.fn(),
    logout: vi.fn(),
    user: null,
  }),
}));

// -----------------------
// Tests
// -----------------------
describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders email and password fields", () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    expect(screen.getByPlaceholderText(/operator@telecom.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/••••••••/i)).toBeInTheDocument();
  });

  test("shows error message when API returns error", async () => {
    authApi.default.login = vi.fn().mockRejectedValue(
      new Error("Invalid credentials")
    );

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    const emailInput = screen.getByPlaceholderText(/operator@telecom.com/i);
    const passwordInput = screen.getByPlaceholderText(/••••••••/i);
    const button = screen.getByRole("button", { name: /authenticate/i });

    await userEvent.type(emailInput, "admin@telecom.com");
    await userEvent.type(passwordInput, "wrongpassword");
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument();
    });
  });

  test("types into email and password fields", async () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );
    const emailInput = screen.getByPlaceholderText(/operator@telecom.com/i);
    const passwordInput = screen.getByPlaceholderText(/••••••••/i);

    await userEvent.type(emailInput, "admin@telecom.com");
    await userEvent.type(passwordInput, "password123");

    expect(emailInput).toHaveValue("admin@telecom.com");
    expect(passwordInput).toHaveValue("password123");
  });
});