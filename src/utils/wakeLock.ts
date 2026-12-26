interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

class WakeLockController {
  private sentinel: WakeLockSentinelLike | null = null;
  private activeOwners = new Set<string>();
  private listenerAttached = false;

  private async requestLock() {
    if (this.activeOwners.size === 0) return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;
    try {
      if (this.sentinel && !this.sentinel.released) return;
      this.sentinel = await nav.wakeLock.request('screen');
    } catch {
      // Silently ignore when battery saver / iOS blocks Wake Lock
    }
  }

  private handleVisibility = () => {
    if (document.visibilityState === 'visible' && this.activeOwners.size > 0) {
      this.requestLock();
    }
  };

  acquire(owner: string) {
    this.activeOwners.add(owner);
    if (!this.listenerAttached && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibility);
      this.listenerAttached = true;
    }
    this.requestLock();
  }

  async release(owner: string) {
    this.activeOwners.delete(owner);
    if (this.activeOwners.size === 0 && this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // Ignore release errors
      }
      this.sentinel = null;
    }
  }

  isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  }
}

export const wakeLockManager = new WakeLockController();
