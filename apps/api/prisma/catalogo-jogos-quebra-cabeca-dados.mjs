/**
 * GERADO por `npm run quebra-cabeca:gerar -w @pef/api` (scripts/gerar-quebra-cabeca.mjs).
 * Não editar à mão: check-quebra-cabeca.mjs confere que estes dados são a saída do gerador.
 * Por nível, 15 fases × 2 variantes `{ figuras: [{ figura, alvo, corte }], ordem }`.
 */
export const FASES_QUEBRA_CABECA_NIVEIS = {
  facil: [
    [ // fase 1
      {"figuras":[{"figura":"gato","alvo":[258,116],"corte":"v"},{"figura":"passaro","alvo":[214,248],"corte":"v"}],"ordem":[2,1,3,0]},
      {"figuras":[{"figura":"caracol","alvo":[368,136],"corte":"v"},{"figura":"coelho","alvo":[110,130],"corte":"v"}],"ordem":[2,0,3,1]},
    ],
    [ // fase 2
      {"figuras":[{"figura":"laranja","alvo":[421,204],"corte":"v"},{"figura":"maca","alvo":[192,219],"corte":"v"}],"ordem":[2,1,3,0]},
      {"figuras":[{"figura":"maca","alvo":[69,74],"corte":"v"},{"figura":"morango","alvo":[350,97],"corte":"v"}],"ordem":[3,0,2,1]},
    ],
    [ // fase 3
      {"figuras":[{"figura":"passaro","alvo":[363,272],"corte":"h"},{"figura":"coruja","alvo":[185,194],"corte":"v"}],"ordem":[3,1,2,0]},
      {"figuras":[{"figura":"coelho","alvo":[311,243],"corte":"v"},{"figura":"raposa","alvo":[120,110],"corte":"h"}],"ordem":[3,1,2,0]},
    ],
    [ // fase 4
      {"figuras":[{"figura":"caracol","alvo":[209,96],"corte":"v"},{"figura":"passaro","alvo":[114,207],"corte":"v"},{"figura":"morango","alvo":[425,237],"corte":"v"}],"ordem":[5,1,2,4,0,3]},
      {"figuras":[{"figura":"laranja","alvo":[346,91],"corte":"v"},{"figura":"raposa","alvo":[80,85],"corte":"v"},{"figura":"tartaruga","alvo":[232,89],"corte":"v"}],"ordem":[1,2,5,0,3,4]},
    ],
    [ // fase 5
      {"figuras":[{"figura":"tartaruga","alvo":[268,281],"corte":"v"},{"figura":"coruja","alvo":[125,284],"corte":"v"},{"figura":"pato","alvo":[442,240],"corte":"v"}],"ordem":[1,2,4,0,3,5]},
      {"figuras":[{"figura":"tartaruga","alvo":[114,260],"corte":"v"},{"figura":"gato","alvo":[159,76],"corte":"v"},{"figura":"caracol","alvo":[276,122],"corte":"v"}],"ordem":[3,5,1,4,0,2]},
    ],
    [ // fase 6
      {"figuras":[{"figura":"morango","alvo":[218,70],"corte":"v"},{"figura":"tartaruga","alvo":[166,267],"corte":"h"},{"figura":"maca","alvo":[56,147],"corte":"v"}],"ordem":[3,4,1,2,5,0]},
      {"figuras":[{"figura":"raposa","alvo":[174,204],"corte":"v"},{"figura":"coruja","alvo":[373,64],"corte":"h"},{"figura":"pato","alvo":[332,205],"corte":"v"}],"ordem":[3,0,2,5,1,4]},
    ],
    [ // fase 7
      {"figuras":[{"figura":"raposa","alvo":[432,68],"corte":"h"},{"figura":"gato","alvo":[151,251],"corte":"h"},{"figura":"caracol","alvo":[264,188],"corte":"v"}],"ordem":[3,1,5,0,4,2]},
      {"figuras":[{"figura":"gato","alvo":[266,73],"corte":"h"},{"figura":"coelho","alvo":[167,195],"corte":"h"},{"figura":"passaro","alvo":[393,212],"corte":"v"}],"ordem":[2,4,1,5,3,0]},
    ],
    [ // fase 8
      null, // protótipo aprovado, no catálogo
      {"figuras":[{"figura":"tartaruga","alvo":[218,282],"corte":"v"},{"figura":"coruja","alvo":[418,158],"corte":"v"},{"figura":"raposa","alvo":[187,134],"corte":"v"},{"figura":"passaro","alvo":[92,247],"corte":"v"}],"ordem":[5,2,0,6,3,1,7,4]},
    ],
    [ // fase 9
      {"figuras":[{"figura":"caracol","alvo":[290,84],"corte":"h"},{"figura":"gato","alvo":[311,207],"corte":"v"},{"figura":"tartaruga","alvo":[147,157],"corte":"v"},{"figura":"passaro","alvo":[442,144],"corte":"v"}],"ordem":[0,7,1,5,6,2,4,3]},
      {"figuras":[{"figura":"coelho","alvo":[283,106],"corte":"h"},{"figura":"coruja","alvo":[283,244],"corte":"v"},{"figura":"gato","alvo":[438,79],"corte":"v"},{"figura":"laranja","alvo":[75,237],"corte":"v"}],"ordem":[1,5,7,2,0,4,3,6]},
    ],
    [ // fase 10
      {"figuras":[{"figura":"coruja","alvo":[438,127],"corte":"h"},{"figura":"morango","alvo":[237,134],"corte":"v"},{"figura":"pera","alvo":[56,249],"corte":"v"},{"figura":"passaro","alvo":[318,273],"corte":"v"}],"ordem":[7,2,0,6,4,3,5,1]},
      {"figuras":[{"figura":"caracol","alvo":[209,238],"corte":"v"},{"figura":"tartaruga","alvo":[360,76],"corte":"v"},{"figura":"pato","alvo":[395,217],"corte":"v"},{"figura":"coruja","alvo":[80,194],"corte":"h"}],"ordem":[2,0,5,7,4,6,3,1]},
    ],
    [ // fase 11
      {"figuras":[{"figura":"gato","alvo":[265,254],"corte":"v"},{"figura":"coelho","alvo":[139,96],"corte":"h"},{"figura":"caracol","alvo":[409,209],"corte":"h"},{"figura":"tartaruga","alvo":[114,258],"corte":"v"}],"ordem":[5,7,2,0,4,6,1,3]},
      {"figuras":[{"figura":"morango","alvo":[227,141],"corte":"h"},{"figura":"caracol","alvo":[415,140],"corte":"h"},{"figura":"tartaruga","alvo":[91,106],"corte":"v"},{"figura":"pera","alvo":[375,258],"corte":"v"}],"ordem":[2,4,7,5,0,3,1,6]},
    ],
    [ // fase 12
      {"figuras":[{"figura":"passaro","alvo":[250,256],"corte":"v"},{"figura":"raposa","alvo":[243,60],"corte":"v"},{"figura":"maca","alvo":[420,65],"corte":"h"},{"figura":"caracol","alvo":[434,175],"corte":"v"},{"figura":"laranja","alvo":[66,177],"corte":"v"}],"ordem":[3,8,7,4,1,9,2,6,0,5]},
      {"figuras":[{"figura":"coruja","alvo":[97,277],"corte":"v"},{"figura":"caracol","alvo":[111,97],"corte":"h"},{"figura":"passaro","alvo":[269,107],"corte":"v"},{"figura":"raposa","alvo":[388,232],"corte":"v"},{"figura":"maca","alvo":[397,102],"corte":"v"}],"ordem":[3,4,7,0,9,1,6,8,2,5]},
    ],
    [ // fase 13
      {"figuras":[{"figura":"coruja","alvo":[424,212],"corte":"h"},{"figura":"laranja","alvo":[313,237],"corte":"v"},{"figura":"gato","alvo":[150,269],"corte":"v"},{"figura":"passaro","alvo":[55,136],"corte":"v"},{"figura":"raposa","alvo":[212,69],"corte":"v"}],"ordem":[9,2,0,8,5,3,1,7,4,6]},
      {"figuras":[{"figura":"gato","alvo":[261,263],"corte":"h"},{"figura":"morango","alvo":[90,87],"corte":"v"},{"figura":"passaro","alvo":[227,60],"corte":"v"},{"figura":"raposa","alvo":[337,148],"corte":"v"},{"figura":"coruja","alvo":[404,265],"corte":"v"}],"ordem":[0,3,6,2,7,9,4,1,5,8]},
    ],
    [ // fase 14
      {"figuras":[{"figura":"coelho","alvo":[278,73],"corte":"v"},{"figura":"laranja","alvo":[59,159],"corte":"v"},{"figura":"gato","alvo":[300,226],"corte":"h"},{"figura":"pera","alvo":[170,275],"corte":"v"},{"figura":"coruja","alvo":[398,104],"corte":"h"}],"ordem":[5,7,8,4,1,6,3,9,2,0]},
      {"figuras":[{"figura":"coruja","alvo":[411,145],"corte":"h"},{"figura":"pato","alvo":[273,77],"corte":"v"},{"figura":"caracol","alvo":[112,148],"corte":"h"},{"figura":"morango","alvo":[264,275],"corte":"v"},{"figura":"laranja","alvo":[145,284],"corte":"v"}],"ordem":[6,2,8,4,9,1,5,0,7,3]},
    ],
    [ // fase 15
      {"figuras":[{"figura":"pato","alvo":[235,178],"corte":"v"},{"figura":"maca","alvo":[295,61],"corte":"h"},{"figura":"coruja","alvo":[102,77],"corte":"h"},{"figura":"passaro","alvo":[79,224],"corte":"v"},{"figura":"caracol","alvo":[408,229],"corte":"v"}],"ordem":[3,5,2,8,1,4,9,7,0,6]},
      {"figuras":[{"figura":"maca","alvo":[299,113],"corte":"v"},{"figura":"tartaruga","alvo":[145,257],"corte":"h"},{"figura":"pera","alvo":[66,126],"corte":"v"},{"figura":"morango","alvo":[435,202],"corte":"v"},{"figura":"gato","alvo":[286,224],"corte":"h"}],"ordem":[2,5,8,4,7,3,1,9,6,0]},
    ],
  ],
  medio: [
    [ // fase 1
      {"figuras":[{"figura":"pato","alvo":[326,173],"corte":"v"},{"figura":"tartaruga","alvo":[110,106],"corte":"v"},{"figura":"laranja","alvo":[156,218],"corte":"v"}],"ordem":[4,1,3,0,5,2]},
      {"figuras":[{"figura":"passaro","alvo":[132,80],"corte":"v"},{"figura":"laranja","alvo":[261,131],"corte":"v"},{"figura":"raposa","alvo":[110,223],"corte":"v"}],"ordem":[4,1,5,2,0,3]},
    ],
    [ // fase 2
      {"figuras":[{"figura":"pato","alvo":[358,123],"corte":"v"},{"figura":"pera","alvo":[203,282],"corte":"v"},{"figura":"passaro","alvo":[224,119],"corte":"v"}],"ordem":[2,4,0,5,3,1]},
      {"figuras":[{"figura":"raposa","alvo":[247,270],"corte":"v"},{"figura":"laranja","alvo":[64,204],"corte":"v"},{"figura":"coelho","alvo":[274,107],"corte":"v"}],"ordem":[0,4,2,5,3,1]},
    ],
    [ // fase 3
      {"figuras":[{"figura":"pato","alvo":[340,244],"corte":"h"},{"figura":"gato","alvo":[267,72],"corte":"v"},{"figura":"raposa","alvo":[79,199],"corte":"v"}],"ordem":[1,5,0,3,4,2]},
      {"figuras":[{"figura":"pera","alvo":[61,279],"corte":"v"},{"figura":"caracol","alvo":[288,266],"corte":"h"},{"figura":"maca","alvo":[310,78],"corte":"v"}],"ordem":[2,0,4,1,3,5]},
    ],
    [ // fase 4
      {"figuras":[{"figura":"gato","alvo":[260,269],"corte":"h"},{"figura":"morango","alvo":[107,67],"corte":"h"},{"figura":"maca","alvo":[307,95],"corte":"v"}],"ordem":[3,0,5,1,2,4]},
      {"figuras":[{"figura":"pera","alvo":[337,188],"corte":"v"},{"figura":"passaro","alvo":[209,182],"corte":"h"},{"figura":"laranja","alvo":[69,247],"corte":"h"}],"ordem":[5,0,4,3,1,2]},
    ],
    [ // fase 5
      {"figuras":[{"figura":"pato","alvo":[138,170],"corte":"v"},{"figura":"tartaruga","alvo":[445,78],"corte":"v"},{"figura":"caracol","alvo":[364,220],"corte":"v"},{"figura":"raposa","alvo":[286,92],"corte":"v"}],"ordem":[4,7,3,6,0,5,2,1]},
      {"figuras":[{"figura":"laranja","alvo":[374,198],"corte":"v"},{"figura":"caracol","alvo":[207,216],"corte":"v"},{"figura":"maca","alvo":[352,65],"corte":"v"},{"figura":"coruja","alvo":[85,68],"corte":"v"}],"ordem":[4,2,7,1,5,0,6,3]},
    ],
    [ // fase 6
      {"figuras":[{"figura":"raposa","alvo":[205,85],"corte":"v"},{"figura":"morango","alvo":[326,267],"corte":"v"},{"figura":"caracol","alvo":[315,62],"corte":"v"},{"figura":"tartaruga","alvo":[445,94],"corte":"h"}],"ordem":[2,5,1,3,7,0,6,4]},
      {"figuras":[{"figura":"morango","alvo":[321,232],"corte":"v"},{"figura":"pato","alvo":[127,250],"corte":"v"},{"figura":"caracol","alvo":[351,81],"corte":"h"},{"figura":"coruja","alvo":[88,61],"corte":"v"}],"ordem":[3,5,1,6,0,7,2,4]},
    ],
    [ // fase 7
      {"figuras":[{"figura":"raposa","alvo":[215,217],"corte":"v"},{"figura":"caracol","alvo":[218,63],"corte":"v"},{"figura":"gato","alvo":[92,76],"corte":"h"},{"figura":"tartaruga","alvo":[378,275],"corte":"v"}],"ordem":[3,5,2,6,1,7,0,4]},
      {"figuras":[{"figura":"coelho","alvo":[197,209],"corte":"v"},{"figura":"pera","alvo":[392,209],"corte":"h"},{"figura":"raposa","alvo":[77,126],"corte":"v"},{"figura":"laranja","alvo":[360,74],"corte":"v"}],"ordem":[3,0,6,4,1,2,5,7]},
    ],
    [ // fase 8
      {"figuras":[{"figura":"morango","alvo":[128,196],"corte":"v"},{"figura":"gato","alvo":[332,76],"corte":"h"},{"figura":"laranja","alvo":[289,275],"corte":"h"},{"figura":"coelho","alvo":[87,63],"corte":"v"}],"ordem":[3,6,5,2,4,0,7,1]},
      {"figuras":[{"figura":"maca","alvo":[218,243],"corte":"v"},{"figura":"laranja","alvo":[204,62],"corte":"h"},{"figura":"raposa","alvo":[320,121],"corte":"v"},{"figura":"coelho","alvo":[89,245],"corte":"h"}],"ordem":[0,6,2,4,3,7,1,5]},
    ],
    [ // fase 9
      {"figuras":[{"figura":"coelho","alvo":[187,199],"corte":"v"},{"figura":"pato","alvo":[324,67],"corte":"h"},{"figura":"coruja","alvo":[440,70],"corte":"h"},{"figura":"passaro","alvo":[339,270],"corte":"v"}],"ordem":[7,2,5,1,4,0,3,6]},
      {"figuras":[{"figura":"tartaruga","alvo":[146,224],"corte":"h"},{"figura":"coruja","alvo":[110,72],"corte":"v"},{"figura":"pato","alvo":[323,277],"corte":"v"},{"figura":"passaro","alvo":[397,87],"corte":"h"}],"ordem":[2,7,0,6,4,3,1,5]},
    ],
    [ // fase 10
      {"figuras":[{"figura":"coruja","alvo":[158,79],"corte":"v"},{"figura":"gato","alvo":[350,76],"corte":"h"},{"figura":"tartaruga","alvo":[388,278],"corte":"v"},{"figura":"caracol","alvo":[59,193],"corte":"h"},{"figura":"pera","alvo":[214,202],"corte":"v"}],"ordem":[9,0,5,3,7,1,4,2,6,8]},
      {"figuras":[{"figura":"tartaruga","alvo":[268,112],"corte":"v"},{"figura":"coruja","alvo":[93,145],"corte":"h"},{"figura":"pato","alvo":[71,280],"corte":"h"},{"figura":"maca","alvo":[412,66],"corte":"v"},{"figura":"coelho","alvo":[411,263],"corte":"v"}],"ordem":[9,0,3,6,8,4,7,2,5,1]},
    ],
    [ // fase 11
      {"figuras":[{"figura":"pera","alvo":[429,283],"corte":"v"},{"figura":"pato","alvo":[231,149],"corte":"h"},{"figura":"gato","alvo":[193,277],"corte":"v"},{"figura":"coelho","alvo":[68,88],"corte":"v"},{"figura":"passaro","alvo":[357,67],"corte":"h"}],"ordem":[4,3,7,8,0,6,9,1,5,2]},
      {"figuras":[{"figura":"caracol","alvo":[434,279],"corte":"v"},{"figura":"passaro","alvo":[155,57],"corte":"h"},{"figura":"coruja","alvo":[132,212],"corte":"h"},{"figura":"tartaruga","alvo":[388,68],"corte":"v"},{"figura":"morango","alvo":[312,225],"corte":"v"}],"ordem":[4,2,5,9,3,0,7,8,1,6]},
    ],
    [ // fase 12
      {"figuras":[{"figura":"caracol","alvo":[134,222],"corte":"h"},{"figura":"morango","alvo":[220,108],"corte":"h"},{"figura":"tartaruga","alvo":[372,281],"corte":"v"},{"figura":"pato","alvo":[431,129],"corte":"h"},{"figura":"coruja","alvo":[102,81],"corte":"v"}],"ordem":[3,4,7,0,2,1,9,5,8,6]},
      {"figuras":[{"figura":"tartaruga","alvo":[314,108],"corte":"v"},{"figura":"gato","alvo":[170,119],"corte":"v"},{"figura":"morango","alvo":[327,219],"corte":"h"},{"figura":"raposa","alvo":[56,207],"corte":"h"},{"figura":"pera","alvo":[193,277],"corte":"h"}],"ordem":[1,4,3,8,2,9,5,7,0,6]},
    ],
    [ // fase 13
      {"figuras":[{"figura":"gato","alvo":[86,247],"corte":"v"},{"figura":"caracol","alvo":[221,222],"corte":"h"},{"figura":"pato","alvo":[73,74],"corte":"h"},{"figura":"coruja","alvo":[282,81],"corte":"v"},{"figura":"passaro","alvo":[385,267],"corte":"h"}],"ordem":[9,3,5,2,7,4,8,0,6,1]},
      {"figuras":[{"figura":"pato","alvo":[73,98],"corte":"h"},{"figura":"maca","alvo":[426,141],"corte":"h"},{"figura":"gato","alvo":[231,244],"corte":"v"},{"figura":"raposa","alvo":[287,92],"corte":"h"},{"figura":"coelho","alvo":[110,236],"corte":"v"}],"ordem":[7,1,4,6,9,0,2,8,5,3]},
    ],
    [ // fase 14
      {"figuras":[{"figura":"coruja","alvo":[96,110],"corte":"h"},{"figura":"pera","alvo":[404,119],"corte":"h"},{"figura":"maca","alvo":[381,239],"corte":"h"},{"figura":"passaro","alvo":[246,243],"corte":"v"},{"figura":"laranja","alvo":[70,239],"corte":"v"}],"ordem":[7,8,3,4,0,5,2,9,1,6]},
      {"figuras":[{"figura":"raposa","alvo":[414,164],"corte":"h"},{"figura":"coruja","alvo":[184,64],"corte":"v"},{"figura":"passaro","alvo":[244,246],"corte":"h"},{"figura":"coelho","alvo":[106,234],"corte":"h"},{"figura":"gato","alvo":[296,122],"corte":"v"}],"ordem":[3,0,6,1,7,9,5,8,4,2]},
    ],
    [ // fase 15
      {"figuras":[{"figura":"raposa","alvo":[363,251],"corte":"h"},{"figura":"coelho","alvo":[208,201],"corte":"h"},{"figura":"gato","alvo":[58,259],"corte":"h"},{"figura":"caracol","alvo":[312,63],"corte":"v"},{"figura":"tartaruga","alvo":[195,63],"corte":"h"}],"ordem":[1,3,7,8,4,2,9,6,5,0]},
      {"figuras":[{"figura":"laranja","alvo":[395,218],"corte":"h"},{"figura":"pera","alvo":[276,202],"corte":"h"},{"figura":"tartaruga","alvo":[67,209],"corte":"h"},{"figura":"caracol","alvo":[324,61],"corte":"h"},{"figura":"maca","alvo":[163,56],"corte":"v"}],"ordem":[4,9,0,2,5,1,7,3,8,6]},
    ],
  ],
  dificil: [
    [ // fase 1
      {"figuras":[{"figura":"gato","alvo":[267,245],"corte":"h"},{"figura":"coruja","alvo":[226,71],"corte":"v"},{"figura":"pato","alvo":[151,268],"corte":"v"}],"ordem":[0,4,1,3,5,2]},
      {"figuras":[{"figura":"caracol","alvo":[417,90],"corte":"v"},{"figura":"coelho","alvo":[360,278],"corte":"h"},{"figura":"tartaruga","alvo":[161,125],"corte":"v"}],"ordem":[5,0,3,1,4,2]},
    ],
    [ // fase 2
      {"figuras":[{"figura":"coruja","alvo":[360,283],"corte":"h"},{"figura":"morango","alvo":[166,85],"corte":"v"},{"figura":"pato","alvo":[88,284],"corte":"h"}],"ordem":[2,1,5,0,4,3]},
      {"figuras":[{"figura":"laranja","alvo":[355,112],"corte":"v"},{"figura":"morango","alvo":[142,75],"corte":"h"},{"figura":"caracol","alvo":[279,230],"corte":"h"}],"ordem":[4,1,2,5,0,3]},
    ],
    [ // fase 3
      {"figuras":[{"figura":"pato","alvo":[104,57],"corte":"h"},{"figura":"coruja","alvo":[244,108],"corte":"v"},{"figura":"passaro","alvo":[399,96],"corte":"h"}],"ordem":[5,2,0,3,1,4]},
      {"figuras":[{"figura":"pera","alvo":[80,72],"corte":"h"},{"figura":"morango","alvo":[142,264],"corte":"h"},{"figura":"laranja","alvo":[294,222],"corte":"v"}],"ordem":[0,4,2,1,3,5]},
    ],
    [ // fase 4
      {"figuras":[{"figura":"raposa","alvo":[97,244],"corte":"v"},{"figura":"tartaruga","alvo":[313,263],"corte":"h"},{"figura":"caracol","alvo":[291,84],"corte":"v"},{"figura":"morango","alvo":[162,63],"corte":"v"}],"ordem":[0,7,1,4,2,5,6,3]},
      {"figuras":[{"figura":"coruja","alvo":[295,89],"corte":"h"},{"figura":"gato","alvo":[344,275],"corte":"v"},{"figura":"coelho","alvo":[405,131],"corte":"v"},{"figura":"tartaruga","alvo":[56,255],"corte":"v"}],"ordem":[7,2,5,1,6,3,4,0]},
    ],
    [ // fase 5
      {"figuras":[{"figura":"pera","alvo":[302,171],"corte":"h"},{"figura":"tartaruga","alvo":[327,59],"corte":"v"},{"figura":"caracol","alvo":[443,57],"corte":"v"},{"figura":"maca","alvo":[119,234],"corte":"v"}],"ordem":[6,3,4,0,7,5,2,1]},
      {"figuras":[{"figura":"tartaruga","alvo":[343,165],"corte":"h"},{"figura":"morango","alvo":[82,267],"corte":"v"},{"figura":"maca","alvo":[210,64],"corte":"v"},{"figura":"caracol","alvo":[59,77],"corte":"v"}],"ordem":[5,1,2,4,7,0,6,3]},
    ],
    [ // fase 6
      {"figuras":[{"figura":"passaro","alvo":[66,92],"corte":"h"},{"figura":"coruja","alvo":[432,257],"corte":"v"},{"figura":"tartaruga","alvo":[238,280],"corte":"v"},{"figura":"caracol","alvo":[415,67],"corte":"h"}],"ordem":[2,0,5,3,7,4,6,1]},
      {"figuras":[{"figura":"tartaruga","alvo":[194,175],"corte":"v"},{"figura":"pera","alvo":[427,279],"corte":"h"},{"figura":"caracol","alvo":[350,150],"corte":"h"},{"figura":"morango","alvo":[146,63],"corte":"v"}],"ordem":[2,1,7,5,3,4,6,0]},
    ],
    [ // fase 7
      {"figuras":[{"figura":"laranja","alvo":[134,101],"corte":"h"},{"figura":"caracol","alvo":[156,259],"corte":"v"},{"figura":"pera","alvo":[427,143],"corte":"h"},{"figura":"morango","alvo":[279,213],"corte":"v"}],"ordem":[0,2,6,3,1,5,7,4]},
      {"figuras":[{"figura":"raposa","alvo":[151,267],"corte":"h"},{"figura":"coelho","alvo":[79,125],"corte":"v"},{"figura":"gato","alvo":[190,128],"corte":"v"},{"figura":"pato","alvo":[370,253],"corte":"h"}],"ordem":[4,3,7,0,5,2,6,1]},
    ],
    [ // fase 8
      {"figuras":[{"figura":"coelho","alvo":[251,129],"corte":"h"},{"figura":"caracol","alvo":[116,123],"corte":"h"},{"figura":"gato","alvo":[410,146],"corte":"v"},{"figura":"raposa","alvo":[151,255],"corte":"h"}],"ordem":[0,3,7,1,6,4,2,5]},
      {"figuras":[{"figura":"morango","alvo":[418,250],"corte":"v"},{"figura":"passaro","alvo":[275,230],"corte":"h"},{"figura":"pato","alvo":[101,270],"corte":"h"},{"figura":"coruja","alvo":[384,110],"corte":"h"}],"ordem":[3,1,5,0,6,4,7,2]},
    ],
    [ // fase 9
      {"figuras":[{"figura":"pato","alvo":[260,223],"corte":"h"},{"figura":"caracol","alvo":[263,66],"corte":"v"},{"figura":"morango","alvo":[69,105],"corte":"h"},{"figura":"tartaruga","alvo":[71,276],"corte":"v"},{"figura":"passaro","alvo":[388,276],"corte":"v"}],"ordem":[8,1,6,3,5,2,4,0,7,9]},
      {"figuras":[{"figura":"raposa","alvo":[380,280],"corte":"h"},{"figura":"pera","alvo":[190,60],"corte":"v"},{"figura":"morango","alvo":[71,201],"corte":"v"},{"figura":"tartaruga","alvo":[247,193],"corte":"h"},{"figura":"caracol","alvo":[64,62],"corte":"v"}],"ordem":[4,8,7,1,3,0,5,6,2,9]},
    ],
    [ // fase 10
      {"figuras":[{"figura":"coelho","alvo":[376,135],"corte":"v"},{"figura":"coruja","alvo":[243,184],"corte":"v"},{"figura":"raposa","alvo":[95,77],"corte":"h"},{"figura":"tartaruga","alvo":[373,255],"corte":"h"},{"figura":"caracol","alvo":[63,239],"corte":"h"}],"ordem":[5,3,6,4,1,9,2,0,7,8]},
      {"figuras":[{"figura":"passaro","alvo":[79,226],"corte":"h"},{"figura":"coelho","alvo":[244,84],"corte":"h"},{"figura":"tartaruga","alvo":[432,70],"corte":"h"},{"figura":"gato","alvo":[413,193],"corte":"v"},{"figura":"coruja","alvo":[256,259],"corte":"v"}],"ordem":[6,1,2,0,9,4,7,5,8,3]},
    ],
    [ // fase 11
      {"figuras":[{"figura":"passaro","alvo":[391,214],"corte":"h"},{"figura":"pera","alvo":[112,80],"corte":"v"},{"figura":"gato","alvo":[276,92],"corte":"h"},{"figura":"coelho","alvo":[75,191],"corte":"v"},{"figura":"raposa","alvo":[190,270],"corte":"h"}],"ordem":[1,9,0,3,5,7,8,6,4,2]},
      {"figuras":[{"figura":"tartaruga","alvo":[384,148],"corte":"h"},{"figura":"maca","alvo":[204,121],"corte":"v"},{"figura":"coruja","alvo":[343,258],"corte":"h"},{"figura":"laranja","alvo":[83,136],"corte":"v"},{"figura":"pera","alvo":[135,248],"corte":"h"}],"ordem":[6,4,0,8,3,1,5,9,7,2]},
    ],
    [ // fase 12
      {"figuras":[{"figura":"morango","alvo":[299,253],"corte":"h"},{"figura":"caracol","alvo":[418,234],"corte":"h"},{"figura":"coruja","alvo":[125,129],"corte":"h"},{"figura":"laranja","alvo":[187,249],"corte":"h"},{"figura":"maca","alvo":[349,60],"corte":"v"}],"ordem":[4,0,9,7,3,6,2,1,8,5]},
      {"figuras":[{"figura":"maca","alvo":[293,127],"corte":"h"},{"figura":"gato","alvo":[419,184],"corte":"h"},{"figura":"morango","alvo":[180,253],"corte":"h"},{"figura":"tartaruga","alvo":[99,120],"corte":"h"},{"figura":"laranja","alvo":[299,285],"corte":"v"}],"ordem":[6,9,5,3,4,7,1,2,0,8]},
    ],
    [ // fase 13
      {"figuras":[{"figura":"maca","alvo":[126,216],"corte":"h"},{"figura":"coruja","alvo":[264,141],"corte":"h"},{"figura":"pato","alvo":[408,252],"corte":"v"},{"figura":"laranja","alvo":[72,73],"corte":"h"},{"figura":"passaro","alvo":[426,112],"corte":"h"}],"ordem":[5,6,4,3,7,1,9,2,8,0]},
      {"figuras":[{"figura":"tartaruga","alvo":[107,100],"corte":"h"},{"figura":"gato","alvo":[425,68],"corte":"h"},{"figura":"raposa","alvo":[271,283],"corte":"h"},{"figura":"caracol","alvo":[275,83],"corte":"h"},{"figura":"coelho","alvo":[435,247],"corte":"v"}],"ordem":[9,0,3,6,5,8,4,1,2,7]},
    ],
    [ // fase 14
      {"figuras":[{"figura":"morango","alvo":[152,278],"corte":"v"},{"figura":"pera","alvo":[228,80],"corte":"h"},{"figura":"laranja","alvo":[428,170],"corte":"h"},{"figura":"maca","alvo":[106,152],"corte":"h"},{"figura":"tartaruga","alvo":[283,241],"corte":"h"}],"ordem":[3,6,4,1,2,9,7,5,0,8]},
      {"figuras":[{"figura":"morango","alvo":[381,159],"corte":"h"},{"figura":"maca","alvo":[201,108],"corte":"h"},{"figura":"raposa","alvo":[89,225],"corte":"v"},{"figura":"laranja","alvo":[243,235],"corte":"h"},{"figura":"pera","alvo":[355,278],"corte":"h"}],"ordem":[1,8,3,4,0,6,5,2,9,7]},
    ],
    [ // fase 15
      {"figuras":[{"figura":"morango","alvo":[167,252],"corte":"h"},{"figura":"laranja","alvo":[285,100],"corte":"h"},{"figura":"maca","alvo":[71,72],"corte":"h"},{"figura":"pato","alvo":[316,266],"corte":"h"},{"figura":"pera","alvo":[442,175],"corte":"h"}],"ordem":[5,1,8,2,4,7,9,6,0,3]},
      {"figuras":[{"figura":"pera","alvo":[142,194],"corte":"h"},{"figura":"maca","alvo":[418,183],"corte":"h"},{"figura":"laranja","alvo":[290,68],"corte":"h"},{"figura":"morango","alvo":[292,285],"corte":"h"},{"figura":"coruja","alvo":[81,63],"corte":"h"}],"ordem":[7,5,9,6,0,2,4,8,3,1]},
    ],
  ],
  expert: [
    [ // fase 1
      {"figuras":[{"figura":"morango","alvo":[178,118],"corte":"v"},{"figura":"pera","alvo":[349,151],"corte":"h"},{"figura":"raposa","alvo":[131,271],"corte":"h"}],"ordem":[3,1,2,5,0,4]},
      {"figuras":[{"figura":"pera","alvo":[389,211],"corte":"h"},{"figura":"tartaruga","alvo":[334,76],"corte":"h"},{"figura":"laranja","alvo":[149,115],"corte":"v"}],"ordem":[2,0,5,3,4,1]},
    ],
    [ // fase 2
      {"figuras":[{"figura":"passaro","alvo":[398,217],"corte":"h"},{"figura":"coruja","alvo":[254,254],"corte":"v"},{"figura":"pato","alvo":[231,56],"corte":"h"}],"ordem":[4,0,2,1,3,5]},
      {"figuras":[{"figura":"raposa","alvo":[178,263],"corte":"v"},{"figura":"coelho","alvo":[305,125],"corte":"h"},{"figura":"gato","alvo":[156,138],"corte":"h"}],"ordem":[3,4,1,5,2,0]},
    ],
    [ // fase 3
      {"figuras":[{"figura":"gato","alvo":[130,193],"corte":"h"},{"figura":"coelho","alvo":[371,118],"corte":"h"},{"figura":"raposa","alvo":[285,235],"corte":"h"}],"ordem":[5,3,1,4,2,0]},
      {"figuras":[{"figura":"pato","alvo":[76,186],"corte":"h"},{"figura":"passaro","alvo":[228,226],"corte":"h"},{"figura":"coruja","alvo":[346,254],"corte":"h"}],"ordem":[0,3,5,2,4,1]},
    ],
    [ // fase 4
      {"figuras":[{"figura":"tartaruga","alvo":[122,213],"corte":"v"},{"figura":"morango","alvo":[416,154],"corte":"v"},{"figura":"pera","alvo":[429,265],"corte":"v"},{"figura":"caracol","alvo":[243,271],"corte":"h"}],"ordem":[0,2,5,7,4,3,1,6]},
      {"figuras":[{"figura":"raposa","alvo":[143,75],"corte":"v"},{"figura":"pato","alvo":[426,256],"corte":"v"},{"figura":"coruja","alvo":[217,234],"corte":"v"},{"figura":"coelho","alvo":[439,140],"corte":"h"}],"ordem":[7,4,3,6,0,5,1,2]},
    ],
    [ // fase 5
      {"figuras":[{"figura":"laranja","alvo":[230,256],"corte":"v"},{"figura":"coelho","alvo":[69,77],"corte":"v"},{"figura":"gato","alvo":[376,182],"corte":"h"},{"figura":"morango","alvo":[227,134],"corte":"h"}],"ordem":[2,5,7,0,6,1,3,4]},
      {"figuras":[{"figura":"passaro","alvo":[159,190],"corte":"v"},{"figura":"pera","alvo":[374,135],"corte":"h"},{"figura":"maca","alvo":[386,262],"corte":"v"},{"figura":"coruja","alvo":[242,63],"corte":"h"}],"ordem":[5,2,1,6,0,3,7,4]},
    ],
    [ // fase 6
      {"figuras":[{"figura":"pato","alvo":[425,268],"corte":"v"},{"figura":"laranja","alvo":[210,215],"corte":"h"},{"figura":"pera","alvo":[154,86],"corte":"h"},{"figura":"maca","alvo":[372,72],"corte":"v"}],"ordem":[7,5,3,0,4,1,6,2]},
      {"figuras":[{"figura":"morango","alvo":[181,278],"corte":"h"},{"figura":"maca","alvo":[317,235],"corte":"h"},{"figura":"pato","alvo":[59,221],"corte":"v"},{"figura":"pera","alvo":[256,125],"corte":"v"}],"ordem":[6,0,7,4,1,3,5,2]},
    ],
    [ // fase 7
      {"figuras":[{"figura":"tartaruga","alvo":[281,179],"corte":"h"},{"figura":"maca","alvo":[63,279],"corte":"h"},{"figura":"morango","alvo":[414,116],"corte":"v"},{"figura":"pera","alvo":[270,67],"corte":"h"}],"ordem":[5,3,1,7,0,2,4,6]},
      {"figuras":[{"figura":"caracol","alvo":[324,129],"corte":"h"},{"figura":"gato","alvo":[442,244],"corte":"h"},{"figura":"raposa","alvo":[289,242],"corte":"v"},{"figura":"coelho","alvo":[118,88],"corte":"h"}],"ordem":[4,1,2,7,5,0,6,3]},
    ],
    [ // fase 8
      {"figuras":[{"figura":"morango","alvo":[243,247],"corte":"h"},{"figura":"laranja","alvo":[112,199],"corte":"h"},{"figura":"maca","alvo":[347,61],"corte":"v"},{"figura":"pera","alvo":[378,181],"corte":"h"}],"ordem":[0,4,6,3,5,1,2,7]},
      {"figuras":[{"figura":"morango","alvo":[118,214],"corte":"h"},{"figura":"laranja","alvo":[416,109],"corte":"h"},{"figura":"maca","alvo":[289,217],"corte":"v"},{"figura":"pera","alvo":[164,71],"corte":"h"}],"ordem":[2,0,7,5,1,4,3,6]},
    ],
    [ // fase 9
      {"figuras":[{"figura":"coruja","alvo":[124,61],"corte":"v"},{"figura":"raposa","alvo":[277,232],"corte":"h"},{"figura":"laranja","alvo":[144,185],"corte":"v"},{"figura":"passaro","alvo":[390,183],"corte":"h"},{"figura":"coelho","alvo":[291,56],"corte":"h"}],"ordem":[1,4,8,2,7,9,0,6,5,3]},
      {"figuras":[{"figura":"raposa","alvo":[147,224],"corte":"h"},{"figura":"pera","alvo":[296,281],"corte":"h"},{"figura":"caracol","alvo":[379,157],"corte":"v"},{"figura":"gato","alvo":[445,281],"corte":"h"},{"figura":"laranja","alvo":[61,97],"corte":"v"}],"ordem":[1,6,3,8,7,9,4,2,5,0]},
    ],
    [ // fase 10
      {"figuras":[{"figura":"passaro","alvo":[224,188],"corte":"h"},{"figura":"caracol","alvo":[387,263],"corte":"v"},{"figura":"pato","alvo":[442,140],"corte":"v"},{"figura":"coruja","alvo":[110,203],"corte":"h"},{"figura":"coelho","alvo":[239,61],"corte":"h"}],"ordem":[7,4,2,9,3,8,6,0,5,1]},
      {"figuras":[{"figura":"raposa","alvo":[432,237],"corte":"v"},{"figura":"coelho","alvo":[133,209],"corte":"h"},{"figura":"passaro","alvo":[76,64],"corte":"h"},{"figura":"gato","alvo":[280,116],"corte":"h"},{"figura":"caracol","alvo":[412,116],"corte":"v"}],"ordem":[4,3,1,6,8,7,9,0,5,2]},
    ],
    [ // fase 11
      {"figuras":[{"figura":"laranja","alvo":[429,61],"corte":"h"},{"figura":"pato","alvo":[163,128],"corte":"h"},{"figura":"passaro","alvo":[407,268],"corte":"h"},{"figura":"tartaruga","alvo":[291,147],"corte":"v"},{"figura":"coruja","alvo":[78,242],"corte":"h"}],"ordem":[3,1,4,6,0,5,2,9,7,8]},
      {"figuras":[{"figura":"gato","alvo":[438,247],"corte":"h"},{"figura":"tartaruga","alvo":[232,221],"corte":"h"},{"figura":"raposa","alvo":[427,119],"corte":"v"},{"figura":"pera","alvo":[106,182],"corte":"h"},{"figura":"coelho","alvo":[222,98],"corte":"h"}],"ordem":[8,7,5,2,9,0,4,6,3,1]},
    ],
    [ // fase 12
      {"figuras":[{"figura":"morango","alvo":[122,279],"corte":"h"},{"figura":"passaro","alvo":[440,194],"corte":"h"},{"figura":"laranja","alvo":[94,135],"corte":"h"},{"figura":"pato","alvo":[292,217],"corte":"v"},{"figura":"coruja","alvo":[303,55],"corte":"h"}],"ordem":[8,2,9,6,0,4,1,5,7,3]},
      {"figuras":[{"figura":"maca","alvo":[335,267],"corte":"v"},{"figura":"raposa","alvo":[192,240],"corte":"h"},{"figura":"gato","alvo":[345,133],"corte":"h"},{"figura":"coelho","alvo":[186,65],"corte":"h"},{"figura":"morango","alvo":[75,216],"corte":"h"}],"ordem":[6,8,0,3,4,1,9,5,7,2]},
    ],
    [ // fase 13
      {"figuras":[{"figura":"maca","alvo":[252,85],"corte":"h"},{"figura":"laranja","alvo":[221,241],"corte":"h"},{"figura":"morango","alvo":[435,192],"corte":"h"},{"figura":"pato","alvo":[58,273],"corte":"h"},{"figura":"pera","alvo":[142,83],"corte":"v"}],"ordem":[3,8,4,6,1,7,0,9,5,2]},
      {"figuras":[{"figura":"maca","alvo":[197,174],"corte":"h"},{"figura":"laranja","alvo":[331,55],"corte":"h"},{"figura":"morango","alvo":[409,278],"corte":"v"},{"figura":"caracol","alvo":[85,197],"corte":"h"},{"figura":"pera","alvo":[356,166],"corte":"h"}],"ordem":[6,3,9,7,4,1,5,0,2,8]},
    ],
    [ // fase 14
      {"figuras":[{"figura":"coelho","alvo":[215,80],"corte":"h"},{"figura":"laranja","alvo":[412,74],"corte":"h"},{"figura":"pera","alvo":[89,126],"corte":"h"},{"figura":"maca","alvo":[416,200],"corte":"h"},{"figura":"morango","alvo":[70,243],"corte":"h"}],"ordem":[7,3,1,5,8,4,0,2,9,6]},
      {"figuras":[{"figura":"gato","alvo":[152,182],"corte":"h"},{"figura":"laranja","alvo":[271,137],"corte":"h"},{"figura":"morango","alvo":[397,74],"corte":"h"},{"figura":"pera","alvo":[392,274],"corte":"h"},{"figura":"maca","alvo":[109,62],"corte":"h"}],"ordem":[0,9,2,1,6,8,7,4,3,5]},
    ],
    [ // fase 15
      {"figuras":[{"figura":"laranja","alvo":[218,135],"corte":"h"},{"figura":"coruja","alvo":[140,283],"corte":"h"},{"figura":"coelho","alvo":[351,97],"corte":"v"},{"figura":"pera","alvo":[440,275],"corte":"h"},{"figura":"raposa","alvo":[106,64],"corte":"v"},{"figura":"gato","alvo":[297,267],"corte":"h"}],"ordem":[0,11,3,4,2,1,9,6,8,7,10,5]},
      {"figuras":[{"figura":"pato","alvo":[190,269],"corte":"h"},{"figura":"raposa","alvo":[244,77],"corte":"v"},{"figura":"laranja","alvo":[348,215],"corte":"h"},{"figura":"morango","alvo":[58,109],"corte":"h"},{"figura":"passaro","alvo":[403,60],"corte":"h"},{"figura":"maca","alvo":[55,280],"corte":"v"}],"ordem":[8,6,9,4,10,7,3,5,11,1,2,0]},
    ],
  ],
};
