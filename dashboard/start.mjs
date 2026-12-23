import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { localSource, remoteSource, githubToken } from './source.mjs';
import { demoSource } from './demo.mjs';
import { serve } from './server.mjs';
const help=`Job Search Relay · Panel local
  npm run dashboard -- --demo
  npm run dashboard -- --dir ../mi-registro
  npm run dashboard -- --repo cuenta/registro --id 123456
Añade --open para abrir el navegador. Usa JOB_RELAY_TOKEN de lectura o una sesión de gh.
También puedes definir JOB_RELAY_REPO y JOB_RELAY_REPO_ID. Consulta docs/panel.md.`;

async function main(){
  const {values:o}=parseArgs({options:{dir:{type:'string'},repo:{type:'string'},id:{type:'string'},
    demo:{type:'boolean'},open:{type:'boolean'},help:{type:'boolean'}}});
  if(o.help)return console.log(help);
  const repo=o.repo || process.env.JOB_RELAY_REPO, repoId=o.id || process.env.JOB_RELAY_REPO_ID;
  if([o.demo,o.dir,o.repo||o.id].filter(Boolean).length>1)throw Error();
  const demo=o.demo||(!o.dir && !repo && !repoId);
  const source=demo?demoSource():o.dir?await localSource(o.dir):remoteSource({repo,repoId,token:await githubToken()});
  const app=await serve(source);
  console.log(demo?'DEMO · Solo datos ficticios. Para conectar un registro, ejecuta npm run dashboard -- --help.':'Panel privado · Solo lectura');
  console.log('Abre este enlace en este equipo. Mantenlo privado y pulsa Ctrl+C para cerrar el panel.\n'+app.url);
  if(o.open){
    const [command,...args]=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',app.url]:
      [process.platform==='darwin'?'open':'xdg-open',app.url];
    spawn(command,args,{stdio:'ignore',detached:true}).on('error',()=>console.log('Abre el enlace manualmente.')).unref();
  }
}
main().catch(()=>{console.error('No se pudo iniciar. Comprueba la ruta, los permisos y las dependencias.\n'+help);process.exitCode=1;});
