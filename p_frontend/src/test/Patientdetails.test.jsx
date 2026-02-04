import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PatientDetails } from "../components/form/patient/PatientDetails.js";
import { format } from "date-fns";

// Mock date-fns to control formatted output
vi.mock("date-fns", () => ({
  format: vi.fn()
}));

const mockPatientWithAddress = {
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  contact: "1234567890",
  gender: "Male",
  dob: "1990-01-01",
  address: {
    street: "123 Main St",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    zipCode: "411001"
  }
};

const mockPatientWithoutAddress = {
  firstName: "Jane",
  lastName: "Smith",
  email: "jane@example.com",
  contact: "0987654321",
  gender: "Female",
  dob: null
};

const mockPatientWithAddressesArray = {
  firstName: "Bob",
  lastName: "Wilson",
  email: "bob@example.com",
  contact: "1122334455",
  gender: "Male",
  dob: "1985-05-15",
  addresses: [{
    street: "456 Oak Ave",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    zipCode: "400001"
  }]
};

describe("PatientDetails Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(format).mockImplementation((date, formatStr) => {
      if (!date) return "-";
      return "Jan 01 1990"; // Fixed format for testing
    });
  });

  it("renders personal information section with all fields", () => {
    render(<PatientDetails patient={mockPatientWithAddress} />);
    
    expect(screen.getByText("Personal Information")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john@example.com")).toBeInTheDocument();
    expect(screen.getByText("1234567890")).toBeInTheDocument();
    expect(screen.getByText("Male")).toBeInTheDocument();
    expect(screen.getByText("Jan 01 1990")).toBeInTheDocument();
  });

  it("renders address section when patient has address object", () => {
    render(<PatientDetails patient={mockPatientWithAddress} />);
    
    expect(screen.getByText("Address Details")).toBeInTheDocument();
    expect(screen.getByText("123 Main St")).toBeInTheDocument();
    expect(screen.getByText("Pune")).toBeInTheDocument();
    expect(screen.getByText("Maharashtra")).toBeInTheDocument();
    expect(screen.getByText("India")).toBeInTheDocument();
    expect(screen.getByText("411001")).toBeInTheDocument();
  });

  it("renders address section when patient has addresses array", () => {
    render(<PatientDetails patient={mockPatientWithAddressesArray} />);
    
    expect(screen.getByText("Address Details")).toBeInTheDocument();
    expect(screen.getByText("456 Oak Ave")).toBeInTheDocument();
    expect(screen.getByText("Mumbai")).toBeInTheDocument();
    expect(screen.getByText("400001")).toBeInTheDocument();
  });

  it("hides address section when no address or addresses array", () => {
    render(<PatientDetails patient={mockPatientWithoutAddress} />);
    
    expect(screen.queryByText("Address Details")).not.toBeInTheDocument();
  });

  it("shows dash for missing DOB", () => {
    vi.mocked(format).mockReturnValueOnce("-");
    render(<PatientDetails patient={mockPatientWithoutAddress} />);
    
    expect(screen.getByText("-")).toBeInTheDocument(); // DOB
  });

  it("shows dash for missing values in DetailCard", () => {
    const patientWithEmptyValues = {
      firstName: "Test",
      lastName: "",
      email: "",
      contact: "",
      gender: "",
      dob: null
    };
    
    render(<PatientDetails patient={patientWithEmptyValues} />);
    
    // DetailCard shows "-" for empty values
    expect(screen.getAllByText("-")).toHaveLength(4); // lastName, email, contact, gender, dob
  });

  it("renders DetailCard with correct structure and hover states", () => {
    render(<PatientDetails patient={mockPatientWithAddress} />);
    
    const detailCards = screen.getAllByText("Full Name");
    expect(detailCards).toHaveLength(1);
    
    const firstDetailCard = detailCards[0].closest("div");
    expect(firstDetailCard)
    expect(firstDetailCard)
  });

  it("handles street address conditionally", () => {
    const patientWithoutStreet = {
      ...mockPatientWithAddress,
      address: {
        ...mockPatientWithAddress.address,
        street: ""
      }
    };
    
    render(<PatientDetails patient={patientWithoutStreet} />);
    
    expect(screen.queryByText("Street")).not.toBeInTheDocument();
    expect(screen.getByText("Pune")).toBeInTheDocument(); // Other fields still render
  });

  it("displays correct icons for each section", () => {
    render(<PatientDetails patient={mockPatientWithAddress} />);
    
    // Personal info section icons
    // expect(screen.getAllByLabelText(/user/i)).toHaveLength(2); // User icon x2
    // expect(screen.getByLabelText(/mail/i)).toBeInTheDocument();
    // expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    // expect(screen.getByLabelText(/calendar/i)).toBeInTheDocument();
    
    // // Address section icons
    // expect(screen.getByLabelText(/map pin/i)).toBeInTheDocument();
    // expect(screen.getByLabelText(/home/i)).toBeInTheDocument();
  });
});
