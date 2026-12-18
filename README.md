# BuildDiff – Roblox Build Comparison

**[Download BuildDiff.exe for Windows x64](https://github.com/MvrkyDev/BuildDiff/releases/download/v0.1.0-beta.1/BuildDiff.exe)** · [SHA-256](https://github.com/MvrkyDev/BuildDiff/releases/download/v0.1.0-beta.1/SHA256SUMS.txt) · [Release notes](https://github.com/MvrkyDev/BuildDiff/releases/tag/v0.1.0-beta.1)

**Beta · v0.1.0-beta.1**

Choose two Roblox saves to see what changed. Search by object path, property name or script edit, then save the results as JSON.

![Choose the earlier and later saves.](docs/start.png)

## Getting started

1. Download **BuildDiff.exe** and double-click it. The app opens in your default browser. There’s no installer or separate Node.js download.
2. Keep the terminal window open while you work. If the browser doesn’t open, copy the address from the terminal.
3. Click **Quit BuildDiff** when you’re done. Closing the tab alone leaves the app running.

This beta is unsigned. You can compare the download with [SHA256SUMS.txt](https://github.com/MvrkyDev/BuildDiff/releases/download/v0.1.0-beta.1/SHA256SUMS.txt) by running `Get-FileHash .\BuildDiff.exe` in PowerShell from your download folder.

The interface runs on this computer. There’s no sign-in or telemetry.

## Try it

1. Choose an earlier save on the left and the newer save on the right.
2. Click **Compare builds**. Search the results for a path, property name or “Script source”.
3. Save the JSON list if you want to share a review with a teammate. It contains object paths and hashes, so check it first.

## Reading the comparison

Objects are grouped by path and class. Repeated names are compared as a group. A move or rename appears as a removal and an addition. Script text is compared by SHA-256. Reference numbers are resolved to paths where possible. Two references with the same path may be indistinguishable.

The reader understands strings, booleans, 32-bit integers and floats, enum numbers, Vector3 values and references. Other properties are compared as raw class columns. A changed column may simply mean Studio changed the ordering. Metadata and shared-string tables are outside this comparison. An empty result alone does not prove the builds are identical.

Use binary `.rbxl` or `.rbxm` files up to 128 MiB each. Save size, decompression and memory limits can affect larger projects.

Format reference · [rbx-dom binary format notes](https://github.com/rojo-rbx/rbx-dom/blob/master/docs/binary.md). Independent project, unaffiliated with Roblox.

## Building the Windows app

Developers need Windows x64, Python 3.11 or newer and the official Node.js 26.15.1 Windows x64 ZIP. Verify the ZIP against the official checksums and extract it. Pass the full path to that copy of node.exe to the build script.

```powershell
python build.py "C:\Tools\node-v26.15.1-win-x64\node.exe"
```

The executable in **build** includes the UI, worker, runtime and licences. No extra files are needed at runtime. To test it, set TEST_EXE to its full path before running the browser test. The test launches the app in an empty folder with only the Windows system directory on PATH.

## Examples

The example compares two versions of a fictional harbour scene.

Review added and removed objects alongside changed properties.

![Review added and removed objects alongside changed properties.](docs/example.png)

Filter for script edits and save a JSON report.

![Filter for script edits and save a JSON report.](docs/feature.png)

## Building the Windows app

Developers need Windows x64, Python 3.11 or newer and the official Node.js 26.15.1 Windows x64 ZIP. Verify the ZIP against the official checksums and extract it. Pass the full path to that copy of node.exe to the build script.

```powershell
python build.py "C:\Tools\node-v26.15.1-win-x64\node.exe"
```

The executable in **build** includes the UI, worker, runtime and licences. No extra files are needed at runtime. To test it, set TEST_EXE to its full path before running the browser test. The test launches the app in an empty folder with only the Windows system directory on PATH.

## Run the browser test

For development, use Node.js 24 with Playwright 1.62.1 and its Chromium browser available. Run `node test.cjs` from this folder. The test uses temporary examples and needs no private project files.

## Licence

The app code is available under the [MIT licence](LICENSE). The embedded Node.js runtime and its dependencies have [separate notices](RUNTIME-LICENSE.txt). Both are available inside the app.
