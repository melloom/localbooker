/**
 * Content Filtering Service
 * Comprehensive system to detect and prevent offensive, racial, or inappropriate content
 */

export interface FilterResult {
  isApproved: boolean;
  confidence: number; // 0-1, higher means more confident it's inappropriate
  reasons: string[];
  suggestions?: string[];
  flaggedWords?: string[];
}

export interface ContentFilterConfig {
  strictMode: boolean; // If true, blocks more content
  allowModeration: boolean; // If true, allows manual review instead of blocking
  customBlockedWords: string[];
  customAllowedWords: string[];
}

class ContentFilterService {
  private config: ContentFilterConfig;
  
  // Comprehensive list of offensive words and phrases
  private blockedWords = new Set([
    // Racial slurs and offensive terms
    'nigger', 'nigga', 'n1gger', 'n1gga', 'nigg3r', 'nigg@',
    'faggot', 'fag', 'f4ggot', 'f4g', 'f@g',
    'kike', 'k1ke', 'kik3',
    'chink', 'ch1nk', 'ch1nky',
    'spic', 'sp1c', 'sp1ck',
    'wetback', 'w3tback',
    'towelhead', 't0welhead',
    'sandnigger', 'sandn1gger',
    'beaner', 'b3aner',
    'gook', 'g00k',
    'jap', 'j4p',
    'coon', 'c00n',
    'porchmonkey', 'porchm0nkey',
    'junglebunny', 'junglebunny',
    'ape', 'apes', 'monkey', 'monkeys', 'gorilla', 'gorillas', 'chimpanzee', 'chimpanzees',
    'baboon', 'baboons', 'orangutan', 'orangutans', 'mandrill', 'mandrills',
    
    // Additional racial and ethnic slurs
    'honky', 'h0nky', 'honkies', 'h0nk1es', 'honkey', 'h0nk3y', 'honkeys', 'h0nk3ys',
    'cracker', 'cr4ck3r', 'crackers', 'cr4ck3rs', 'cracka', 'cr4ck4', 'crackas', 'cr4ck4s',
    'redneck', 'r3dn3ck', 'rednecks', 'r3dn3cks', 'rednecked', 'r3dn3ck3d',
    'hillbilly', 'h1llb1lly', 'hillbillies', 'h1llb1ll1es', 'hillbillys', 'h1llb1llys',
    'whitey', 'wh1t3y', 'whiteys', 'wh1t3ys', 'whit3y', 'whit3ys',
    'blackie', 'bl4ck1e', 'blackies', 'bl4ck1es', 'blacky', 'bl4cky', 'blackys', 'bl4ckys',
    'brownie', 'br0wn1e', 'brownies', 'br0wn1es', 'browny', 'br0wny', 'brownys', 'br0wnys',
    'yellow', 'y3ll0w', 'yellows', 'y3ll0ws', 'yellowie', 'y3ll0w1e', 'yellowies', 'y3ll0w1es',
    'redskin', 'r3dsk1n', 'redskins', 'r3dsk1ns', 'redskinned', 'r3dsk1nn3d',
    'paleface', 'p4l3f4c3', 'palefaces', 'p4l3f4c3s', 'pale face', 'p4l3 f4c3',
    'halfbreed', 'h4lfbr33d', 'halfbreeds', 'h4lfbr33ds', 'half breed', 'h4lf br33d',
    'mulatto', 'mul4tt0', 'mulattos', 'mul4tt0s', 'mulattoes', 'mul4tt03s',
    'mestizo', 'm3st1z0', 'mestizos', 'm3st1z0s', 'mestiza', 'm3st1z4', 'mestizas', 'm3st1z4s',
    'quadroon', 'qu4dr00n', 'quadroons', 'qu4dr00ns', 'octoroon', '0ct0r00n', 'octoroons', '0ct0r00ns',
    
    // General profanity
    'fuck', 'fuckin', 'fucking', 'fucked', 'fucker', 'fuckers', 'fucks', 'fuckin', 'fuckings',
    'f4ck', 'f4cking', 'f4cked', 'f4cker', 'f4cks', 'f4ckin', 'f4ckings',
    'fuckface', 'f4ckf4c3', 'fuckfaces', 'f4ckf4c3s',
    'fuckhead', 'f4ckh34d', 'fuckheads', 'f4ckh34ds',
    'fuckwit', 'f4ckw1t', 'fuckwits', 'f4ckw1ts',
    'fucktard', 'f4ckt4rd', 'fucktards', 'f4ckt4rds',
    'fucknut', 'f4cknut', 'fucknuts', 'f4cknuts',
    'fuckwad', 'f4ckw4d', 'fuckwads', 'f4ckw4ds',
    'fuckstick', 'f4ckst1ck', 'fucksticks', 'f4ckst1cks',
    'fucktoy', 'f4ckt0y', 'fucktoys', 'f4ckt0ys',
    'fuckboy', 'f4ckb0y', 'fuckboys', 'f4ckb0ys',
    'fuckgirl', 'f4ckg1rl', 'fuckgirls', 'f4ckg1rls',
    'fuckhole', 'f4ckh0l3', 'fuckholes', 'f4ckh0l3s',
    'fuckbag', 'f4ckb4g', 'fuckbags', 'f4ckb4gs',
    'fuckbrain', 'f4ckbr41n', 'fuckbrains', 'f4ckbr41ns',
    'fuckbutt', 'f4ckbutt', 'fuckbutts', 'f4ckbutts',
    'fuckchop', 'f4ckch0p', 'fuckchops', 'f4ckch0ps',
    'fuckdick', 'f4ckd1ck', 'fuckdicks', 'f4ckd1cks',
    'fuckface', 'f4ckf4c3', 'fuckfaces', 'f4ckf4c3s',
    'fuckhead', 'f4ckh34d', 'fuckheads', 'f4ckh34ds',
    'fuckhole', 'f4ckh0l3', 'fuckholes', 'f4ckh0l3s',
    'fucknut', 'f4cknut', 'fucknuts', 'f4cknuts',
    'fuckstick', 'f4ckst1ck', 'fucksticks', 'f4ckst1cks',
    'fucktard', 'f4ckt4rd', 'fucktards', 'f4ckt4rds',
    'fucktoy', 'f4ckt0y', 'fucktoys', 'f4ckt0ys',
    'fuckwad', 'f4ckw4d', 'fuckwads', 'f4ckw4ds',
    'fuckwit', 'f4ckw1t', 'fuckwits', 'f4ckw1ts',
    'shit', 'shitting', 'shitted', 'shitter',
    'sh1t', 'sh1tting', 'sh1tted', 'sh1tter',
    'bitch', 'bitches', 'bitching', 'bitched',
    'b1tch', 'b1tches', 'b1tching', 'b1tched',
    'asshole', 'assholes', 'assh0le', 'assh0les',
    'bastard', 'bastards', 'b4stard', 'b4stards',
    'damn', 'damned', 'damning',
    'hell', 'hellish',
    'crap', 'crappy',
    'piss', 'pissing', 'pissed',
    'p1ss', 'p1ssing', 'p1ssed',
    
    // Sexual content
    'porn', 'pornography', 'p0rn', 'p0rnography', 'pornhub', 'p0rnhub', 'pornstar', 'p0rnst4r',
    'pornstars', 'p0rnst4rs', 'pornographic', 'p0rn0gr4ph1c', 'pornographically', 'p0rn0gr4ph1c4lly',
    'pornographer', 'p0rn0gr4ph3r', 'pornographers', 'p0rn0gr4ph3rs', 'pornograph', 'p0rn0gr4ph',
    'pornographs', 'p0rn0gr4phs', 'porny', 'p0rny', 'pornie', 'p0rn1e', 'pornies', 'p0rn1es',
    'sex', 'sexual', 'sexy', 's3x', 's3xual', 's3xy',
    'pussy', 'pussies', 'p4ssy', 'p4ssies',
    'dick', 'dicks', 'd1ck', 'd1cks',
    'cock', 'cocks', 'c0ck', 'c0cks',
    'penis', 'penises', 'p3nis', 'p3nises',
    'vagina', 'vaginas', 'v4gina', 'v4ginas',
    'boobs', 'boobies', 'b00bs', 'b00bies',
    'tits', 'titties', 't1ts', 't1tties',
    'breast', 'breasts', 'br3ast', 'br3asts',
    'nipple', 'nipples', 'n1pple', 'n1pples',
    'masturbate', 'masturbating', 'masturbation',
    'm4sturbate', 'm4sturbating', 'm4sturbation',
    'orgasm', 'orgasms', '0rgasm', '0rgasms',
    'cum', 'cumming', 'c0m', 'c0mming',
    'sperm', 's3rm',
    'ejaculate', 'ejaculation', '3jaculate', '3jaculation',
    
    // Violence and threats
    'kill', 'killing', 'killed', 'killer', 'killers', 'kills', 'killings', 'killable', 'killability',
    'k1ll', 'k1lling', 'k1lled', 'k1ller', 'k1llers', 'k1lls', 'k1llings', 'k1ll4bl3', 'k1ll4b1l1ty',
    'murder', 'murdering', 'murdered', 'murderer', 'murderers', 'murders', 'murderous', 'murderously',
    'm4rder', 'm4rdering', 'm4rdered', 'm4rderer', 'm4rderers', 'm4rders', 'm4rd3r0us', 'm4rd3r0usly',
    'assassinate', 'assassinating', 'assassinated', 'assassin', 'assassins', 'assassination', 'assassinations',
    '4ss4ss1n4t3', '4ss4ss1n4t1ng', '4ss4ss1n4t3d', '4ss4ss1n', '4ss4ss1ns', '4ss4ss1n4t10n', '4ss4ss1n4t10ns',
    'execute', 'executing', 'executed', 'execution', 'executions', 'executioner', 'executioners',
    '3x3cut3', '3x3cut1ng', '3x3cut3d', '3x3cut10n', '3x3cut10ns', '3x3cut10n3r', '3x3cut10n3rs',
    'slay', 'slaying', 'slain', 'slayer', 'slayers', 'slays', 'slayings',
    'sl4y', 'sl4y1ng', 'sl41n', 'sl4y3r', 'sl4y3rs', 'sl4ys', 'sl4y1ngs',
    'butcher', 'butchering', 'butchered', 'butchers', 'butchery', 'butcheries',
    'butch3r', 'butch3r1ng', 'butch3r3d', 'butch3rs', 'butch3ry', 'butch3r1es',
    'massacre', 'massacring', 'massacred', 'massacres', 'massacring', 'massacred',
    'm4ss4cr3', 'm4ss4cr1ng', 'm4ss4cr3d', 'm4ss4cr3s', 'm4ss4cr1ng', 'm4ss4cr3d',
    'genocide', 'genocidal', 'genocides', 'genocidally',
    'g3n0c1d3', 'g3n0c1d4l', 'g3n0c1d3s', 'g3n0c1d4lly',
    'holocaust', 'holocausts', 'holocaustic', 'holocaustically',
    'h0l0c4ust', 'h0l0c4usts', 'h0l0c4ust1c', 'h0l0c4ust1c4lly',
    'murder', 'murdering', 'murdered', 'murderer', 'murderers',
    'm4rder', 'm4rdering', 'm4rdered', 'm4rderer', 'm4rderers',
    'suicide', 'suicidal', 's4icide', 's4icidal',
    'bomb', 'bombing', 'bombed', 'bomber', 'bombers',
    'b0mb', 'b0mbing', 'b0mbed', 'b0mber', 'b0mbers',
    'terrorist', 'terrorism', 't3rrorist', 't3rrorism',
    'rape', 'raping', 'raped', 'rapist', 'rapists',
    'r4pe', 'r4ping', 'r4ped', 'r4pist', 'r4pists',
    'torture', 'torturing', 'tortured', 't0rture', 't0rturing', 't0rtured',
    'abuse', 'abusing', 'abused', 'abuser', 'abusers',
    'ab4se', 'ab4sing', 'ab4sed', 'ab4ser', 'ab4sers',
    
    // Drug-related
    'cocaine', 'c0caine', 'coke', 'c0ke', 'cocain', 'c0c41n', 'cocains', 'c0c41ns',
    'crack', 'cr4ck', 'crackhead', 'cr4ckh34d', 'crackheads', 'cr4ckh34ds', 'cracky', 'cr4cky',
    'crackie', 'cr4ck1e', 'crackies', 'cr4ck1es', 'crackish', 'cr4ck1sh', 'crackishly', 'cr4ck1shly',
    'crackpipe', 'cr4ckp1p3', 'crackpipes', 'cr4ckp1p3s', 'crackhouse', 'cr4ckh0us3', 'crackhouses', 'cr4ckh0us3s',
    'crackden', 'cr4ckd3n', 'crackdens', 'cr4ckd3ns', 'crackdealer', 'cr4ckd34l3r', 'crackdealers', 'cr4ckd34l3rs',
    'crackdealing', 'cr4ckd34l1ng', 'crackdealt', 'cr4ckd34lt', 'crackdeals', 'cr4ckd34ls',
    'heroin', 'h3roin', 'heroine', 'h3roine',
    'marijuana', 'm4rijuana', 'weed', 'w33d',
    'cannabis', 'c4nnabis', 'pot', 'p0t',
    'meth', 'm3th', 'methamphetamine', 'm3thamphetamine',
    'crack', 'cr4ck', 'crackhead', 'cr4ckhead',
    'ecstasy', '3cstasy', 'mdma', 'm3dma',
    'lsd', 'l3d', 'acid', '4cid',
    'pills', 'p1lls', 'tablets', 't4blets',
    'overdose', '0verdose', 'od', '0d',
    
    // Hate speech and discrimination
    'nazi', 'n4zi', 'nazis', 'n4zis', 'nazism', 'n4z1sm', 'nazistic', 'n4z1st1c', 'nazistically', 'n4z1st1c4lly',
    'nazification', 'n4z1f1c4t10n', 'nazified', 'n4z1f13d', 'nazify', 'n4z1fy', 'nazifying', 'n4z1fy1ng',
    'nazilike', 'n4z1l1k3', 'naziloving', 'n4z1l0v1ng', 'nazisympathizer', 'n4z1symp4th1z3r', 'nazisympathizers', 'n4z1symp4th1z3rs',
    'nazisympathizing', 'n4z1symp4th1z1ng', 'nazisympathized', 'n4z1symp4th1z3d', 'nazisympathize', 'n4z1symp4th1z3',
    'nazisupporting', 'n4z1supp0rt1ng', 'nazisupported', 'n4z1supp0rt3d', 'nazisupport', 'n4z1supp0rt', 'nazisupports', 'n4z1supp0rts',
    'naziapproving', 'n4z14ppr0v1ng', 'naziapproved', 'n4z14ppr0v3d', 'naziapprove', 'n4z14ppr0v3', 'naziapproves', 'n4z14ppr0v3s',
    'naziloving', 'n4z1l0v1ng', 'naziloved', 'n4z1l0v3d', 'nazilove', 'n4z1l0v3', 'naziloves', 'n4z1l0v3s',
    'naziadmiring', 'n4z14dm1r1ng', 'naziadmired', 'n4z14dm1r3d', 'naziadmire', 'n4z14dm1r3', 'naziadmires', 'n4z14dm1r3s',
    'nazirespecting', 'n4z1r3sp3ct1ng', 'nazirespected', 'n4z1r3sp3ct3d', 'nazirespect', 'n4z1r3sp3ct', 'nazirespects', 'n4z1r3sp3cts',
    'nazihonoring', 'n4z1h0n0r1ng', 'nazihonored', 'n4z1h0n0r3d', 'nazihonor', 'n4z1h0n0r', 'nazihonors', 'n4z1h0n0rs',
    'nazicelebrating', 'n4z1c3l3br4t1ng', 'nazicelebrated', 'n4z1c3l3br4t3d', 'nazicelebrate', 'n4z1c3l3br4t3', 'nazicelebrates', 'n4z1c3l3br4t3s',
    'nazipraising', 'n4z1pr41s1ng', 'nazipraised', 'n4z1pr41s3d', 'nazipraise', 'n4z1pr41s3', 'nazipraises', 'n4z1pr41s3s',
    'naziworshipping', 'n4z1w0rsh1pp1ng', 'naziworshipped', 'n4z1w0rsh1pp3d', 'naziworship', 'n4z1w0rsh1p', 'naziworships', 'n4z1w0rsh1ps',
    'nazidefending', 'n4z1d3f3nd1ng', 'nazidefended', 'n4z1d3f3nd3d', 'nazidefend', 'n4z1d3f3nd', 'nazidefends', 'n4z1d3f3nds',
    'naziprotecting', 'n4z1pr0t3ct1ng', 'naziprotected', 'n4z1pr0t3ct3d', 'naziprotect', 'n4z1pr0t3ct', 'naziprotects', 'n4z1pr0t3cts',
    'nazisupporting', 'n4z1supp0rt1ng', 'nazisupported', 'n4z1supp0rt3d', 'nazisupport', 'n4z1supp0rt', 'nazisupports', 'n4z1supp0rts',
    'naziapproving', 'n4z14ppr0v1ng', 'naziapproved', 'n4z14ppr0v3d', 'naziapprove', 'n4z14ppr0v3', 'naziapproves', 'n4z14ppr0v3s',
    'naziloving', 'n4z1l0v1ng', 'naziloved', 'n4z1l0v3d', 'nazilove', 'n4z1l0v3', 'naziloves', 'n4z1l0v3s',
    'naziadmiring', 'n4z14dm1r1ng', 'naziadmired', 'n4z14dm1r3d', 'naziadmire', 'n4z14dm1r3', 'naziadmires', 'n4z14dm1r3s',
    'nazirespecting', 'n4z1r3sp3ct1ng', 'nazirespected', 'n4z1r3sp3ct3d', 'nazirespect', 'n4z1r3sp3ct', 'nazirespects', 'n4z1r3sp3cts',
    'nazihonoring', 'n4z1h0n0r1ng', 'nazihonored', 'n4z1h0n0r3d', 'nazihonor', 'n4z1h0n0r', 'nazihonors', 'n4z1h0n0rs',
    'nazicelebrating', 'n4z1c3l3br4t1ng', 'nazicelebrated', 'n4z1c3l3br4t3d', 'nazicelebrate', 'n4z1c3l3br4t3', 'nazicelebrates', 'n4z1c3l3br4t3s',
    'nazipraising', 'n4z1pr41s1ng', 'nazipraised', 'n4z1pr41s3d', 'nazipraise', 'n4z1pr41s3', 'nazipraises', 'n4z1pr41s3s',
    'naziworshipping', 'n4z1w0rsh1pp1ng', 'naziworshipped', 'n4z1w0rsh1pp3d', 'naziworship', 'n4z1w0rsh1p', 'naziworships', 'n4z1w0rsh1ps',
    'nazidefending', 'n4z1d3f3nd1ng', 'nazidefended', 'n4z1d3f3nd3d', 'nazidefend', 'n4z1d3f3nd', 'nazidefends', 'n4z1d3f3nds',
    'naziprotecting', 'n4z1pr0t3ct1ng', 'naziprotected', 'n4z1pr0t3ct3d', 'naziprotect', 'n4z1pr0t3ct', 'naziprotects', 'n4z1pr0t3cts',
    'hitler', 'h1tler', 'adolf', '4dolf',
    'holocaust', 'h0locaust',
    'genocide', 'g3nocide',
    'supremacist', 'supremacists', 'supremacy',
    'white power', 'wh1te power',
    'black power', 'bl4ck power',
    'kkk', 'k3k', 'ku klux klan',
    'skinhead', 'sk1nhead', 'skinheads', 'sk1nheads',
    'fascist', 'f4scist', 'fascists', 'f4scists',
    'racist', 'r4cist', 'racists', 'r4cists',
    'sexist', 's3xist', 'sexists', 's3xists',
    'homophobic', 'homophobe', 'homophobes',
    'transphobic', 'transphobe', 'transphobes',
    'islamophobic', 'islamophobe', 'islamophobes',
    'antisemitic', 'antisemite', 'antisemites',
    
    // Scam and fraud terms - Extensive list
    'scam', 'scammer', 'scammers', 'scamming', 'scammed', 'scams', 'scammy', 'scammish', 'scammishly',
    's4m', 's4mm3r', 's4mm3rs', 's4mm1ng', 's4mm3d', 's4ms', 's4mmy', 's4mm1sh', 's4mm1shly',
    'fraud', 'fraudster', 'fraudsters', 'fraudulent', 'fraudulently', 'fraudulence', 'fraudulences',
    'fr4ud', 'fr4udst3r', 'fr4udst3rs', 'fr4udul3nt', 'fr4udul3ntly', 'fr4udul3nc3', 'fr4udul3nc3s',
    'fake', 'f4ke', 'faker', 'f4ker', 'fakes', 'f4k3s', 'fakers', 'f4k3rs', 'faking', 'f4k1ng', 'faked', 'f4k3d',
    'phishing', 'ph1shing', 'phisher', 'ph1sh3r', 'phishers', 'ph1sh3rs', 'phished', 'ph1sh3d', 'phishes', 'ph1sh3s',
    'identity theft', 'id theft', 'steal identity', 'st34l 1d3nt1ty', 'identity stealer', '1d3nt1ty st34l3r',
    'credit card fraud', 'cc fraud', 'cr3d1t c4rd fr4ud', 'c3 fr4ud', 'credit fraud', 'cr3d1t fr4ud',
    'money laundering', 'laundering', 'm0n3y l4und3r1ng', 'l4und3r1ng', 'launder', 'l4und3r', 'laundered', 'l4und3r3d',
    'ponzi', 'p0nz1', 'ponzis', 'p0nz1s', 'ponzi scheme', 'p0nz1 sch3m3', 'ponzi schemes', 'p0nz1 sch3m3s',
    'pyramid scheme', 'pyr4m1d sch3m3', 'pyramid schemes', 'pyr4m1d sch3m3s', 'pyramid', 'pyr4m1d', 'pyramids', 'pyr4m1ds',
    'get rich quick', 'g3t r1ch qu1ck', 'get rich schemes', 'g3t r1ch sch3m3s', 'get rich fast', 'g3t r1ch f4st',
    'work from home scam', 'wfh scam', 'w0rk fr0m h0m3 s4m', 'wfh s4m', 'work from home fraud', 'w0rk fr0m h0m3 fr4ud',
    'mlm scam', 'mlm s4m', 'multi level marketing scam', 'mult1 l3v3l m4rk3t1ng s4m',
    'investment scam', '1nv3stm3nt s4m', 'investment fraud', '1nv3stm3nt fr4ud', 'investment scheme', '1nv3stm3nt sch3m3',
    'crypto scam', 'crypt0 s4m', 'cryptocurrency scam', 'crypt0curr3ncy s4m', 'bitcoin scam', 'b1tc01n s4m',
    'forex scam', 'f0r3x s4m', 'forex fraud', 'f0r3x fr4ud', 'forex scheme', 'f0r3x sch3m3',
    'binary options scam', 'b1n4ry 0pt10ns s4m', 'binary options fraud', 'b1n4ry 0pt10ns fr4ud',
    'romance scam', 'r0m4nc3 s4m', 'romance fraud', 'r0m4nc3 fr4ud', 'romance scheme', 'r0m4nc3 sch3m3',
    'catfish', 'c4tf1sh', 'catfishing', 'c4tf1sh1ng', 'catfished', 'c4tf1sh3d', 'catfishes', 'c4tf1sh3s',
    'catfisher', 'c4tf1sh3r', 'catfishers', 'c4tf1sh3rs', 'catfishy', 'c4tf1shy', 'catfishies', 'c4tf1sh1es',
    'sugar daddy scam', 'sug4r d4ddy s4m', 'sugar daddy fraud', 'sug4r d4ddy fr4ud', 'sugar daddy scheme', 'sug4r d4ddy sch3m3',
    'sugar baby scam', 'sug4r b4by s4m', 'sugar baby fraud', 'sug4r b4by fr4ud', 'sugar baby scheme', 'sug4r b4by sch3m3',
    'lottery scam', 'l0tt3ry s4m', 'lottery fraud', 'l0tt3ry fr4ud', 'lottery scheme', 'l0tt3ry sch3m3',
    'inheritance scam', '1nh3r1t4nc3 s4m', 'inheritance fraud', '1nh3r1t4nc3 fr4ud', 'inheritance scheme', '1nh3r1t4nc3 sch3m3',
    'tax scam', 't4x s4m', 'tax fraud', 't4x fr4ud', 'tax scheme', 't4x sch3m3', 'tax evasion', 't4x 3v4s10n',
    'insurance scam', '1nsur4nc3 s4m', 'insurance fraud', '1nsur4nc3 fr4ud', 'insurance scheme', '1nsur4nc3 sch3m3',
    'medical scam', 'm3d1c4l s4m', 'medical fraud', 'm3d1c4l fr4ud', 'medical scheme', 'm3d1c4l sch3m3',
    'charity scam', 'ch4r1ty s4m', 'charity fraud', 'ch4r1ty fr4ud', 'charity scheme', 'ch4r1ty sch3m3',
    'religion scam', 'r3l1g10n s4m', 'religion fraud', 'r3l1g10n fr4ud', 'religion scheme', 'r3l1g10n sch3m3',
    'spiritual scam', 'sp1r1tu4l s4m', 'spiritual fraud', 'sp1r1tu4l fr4ud', 'spiritual scheme', 'sp1r1tu4l sch3m3',
    'psychic scam', 'psych1c s4m', 'psychic fraud', 'psych1c fr4ud', 'psychic scheme', 'psych1c sch3m3',
    'astrology scam', '4str0l0gy s4m', 'astrology fraud', '4str0l0gy fr4ud', 'astrology scheme', '4str0l0gy sch3m3',
    'tarot scam', 't4r0t s4m', 'tarot fraud', 't4r0t fr4ud', 'tarot scheme', 't4r0t sch3m3',
    'palm reading scam', 'p4lm r34d1ng s4m', 'palm reading fraud', 'p4lm r34d1ng fr4ud', 'palm reading scheme', 'p4lm r34d1ng sch3m3',
    'crystal healing scam', 'cryst4l h34l1ng s4m', 'crystal healing fraud', 'cryst4l h34l1ng fr4ud', 'crystal healing scheme', 'cryst4l h34l1ng sch3m3',
    'energy healing scam', '3n3rgy h34l1ng s4m', 'energy healing fraud', '3n3rgy h34l1ng fr4ud', 'energy healing scheme', '3n3rgy h34l1ng sch3m3',
    'reiki scam', 'r31k1 s4m', 'reiki fraud', 'r31k1 fr4ud', 'reiki scheme', 'r31k1 sch3m3',
    'acupuncture scam', '4cupunctur3 s4m', 'acupuncture fraud', '4cupunctur3 fr4ud', 'acupuncture scheme', '4cupunctur3 sch3m3',
    'homeopathy scam', 'h0m30p4thy s4m', 'homeopathy fraud', 'h0m30p4thy fr4ud', 'homeopathy scheme', 'h0m30p4thy sch3m3',
    'naturopathy scam', 'n4tur0p4thy s4m', 'naturopathy fraud', 'n4tur0p4thy fr4ud', 'naturopathy scheme', 'n4tur0p4thy sch3m3',
    'chiropractic scam', 'ch1r0pr4ct1c s4m', 'chiropractic fraud', 'ch1r0pr4ct1c fr4ud', 'chiropractic scheme', 'ch1r0pr4ct1c sch3m3',
    'massage therapy scam', 'm4ss4g3 th3r4py s4m', 'massage therapy fraud', 'm4ss4g3 th3r4py fr4ud', 'massage therapy scheme', 'm4ss4g3 th3r4py sch3m3',
    'physical therapy scam', 'phys1c4l th3r4py s4m', 'physical therapy fraud', 'phys1c4l th3r4py fr4ud', 'physical therapy scheme', 'phys1c4l th3r4py sch3m3',
    'occupational therapy scam', '0ccup4t10n4l th3r4py s4m', 'occupational therapy fraud', '0ccup4t10n4l th3r4py fr4ud', 'occupational therapy scheme', '0ccup4t10n4l th3r4py sch3m3',
    'speech therapy scam', 'sp33ch th3r4py s4m', 'speech therapy fraud', 'sp33ch th3r4py fr4ud', 'speech therapy scheme', 'sp33ch th3r4py sch3m3',
    'occupational therapy scam', '0ccup4t10n4l th3r4py s4m', 'occupational therapy fraud', '0ccup4t10n4l th3r4py fr4ud', 'occupational therapy scheme', '0ccup4t10n4l th3r4py sch3m3',
    'speech therapy scam', 'sp33ch th3r4py s4m', 'speech therapy fraud', 'sp33ch th3r4py fr4ud', 'speech therapy scheme', 'sp33ch th3r4py sch3m3',
    
    // Spam and unwanted content
    'spam', 'sp4m', 'spammer', 'sp4mmer',
    'clickbait', 'cl1ckbait',
    'fake news', 'f4ke news',
    'misinformation', 'disinformation',
    'bot', 'b0t', 'bots', 'b0ts',
    'automated', '4utomated',
    'follow for follow', 'f4f', 'follow back',
    'like for like', 'l4l', 'like back',
    'dm me', 'd1m me', 'direct message',
    'check my bio', 'check my l1nk',
    'link in bio', 'l1nk in bio',
    
    // Inappropriate business terms
    'escort', 'escorts', '3scort', '3scorts',
    'prostitute', 'prostitution', 'pr0stitute', 'pr0stitution',
    'massage parlor', 'massage parlour',
    'adult entertainment', '4dult entertainment',
    'strip club', 'str1p club',
    'brothel', 'br0thel', 'brothels', 'br0thels',
    'call girl', 'call g1rl', 'call girls', 'call g1rls',
    'hooker', 'h00ker', 'hookers', 'h00kers',
    'john', 'j0hn', 'johns', 'j0hns',
    'pimp', 'p1mp', 'pimps', 'p1mps',
    'pimping', 'p1mping', 'pimped', 'p1mped',
    'sugar daddy', 'sug4r d4ddy', 'sugar daddies', 'sug4r d4dd1es',
    'sugar baby', 'sug4r b4by', 'sugar babies', 'sug4r b4b1es',
    'gold digger', 'g0ld d1gg3r', 'gold diggers', 'g0ld d1gg3rs',
    'trophy wife', 'tr0phy w1f3', 'trophy wives', 'tr0phy w1v3s',
    'kept woman', 'k3pt w0m4n', 'kept women', 'k3pt w0m3n',
    'mistress', 'm1str3ss', 'mistresses', 'm1str3ss3s',
    'concubine', 'c0ncub1n3', 'concubines', 'c0ncub1n3s',
    'courtesan', 'c0urt3s4n', 'courtesans', 'c0urt3s4ns',
    'geisha', 'g31sh4', 'geishas', 'g31sh4s',
    'hostess', 'h0st3ss', 'hostesses', 'h0st3ss3s',
    'hostess club', 'h0st3ss club', 'hostess clubs', 'h0st3ss clubs',
    'karaoke bar', 'k4r40k3 b4r', 'karaoke bars', 'k4r40k3 b4rs',
    'soapland', 's04pl4nd', 'soaplands', 's04pl4nds',
    'love hotel', 'l0v3 h0t3l', 'love hotels', 'l0v3 h0t3ls',
    'sex hotel', 's3x h0t3l', 'sex hotels', 's3x h0t3ls',
    'adult hotel', '4dult h0t3l', 'adult hotels', '4dult h0t3ls',
    'adult motel', '4dult m0t3l', 'adult motels', '4dult m0t3ls',
    'adult inn', '4dult 1nn', 'adult inns', '4dult 1nns',
    'adult lodge', '4dult l0dg3', 'adult lodges', '4dult l0dg3s',
    'adult resort', '4dult r3s0rt', 'adult resorts', '4dult r3s0rts',
    'adult spa', '4dult sp4', 'adult spas', '4dult sp4s',
    'adult sauna', '4dult s4un4', 'adult saunas', '4dult s4un4s',
    'adult bathhouse', '4dult b4thh0us3', 'adult bathhouses', '4dult b4thh0us3s',
    'adult bath', '4dult b4th', 'adult baths', '4dult b4ths',
    'adult shower', '4dult sh0w3r', 'adult showers', '4dult sh0w3rs',
    'adult steam', '4dult st34m', 'adult steams', '4dult st34ms',
    'adult steam room', '4dult st34m r00m', 'adult steam rooms', '4dult st34m r00ms',
    'adult steam bath', '4dult st34m b4th', 'adult steam baths', '4dult st34m b4ths',
    'adult steam shower', '4dult st34m sh0w3r', 'adult steam showers', '4dult st34m sh0w3rs',
    'adult steam sauna', '4dult st34m s4un4', 'adult steam saunas', '4dult st34m s4un4s',
    'adult steam bathhouse', '4dult st34m b4thh0us3', 'adult steam bathhouses', '4dult st34m b4thh0us3s',
    
    // Additional variations and leetspeak
    'h4te', 'h8', 'h8te',
    'st00pid', 'stup1d', 'stoopid',
    'ret4rd', 'retard', 'retarded',
    'l4me', 'lame', 'lamer',
    'l0ser', 'loser', 'losers',
    'n00b', 'noob', 'newbie',
    'g4y', 'gay', 'gays',
    'l3sb0', 'lesbo', 'lesbian',
    'tr4nny', 'tranny', 'trans',
    'shemale', 'sh3male', 'shemales', 'sh3males',
    'ladyboy', 'l4dyboy', 'ladyboys', 'l4dyboys',
    'crossdresser', 'cr0ssdresser', 'crossdressers', 'cr0ssdressers',
    'h4te', 'h8', 'h8te', 'h4t3', 'h4t3r', 'h4t3rs', 'h4t3d', 'h4t1ng',
    'st00pid', 'stup1d', 'stoopid', 'st00p1d', 'st00p1ds', 'st00p1dly', 'st00p1d1ty',
    'ret4rd', 'retard', 'retarded', 'r3t4rd', 'r3t4rd3d', 'r3t4rd1ng', 'r3t4rd1ty',
    'l4me', 'lame', 'lamer', 'l4m3r', 'l4m3rs', 'l4m3ly', 'l4m3n3ss',
    'l0ser', 'loser', 'losers', 'l0s3r', 'l0s3rs', 'l0s3ly', 'l0s3n3ss',
    'n00b', 'noob', 'newbie', 'n00b1e', 'n00b1es', 'n00b1sh', 'n00b1shly',
    'g4y', 'gay', 'gays', 'g4ys', 'g4yly', 'g4yn3ss', 'g4y1sh', 'g4y1shly',
    'l3sb0', 'lesbo', 'lesbian', 'l3sb14n', 'l3sb14ns', 'l3sb14nly', 'l3sb14n1ty',
    'tr4nny', 'tranny', 'trans', 'tr4ns', 'tr4nsly', 'tr4nsn3ss', 'tr4ns1sh', 'tr4ns1shly',
    'shemale', 'sh3male', 'shemales', 'sh3m4l3s', 'sh3m4l3ly', 'sh3m4l3n3ss', 'sh3m4l31sh', 'sh3m4l31shly',
    'ladyboy', 'l4dyboy', 'ladyboys', 'l4dyb0ys', 'l4dyb0yly', 'l4dyb0yn3ss', 'l4dyb0y1sh', 'l4dyb0y1shly',
    'crossdresser', 'cr0ssdresser', 'crossdressers', 'cr0ssdr3ss3rs', 'cr0ssdr3ss3rly', 'cr0ssdr3ss3rn3ss', 'cr0ssdr3ss3r1sh', 'cr0ssdr3ss3r1shly',
    'drag queen', 'dr4g qu33n', 'drag queens', 'dr4g qu33ns', 'dr4g qu33nly', 'dr4g qu33nn3ss', 'dr4g qu33n1sh', 'dr4g qu33n1shly',
    'drag king', 'dr4g k1ng', 'drag kings', 'dr4g k1ngs', 'dr4g k1ngly', 'dr4g k1ngn3ss', 'dr4g k1ng1sh', 'dr4g k1ng1shly',
    'drag queen', 'dr4g queen', 'drag queens', 'dr4g queens',
    'drag king', 'dr4g king', 'drag kings', 'dr4g kings',
    
    // Additional sexual orientation slurs
    'dyke', 'd1k3', 'dykes', 'd1k3s', 'dike', 'd1k3', 'dikes', 'd1k3s',
    'lesbo', 'l3sb0', 'lesbos', 'l3sb0s', 'lesbian', 'l3sb14n', 'lesbians', 'l3sb14ns',
    'butch', 'butch3s', 'butches', 'butch1es', 'butchy', 'butch1es',
    'femme', 'f3mm3', 'femmes', 'f3mm3s', 'femmy', 'f3mmy', 'femmys', 'f3mmys',
    'queer', 'qu33r', 'queers', 'qu33rs', 'queerie', 'qu33r1e', 'queeries', 'qu33r1es',
    'fairy', 'f41ry', 'fairies', 'f41r1es', 'fairyboy', 'f41ryb0y', 'fairyboys', 'f41ryb0ys',
    'pansy', 'p4nsy', 'pansies', 'p4ns1es', 'pansys', 'p4nsys',
    'sissy', 's1ssy', 'sissies', 's1ss1es', 'sissys', 's1ssys',
    'twink', 'tw1nk', 'twinks', 'tw1nks', 'twinky', 'tw1nky', 'twinkies', 'tw1nk1es',
    'bear', 'b34r', 'bears', 'b34rs', 'bearish', 'b34r1sh',
    'otter', '0tt3r', 'otters', '0tt3rs', 'otterish', '0tt3r1sh',
    'wolf', 'w0lf', 'wolves', 'w0lv3s', 'wolfish', 'w0lf1sh',
    'cub', 'cubby', 'cubbies', 'cubbys', 'cubish',
    'daddy', 'd4ddy', 'daddies', 'd4dd1es', 'daddys', 'd4ddys',
    'sugar daddy', 'sug4r d4ddy', 'sugar daddies', 'sug4r d4dd1es',
    'cougar', 'c0ug4r', 'cougars', 'c0ug4rs', 'cougarish', 'c0ug4r1sh',
    'milf', 'm1lf', 'milfs', 'm1lfs', 'milfy', 'm1lfy', 'milfies', 'm1lf1es',
    'gilf', 'g1lf', 'gilfs', 'g1lfs', 'gilfy', 'g1lfy', 'gilfies', 'g1lf1es',
    'dilf', 'd1lf', 'dilfs', 'd1lfs', 'dilfy', 'd1lfy', 'dilfies', 'd1lf1es',
  ]);

