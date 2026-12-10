import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Field, { inputCls } from './Field';

describe('Field', () => {
  it('labels the control it wraps', () => {
    render(
      <Field id="name" label="Name">
        <input id="name" />
      </Field>
    );
    expect(screen.getByLabelText('Name')).toHaveAttribute('id', 'name');
  });

  it('shows the error beneath the control, with the id the control can reference', () => {
    render(
      <Field id="email" label="Email" error="Enter a valid email">
        <input id="email" />
      </Field>
    );
    expect(screen.getByText('Enter a valid email')).toHaveAttribute('id', 'email-error');
  });

  it('renders no error text when there is no error', () => {
    const { container } = render(
      <Field id="topic" label="Topic">
        <select id="topic" />
      </Field>
    );
    expect(container.querySelector('.text-danger')).toBeNull();
  });
});

describe('inputCls', () => {
  it('uses the danger border only when invalid', () => {
    expect(inputCls(true)).toContain('border-danger');
    expect(inputCls(false)).toContain('border-line');
    expect(inputCls(false)).not.toContain('border-danger');
  });
});
