export interface Fd {
  n: number;
  to: string;
  hot?: boolean;
}

export interface Process {
  name: string;
  fds: Fd[];
}

export const fd = (n: number, to: string, hot = false): Fd => ({ n, to, hot });