  // Words that might be false positives in business context
  private businessContextWords = new Set([
    'massage', 'therapy', 'therapeutic', 'wellness', 'spa',
    'beauty', 'salon', 'barber', 'hair', 'nail', 'skin',
    'fitness', 'gym', 'personal trainer', 'coach', 'training',
    'consulting', 'consultant', 'advisor', 'expert', 'specialist',
    'photography', 'photographer', 'photo', 'studio', 'portrait',
    'tutoring', 'tutor', 'education', 'learning', 'teaching',
    'repair', 'fix', 'maintenance', 'service', 'technician',
    'pet', 'animal', 'veterinary', 'vet', 'grooming',
    'cleaning', 'housekeeping', 'janitorial', 'maintenance',
    'security', 'guard', 'protection', 'safety',
    'legal', 'lawyer', 'attorney', 'law', 'justice',
    'medical', 'doctor', 'nurse', 'healthcare', 'clinic',
    'dental', 'dentist', 'orthodontist', 'oral',
    'mental health', 'counseling', 'therapy', 'psychologist',
    'financial', 'accounting', 'bookkeeping', 'tax', 'investment',
    'real estate', 'property', 'housing', 'rental',
    'automotive', 'car', 'vehicle', 'auto', 'mechanic',
    'technology', 'computer', 'software', 'IT', 'tech',
    'marketing', 'advertising', 'promotion', 'branding',
    'event', 'wedding', 'party', 'celebration', 'catering',
    'food', 'restaurant', 'cafe', 'bakery', 'catering',
    'retail', 'store', 'shop', 'boutique', 'market',
    'transportation', 'delivery', 'shipping', 'logistics',
    'construction', 'contractor', 'builder', 'renovation',
    'landscaping', 'gardening', 'lawn', 'outdoor',
    'interior design', 'decorating', 'furniture', 'home',
    'travel', 'tourism', 'vacation', 'hotel', 'booking'
  ]);

