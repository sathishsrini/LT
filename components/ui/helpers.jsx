'use client';

import { Pencil, Search, Trash2, X } from 'lucide-react';
import { Badge } from './badge.jsx';
import { Button } from './button.jsx';
import { Input, Label, Select } from './input.jsx';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.jsx';
import { cn } from '@/lib/utils.js';

const STATUS_VARIANT = {
  'not-started': 'outline',
  'in-progress': 'info',
  done: 'success',
  parked: 'warning',
};

export function StatusBadge({ status, label, className }) {
  return (
    <Badge variant={STATUS_VARIANT[status] || 'secondary'} dot className={className}>
      {label || status}
    </Badge>
  );
}

export function TypeBadge({ type, label, className }) {
  const variant = ['video', 'course'].includes(type) ? 'info' : 'default';
  return <Badge variant={variant} className={className}>{label || type}</Badge>;
}

export function ConfidenceBadge({ value, className }) {
  const variant = value <= 3 ? 'warning' : 'success';
  return <Badge variant={variant} className={className}>Confidence {value}/5</Badge>;
}

export function PageHead({ title, sub, actions, className }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="space-y-1 min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.7rem]">{title}</h1>
        {sub ? <p className="text-sm text-muted-foreground">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function FilterBar({ children, onClear, hasFilters }) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
      {children}
      {hasFilters && onClear ? (
        <Button variant="ghost" size="sm" onClick={onClear} className="ml-auto text-muted-foreground">
          <X className="h-3.5 w-3.5" /> Clear
        </Button>
      ) : null}
    </div>
  );
}

export function SearchField({ label = 'Search', value, onChange, placeholder = 'Search…', className }) {
  return (
    <div className={cn('flex-1 min-w-[200px] space-y-1.5', className)}>
      <Label htmlFor={`search-${placeholder}`}>{label}</Label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={`search-${placeholder}`}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="pl-9"
        />
      </div>
    </div>
  );
}

export function SelectField({ label, value, options, onChange, className }) {
  return (
    <div className={cn('min-w-[140px] flex-1 space-y-1.5 sm:flex-none', className)}>
      <Label>{label}</Label>
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Select>
    </div>
  );
}

export function RowActions({ onEdit, onDelete, label = 'item' }) {
  return (
    <div className="flex items-center justify-end gap-1">
      {onEdit ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label={`Edit ${label}`}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>
      ) : null}
      {onDelete ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label={`Delete ${label}`} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}
