declare module 'phoenix' {
  export interface Push {
    receive(status: 'ok' | 'error' | 'timeout', callback: (response?: unknown) => void): Push;
  }

  export interface Channel {
    join(timeout?: number): Push;
    leave(timeout?: number): Push;
    push(event: string, payload: Record<string, unknown>, timeout?: number): Push;
    on(event: string, callback: (response?: unknown) => void): number;
    off(event: string, ref?: number): void;
  }

  export interface SocketOptions {
    params?: Record<string, unknown>;
    reconnectAfterMs?: (tries: number) => number;
  }

  export class Socket {
    constructor(endPoint: string, opts?: SocketOptions);
    connect(): void;
    disconnect(callback?: () => void, code?: number, reason?: string): void;
    isConnected(): boolean;
    channel(topic: string, chanParams?: Record<string, unknown>): Channel;
  }
}
