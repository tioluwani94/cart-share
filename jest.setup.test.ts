import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { APP_REACT_NATIVE_EXPORTS } from "./jest.setup";

// The app's own code. Tests and mocks don't count.
const APP_DIRECTORIES = ["app", "components", "lib"];
const SOURCE_FILE = /\.[jt]sx?$/;
const TEST_FILE = /(\.test\.|__tests__|__mocks__)/;
// import { A, B as C, type D } from "react-native"
const NAMED_IMPORT =
  /import\s+(type\s+)?\{([^}]*)\}\s*from\s*["']react-native["']/g;

function appSourceFiles() {
  return APP_DIRECTORIES.flatMap((directory) =>
    readdirSync(path.join(__dirname, directory), {
      encoding: "utf8",
      recursive: true,
    })
      .filter((file) => SOURCE_FILE.test(file) && !TEST_FILE.test(file))
      .map((file) => path.join(__dirname, directory, file)),
  );
}

function reactNativeImports(source: string) {
  const names: string[] = [];
  for (const [, typeOnly, specifiers] of source.matchAll(NAMED_IMPORT)) {
    if (typeOnly) continue;
    const withoutComments = specifiers
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    for (const specifier of withoutComments.split(",")) {
      const [name] = specifier.trim().split(/\s+as\s+/);
      if (name && !name.startsWith("type ")) names.push(name);
    }
  }
  return names;
}

describe("jest.setup.ts", () => {
  it("preloads exactly the react-native exports the app imports", () => {
    const reactNative = jest.requireActual<object>("react-native");
    // Names that exist only as types, such as NativeSyntheticEvent, have no
    // module to load.
    const imported = new Set(
      appSourceFiles()
        .flatMap((file) => reactNativeImports(readFileSync(file, "utf8")))
        .filter((name) => name in reactNative),
    );

    // If this fails, add the app's new import to APP_REACT_NATIVE_EXPORTS in
    // jest.setup.ts, or remove the name the app no longer imports.
    expect([...APP_REACT_NATIVE_EXPORTS].sort()).toEqual([...imported].sort());
  });
});
