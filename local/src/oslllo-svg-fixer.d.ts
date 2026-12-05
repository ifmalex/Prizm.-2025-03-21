// Local declaration for the untyped CommonJS package API used by this executor.
declare module 'oslllo-svg-fixer' {
  function SVGFixer(source: string, destination: string): { fix(): Promise<unknown> };
  export default SVGFixer;
}
