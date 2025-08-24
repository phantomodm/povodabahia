
import '@testing-library/jest-dom'
import { render, screen, fireEvent } from '@testing-library/react'
import ProductUploader from '@/components/ProductUploader'
import Papa from 'papaparse'

// Mock the papaparse library
jest.mock('papaparse', () => ({
  parse: jest.fn(),
}));

// Mock server actions used within the component
jest.mock('@/app/actions/products', () => ({
  bulkUpdateProducts: jest.fn().mockResolvedValue({ success: true, created: 1, updated: 0, deleted: 0 }),
}));


describe('ProductUploader', () => {
  it('parses a selected CSV file', () => {
    render(<ProductUploader />);
    
    const fileInput = screen.getByLabelText(/Arquivo CSV/i);

    const csvContent = `name,price\n"Test Product",10.99`;
    const file = new File([csvContent], 'products.csv', { type: 'text/csv' });

    // Simulate user selecting a file
    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    // Check that Papa.parse was called with the file
    expect(Papa.parse).toHaveBeenCalledWith(file, expect.any(Object));
  });

   it('shows a preview of the parsed data', async () => {
    // We need to implement the mock for Papa.parse to actually call the 'complete' callback
    const mockParse = Papa.parse as jest.Mock;
    mockParse.mockImplementation((_file, config) => {
      config.complete({
        data: [{ name: 'Test Product', price: '10.99' }],
        errors: [],
        meta: {},
      });
    });
    
    render(<ProductUploader />);
    
    const fileInput = screen.getByLabelText(/Arquivo CSV/i);
    const file = new File(['name,price\n"Test Product",10.99'], 'products.csv', { type: 'text/csv' });

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    // Check if the preview table appears with the correct content
    expect(await screen.findByText('Pré-visualização do Arquivo: 1 linhas encontradas')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Test Product' })).toBeInTheDocument();
  });
});
