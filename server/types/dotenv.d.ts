declare module 'dotenv' {
  export function config(options?: any): { parsed?: Record<string, string> } | void;
  export function parse(src: string | Buffer): Record<string, string>;
}