  constructor(config: Partial<ContentFilterConfig> = {}) {
    this.config = {
      strictMode: false,
      allowModeration: true,
      customBlockedWords: [],
      customAllowedWords: [],
      ...config
    };
    
    // Add custom blocked words to the set
    this.config.customBlockedWords.forEach(word => 
      this.blockedWords.add(word.toLowerCase())
    );
  }

  /**
   * Main filtering function
   */
  public filterContent(content: string, context: 'business_name' | 'service_name' | 'customer_name' | 'general' = 'general'): FilterResult {
    if (!content || typeof content !== 'string') {
      return { isApproved: true, confidence: 0, reasons: [] };
    }

    const normalizedContent = this.normalizeText(content);
    const words = this.extractWords(normalizedContent);
    
    const flaggedWords: string[] = [];
    const reasons: string[] = [];
    let confidence = 0;

    // Check each word against blocked list
    for (const word of words) {
      if (this.blockedWords.has(word)) {
        flaggedWords.push(word);
        confidence += 0.8; // High confidence for exact matches
        reasons.push(`Contains blocked word: "${word}"`);
      } else if (this.isLeetspeak(word)) {
        const decoded = this.decodeLeetspeak(word);
        if (this.blockedWords.has(decoded)) {
          flaggedWords.push(word);
          confidence += 0.9; // Very high confidence for leetspeak
          reasons.push(`Contains leetspeak blocked word: "${word}" (decoded: "${decoded}")`);
        }
      }
    }

    // Check for suspicious patterns
    const patternFlags = this.checkSuspiciousPatterns(normalizedContent);
    flaggedWords.push(...patternFlags.words);
    reasons.push(...patternFlags.reasons);
    confidence += patternFlags.confidence;

    // Check for business context (reduce false positives)
    if (context === 'business_name' || context === 'service_name') {
      const businessContext = this.checkBusinessContext(normalizedContent);
      if (businessContext.isBusinessRelated) {
        confidence *= 0.3; // Reduce confidence for business-related content
        reasons.push('Content appears to be business-related');
      }
    }

    // Apply strict mode
    if (this.config.strictMode) {
      confidence *= 1.5; // Increase sensitivity
    }

    // Cap confidence at 1.0
    confidence = Math.min(confidence, 1.0);

    const isApproved = confidence < 0.5; // Threshold for approval

    return {
      isApproved,
      confidence,
      reasons,
      flaggedWords,
      suggestions: isApproved ? [] : this.generateSuggestions(content, flaggedWords)
    };
  }

