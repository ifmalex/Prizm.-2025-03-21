import { RawLoaderContent } from '../interfaces/page';

// Preserve compatibility with text produced by the former raw-loader.
function trimExportDefault(fileContent: string): string {
  return fileContent.startsWith(`export default "`)
    ? fileContent
        .replace(/^export\sdefault\s["']/gi, ``)
        .replace(/['"];$/gi, ``)
        .replaceAll(`\\n`, `\n`)
        .replaceAll(`\\"`, `"`)
    : fileContent;
}

export async function prizmRawLoad(content: RawLoaderContent): Promise<string> {
  // Native import() promises and promises from another realm are not necessarily
  // instances of the global Promise patched by ZoneJS.
  const resolved = await content;
  const unpacked = typeof resolved === 'string' ? resolved : resolved.default;

  return trimExportDefault(unpacked);
}
