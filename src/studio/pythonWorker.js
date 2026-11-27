const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';

let pyodidePromise = null;

function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const { loadPyodide } = await import(
        'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/pyodide.mjs'
      );
      return loadPyodide({ indexURL: PYODIDE_BASE });
    })();
  }
  return pyodidePromise;
}

self.onmessage = async ({ data }) => {
  if (data.type !== 'run') return;
  try {
    const pyodide = await getPyodide();
    await pyodide.runPython(
      'import io, sys\n_stdout = io.StringIO()\nsys.stdout = _stdout\nsys.stderr = _stdout\n',
    );

    // Scripted input(): hands back the sample lines in order, then "" —
    // so programs can call input() without reaching the real machine.
    await pyodide.runPython(
      `import builtins
_lines = iter(${JSON.stringify(String(data.stdin ?? ''))}.splitlines())
def _input(prompt=""):
    print(prompt, end="")
    return next(_lines, "")
builtins.input = _input
`,
    );

    let err = '';
    try {
      await pyodide.runPythonAsync(data.code);
    } catch (error) {
      err = String(error.message || error);
    }

    const out = pyodide.runPython('_stdout.getvalue()');
    self.postMessage({ type: 'done', out, err });
  } catch (error) {
    self.postMessage({
      type: 'done',
      out: '',
      err: `Python runtime failed to load: ${error.message || error}`,
    });
  }
};