let worker = null;
const TIMEOUT_MS = 30000;

// Runs user code in a throwaway Web Worker so a bad loop can be terminated
// without freezing the page. Pyodide itself never touches the machine.
export function runPython(code, stdin = '') {
  return new Promise((resolve) => {
    if (!worker) {
      worker = new Worker(new URL('./pythonWorker.js', import.meta.url), {
        type: 'module',
      });
    }

    const finish = (result) => {
      clearTimeout(timer);
      worker?.removeEventListener('message', onMessage);
      resolve(result);
    };

    const onMessage = ({ data }) => {
      if (data.type === 'done') finish(data);
    };

    const timer = setTimeout(() => {
      worker?.terminate();
      worker = null;
      resolve({
        out: '',
        err: `Timed out after ${TIMEOUT_MS / 1000}s. Check for infinite loops.`,
      });
    }, TIMEOUT_MS);

    worker.addEventListener('message', onMessage);
    worker.postMessage({ type: 'run', code, stdin });
  });
}