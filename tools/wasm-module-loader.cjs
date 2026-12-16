// Webpack loader for `next dev`: Node has no `import x from "file.wasm?module"` (a Workers feature),
// so the import becomes a module that compiles the file into a WebAssembly.Module
module.exports = function wasmModuleLoader() {
  return `import { readFileSync } from "node:fs";
export default new WebAssembly.Module(readFileSync(${JSON.stringify(this.resourcePath)}));`;
};
