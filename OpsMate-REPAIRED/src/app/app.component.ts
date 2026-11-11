import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type Page = 'dashboard'|'plugins'|'onboarding'|'deployments'|'playground'|'activity';
type PluginType = 'S3 Data Lookup'|'Log Analyzer'|'HR Benefits Assistant'|'Custom Plugin';
type Scenario = 'success'|'permission'|'failure';
interface Event { time:string; title:string; detail:string; state:'done'|'wait'|'error'; }
interface Plugin {name:string; team:string; status:string; env:string; icon:string; }
const initialPlugins:Plugin[] = [
  {name:'S3 Data Plugin',team:'Data Operations',status:'Demo Ready',env:'ENG',icon:'▤'},
  {name:'Log Analyzer',team:'Platform Operations',status:'In Progress',env:'SAT',icon:'⌕'},
  {name:'HR Benefits Assistant',team:'HR Operations',status:'Pending Approval',env:'ENG',icon:'♧'},
  {name:'ETC Agent',team:'ETC Operations',status:'Demo Ready',env:'SAT',icon:'◈'},
  {name:'AEM Agent',team:'Digital Experience',status:'Needs Attention',env:'ENG',icon:'▣'}
];
@Component({selector:'app-root',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./app.component.html'})
export class AppComponent {
  page=signal<Page>('dashboard'); demo=true; step=signal(0); scenario:Scenario='success';
  readonly steps=['Plugin Type','Use Case','Integrations','AWS Setup','Review','Deployment','Test'];
  readonly pluginTypes:PluginType[]=['S3 Data Lookup','Log Analyzer','HR Benefits Assistant','Custom Plugin'];
  pluginType:PluginType='HR Benefits Assistant'; name='HR Benefits Assistant'; team='HR Operations';
  useCase='Answer employee questions about benefits, leave policies, and eligibility.';
  description='A conversational assistant that answers HR policy questions using approved documents.';
  environment='ENG'; sourceS3=true; sourceSharepoint=true; sourceCloudwatch=false; sourceApi=false;
  approval:'pending'|'approved'|'denied'='pending'; deployStatus:'idle'|'complete'|'failed'|'blocked'='idle';
  selectedScenario='success'; testQuestion='What is the parental leave policy?'; testAnswer='';
  plugins=signal<Plugin[]>(initialPlugins); events=signal<Event[]>([]); toast='';
  readonly completedCount=computed(()=>this.plugins().filter(p=>p.status==='Demo Ready').length);
  readonly pendingCount=computed(()=>this.plugins().filter(p=>p.status==='Pending Approval').length);
  readonly issueCount=computed(()=>this.plugins().filter(p=>p.status==='Needs Attention').length);
  readonly progress=computed(()=>Math.round((this.step()+1)/this.steps.length*100));
  constructor(){this.resetEvents();}
  resetEvents(){this.events.set([{time:'10:24 AM',title:'Demo session initialized',detail:'All operations are simulated. No cloud services are contacted.',state:'done'}]);}
  log(title:string,detail:string,state:Event['state']='done'){
    this.events.update(v=>[{time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),title,detail,state},...v]);
  }
  go(page:Page){this.page.set(page);this.toast='';}
  start(type?:PluginType){if(type){this.pluginType=type;this.name=type==='Custom Plugin'?'My New Plugin':type;}this.step.set(0);this.approval='pending';this.deployStatus='idle';this.testAnswer='';this.resetEvents();this.go('onboarding');}
  next(){if(this.step()===1&&(!this.name.trim()||!this.useCase.trim())){this.toast='Please enter a plugin name and business use case.';return;}
    if(this.step()<6){this.step.update(v=>v+1);this.toast='';}}
  back(){if(this.step()>0)this.step.update(v=>v-1);else this.go('dashboard');}
  save(){try{localStorage.setItem('opsmate-demo-draft',JSON.stringify({pluginType:this.pluginType,name:this.name,team:this.team,useCase:this.useCase,description:this.description,environment:this.environment,sourceS3:this.sourceS3,sourceSharepoint:this.sourceSharepoint,sourceCloudwatch:this.sourceCloudwatch,sourceApi:this.sourceApi,step:this.step()}));this.toast='Demo draft saved in this browser.';}catch{this.toast='Browser storage unavailable; draft not saved.';}}
  load(){try{const raw=localStorage.getItem('opsmate-demo-draft');if(!raw){this.toast='No saved draft found.';return;}const d=JSON.parse(raw);this.pluginType=d.pluginType;this.name=d.name;this.team=d.team;this.useCase=d.useCase;this.description=d.description;this.environment=d.environment;this.sourceS3=d.sourceS3;this.sourceSharepoint=d.sourceSharepoint;this.sourceCloudwatch=d.sourceCloudwatch;this.sourceApi=d.sourceApi;this.step.set(Math.min(6,Math.max(0,d.step||0)));this.go('onboarding');this.toast='Saved demo draft loaded.';}catch{this.toast='Could not read saved draft.';}}
  approve(value:'approved'|'denied'){this.approval=value;this.log(value==='approved'?'Mock access approved':'Mock access denied','This is a simulated approval only.',value==='approved'?'done':'error');}
  deploy(){this.step.set(5);this.deployStatus='idle';this.log('Deployment simulation started',`Scenario: ${this.scenario}; environment: ${this.environment}`);
    if(this.scenario==='permission'||this.approval!=='approved') {this.deployStatus='blocked';this.log('Permission gate blocked','Approve mock access in the AWS Setup step to continue.','error');return;}
    if(this.scenario==='failure'){this.deployStatus='failed';this.log('Mock Lambda deployment failed','Simulated timeout while preparing the function. Retry after selecting Success.','error');return;}
    this.deployStatus='complete';this.log('Mock IAM role configured','DEMO ONLY: arn:aws:iam::000000000000:role/demo-opsmate-role');
    this.log('Mock Lambda deployed','DEMO ONLY: arn:aws:lambda:us-east-1:000000000000:function:demo-opsmate');
    this.log('Plugin registered (simulated)','Mock LangGraph tool catalog updated in memory. No actual registration occurred.');
    this.plugins.update(items=>[{name:this.name,team:this.team,status:'Demo Ready',env:this.environment,icon:'◈'},...items.filter(p=>p.name!==this.name)]);
  }
  runTest(){if(this.deployStatus!=='complete'){this.testAnswer='Please complete a successful simulated deployment first.';return;}
    const q=this.testQuestion.toLowerCase();
    if(this.pluginType==='Log Analyzer')this.testAnswer='DEMO RESULT · Log Analyzer → CloudWatch mock tool\nFound 3 sample ERROR events in the selected time window. Most recent: timeout in sample-service. No real logs were queried.';
    else if(this.pluginType==='S3 Data Lookup')this.testAnswer='DEMO RESULT · S3 Lookup → Mock CSV table\nRegion | Requests | Status\nEast | 128 | Healthy\nWest | 94 | Healthy\nNo real S3 data was accessed.';
    else this.testAnswer=q.includes('leave')?'DEMO RESULT · HR Assistant\nThe sample policy provides parental leave benefits. This is fictional demonstration content, not an actual company policy.':'DEMO RESULT · Assistant\nI found relevant information in the simulated knowledge source. This response is mock data and is not grounded in real documents.';
    this.log('Mock LangGraph invocation',`User question: ${this.testQuestion}`);this.step.set(6);
  }
  get stepTitle(){return ['Choose your plugin','Describe your business use case','Connect your information','Review AWS setup and access','Review your configuration','Simulate deployment','Test your assistant'][this.step()];}
  get stepSubtitle(){return ['Start from a ready-made template or define your own.','Describe what users need, in plain language.','Choose the systems this plugin would use.','Review example permissions without granting real access.','Confirm your selections before running the demo.','Watch a safe, simulated deployment with detailed activity.','Try example requests against simulated LangGraph tools.'][this.step()];}
}
