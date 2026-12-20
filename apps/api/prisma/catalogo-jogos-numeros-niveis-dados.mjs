/**
 * GERADO por `npm run numeros:gerar -w @pef/api` (scripts/gerar-numeros-niveis.mjs).
 * Não editar à mão: regua-niveis.test.mjs confere que estes dados são a saída do gerador.
 * Por nível, 15 fases × 2 variantes: números em ordem, limites do pedido, sobras (fora do limite) e se há pista.
 */
export const NUMEROS_NIVEIS = {
  medio: [
    [ // fase 1
      {"numeros":[63,77,82,84],"limites":[],"sobras":[],"pista":true},
      {"numeros":[41,46,56,77],"limites":[],"sobras":[],"pista":true},
    ],
    [ // fase 2
      {"numeros":[58,73,83,89],"limites":[],"sobras":[],"pista":false},
      {"numeros":[22,45,48,83],"limites":[],"sobras":[],"pista":false},
    ],
    [ // fase 3
      {"numeros":[294,767,776,872],"limites":[290],"sobras":[287],"pista":true},
      {"numeros":[216,338,383,483],"limites":[210],"sobras":[203],"pista":true},
    ],
    [ // fase 4
      {"numeros":[294,348,384,459,495],"limites":[],"sobras":[],"pista":false},
      {"numeros":[289,478,487,626,662],"limites":[],"sobras":[],"pista":false},
    ],
    [ // fase 5
      {"numeros":[348,384,427,472,651],"limites":[340],"sobras":[339],"pista":true},
      {"numeros":[124,229,292,714,741],"limites":[120],"sobras":[117],"pista":true},
    ],
    [ // fase 6
      {"numeros":[241,323,332,366,733],"limites":[240],"sobras":[233],"pista":false},
      {"numeros":[219,291,334,728,782],"limites":[210],"sobras":[201],"pista":false},
    ],
    [ // fase 7
      {"numeros":[568,586,597,758,785,885],"limites":[],"sobras":[],"pista":true},
      {"numeros":[248,284,658,685,715,751],"limites":[],"sobras":[],"pista":true},
    ],
    [ // fase 8
      {"numeros":[112,121,138,458,514,541],"limites":[110],"sobras":[104],"pista":true},
      {"numeros":[227,272,367,376,769,796],"limites":[220],"sobras":[211],"pista":true},
    ],
    [ // fase 9
      {"numeros":[215,251,442,725,752,785],"limites":[210],"sobras":[203],"pista":false},
      {"numeros":[522,795,827,841,872,883],"limites":[520],"sobras":[514],"pista":false},
    ],
    [ // fase 10
      {"numeros":[3019,3091,3234,3243,3636,3663,3760],"limites":[],"sobras":[],"pista":true},
      {"numeros":[1029,1092,1437,1473,1520,1715,1751],"limites":[],"sobras":[],"pista":true},
    ],
    [ // fase 11
      {"numeros":[3952,3959,3995,4209,4213,4231,4367],"limites":[3950],"sobras":[3948],"pista":true},
      {"numeros":[2714,2719,2791,3057,3075,3313,3331],"limites":[2710],"sobras":[2701],"pista":true},
    ],
    [ // fase 12
      {"numeros":[1435,1453,1715,1751,1767,1780,1918],"limites":[1430],"sobras":[1426],"pista":false},
      {"numeros":[9145,9154,9199,9415,9448,9451,9568],"limites":[9140],"sobras":[9131],"pista":false},
    ],
    [ // fase 13
      {"numeros":[2626,2662,2713,2731,2823,2832,2885],"limites":[2620,2890],"sobras":[2615,2891],"pista":true},
      {"numeros":[7112,7121,7318,7322,7381,7437,7473],"limites":[7110,7480],"sobras":[7103,7482],"pista":true},
    ],
    [ // fase 14
      {"numeros":[8568,8586,8614,8641,8659,9018,9081],"limites":[8560,9090],"sobras":[8552,9098],"pista":false},
      {"numeros":[3818,3881,4159,4195,4469,4479,4497],"limites":[3810,4500],"sobras":[3806,4503],"pista":false},
    ],
    [ // fase 15
      {"numeros":[4512,4521,4838,4883,4901,4959,4979,4995],"limites":[4510],"sobras":[4507],"pista":false},
      {"numeros":[2838,2883,2892,2917,2971,3240,3269,3296],"limites":[2830],"sobras":[2828],"pista":false},
    ],
  ],
  dificil: [
    [ // fase 1
      {"numeros":[327,372,716,818,881],"limites":[],"sobras":[],"pista":true},
      {"numeros":[113,168,186,302,677],"limites":[],"sobras":[],"pista":true},
    ],
    [ // fase 2
      {"numeros":[229,292,456,465,657],"limites":[],"sobras":[],"pista":false},
      {"numeros":[159,195,267,276,423],"limites":[],"sobras":[],"pista":false},
    ],
    [ // fase 3
      {"numeros":[439,493,663,727,772],"limites":[430],"sobras":[425],"pista":true},
      {"numeros":[305,316,361,693,727],"limites":[300],"sobras":[299],"pista":true},
    ],
    [ // fase 4
      {"numeros":[9240,9312,9321,9446,9464],"limites":[9230],"sobras":[9223],"pista":false},
      {"numeros":[1931,2036,2063,2338,2383],"limites":[1930],"sobras":[1925],"pista":false},
    ],
    [ // fase 5
      {"numeros":[2416,2461,2570,2728,2751,2782],"limites":[2410],"sobras":[2409],"pista":true},
      {"numeros":[5109,5418,5425,5481,5528,5582],"limites":[5100],"sobras":[5093],"pista":true},
    ],
    [ // fase 6
      {"numeros":[8913,8931,8963,9022,9313,9331],"limites":[8910],"sobras":[8909],"pista":false},
      {"numeros":[6519,6584,6591,6745,6856,6865],"limites":[6510],"sobras":[6508],"pista":false},
    ],
    [ // fase 7
      {"numeros":[6348,6384,6412,6421,6801,7026,7062],"limites":[],"sobras":[],"pista":true},
      {"numeros":[3137,3173,3456,3465,3515,3551,3682],"limites":[],"sobras":[],"pista":true},
    ],
    [ // fase 8
      {"numeros":[6901,6949,6951,6994,7104,7414,7441],"limites":[6900],"sobras":[6893],"pista":true},
      {"numeros":[1128,1182,1223,1232,1254,1336,1363],"limites":[1120],"sobras":[1111],"pista":true},
    ],
    [ // fase 9
      {"numeros":[3849,3894,3914,3918,3938,3941,4186],"limites":[3840],"sobras":[3837],"pista":false},
      {"numeros":[2713,2722,2731,2810,3024,3035,3053],"limites":[2710],"sobras":[2706],"pista":false},
    ],
    [ // fase 10
      {"numeros":[2724,2742,2824,2934,2943,2964,2989],"limites":[2720,2990],"sobras":[2712,2994],"pista":true},
      {"numeros":[1225,1252,1298,1457,1475,1628,1682],"limites":[1220,1690],"sobras":[1217,1691],"pista":true},
    ],
    [ // fase 11
      {"numeros":[58613,58631,58689,58856,58889,58898,59242],"limites":[58610,59250],"sobras":[58607,59253],"pista":false},
      {"numeros":[28558,28608,28629,28692,28726,28747,28762],"limites":[28550,28770],"sobras":[28546,28773],"pista":false},
    ],
    [ // fase 12
      {"numeros":[37846,37849,37894,37936,37989,37998,38089,38098],"limites":[37840],"sobras":[37833],"pista":true},
      {"numeros":[83919,83958,83985,84479,84497,84545,84554,84555],"limites":[83910],"sobras":[83901],"pista":true},
    ],
    [ // fase 13
      {"numeros":[89059,89095,89234,89243,89426,89438,89455,89462],"limites":[89050,89470],"sobras":[89048,89474],"pista":true},
      {"numeros":[90720,90749,90764,90768,90794,91017,91071,91321],"limites":[90710,91330],"sobras":[90709,91334],"pista":true},
    ],
    [ // fase 14
      {"numeros":[64327,64414,64435,64453,64465,64626,64678,64687],"limites":[64320,64690],"sobras":[64314,64691],"pista":false},
      {"numeros":[29125,29152,29182,29183,29468,29486,29545,29554],"limites":[29120,29560],"sobras":[29119,29563],"pista":false},
    ],
    [ // fase 15
      {"numeros":[56745,56754,57026,57057,57062,57084,57118,57120,57181],"limites":[56740],"sobras":[56735],"pista":false},
      {"numeros":[46915,46951,47129,47139,47187,47192,47239,47257,47275],"limites":[46910],"sobras":[46908],"pista":false},
    ],
  ],
  expert: [
    [ // fase 1
      {"numeros":[5517,5526,5571,5825,5979,5997],"limites":[5510],"sobras":[5508],"pista":true},
      {"numeros":[1589,1598,1837,1873,2067,2076],"limites":[1580],"sobras":[1577],"pista":true},
    ],
    [ // fase 2
      {"numeros":[5123,5132,5314,5341,5456,5465],"limites":[5120],"sobras":[5115],"pista":false},
      {"numeros":[6159,6195,6216,6260,6261,6566],"limites":[6150],"sobras":[6147],"pista":false},
    ],
    [ // fase 3
      {"numeros":[7127,7149,7194,7240,7303,7313,7331],"limites":[7120],"sobras":[7113],"pista":true},
      {"numeros":[9127,9172,9259,9325,9349,9363,9394],"limites":[9120],"sobras":[9115],"pista":true},
    ],
    [ // fase 4
      {"numeros":[1616,1661,1722,1937,1945,1970,1973],"limites":[1610],"sobras":[1605],"pista":false},
      {"numeros":[4543,4668,4686,4919,4937,4973,4985],"limites":[4540],"sobras":[4539],"pista":false},
    ],
    [ // fase 5
      {"numeros":[5456,5647,5674,5831,5840,5868,5886],"limites":[5450,5890],"sobras":[5449,5895],"pista":true},
      {"numeros":[3946,3974,3979,3997,4201,4335,4353],"limites":[3940,4360],"sobras":[3937,4363],"pista":true},
    ],
    [ // fase 6
      {"numeros":[1127,1324,1342,1414,1441,1448,1451],"limites":[1120,1460],"sobras":[1115,1462],"pista":false},
      {"numeros":[8689,8698,9049,9094,9147,9148,9184],"limites":[8680,9190],"sobras":[8674,9194],"pista":false},
    ],
    [ // fase 7
      {"numeros":[5227,5241,5272,5603,5646,5664,5846,5864],"limites":[5220],"sobras":[5213],"pista":true},
      {"numeros":[8923,8932,8955,8992,9307,9323,9332,9453],"limites":[8920],"sobras":[8917],"pista":true},
    ],
    [ // fase 8
      {"numeros":[57625,57652,57803,57829,57892,58238,58283,58286],"limites":[57620,58290],"sobras":[57617,58299],"pista":true},
      {"numeros":[18729,18739,18793,19033,19237,19238,19249,19273],"limites":[18720,19280],"sobras":[18717,19282],"pista":true},
    ],
    [ // fase 9
      {"numeros":[54225,54252,54352,54378,54387,54423,54432,54443],"limites":[54220,54450],"sobras":[54216,54456],"pista":false},
      {"numeros":[67515,67551,67916,67926,67935,67962,68179,68197],"limites":[67510,68200],"sobras":[67501,68208],"pista":false},
    ],
    [ // fase 10
      {"numeros":[79702,79729,79737,79772,79773,80214,80241,80325,80352],"limites":[79700],"sobras":[79698],"pista":true},
      {"numeros":[71524,71545,71554,71560,71817,71837,71871,71888,71993],"limites":[71520],"sobras":[71511],"pista":true},
    ],
    [ // fase 11
      {"numeros":[44469,44496,44615,44642,44651,44679,44684,44957,44975],"limites":[44460],"sobras":[44459],"pista":false},
      {"numeros":[40213,40247,40270,40274,40285,40352,40618,40658,40685],"limites":[40210],"sobras":[40203],"pista":false},
    ],
    [ // fase 12
      {"numeros":[81235,81253,81255,81413,81502,81503,81535,81553,81554],"limites":[81230,81560],"sobras":[81221,81567],"pista":true},
      {"numeros":[67912,67921,68114,68140,68141,68185,68226,68262,68277],"limites":[67910,68280],"sobras":[67909,68285],"pista":true},
    ],
    [ // fase 13
      {"numeros":[39156,39165,39315,39351,39367,39390,39718,39747,39774],"limites":[39150,39780],"sobras":[39146,39781],"pista":false},
      {"numeros":[87649,87653,87694,87850,87868,87886,88118,88158,88185],"limites":[87640,88190],"sobras":[87632,88193],"pista":false},
    ],
    [ // fase 14
      {"numeros":[56713,56731,56745,57012,57021,57105,57145,57159,57176,57195],"limites":[56710],"sobras":[56707],"pista":true},
      {"numeros":[83903,83937,83969,83973,84005,84029,84092,84210,84234,84243],"limites":[83900],"sobras":[83892],"pista":true},
    ],
    [ // fase 15
      {"numeros":[32728,32768,32786,32790,32791,32968,32986,32999,33249,33294],"limites":[32720],"sobras":[32719],"pista":false},
      {"numeros":[17238,17283,17619,17644,17691,17805,17818,17847,17855,17881],"limites":[17230],"sobras":[17226],"pista":false},
    ],
  ],
};
