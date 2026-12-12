const ts=require(process.argv[4]||'typescript');const fs=require('fs');
const r=ts.transpileModule(fs.readFileSync(process.argv[2],'utf8'),{reportDiagnostics:true,compilerOptions:{target:'ES2022'}});
console.log('diag',r.diagnostics.length);fs.writeFileSync(process.argv[3],r.outputText);
