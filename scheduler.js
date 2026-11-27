// Graph-colouring scheduler: subjects are vertices; shared students create edges.
window.CLASH = {
  buildGraph(subjects, registrations) {
    const graph = Object.fromEntries(subjects.map(s => [s.id, new Set()]));
    for (let i=0;i<subjects.length;i++) for (let j=i+1;j<subjects.length;j++) {
      const a=subjects[i].id,b=subjects[j].id;
      const studentsA=registrations.filter(r=>r.subjectId===a).map(r=>r.studentId);
      const studentsB=new Set(registrations.filter(r=>r.subjectId===b).map(r=>r.studentId));
      if(studentsA.some(id=>studentsB.has(id))){graph[a].add(b);graph[b].add(a);}
    }
    return graph;
  },
  colour(subjects, graph) {
    const colour={}; const unassigned=new Set(subjects.map(s=>s.id));
    function choose(){return [...unassigned].sort((a,b)=>(graph[b].size-graph[a].size)||a.localeCompare(b))[0];}
    function solve(){
      if(!unassigned.size)return true;
      const v=choose(), used=new Set([...graph[v]].map(n=>colour[n]).filter(x=>x!==undefined));
      for(let c=0;c<subjects.length;c++) if(!used.has(c)){
        colour[v]=c;unassigned.delete(v);
        if(solve())return true;
        unassigned.add(v);delete colour[v];
      } return false;
    }
    solve(); return colour;
  }
};