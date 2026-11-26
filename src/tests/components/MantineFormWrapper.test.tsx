import MantineFormWrapper from '@components/MantineFormWrapper';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, vi } from 'vitest';

describe('MantineFormWrapper', () => {
  // Mock child component that receives the props
  const MockChildComponent = vi.fn((props) => (
    <div data-testid="child-component">{JSON.stringify(props)}</div>
  ));

  // Sample form props to pass to the wrapper
  const mockFormProps = {
    value: 'test-value',
    onChange: vi.fn(),
    onBlur: vi.fn(),
    error: 'test-error',
  };

  test('should render without crashing', () => {
    render(
      <MantineFormWrapper {...mockFormProps}>
        {(props) => <MockChildComponent {...props} />}
      </MantineFormWrapper>,
    );
    expect(MockChildComponent).toHaveBeenCalled();
  });

  test('should pass all props to the child component', () => {
    render(
      <MantineFormWrapper {...mockFormProps}>
        {(props) => <MockChildComponent {...props} />}
      </MantineFormWrapper>,
    );

    expect(MockChildComponent).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'test-value',
        error: 'test-error',
        onChange: expect.any(Function),
        onBlur: expect.any(Function),
      }),
      expect.anything(), // context parameter if any
    );
  });

  test('should call the onChange handler when child triggers it', () => {
    render(
      <MantineFormWrapper {...mockFormProps}>
        {(props) => (
          <input
            data-testid="test-input"
            onChange={props.onChange}
            value={props.value}
          />
        )}
      </MantineFormWrapper>,
    );

    const input = screen.getByTestId('test-input');
    fireEvent.change(input, { target: { value: 'new-value' } });
    expect(mockFormProps.onChange).toHaveBeenCalled();
  });

  test('should call the onBlur handler when child triggers it', () => {
    render(
      <MantineFormWrapper {...mockFormProps}>
        {(props) => (
          <input
            data-testid="test-input"
            onBlur={props.onBlur}
            value={props.value}
          />
        )}
      </MantineFormWrapper>,
    );

    const input = screen.getByTestId('test-input');
    fireEvent.blur(input);
    expect(mockFormProps.onBlur).toHaveBeenCalled();
  });

  test('should handle generic type correctly', () => {
    type TestType = {
      field1: string;
      field2: number;
    };

    const typedProps = {
      ...mockFormProps,
      value: 'typed-value',
      extraProp: 123,
    };

    render(
      <MantineFormWrapper<TestType> {...typedProps}>
        {(props) => <MockChildComponent {...props} />}
      </MantineFormWrapper>,
    );

    expect(MockChildComponent).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'typed-value',
        extraProp: 123,
      }),
      expect.anything(),
    );
  });

  test('should not pass children prop to the child component', () => {
    render(
      <MantineFormWrapper {...mockFormProps}>
        {(props) => <MockChildComponent {...props} />}
      </MantineFormWrapper>,
    );

    const propsPassed = MockChildComponent.mock.calls[0][0];
    expect(propsPassed).not.toHaveProperty('children');
  });
});
