/**
 * GERADO por `npm run orquestra:gerar -w @pef/api` (scripts/gerar-orquestra-niveis.mjs).
 * Não editar à mão: regua-niveis.test.mjs confere com o gerador.
 * Por nível, 15 fases × 2 variantes × 3 rodadas.
 */
export const ORQUESTRA_NIVEIS = {
  medio: [
    [["SCT","TEC","OTRC"],["ORS","ECR","SCTO"]], // 1
    [["RCE","RTCE","ROSC"],["OCR","RCET","TOCS"]], // 2
    [["CRO","RSCT","CTORE"],["SCE","ERTC","TRECO"]], // 3
    [["OCE","CTOS","ETECR"],["OSR","ETOC","TERTC"]], // 4
    [["OSCR","RTEC","TCSCO"],["TOCR","ECOR","CSRER"]], // 5
    [["CORS","CORET","COTCS"],["OTER","CSOTR","OCOTR"]], // 6
    [["ERSO","ROTCR","OSCRO"],["ORET","SOCOT","COCRS"]], // 7
    [["ERCT","OSCTC","SCTRET"],["ETOR","OCRCE","RSORTC"]], // 8
    [["OTCT","TETOR","CROSOT"],["SCTC","TORTC","OCTCRE"]], // 9
    [["CSROS","CETRE","OCSRTR"],["ECTRO","TECSC","OTCOCR"]], // 10
    [["RECSC","CSCOR","CRTCRO"],["CRCSO","ECTRC","ORECOR"]], // 11
    [["ORCRS","TRECSC","ROCRSO"],["SRORE","ROSCTO","CRTOCR"]], // 12
    [["TERTO","CSCTTR","TRTCTO"],["TTRER","ORCERO","SCOCTO"]], // 13
    [["ORROC","ERCSRC","OCSCTET"],["CTCRR","CRSCTR","CTCRETO"]], // 14
    [["RTRET","ROOCOR","RETRECS"],["CCOTC","TROSRO","RETORCR"]], // 15
  ],
  dificil: [
    [["ERT","SOTC","OCSRO"],["ECS","ERTO","ETORO"]], // 1
    [["ORCT","ECTR","TOCOS"],["CTRO","OSRC","TRERS"]], // 2
    [["CRET","ERSC","SCORTC"],["SRTC","ROCT","OCERCT"]], // 3
    [["SRCO","OCSRT","SOSCET"],["TCSO","ORCTE","SCTROR"]], // 4
    [["ROCE","SCRCE","CSRTRO"],["TRSC","OTCRC","ETERCS"]], // 5
    [["EROTC","CTRET","TCTROS"],["ERTOC","SCSRO","TROSCS"]], // 6
    [["CTCSR","TCROC","RCRETO"],["ORSCO","CRTOC","TCROCE"]], // 7
    [["RTCET","OSCRER","ETCORC"],["ROCTC","ROCTRE","SOSCTR"]], // 8
    [["RTCSC","ERETCS","RCOCTO"],["TECTR","ETECOS","RCTORO"]], // 9
    [["TOCSO","ETRETO","CSCETE"],["RECTC","ERTCTE","ORSOCS"]], // 10
    [["ECTCS","ROCERE","ERORTCO"],["ORETE","OTROSC","RCROTCT"]], // 11
    [["OSRCT","COTCRO","CRCOCER"],["OCETE","RETRCT","TRSCSOS"]], // 12
    [["SCTCE","TORCCO","TROSROR"],["RCROO","RSCTRC","OSRERCR"]], // 13
    [["RECRR","OCRTOC","ROSOCSO"],["CRORR","CERTER","CTOSCOC"]], // 14
    [["RSCOC","REERTR","OCTOCRC"],["CCETE","TCOCSC","CSOCORC"]], // 15
  ],
  expert: [
    [["RSCO","SORC","TERECS"],["RTOC","ECRT","TERCSR"]], // 1
    [["TORE","TROCS","SCSORE"],["ORCE","TRSCO","CRTOCS"]], // 2
    [["SROC","ROTCO","ETRORS"],["TECO","OCTRE","SCSOCE"]], // 3
    [["RTCSO","SCROR","ECTCOR"],["SOTCR","SRCOR","CRECSO"]], // 4
    [["SCERT","RCSCTO","TOSCRC"],["TERSO","OCOTER","SOSCER"]], // 5
    [["RTCRE","OSCREC","ERTOSO"],["COCER","ETRSCS","CSRTER"]], // 6
    [["COTER","RSORCT","ERORCET"],["ECTER","SCTCER","RSCORTE"]], // 7
    [["OTCSC","ORTECT","TOROSCT"],["ROTRC","ROSCTR","ORTECRO"]], // 8
    [["CSRTR","RECRTE","TRECOCT"],["ROCSR","RCTORE","TOCRCTR"]], // 9
    [["OCOSC","RCERCT","SORTCSO"],["ECRCT","SCORSC","CRTECOC"]], // 10
    [["CRCTE","CTCOCS","OTCSOSC"],["SRCRE","ORCORS","CRCETRC"]], // 11
    [["RETRE","ORCREC","RSOCROR"],["RCTRT","TCRSCT","CORCRER"]], // 12
    [["TECTC","OSCCSO","CSRCRTC"],["RRCRS","RERCRO","CSCTRSC"]], // 13
    [["TRCTC","CRCSSC","REROSOR"],["ECCTC","RERTER","TOSCSOS"]], // 14
    [["RORER","TRRTCT","COSROCO"],["RTROR","OROSSO","CSOCSCE"]], // 15
  ],
};
