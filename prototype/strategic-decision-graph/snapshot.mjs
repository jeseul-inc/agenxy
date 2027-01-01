import { buildGraph } from './extract.mjs';
import { verifyGraph } from './verify.mjs';

const graph = buildGraph();
process.stdout.write(JSON.stringify({ ...graph, checks: verifyGraph(graph) }, null, 2) + '\n');
