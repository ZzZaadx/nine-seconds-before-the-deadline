// make.fun entry: "Nine seconds before the deadline".
// The entry is the X post itself. This program does one thing: it hands the
// post's address to the house by copying POST.json from the repository root
// into the output directory, where the gate reads it. Before copying it
// checks POST.json really names an https://x.com/ post, so a bad link fails
// loudly here instead of being handed in.
//
// Local check:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { promises as fs } from 'node:fs';
import { join } from 'node:path';

async function handInPost(): Promise<void> {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const postFile = join(botDir, 'POST.json');
  const destination = join(outputDir, 'POST.json');

  const text = await fs.readFile(postFile, 'utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`POST.json is not valid JSON: ${postFile}`);
  }
  const url = (parsed as { url?: unknown } | null)?.url;
  if (typeof url !== 'string' || !/^https:\/\/(www\.)?x\.com\//.test(url)) {
    throw new Error(
      `POST.json has no valid https://x.com/ post address (got ${JSON.stringify(url)}): ${postFile}`,
    );
  }

  await fs.mkdir(outputDir, { recursive: true });
  await fs.copyFile(postFile, destination);
  console.log(`handed in ${destination}`);
}

handInPost().catch((error: unknown) => {
  console.error(`could not copy POST.json: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
