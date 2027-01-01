import * as React from 'react';
import { cn } from '@/lib/utils.js';

function Skeleton({ className, ...props }) {
  return <div className={cn('skeleton rounded-md', className)} {...props} />;
}

export { Skeleton };
