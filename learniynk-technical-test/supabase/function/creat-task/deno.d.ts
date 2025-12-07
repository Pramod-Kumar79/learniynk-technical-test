declare namespace Deno {
  export namespace env {
    export function get(key: string): string | undefined;
  }
}

declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};

// Allow URL imports for Deno
declare module "https://*" {
  const content: any;
  export default content;
  export * from content;
}

