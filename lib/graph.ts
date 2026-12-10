export interface Node {
  label: number;
  connections: Node[];
}

export function nodeDistances(network: Node[]) {
  const nodes: Node[] = [];
  network.forEach(n => nodes[n.label] = n);
  const count = nodes.length;
  console.log(count);
  const dist: number[][] = [];
  for (let n = 1; n < count; n++) {
    dist[n] = [];
    dist[n]![n] = 0;
    nodes[n]?.connections.forEach(c => dist[n]![c.label] = 1);
  }
  for (let k = 1; k < count; k++) {
    for (let i = 1; i < count; i++) {
      for (let j = 1; j < count; j++) {
        const dI = dist[i];
        const dK = dist[k];
        if (dI && dK) {
          const newDist = (dI[k] ?? count) + (dK[j] ?? count);
          if (!dI[j] || dI[j]! > newDist) {
            dI[j] = newDist;
          }
        } else {
          console.log('Missing');
        }
      }
    }
  }
  return dist;
}
