
// MATCH (n) DETACH DELETE n;

CREATE
  // ---------- PLAYERS ----------
  (lebron:PLAYER  {name:'LeBron James',      age:39, number:23, height:206, weight:113}),
  (ad:PLAYER      {name:'Anthony Davis',     age:31, number:3,  height:208, weight:115}),
  (curry:PLAYER   {name:'Stephen Curry',     age:36, number:30, height:188, weight:84}),
  (klay:PLAYER    {name:'Klay Thompson',     age:34, number:11, height:198, weight:98}),
  (kd:PLAYER      {name:'Kevin Durant',      age:35, number:35, height:211, weight:109}),
  (booker:PLAYER  {name:'Devin Booker',      age:28, number:1,  height:196, weight:93}),
  (giannis:PLAYER {name:'Giannis Antetokounmpo', age:30, number:34, height:211, weight:110}),
  (lillard:PLAYER {name:'Damian Lillard',    age:34, number:0,  height:188, weight:88}),
  (jokic:PLAYER   {name:'Nikola Jokic',      age:29, number:15, height:211, weight:128}),
  (murray:PLAYER  {name:'Jamal Murray',      age:27, number:27, height:193, weight:97}),
  (tatum:PLAYER   {name:'Jayson Tatum',      age:26, number:0,  height:203, weight:95}),
  (brown:PLAYER   {name:'Jaylen Brown',      age:28, number:7,  height:198, weight:101}),

  // ---------- COACHES ----------
  (ham:COACH     {name:'Darvin Ham'}),
  (kerr:COACH    {name:'Steve Kerr'}),
  (vogel:COACH   {name:'Frank Vogel'}),
  (rivers:COACH  {name:'Doc Rivers'}),
  (malone:COACH  {name:'Michael Malone'}),
  (mazzulla:COACH {name:'Joe Mazzulla'}),
  (budenholzer:COACH {name:'Mike Budenholzer'}),

  // ---------- TEAMS ----------
  (lakers:TEAM   {name:'Los Angeles Lakers'}),
  (warriors:TEAM {name:'Golden State Warriors'}),
  (suns:TEAM     {name:'Phoenix Suns'}),
  (bucks:TEAM    {name:'Milwaukee Bucks'}),
  (nuggets:TEAM  {name:'Denver Nuggets'}),
  (celtics:TEAM  {name:'Boston Celtics'}),

  // ---------- TEAMMATES (bidirectional pairs) ----------
  (lebron)-[:TEAMMATES]->(ad),  (ad)-[:TEAMMATES]->(lebron),
  (curry)-[:TEAMMATES]->(klay), (klay)-[:TEAMMATES]->(curry),
  (kd)-[:TEAMMATES]->(booker),  (booker)-[:TEAMMATES]->(kd),
  (giannis)-[:TEAMMATES]->(lillard), (lillard)-[:TEAMMATES]->(giannis),
  (jokic)-[:TEAMMATES]->(murray),    (murray)-[:TEAMMATES]->(jokic),
  (tatum)-[:TEAMMATES]->(brown),     (brown)-[:TEAMMATES]->(tatum),

  // ---------- COACHES (coach -> player) ----------
  (ham)-[:COACHES]->(lebron),
  (ham)-[:COACHES]->(ad),
  (kerr)-[:COACHES]->(curry),
  (kerr)-[:COACHES]->(klay),
  (vogel)-[:COACHES]->(kd),
  (vogel)-[:COACHES]->(booker),
  (rivers)-[:COACHES]->(giannis),
  (rivers)-[:COACHES]->(lillard),
  (malone)-[:COACHES]->(jokic),
  (malone)-[:COACHES]->(murray),
  (mazzulla)-[:COACHES]->(tatum),
  (mazzulla)-[:COACHES]->(brown),

  // ---------- COACHES_FOR (coach -> team) ----------
  (ham)-[:COACHES_FOR]->(lakers),
  (kerr)-[:COACHES_FOR]->(warriors),
  (vogel)-[:COACHES_FOR]->(suns),
  (rivers)-[:COACHES_FOR]->(bucks),
  (malone)-[:COACHES_FOR]->(nuggets),
  (mazzulla)-[:COACHES_FOR]->(celtics),
  (budenholzer)-[:COACHES_FOR]->(suns),

  // ---------- PLAYS_FOR (player -> team, with salary) ----------
  (lebron)-[:PLAYS_FOR  {salary:47600000}]->(lakers),
  (ad)-[:PLAYS_FOR      {salary:43200000}]->(lakers),
  (curry)-[:PLAYS_FOR   {salary:55800000}]->(warriors),
  (klay)-[:PLAYS_FOR    {salary:43200000}]->(warriors),
  (kd)-[:PLAYS_FOR      {salary:51200000}]->(suns),
  (booker)-[:PLAYS_FOR  {salary:36000000}]->(suns),
  (giannis)-[:PLAYS_FOR {salary:48800000}]->(bucks),
  (lillard)-[:PLAYS_FOR {salary:45600000}]->(bucks),
  (jokic)-[:PLAYS_FOR   {salary:51900000}]->(nuggets),
  (murray)-[:PLAYS_FOR  {salary:36000000}]->(nuggets),
  (tatum)-[:PLAYS_FOR   {salary:34800000}]->(celtics),
  (brown)-[:PLAYS_FOR   {salary:49200000}]->(celtics),

  // ---------- PLAYED_AGAINST (player -> opposing team, with stat line) ----------
  (lebron)-[:PLAYED_AGAINST {minutes:36, points:32, assists:9,  rebounds:8, turnovers:3}]->(warriors),
  (lebron)-[:PLAYED_AGAINST {minutes:34, points:28, assists:7,  rebounds:11, turnovers:2}]->(suns),
  (lebron)-[:PLAYED_AGAINST {minutes:38, points:35, assists:8,  rebounds:9, turnovers:4}]->(celtics),

  (ad)-[:PLAYED_AGAINST {minutes:35, points:24, assists:3, rebounds:14, turnovers:2}]->(warriors),
  (ad)-[:PLAYED_AGAINST {minutes:33, points:27, assists:2, rebounds:13, turnovers:3}]->(nuggets),
  (ad)-[:PLAYED_AGAINST {minutes:36, points:30, assists:4, rebounds:12, turnovers:1}]->(bucks),

  (curry)-[:PLAYED_AGAINST {minutes:34, points:38, assists:7, rebounds:5, turnovers:3}]->(lakers),
  (curry)-[:PLAYED_AGAINST {minutes:36, points:42, assists:6, rebounds:6, turnovers:2}]->(suns),
  (curry)-[:PLAYED_AGAINST {minutes:35, points:31, assists:8, rebounds:4, turnovers:3}]->(celtics),

  (klay)-[:PLAYED_AGAINST {minutes:32, points:24, assists:3, rebounds:4, turnovers:1}]->(lakers),
  (klay)-[:PLAYED_AGAINST {minutes:30, points:22, assists:2, rebounds:5, turnovers:2}]->(nuggets),
  (klay)-[:PLAYED_AGAINST {minutes:33, points:28, assists:4, rebounds:3, turnovers:1}]->(bucks),

  (kd)-[:PLAYED_AGAINST {minutes:37, points:36, assists:5, rebounds:8, turnovers:3}]->(lakers),
  (kd)-[:PLAYED_AGAINST {minutes:38, points:33, assists:6, rebounds:7, turnovers:2}]->(warriors),
  (kd)-[:PLAYED_AGAINST {minutes:36, points:40, assists:4, rebounds:9, turnovers:3}]->(nuggets),

  (booker)-[:PLAYED_AGAINST {minutes:34, points:29, assists:7, rebounds:5, turnovers:2}]->(lakers),
  (booker)-[:PLAYED_AGAINST {minutes:36, points:34, assists:8, rebounds:4, turnovers:3}]->(warriors),
  (booker)-[:PLAYED_AGAINST {minutes:35, points:31, assists:6, rebounds:6, turnovers:2}]->(celtics),

  (giannis)-[:PLAYED_AGAINST {minutes:34, points:33, assists:6, rebounds:12, turnovers:3}]->(celtics),
  (giannis)-[:PLAYED_AGAINST {minutes:36, points:38, assists:5, rebounds:14, turnovers:4}]->(nuggets),
  (giannis)-[:PLAYED_AGAINST {minutes:35, points:30, assists:7, rebounds:11, turnovers:2}]->(lakers),

  (lillard)-[:PLAYED_AGAINST {minutes:34, points:28, assists:9, rebounds:4, turnovers:3}]->(celtics),
  (lillard)-[:PLAYED_AGAINST {minutes:36, points:35, assists:8, rebounds:5, turnovers:2}]->(suns),
  (lillard)-[:PLAYED_AGAINST {minutes:33, points:24, assists:10, rebounds:3, turnovers:4}]->(warriors),

  (jokic)-[:PLAYED_AGAINST {minutes:36, points:31, assists:11, rebounds:13, turnovers:3}]->(lakers),
  (jokic)-[:PLAYED_AGAINST {minutes:35, points:28, assists:13, rebounds:14, turnovers:4}]->(warriors),
  (jokic)-[:PLAYED_AGAINST {minutes:38, points:35, assists:10, rebounds:16, turnovers:2}]->(celtics),

  (murray)-[:PLAYED_AGAINST {minutes:34, points:24, assists:7, rebounds:5, turnovers:2}]->(lakers),
  (murray)-[:PLAYED_AGAINST {minutes:32, points:21, assists:6, rebounds:4, turnovers:3}]->(suns),
  (murray)-[:PLAYED_AGAINST {minutes:35, points:27, assists:8, rebounds:6, turnovers:2}]->(bucks),

  (tatum)-[:PLAYED_AGAINST {minutes:36, points:32, assists:5, rebounds:9, turnovers:3}]->(bucks),
  (tatum)-[:PLAYED_AGAINST {minutes:35, points:28, assists:6, rebounds:8, turnovers:2}]->(nuggets),
  (tatum)-[:PLAYED_AGAINST {minutes:37, points:36, assists:4, rebounds:10, turnovers:3}]->(lakers),

  (brown)-[:PLAYED_AGAINST {minutes:33, points:25, assists:4, rebounds:6, turnovers:2}]->(bucks),
  (brown)-[:PLAYED_AGAINST {minutes:34, points:29, assists:3, rebounds:7, turnovers:3}]->(warriors),
  (brown)-[:PLAYED_AGAINST {minutes:35, points:22, assists:5, rebounds:5, turnovers:2}]->(suns)
;
