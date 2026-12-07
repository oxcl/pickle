export const GAMES = {
  duel: {name:'Duel', icon:'⚔', description:'A little head-to-head. Which one wins?', cost:4, min:2},
  tug: {name:'Tug of War', icon:'↔', description:'Pull toward the one that matters more.', cost:7, min:2},
  winner: {name:'Pick a Winner', icon:'♛', description:'One gets the spotlight. Pick your favorite.', cost:7, min:3},
  bestworst: {name:'Best & Worst', icon:'↕', description:'Pick your most important, then your least.', cost:10, min:3},
  fix: {name:'Fix the Machine', icon:'✦', description:'Is the highlighted item in the right place?', cost:7, min:3},
  mini: {name:'Mini Ranking', icon:'≡', description:'Arrange these from most to least important.', cost:14, min:3},
  easy: {name:'Easy Choice', icon:'◇', description:'Which pair is easier to decide? Then pick a winner.', cost:10, min:4},
  mind: {name:'Read Your Mind', icon:'☁', description:'A little prediction. Am I getting you?', cost:5, min:2},
  line: {name:'Draw the Line', icon:'—', description:'Move items across your line of importance.', cost:12, min:3},
  save: {name:'Save Two', icon:'♡', description:'Only two can come along. Who do you save?', cost:9, min:3},
  gap: {name:'Mind the Gap', icon:'⋯', description:'More important goes further right. Space shows the difference.', cost:16, min:3},
  tier: {name:'Tier List', icon:'▦', description:'Give each item a home. S is highest, C is lowest.', cost:15, min:3},
  coins: {name:'Spend Your Coins', icon:'◉', description:'Ten coins. Spend them on what matters to you.', cost:14, min:3},
  place: {name:'Find Its Place', icon:'⌁', description:'Where does the highlighted item belong?', cost:9, min:3},
} as const;
export type GameType = keyof typeof GAMES;
export type Item = {id:string; text:string};
export type Answer = {choice?:string; second?:string; equal?:boolean; strength?:number; order?:string[]; values?:Record<string,number>; selected?:string[]; pair?:number; direction?:number; position?:number};
export type Observation = {id:string; game:GameType; items:string[]; answer:Answer; ms:number; at:number; confidence?:number; predictedGain?:number; timingTrusted?:boolean; source?:'manual'};
export type Game = {type:GameType; items:string[]; reason:string; gain:number; cost:number; serial:number};
export type List = {id:string; name:string; items:Item[]; events:Observation[]; created:number; draft?:{game:Game; answer:Answer}};
export type Settings = {theme:'light'|'dark'|'system'; sound:boolean; haptics:boolean; games:Record<GameType,{enabled:boolean; preference:number}>};
export type State = {version:1; lists:List[]; active:string; settings:Settings; onboarded:boolean};
export type Posterior = {ids:string[]; mean:number[]; covariance:number[][]; order:string[]; confidence:number; ranks:Record<string,{mean:number; sd:number; certainty:number}>};
export const defaultSettings = ():Settings => ({theme:'system',sound:false,haptics:true,games:Object.fromEntries(Object.keys(GAMES).map(k=>[k,{enabled:true,preference:1}])) as Settings['games']});
