// Performance monitoring utilities
export class PerformanceMonitor {
  private static timers: Map<string, number> = new Map();

  static startTimer(label: string): void {
    this.timers.set(label, Date.now());
  }

  static endTimer(label: string): number {
    const startTime = this.timers.get(label);
    if (!startTime) {
      console.warn(`Timer '${label}' was not started`);
      return 0;
    }
    
    const duration = Date.now() - startTime;
    this.timers.delete(label);
    
    // Log performance metrics
    if (duration > 1000) {
      console.warn(`⚠️ Slow operation: ${label} took ${duration}ms`);
    } else if (duration > 500) {
      console.log(`⚡ ${label} took ${duration}ms`);
    }
    
    return duration;
  }

  static async measureAsync<T>(
    label: string, 
    operation: () => Promise<T>
  ): Promise<T> {
    this.startTimer(label);
    try {
      const result = await operation();
      this.endTimer(label);
      return result;
    } catch (error) {
      this.endTimer(label);
      throw error;
    }
  }

  static measure<T>(label: string, operation: () => T): T {
    this.startTimer(label);
    try {
      const result = operation();
      this.endTimer(label);
      return result;
    } catch (error) {
      this.endTimer(label);
      throw error;
    }
  }
}

// Performance constants
export const PERFORMANCE_THRESHOLDS = {
  FAST: 100,      // < 100ms
  NORMAL: 500,    // < 500ms
  SLOW: 1000,     // < 1000ms
  VERY_SLOW: 2000 // > 2000ms
} as const;

// Debounce utility for expensive operations
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle utility for frequent operations
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

