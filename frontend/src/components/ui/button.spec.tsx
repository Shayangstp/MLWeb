import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('renders its children', () => {
    render(<Button>Click me</Button>);

    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('applies default variant classes (dark background)', () => {
    render(<Button>Default</Button>);

    expect(screen.getByRole('button')).toHaveClass('bg-slate-900');
  });

  it('applies secondary variant classes (light background)', () => {
    render(<Button variant="secondary">Secondary</Button>);

    const btn = screen.getByRole('button');
    expect(btn).toHaveClass('bg-slate-100');
    expect(btn).not.toHaveClass('bg-slate-900');
  });

  it('applies outline variant classes (border, white background)', () => {
    render(<Button variant="outline">Outline</Button>);

    const btn = screen.getByRole('button');
    expect(btn).toHaveClass('border');
    expect(btn).toHaveClass('bg-white');
  });

  it('is disabled when the disabled prop is passed', () => {
    render(<Button disabled>Disabled</Button>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('applies reduced-opacity class when disabled', () => {
    render(<Button disabled>Disabled</Button>);

    expect(screen.getByRole('button')).toHaveClass('disabled:opacity-50');
  });

  it('fires onClick when clicked', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    await userEvent.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', async () => {
    const handleClick = vi.fn();
    render(<Button disabled onClick={handleClick}>Disabled</Button>);

    await userEvent.click(screen.getByRole('button'));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it('merges custom className with variant classes', () => {
    render(<Button className="my-custom-class">Custom</Button>);

    expect(screen.getByRole('button')).toHaveClass('my-custom-class');
  });
});