  /**
   * Normalize text for better matching
   */
  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  /**
   * Extract individual words from text
   */
  private extractWords(text: string): string[] {
    return text.split(/\s+/).filter(word => word.length > 0);
  }

  /**
   * Check if word contains leetspeak
   */
  private isLeetspeak(word: string): boolean {
    return /[0-9@#$%&*]/.test(word);
  }

  /**
   * Decode leetspeak to normal text
   */
  private decodeLeetspeak(word: string): string {
    const leetMap: { [key: string]: string } = {
      '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's',
      '6': 'g', '7': 't', '8': 'b', '9': 'g',
      '@': 'a', '#': 'h', '$': 's', '%': 'p', '&': 'a',
      '*': 'a'
    };

    return word
      .split('')
      .map(char => leetMap[char] || char)
      .join('');
  }

  /**
   * Check for suspicious patterns
   */
  private checkSuspiciousPatterns(text: string): { words: string[], reasons: string[], confidence: number } {
    const words: string[] = [];
    const reasons: string[] = [];
    let confidence = 0;

    // Check for repeated characters (spam-like)
    if (/(.)\1{3,}/.test(text)) {
      words.push('repeated characters');
      reasons.push('Contains suspicious repeated characters');
      confidence += 0.3;
    }

    // Check for excessive numbers
    const numberCount = (text.match(/\d/g) || []).length;
    if (numberCount > text.length * 0.5) {
      words.push('excessive numbers');
      reasons.push('Contains excessive numbers');
      confidence += 0.2;
    }

    // Check for excessive special characters
    const specialCount = (text.match(/[^a-z0-9\s]/g) || []).length;
    if (specialCount > text.length * 0.3) {
      words.push('excessive special characters');
      reasons.push('Contains excessive special characters');
      confidence += 0.2;
    }

    // Check for suspicious word combinations
    const suspiciousCombos = [
      /free\s+money/i,
      /get\s+rich\s+quick/i,
      /work\s+from\s+home/i,
      /make\s+money\s+fast/i,
      /no\s+experience\s+needed/i,
      /guaranteed\s+income/i,
      /click\s+here/i,
      /limited\s+time\s+offer/i
    ];

    for (const pattern of suspiciousCombos) {
      if (pattern.test(text)) {
        words.push('suspicious combination');
        reasons.push('Contains suspicious word combination');
        confidence += 0.4;
        break;
      }
    }

    return { words, reasons, confidence };
  }

  /**
   * Check if content is business-related
   */
  private checkBusinessContext(text: string): { isBusinessRelated: boolean, confidence: number } {
    const words = this.extractWords(text);
    let businessWordCount = 0;

    for (const word of words) {
      if (this.businessContextWords.has(word)) {
        businessWordCount++;
      }
    }

    const businessRatio = businessWordCount / words.length;
    return {
      isBusinessRelated: businessRatio > 0.3,
      confidence: businessRatio
    };
  }

  /**
   * Generate suggestions for flagged content
   */
  private generateSuggestions(originalContent: string, flaggedWords: string[]): string[] {
    const suggestions: string[] = [];
    
    // Generic suggestions
    suggestions.push('Please use professional and appropriate language');
    suggestions.push('Avoid offensive, discriminatory, or inappropriate terms');
    suggestions.push('Consider using industry-standard terminology');
    
    // Specific suggestions based on context
    if (flaggedWords.some(word => this.blockedWords.has(word) && word.includes('massage'))) {
      suggestions.push('Consider using "therapeutic massage" or "wellness services"');
    }
    
    if (flaggedWords.some(word => this.blockedWords.has(word) && word.includes('beauty'))) {
      suggestions.push('Consider using "beauty services" or "aesthetic services"');
    }

    return suggestions;
  }

  /**
   * Update configuration
   */
  public updateConfig(newConfig: Partial<ContentFilterConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update blocked words if custom words changed
    if (newConfig.customBlockedWords) {
      this.config.customBlockedWords.forEach(word => 
        this.blockedWords.add(word.toLowerCase())
      );
    }
  }

  /**
   * Get current configuration
   */
  public getConfig(): ContentFilterConfig {
    return { ...this.config };
  }

  /**
   * Add custom blocked word
   */
  public addBlockedWord(word: string): void {
    this.blockedWords.add(word.toLowerCase());
    if (!this.config.customBlockedWords.includes(word)) {
      this.config.customBlockedWords.push(word);
    }
  }

  /**
   * Remove custom blocked word
   */
  public removeBlockedWord(word: string): void {
    this.blockedWords.delete(word.toLowerCase());
    this.config.customBlockedWords = this.config.customBlockedWords.filter(w => w !== word);
  }

  /**
   * Test content without blocking (for admin testing)
   */
  public testContent(content: string, context?: 'business_name' | 'service_name' | 'customer_name' | 'general'): FilterResult {
    return this.filterContent(content, context);
  }
}

// Export singleton instance
export const contentFilter = new ContentFilterService();

// Export class for custom instances
export { ContentFilterService };