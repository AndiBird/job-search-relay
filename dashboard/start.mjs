import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { localSource, remoteSource, githubToken } from './source.mjs';
import { demoSource } from './demo.mjs';
import { serve } from './server.mjs';
import { detectLanguage } from '../src/language.mjs';

const spanish=detectLanguage([],Intl.DateTimeFormat().resolvedOptions().locale)==='es';
const help=spanish?`Job Search Relay · Panel local
  npm run dashboard -- --demo
  npm run dashboard -- --dir ../mi-registro
  npm run dashboard -- --repo cuenta/registro --id 123456
Añade --open para abrir el navegador. Usa JOB_RELAY_TOKEN de lectura o una sesión de gh.
También puedes definir JOB_RELAY_REPO y JOB_RELAY_REPO_ID. Consulta docs/panel.md.`:`Job Search Relay · Local dashboard
  npm run dashboard -- --demo
  npm run dashboard -- --dir ../my-ledger
  npm run dashboard -- --repo owner/ledger --id 123456
Add --open to open the browser. Use a read-only JOB_RELAY_TOKEN or a gh session.
You can also set JOB_RELAY_REPO and JOB_RELAY_REPO_ID. See docs/panel.en.md.`;

async function main(){
  const {values:o}=parseArgs({options:{dir:{type:'string'},repo:{type:'string'},id:{type:'string'},
    demo:{type:'boolean'},open:{type:'boolean'},help:{type:'boolean'}}});
  if(o.help)return console.log(help);
  const repo=o.repo || process.env.JOB_RELAY_REPO, repoId=o.id || process.env.JOB_RELAY_REPO_ID;
  if([o.demo,o.dir,o.repo||o.id].filter(Boolean).length>1)throw Error();
  const demo=o.demo||(!o.dir && !repo && !repoId);
  const source=demo?demoSource():o.dir?await localSource(o.dir):remoteSource({repo,repoId,token:await githubToken()});
  const app=await serve(source);
  const example=spanish?'DEMO · Solo datos ficticios. Para ver tu búsqueda, consulta “Conectar tu registro” en docs/panel.md.':
    'DEMO · Sample data only. To see your own search, see “Connect your ledger” in docs/panel.en.md.';
  console.log(demo?example:spanish?'Panel privado · Solo lectura':'Private dashboard · Read only');
  console.log(spanish?'Abre este enlace en este equipo. Mantenlo privado y pulsa Ctrl+C para cerrar el panel.':
    'Open this link on this computer. Keep it private. Press Ctrl+C to close the dashboard.');
  console.log(app.url);
  if(o.open){
    const [command,...args]=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',app.url]:
      [process.platform==='darwin'?'open':'xdg-open',app.url];
    spawn(command,args,{stdio:'ignore',detached:true}).on('error',()=>console.log(spanish?'Abre el enlace manualmente.':'Open the link manually.')).unref();
  }
}
main().catch(()=>{
  console.error(spanish?'No se pudo iniciar. Comprueba la ruta, los permisos y las dependencias.':
    'Could not start. Check the path, permissions and dependencies.');
  console.error(help);
  process.exitCode=1;
});
