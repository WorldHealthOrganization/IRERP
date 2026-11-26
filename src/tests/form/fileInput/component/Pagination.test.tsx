import { TestProvider } from '@/tests/component/TestProvider';
import Pagination from '@components/Table/Pagination';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('Pagination component', () => {
  const setPage = vi.fn();
  const nextPage = vi.fn();
  const prevPage = vi.fn();
  const getCanNextPage = vi.fn(() => true);
  const getCanPrevPage = vi.fn(() => true);

  const renderComponent = (activePage = 2, totalPages = 5) => {
    render(
      <TestProvider>
        <Pagination
          totalPages={totalPages}
          activePage={activePage}
          setPage={setPage}
          nextPage={nextPage}
          prevPage={prevPage}
          getCanNextPage={getCanNextPage}
          getCanPrevPage={getCanPrevPage}
        />
      </TestProvider>,
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders page numbers correctly', () => {
    renderComponent(2, 5);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('calls setPage with correct number on page click', () => {
    renderComponent(2, 5);
    fireEvent.click(screen.getByText('4')); // p = 3, displayed as 4
    expect(setPage).toHaveBeenCalledWith(3);
  });

  it('renders previous "1" button and ellipsis when activePage > 1', () => {
    renderComponent(3, 6);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getAllByText('...').length).toBeGreaterThan(0);
  });

  it('renders last page button and ellipsis if pages remain after current group', () => {
    renderComponent(1, 10); // activePage = 1
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getAllByText('...').length).toBeGreaterThan(0);
  });

  it('calls setPage when clicking first or last page buttons', () => {
    renderComponent(2, 10);
    fireEvent.click(screen.getByText('1'));
    expect(setPage).toHaveBeenCalledWith(0);

    fireEvent.click(screen.getByText('10'));
    expect(setPage).toHaveBeenCalledWith(9);
  });

  it('calls nextPage and prevPage when arrows are clicked', () => {
    renderComponent(2, 5);

    fireEvent.click(screen.getByLabelText('Next page'));
    fireEvent.click(screen.getByLabelText('Previous page'));

    expect(nextPage).toHaveBeenCalled();
    expect(prevPage).toHaveBeenCalled();
  });
  it('disables prev/next buttons when getCanPrevPage or getCanNextPage returns false', () => {
    getCanNextPage.mockReturnValue(false);
    getCanPrevPage.mockReturnValue(false);

    renderComponent(0, 5);

    const leftArrow = screen.getByLabelText('Previous page');
    const rightArrow = screen.getByLabelText('Next page');

    expect(leftArrow).toBeDisabled();
    expect(rightArrow).toBeDisabled();
  });
});
