import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AddProductForm from '../components/form/product/AddProductForm';
import { mockFetch, mockApiResponses, clearAllMocks } from './testUtils';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock Raphael for TeethSelector
vi.mock('raphael', () => {
  return {
    default: vi.fn(() => ({
      path: vi.fn(() => ({
        attr: vi.fn(),
        node: { setAttribute: vi.fn() },
      })),
      text: vi.fn(() => ({
        attr: vi.fn(),
        node: { style: {} },
        getBBox: () => ({ width: 10, height: 10 }),
      })),
      circle: vi.fn(() => ({
        attr: vi.fn(),
        toBack: vi.fn(),
      })),
      set: vi.fn(() => ({
        push: vi.fn(),
        click: vi.fn(),
        hover: vi.fn(),
        getBBox: () => ({ x: 0, y: 0, width: 20, height: 20 }),
      })),
      remove: vi.fn(),
    })),
  };
});

describe('Order Creation', () => {
  const mockOnSuccess = vi.fn();
  const patientId = 'patient-123';

  beforeEach(() => {
    clearAllMocks();
    mockOnSuccess.mockClear();
    mockNavigate.mockClear();

    // Mock product list API
    mockFetch({
      success: true,
      data: [
        { list_id: 1, list_name: 'Crown' },
        { list_id: 2, list_name: 'Bridge' },
        { list_id: 3, list_name: 'Denture' },
      ],
    });
  });

  it('renders order form with all required fields', async () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Product List/i)).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/Product Type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Shade/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tooth Selection/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Priority/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Order Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Expected Delivery/i)).toBeInTheDocument();
  });

  it('loads product lists on mount', async () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    const productListSelect = screen.getByLabelText(/Product List/i);
    fireEvent.click(productListSelect);

    await waitFor(() => {
      expect(screen.getByText('Crown')).toBeInTheDocument();
      expect(screen.getByText('Bridge')).toBeInTheDocument();
      expect(screen.getByText('Denture')).toBeInTheDocument();
    });
  });

  it('loads product types when product list is selected', async () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    // Wait for product lists to load
    await waitFor(() => {
      expect(screen.getByLabelText(/Product List/i)).toBeInTheDocument();
    });

    // Mock product types API
    mockFetch({
      success: true,
      data: [
        { product_id: 1, product_name: 'Porcelain' },
        { product_id: 2, product_name: 'Metal' },
      ],
    });

    // Select product list
    const productListSelect = screen.getByLabelText(/Product List/i);
    fireEvent.click(productListSelect);

    await waitFor(() => {
      const crownOption = screen.getByText('Crown');
      fireEvent.click(crownOption);
    });

    // Product type should now be enabled
    const productTypeSelect = screen.getByLabelText(/Product Type/i);
    expect(productTypeSelect).not.toHaveAttribute('disabled');

    fireEvent.click(productTypeSelect);

    await waitFor(() => {
      expect(screen.getByText('Porcelain')).toBeInTheDocument();
      expect(screen.getByText('Metal')).toBeInTheDocument();
    });
  });

  it('validates required fields on submit', async () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    const submitButton = screen.getByRole('button', { name: /Create Order/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Required/i)).toBeInTheDocument();
    });

    expect(mockOnSuccess).not.toHaveBeenCalled();
  });

  it('validates tooth selection requirement', async () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    // Fill other required fields
    await waitFor(() => {
      const productListSelect = screen.getByLabelText(/Product List/i);
      fireEvent.click(productListSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Crown'));
    });

    const submitButton = screen.getByRole('button', { name: /Create Order/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Select at least one tooth/i)).toBeInTheDocument();
    });
  });

  it('successfully creates an order with all fields', async () => {
    // Mock successful order creation
    const createdOrder = {
      ...mockApiResponses.order,
      order_id: 'new-order-123',
    };

    global.fetch = vi
      .fn()
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: [{ list_id: 1, list_name: 'Crown' }],
            }),
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: [{ product_id: 1, product_name: 'Porcelain' }],
            }),
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(createdOrder),
        })
      );

    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    // Select product list
    await waitFor(() => {
      const productListSelect = screen.getByLabelText(/Product List/i);
      fireEvent.click(productListSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Crown'));
    });

    // Select product type
    await waitFor(() => {
      const productTypeSelect = screen.getByLabelText(/Product Type/i);
      fireEvent.click(productTypeSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Porcelain'));
    });

    // Fill shade
    const shadeInput = screen.getByLabelText(/Shade/i);
    fireEvent.change(shadeInput, { target: { value: 'A1' } });

    // Note: TeethSelector is mocked, so we'll manually trigger selection
    // In real implementation, user would click on teeth
    // For testing, we can dispatch a custom event or use the component's callback

    // Fill design notes
    const notesTextarea = screen.getByLabelText(/Design Notes/i);
    fireEvent.change(notesTextarea, {
      target: { value: 'Special instructions here' },
    });

    const submitButton = screen.getByRole('button', { name: /Create Order/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith(
        `/patients/${patientId}/products/${createdOrder.order_id}`
      );
    });
  });

  it('displays product preview when both product list and type are selected', async () => {
    global.fetch = vi
      .fn()
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: [{ list_id: 1, list_name: 'Crown' }],
            }),
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: [{ product_id: 1, product_name: 'Porcelain' }],
            }),
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: 'base64imagedata',
            }),
        })
      );

    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    // Select product list
    await waitFor(() => {
      const productListSelect = screen.getByLabelText(/Product List/i);
      fireEvent.click(productListSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Crown'));
    });

    // Select product type
    await waitFor(() => {
      const productTypeSelect = screen.getByLabelText(/Product Type/i);
      fireEvent.click(productTypeSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Porcelain'));
    });

    // Check for preview image
    await waitFor(() => {
      expect(screen.getByText(/Product Preview/i)).toBeInTheDocument();
      expect(screen.getByAltText(/Product Preview/i)).toBeInTheDocument();
    });
  });

  it('allows closing the product preview', async () => {
    global.fetch = vi
      .fn()
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: [{ list_id: 1, list_name: 'Crown' }],
            }),
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: [{ product_id: 1, product_name: 'Porcelain' }],
            }),
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: 'base64imagedata',
            }),
        })
      );

    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    // Select product list and type to show preview
    await waitFor(() => {
      const productListSelect = screen.getByLabelText(/Product List/i);
      fireEvent.click(productListSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Crown'));
    });

    await waitFor(() => {
      const productTypeSelect = screen.getByLabelText(/Product Type/i);
      fireEvent.click(productTypeSelect);
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Porcelain'));
    });

    await waitFor(() => {
      expect(screen.getByText(/Product Preview/i)).toBeInTheDocument();
    });

    // Click close button
    const closeButton = screen.getByTitle(/Close preview/i);
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText(/Product Preview/i)).not.toBeInTheDocument();
    });
  });

  it('sets default priority to MEDIUM', () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    const prioritySelect = screen.getByLabelText(/Priority/i);
    expect(prioritySelect).toHaveTextContent(/Medium/i);
  });

  it('handles design notes input', () => {
    render(
      <BrowserRouter>
        <AddProductForm patientId={patientId} onSuccess={mockOnSuccess} />
      </BrowserRouter>
    );

    const notesTextarea = screen.getByLabelText(/Design Notes/i);
    const testNotes = 'Please make the crown slightly translucent';

    fireEvent.change(notesTextarea, { target: { value: testNotes } });

    expect(notesTextarea.value).toBe(testNotes);
  });
});